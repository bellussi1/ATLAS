import * as z from 'zod';

// The public CSP forbids eval and Zod's JIT compiles validators with `new Function`.
z.config({ jitless: true });

import type { Entity } from './content-schema';

export const contentLocaleSchema = z.enum(['pt-BR', 'en']);
export const translationDomainSchema = z.enum([
  'entities',
  'readings',
  'itineraries',
  'relations',
  'claims',
]);
export const translationGlossaryPolicySchema = z.enum([
  'translate',
  'keep-original-with-gloss',
  'keep-original',
]);
const text = z.string().trim().min(1);
const sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const sourceLocaleSchema = z.enum(['pt-BR', 'pt-PT', 'en', 'und', 'mul']);

export const translationReviewSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('pending'), note: text }),
  z.object({
    status: z.literal('approved'),
    method: z.enum(['human', 'assistant']),
    reviewer: text,
    reviewedAt: z.iso.date(),
    reference: text,
    note: text,
  }),
]);

export const translatedTextSchema = z.object({
  title: text,
  summary: text,
  context: text,
  sections: z.array(z.object({ heading: text, paragraphs: z.array(text).min(1) })).min(1),
});
export const translationGlossaryEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  pt: text,
  en: text,
  policy: translationGlossaryPolicySchema,
  aliasesPt: z.array(text).optional(),
  forbiddenEn: z.array(text).optional(),
  notes: text.optional(),
});
export const translationGlossarySchema = z
  .object({
    schemaVersion: z.literal(1),
    sourceLocale: z.literal('pt-BR'),
    targetLocale: contentLocaleSchema,
    entries: z.array(translationGlossaryEntrySchema),
  })
  .superRefine((glossary, context) => {
    if (glossary.targetLocale === glossary.sourceLocale)
      context.addIssue({
        code: 'custom',
        message: 'Idioma alvo do glossário deve diferir da origem.',
      });
    const ids = new Set<string>();
    const pts = new Set<string>();
    for (const entry of glossary.entries) {
      if (ids.has(entry.id))
        context.addIssue({ code: 'custom', message: `ID duplicado no glossário: ${entry.id}` });
      ids.add(entry.id);
      const ptKey = entry.pt.toLowerCase();
      if (pts.has(ptKey))
        context.addIssue({
          code: 'custom',
          message: `Termo PT duplicado no glossário: ${entry.pt}`,
        });
      pts.add(ptKey);
    }
  });
export const contentTranslationSchema = z.object({
  entityId: text,
  locale: contentLocaleSchema,
  sourceLocale: sourceLocaleSchema,
  sourceRevision: z.number().int().positive(),
  sourceDigest: sha256,
  preparedBy: text,
  preparedAt: z.iso.date(),
  text: translatedTextSchema,
  review: translationReviewSchema,
});
export const translationManifestSchema = z
  .object({
    schemaVersion: z.literal(2),
    defaultLocale: z.literal('pt-BR'),
    locales: z.array(contentLocaleSchema).min(1),
    domains: z.array(translationDomainSchema).min(1),
    glossaries: z.partialRecord(contentLocaleSchema, text).optional(),
  })
  .superRefine((manifest, context) => {
    if (!manifest.locales.includes(manifest.defaultLocale))
      context.addIssue({ code: 'custom', message: 'O idioma padrão deve estar habilitado.' });
    if (new Set(manifest.locales).size !== manifest.locales.length)
      context.addIssue({ code: 'custom', message: 'Idiomas no manifesto devem ser únicos.' });
    if (new Set(manifest.domains).size !== manifest.domains.length)
      context.addIssue({ code: 'custom', message: 'Domínios no manifesto devem ser únicos.' });
  });
