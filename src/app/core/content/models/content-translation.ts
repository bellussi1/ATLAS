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
  sourceLocale: z.enum(['pt-BR', 'pt-PT', 'en', 'und', 'mul']),
  sourceRevision: z.number().int().positive(),
  sourceDigest: z.string().regex(/^[a-f0-9]{64}$/),
  preparedBy: text,
  preparedAt: z.iso.date(),
  text: translatedTextSchema,
  review: z.discriminatedUnion('status', [
    z.object({ status: z.literal('pending'), note: text }),
    z.object({
      status: z.literal('approved'),
      method: z.enum(['human', 'assistant']),
      reviewer: text,
      reviewedAt: z.iso.date(),
      reference: text,
      note: text,
    }),
  ]),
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
export type ContentTranslation = z.infer<typeof contentTranslationSchema>;
export type TranslatedText = z.infer<typeof translatedTextSchema>;
export type TranslationGlossary = z.infer<typeof translationGlossarySchema>;
export type TranslationGlossaryEntry = z.infer<typeof translationGlossaryEntrySchema>;
export type TranslationManifest = z.infer<typeof translationManifestSchema>;
export type TranslationEntityShard = z.infer<typeof translationEntityShardSchema>;
export type LocaleEntitiesPack = z.infer<typeof localeEntitiesPackSchema>;
export function entityTranslationSource(entity: Entity): TranslatedText {
  return {
    title: entity.title,
    summary: entity.summary,
    context: entity.context,
    sections: entity.sections,
  };
}
