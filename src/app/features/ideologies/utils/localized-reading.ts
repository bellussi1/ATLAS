import type { ReadingTranslation } from '@core/content/models/content-translation';
import type { IdeologyDossier, PageBlock } from '@ideologies/models/ideology-page.schema';

type TranslatedBlock = ReadingTranslation['text']['chapters'][number]['blocks'][number];

function localizeSide<
  T extends { id: string; title: string; kicker: string; summary: string; paragraphs: string[] },
>(
  side: T,
  tr: { title: string; kicker: string; summary: string; paragraphs: string[] } | undefined,
): T {
  if (!tr) return side;
  return {
    ...side,
    title: tr.title,
    kicker: tr.kicker,
    summary: tr.summary,
    paragraphs: [...tr.paragraphs],
  };
}

function localizeBlock(block: PageBlock, translated: TranslatedBlock | undefined): PageBlock {
  if (!translated || translated.type !== block.type) return block;
  if (block.type === 'explorations' && translated.type === 'explorations') {
    const byId = new Map(translated.items.map((item) => [item.id, item]));
    return {
      ...block,
      items: block.items.map((item) => {
        const tr = byId.get(item.id);
        return tr
          ? {
              ...item,
              title: tr.title,
              kicker: tr.kicker,
              summary: tr.summary,
              paragraphs: [...tr.paragraphs],
            }
          : item;
      }),
    };
  }
  if (block.type === 'debate' && translated.type === 'debate') {
    const byId = new Map(translated.topics.map((topic) => [topic.id, topic]));
    return {
      ...block,
      topics: block.topics.map((topic) => {
        const tr = byId.get(topic.id);
        return tr
          ? {
              ...topic,
              title: tr.title,
              scope: tr.scope,
              defence: localizeSide(topic.defence, tr.defence),
              criticism: localizeSide(topic.criticism, tr.criticism),
              response: localizeSide(topic.response, tr.response),
              limits: localizeSide(topic.limits, tr.limits),
            }
          : topic;
      }),
    };
  }
  if (block.type === 'entities' && translated.type === 'entities') {
    return { ...block, notes: { ...block.notes, ...translated.notes } };
  }
  if (block.type === 'chronology' && translated.type === 'chronology') {
    return { ...block, markerNotes: { ...block.markerNotes, ...translated.markerNotes } };
  }
  if (block.type === 'reading-path' && translated.type === 'reading-path') {
    return {
      ...block,
      works: block.works.map((work, idx) => {
        const tr = translated.works[idx];
        return tr
          ? {
              ...work,
              title: tr.title,
              author: tr.author,
              edition: tr.edition ?? work.edition,
              theme: tr.theme,
              why: tr.why,
            }
          : work;
      }),
    };
  }
  return block;
}

/**
 * Overlays translated reading text onto an ideology dossier while preserving structural IDs,
 * media assets, brazilianEdition metadata, entity links and bibliography sources.
 */
export function localizeIdeologyDossier(
  dossier: IdeologyDossier,
  translation: ReadingTranslation | null | undefined,
): IdeologyDossier {
  if (!translation || translation.slug !== dossier.page.slug) return dossier;

  const figNotes = new Map((translation.text.posterFigures ?? []).map((fig) => [fig.assetId, fig]));
  const chaptersById = new Map(translation.text.chapters.map((ch) => [ch.id, ch]));
  const edgesById = new Map((translation.text.edges ?? []).map((edge) => [edge.id, edge]));
  const positionsById = new Map(
    (translation.text.positions ?? []).map((position) => [position.id, position]),
  );

  return {
    ...dossier,
    page: {
      ...dossier.page,
      title: translation.text.title,
      kicker: translation.text.kicker,
      summary: translation.text.summary,
      classificationNote: translation.text.classificationNote,
      identity: {
        ...dossier.page.identity,
        signature: translation.text.identitySignature,
      },
      poster: {
        ...dossier.page.poster,
        figures: dossier.page.poster.figures.map((fig) => {
          const tr = figNotes.get(fig.assetId);
          return tr
            ? {
                ...fig,
                label: tr.label ?? fig.label,
                note: tr.note,
              }
            : fig;
        }),
      },
      chapters: dossier.page.chapters.map((chapter) => {
        const tr = chaptersById.get(chapter.id);
        if (!tr) return chapter;
        const blocksByIndex = new Map(tr.blocks.map((block) => [block.index, block]));
        const revisitByEntity = new Map(
          (tr.review?.revisit ?? []).map((item) => [item.entityId, item.why]),
        );
        return {
          ...chapter,
          title: tr.title,
          kicker: tr.kicker,
          narrative: [...tr.narrative],
          question: tr.question ?? chapter.question,
          bridge: tr.bridge ?? chapter.bridge,
          gap: tr.gap ?? chapter.gap,
          review:
            chapter.review && tr.review
              ? {
                  ...chapter.review,
                  question: tr.review.question,
                  answer: tr.review.answer,
                  rationale: tr.review.rationale,
                  revisit: chapter.review.revisit?.map((item) => ({
                    ...item,
                    why: revisitByEntity.get(item.entityId) ?? item.why,
                  })),
                }
              : chapter.review,
          blocks: chapter.blocks.map((block, index) =>
            localizeBlock(block, blocksByIndex.get(index)),
          ),
        };
      }),
    },
    supplement: {
      ...dossier.supplement,
      edges: dossier.supplement.edges.map((edge) => {
        const tr = edgesById.get(edge.id);
        return tr ? { ...edge, label: tr.label, context: tr.context } : edge;
      }),
      positions: dossier.supplement.positions.map((position) => {
        const tr = positionsById.get(position.id);
        return tr ? { ...position, statement: tr.statement } : position;
      }),
    },
  };
}

/** True when the rendered reading translation was reviewed via assistant rather than human. */
export function isAiTranslatedReading(translation: ReadingTranslation | null | undefined): boolean {
  return translation?.review.status === 'approved' && translation.review.method === 'assistant';
}