export const translationEntityShardSchema = z
  .object({
    schemaVersion: z.literal(2),
    locale: contentLocaleSchema,
    domain: z.literal('entities'),
    shard: text,
    entries: z.array(contentTranslationSchema),
  })
  .superRefine((shard, context) => {
    const seen = new Set<string>();
    for (const entry of shard.entries) {
      if (entry.locale !== shard.locale || entry.locale === entry.sourceLocale)
        context.addIssue({
          code: 'custom',
          message: `Entrada ${entry.entityId} incompatível com o idioma do shard ${shard.locale}.`,
        });
      if (seen.has(entry.entityId))
        context.addIssue({
          code: 'custom',
          message: `Tradução duplicada para ${entry.entityId} no shard ${shard.shard}.`,
        });
      seen.add(entry.entityId);
      if (entry.review.status === 'approved' && entry.review.reviewedAt < entry.preparedAt)
        context.addIssue({ code: 'custom', message: 'Revisão não pode anteceder a preparação.' });
    }
  });
export const localeEntitiesPackSchema = z.object({
  schemaVersion: z.literal(1),
  locale: contentLocaleSchema,
  domain: z.literal('entities'),
  entries: z.record(text, contentTranslationSchema),
});
export const translationCatalogueSchema = z
  .object({
    schemaVersion: z.literal(1),
    defaultLocale: z.literal('pt-BR'),
    locales: z.array(contentLocaleSchema).min(1),
    entries: z.array(contentTranslationSchema),
  })
  .superRefine((catalogue, context) => {
    if (!catalogue.locales.includes(catalogue.defaultLocale))
      context.addIssue({ code: 'custom', message: 'O idioma padrão deve estar habilitado.' });
    const keys = catalogue.entries.map((e) => `${e.entityId}:${e.locale}`);
    if (
      new Set(keys).size !== keys.length ||
      new Set(catalogue.locales).size !== catalogue.locales.length
    )
      context.addIssue({
        code: 'custom',
        message: 'Idiomas e traduções por entidade devem ser únicos.',
      });
    for (const entry of catalogue.entries) {
      if (!catalogue.locales.includes(entry.locale) || entry.locale === entry.sourceLocale)
        context.addIssue({
          code: 'custom',
          message: 'Idioma da tradução deve ser habilitado e diferente da origem.',
        });
      if (entry.review.status === 'approved' && entry.review.reviewedAt < entry.preparedAt)
        context.addIssue({ code: 'custom', message: 'Revisão não pode anteceder a preparação.' });
    }
  });
export const itineraryTranslatedStopSchema = z.object({
  id: text,
  title: text,
  reason: text,
  question: text,
  justification: text.optional(),
  gap: text.optional(),
});

export const itineraryTranslatedBranchSchema = z.object({
  id: text,
  title: text,
  reason: text,
  question: text,
  justification: text.optional(),
  exit: text.optional(),
});

export const itineraryTranslatedConnectionSchema = z.object({
  reason: text,
});

export const itineraryTranslatedTextSchema = z.object({
  title: text,
  question: text,
  deck: text,
  summary: text,
  coverageNote: text.optional(),
  stops: z.array(itineraryTranslatedStopSchema).min(1),
  branches: z.array(itineraryTranslatedBranchSchema),
  connections: z.array(itineraryTranslatedConnectionSchema),
});

export const itineraryTranslationSchema = z.object({
  schemaVersion: z.literal(2),
  locale: contentLocaleSchema,
  domain: z.literal('itineraries'),
  slug: text,
  itineraryId: text,
  sourceLocale: sourceLocaleSchema,
  sourceVersion: text,
  sourceDigest: sha256,
  preparedBy: text,
  preparedAt: z.iso.date(),
  text: itineraryTranslatedTextSchema,
  review: translationReviewSchema,
});

export const localeItinerariesPackSchema = z.object({
  schemaVersion: z.literal(1),
  locale: contentLocaleSchema,
  domain: z.literal('itineraries'),
  entries: z.record(text, itineraryTranslationSchema),
});

export const readingTranslatedSideSchema = z.object({
  id: text,
  title: text,
  kicker: text,
  summary: text,
  paragraphs: z.array(text).min(1),
});

export const readingTranslatedBlockSchema = z.discriminatedUnion('type', [
  z.object({
    index: z.number().int().nonnegative(),
    type: z.literal('explorations'),
    items: z
      .array(
        z.object({
          id: text,
          title: text,
          kicker: text,
          summary: text,
          paragraphs: z.array(text).min(1),
        }),
      )
      .min(1),
  }),
  z.object({
    index: z.number().int().nonnegative(),
    type: z.literal('debate'),
    topics: z
      .array(
        z.object({
          id: text,
          title: text,
          scope: text,
          defence: readingTranslatedSideSchema,
          criticism: readingTranslatedSideSchema,
          response: readingTranslatedSideSchema,
          limits: readingTranslatedSideSchema,
        }),
      )
      .min(1),
  }),
  z.object({
    index: z.number().int().nonnegative(),
    type: z.literal('entities'),
    notes: z.record(text, text),
  }),
  z.object({
    index: z.number().int().nonnegative(),
    type: z.literal('chronology'),
    markerNotes: z.record(text, text),
  }),
  z.object({
    index: z.number().int().nonnegative(),
    type: z.literal('reading-path'),
    works: z
      .array(
        z.object({
          title: text,
          author: text,
          edition: text.optional(),
          theme: text,
          why: text,
        }),
      )
      .min(1),
  }),
]);

export const readingTranslatedChapterSchema = z.object({
  id: text,
  title: text,
  kicker: text,
  narrative: z.array(text).min(1),
  question: text.optional(),
  bridge: text.optional(),
  gap: text.optional(),
  review: z
    .object({
      question: text,
      answer: text,
      rationale: text,
      revisit: z.array(z.object({ entityId: text, why: text })).optional(),
    })
    .optional(),
  blocks: z.array(readingTranslatedBlockSchema),
});

export const readingTranslatedTextSchema = z.object({
  title: text,
  kicker: text,
  summary: text,
  classificationNote: text,
  identitySignature: text,
  posterFigures: z
    .array(
      z.object({
        assetId: text,
        label: text.optional(),
        note: text,
      }),
    )
    .optional(),
  chapters: z.array(readingTranslatedChapterSchema).min(1),
  edges: z.array(z.object({ id: text, label: text, context: text })).optional(),
  positions: z.array(z.object({ id: text, statement: text })).optional(),
});

export const readingTranslationSchema = z.object({
  schemaVersion: z.literal(2),
  locale: contentLocaleSchema,
  domain: z.literal('readings'),
  slug: text,
  readingId: text,
  sourceLocale: sourceLocaleSchema,
  sourceUpdatedAt: z.iso.date(),
  sourceDigest: sha256,
  preparedBy: text,
  preparedAt: z.iso.date(),
  text: readingTranslatedTextSchema,
  review: translationReviewSchema,
});

export const localeReadingPackSchema = z.object({
  schemaVersion: z.literal(1),
  locale: contentLocaleSchema,
  domain: z.literal('readings'),
  slug: text,
  entry: readingTranslationSchema,
});

export type TranslationReview = z.infer<typeof translationReviewSchema>;
export type ContentTranslation = z.infer<typeof contentTranslationSchema>;
export type TranslatedText = z.infer<typeof translatedTextSchema>;
export type TranslationGlossary = z.infer<typeof translationGlossarySchema>;
export type TranslationGlossaryEntry = z.infer<typeof translationGlossaryEntrySchema>;
export type TranslationManifest = z.infer<typeof translationManifestSchema>;
export type TranslationEntityShard = z.infer<typeof translationEntityShardSchema>;
export type LocaleEntitiesPack = z.infer<typeof localeEntitiesPackSchema>;
export type ItineraryTranslatedText = z.infer<typeof itineraryTranslatedTextSchema>;
export type ItineraryTranslation = z.infer<typeof itineraryTranslationSchema>;
export type LocaleItinerariesPack = z.infer<typeof localeItinerariesPackSchema>;
export type ReadingTranslatedBlock = z.infer<typeof readingTranslatedBlockSchema>;
export type ReadingTranslatedChapter = z.infer<typeof readingTranslatedChapterSchema>;
export type ReadingTranslatedText = z.infer<typeof readingTranslatedTextSchema>;
export type ReadingTranslation = z.infer<typeof readingTranslationSchema>;
export type LocaleReadingPack = z.infer<typeof localeReadingPackSchema>;

export interface ItineraryTranslationSourceInput {
  readonly title: string;
  readonly question: string;
  readonly deck: string;
  readonly summary: string;
  readonly coverageNote?: string | null;
  readonly stops: readonly {
    readonly id: string;
    readonly title: string;
    readonly reason: string;
    readonly question: string;
    readonly justification?: string | null;
    readonly gap?: string | null;
  }[];
  readonly branches: readonly {
    readonly id: string;
    readonly title: string;
    readonly reason: string;
    readonly question: string;
    readonly justification?: string | null;
    readonly exit?: string | null;
  }[];
  readonly connections: readonly { readonly reason: string }[];
}

export interface ReadingPageTranslationSourceInput {
  readonly title: string;
  readonly kicker: string;
  readonly summary: string;
  readonly classificationNote: string;
  readonly identity: { readonly signature: string };
  readonly poster?: {
    readonly figures?: readonly {
      readonly assetId: string;
      readonly label?: string;
      readonly note: string;
    }[];
  };
  readonly chapters: readonly {
    readonly id: string;
    readonly title: string;
    readonly kicker: string;
    readonly narrative: readonly string[];
    readonly question?: string;
    readonly bridge?: string;
    readonly gap?: string | null;
    readonly review?: {
      readonly question: string;
      readonly answer: string;
      readonly rationale: string;
      readonly revisit?: readonly { readonly entityId: string; readonly why: string }[];
    };
    readonly blocks?: readonly Record<string, unknown>[];
  }[];
}

export interface ReadingSupplementTranslationSourceInput {
  readonly edges?: readonly {
    readonly id: string;
    readonly label: string;
    readonly context: string;
  }[];
  readonly positions?: readonly { readonly id: string; readonly statement: string }[];
}

export function entityTranslationSource(entity: Entity): TranslatedText {
  return {
    title: entity.title,
    summary: entity.summary,
    context: entity.context,
    sections: entity.sections,
  };
}

/** Canonical JSON projection used to digest itinerary source text for incremental i18n checks. */
export function itineraryTranslationSource(
  itinerary: ItineraryTranslationSourceInput,
): ItineraryTranslatedText {
  return {
    title: itinerary.title,
    question: itinerary.question,
    deck: itinerary.deck,
    summary: itinerary.summary,
    ...(itinerary.coverageNote ? { coverageNote: itinerary.coverageNote } : {}),
    stops: itinerary.stops.map((stop) => ({
      id: stop.id,
      title: stop.title,
      reason: stop.reason,
      question: stop.question,
      ...(stop.justification ? { justification: stop.justification } : {}),
      ...(stop.gap ? { gap: stop.gap } : {}),
    })),
    branches: itinerary.branches.map((branch) => ({
      id: branch.id,
      title: branch.title,
      reason: branch.reason,
      question: branch.question,
      ...(branch.justification ? { justification: branch.justification } : {}),
      ...(branch.exit ? { exit: branch.exit } : {}),
    })),
    connections: itinerary.connections.map((connection) => ({ reason: connection.reason })),
  };
}

function projectSide(side: {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  paragraphs: readonly string[];
}) {
  return {
    id: side.id,
    title: side.title,
    kicker: side.kicker,
    summary: side.summary,
    paragraphs: [...side.paragraphs],
  };
}

function projectReadingBlocks(
  blocks: readonly Record<string, unknown>[],
): ReadingTranslatedBlock[] {
  const out: ReadingTranslatedBlock[] = [];
  blocks.forEach((block, index) => {
    const type = block['type'];
    if (type === 'explorations') {
      const items = block['items'] as {
        id: string;
        title: string;
        kicker: string;
        summary: string;
        paragraphs: readonly string[];
      }[];
      out.push({
        index,
        type: 'explorations',
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          kicker: item.kicker,
          summary: item.summary,
          paragraphs: [...item.paragraphs],
        })),
      });
    } else if (type === 'debate') {
      const topics = block['topics'] as {
        id: string;
        title: string;
        scope: string;
        defence: Parameters<typeof projectSide>[0];
        criticism: Parameters<typeof projectSide>[0];
        response: Parameters<typeof projectSide>[0];
        limits: Parameters<typeof projectSide>[0];
      }[];
      out.push({
        index,
        type: 'debate',
        topics: topics.map((topic) => ({
          id: topic.id,
          title: topic.title,
          scope: topic.scope,
          defence: projectSide(topic.defence),
          criticism: projectSide(topic.criticism),
          response: projectSide(topic.response),
          limits: projectSide(topic.limits),
        })),
      });
    } else if (type === 'entities') {
      const notes = (block['notes'] as Record<string, string> | undefined) ?? {};
      if (Object.keys(notes).length > 0) {
        out.push({ index, type: 'entities', notes: { ...notes } });
      }
    } else if (type === 'chronology') {
      const markerNotes = (block['markerNotes'] as Record<string, string> | undefined) ?? {};
      if (Object.keys(markerNotes).length > 0) {
        out.push({ index, type: 'chronology', markerNotes: { ...markerNotes } });
      }
    } else if (type === 'reading-path') {
      const works = block['works'] as {
        title: string;
        author: string;
        edition?: string;
        theme: string;
        why: string;
      }[];
      out.push({
        index,
        type: 'reading-path',
        works: works.map((work) => ({
          title: work.title,
          author: work.author,
          edition: work.edition,
          theme: work.theme,
          why: work.why,
        })),
      });
    }
  });
  return out;
}

/** Canonical JSON projection used to digest reading source text for incremental i18n checks. */
export function readingTranslationSource(
  page: ReadingPageTranslationSourceInput,
  supplement?: ReadingSupplementTranslationSourceInput,
): ReadingTranslatedText {
  const out: ReadingTranslatedText = {
    title: page.title,
    kicker: page.kicker,
    summary: page.summary,
    classificationNote: page.classificationNote,
    identitySignature: page.identity.signature,
    ...(page.poster?.figures?.length
      ? {
          posterFigures: page.poster.figures.map((fig) => ({
            assetId: fig.assetId,
            ...(fig.label ? { label: fig.label } : {}),
            note: fig.note,
          })),
        }
      : {}),
    chapters: page.chapters.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      kicker: chapter.kicker,
      narrative: [...chapter.narrative],
      ...(typeof chapter.question === 'string' && chapter.question.trim()
        ? { question: chapter.question }
        : {}),
      ...(typeof chapter.bridge === 'string' && chapter.bridge.trim()
        ? { bridge: chapter.bridge }
        : {}),
      ...(typeof chapter.gap === 'string' && chapter.gap.trim() ? { gap: chapter.gap } : {}),
      ...(chapter.review
        ? {
            review: {
              question: chapter.review.question,
              answer: chapter.review.answer,
              rationale: chapter.review.rationale,
              ...(chapter.review.revisit?.length
                ? {
                    revisit: chapter.review.revisit.map((entry) => ({
                      entityId: entry.entityId,
                      why: entry.why,
                    })),
                  }
                : {}),
            },
          }
        : {}),
      blocks: projectReadingBlocks(chapter.blocks ?? []),
    })),
  };

  const edges = (supplement?.edges ?? []).map((edge) => ({
    id: edge.id,
    label: edge.label,
    context: edge.context,
  }));
  if (edges.length > 0) out.edges = edges;

  const positions = (supplement?.positions ?? []).map((position) => ({
    id: position.id,
    statement: position.statement,
  }));
  if (positions.length > 0) out.positions = positions;

  return out;
}
