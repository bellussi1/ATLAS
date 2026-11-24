import type { ReadingTranslation } from '@core/content/models/content-translation';
import { validateIdeologyDossier } from '@ideologies/models/ideology-page.schema';
import { methodologyKnowledgeGraph } from '@testing/content-fixture';

import marxismoGraph from '../../../../../content/graph/marxismo.json';
import marxismoPage from '../../../../../content/ideologies/marxismo/page.json';
import { isAiTranslatedReading, localizeIdeologyDossier } from './localized-reading';

describe('localizeIdeologyDossier', () => {
  it('overlays translated text and supplement labels while keeping brazilianEdition and IDs intact', () => {
    const baseDossier = validateIdeologyDossier(
      marxismoPage,
      marxismoGraph,
      methodologyKnowledgeGraph,
    );
    const firstChapter = baseDossier.page.chapters[0];
    const pathBlockIndex = firstChapter
      ? baseDossier.page.chapters.findIndex((c) => c.blocks.some((b) => b.type === 'reading-path'))
      : -1;
    const pathChapter = baseDossier.page.chapters[pathBlockIndex];
    const pathIdx = pathChapter?.blocks.findIndex((b) => b.type === 'reading-path') ?? -1;
    const pathBlock =
      pathIdx >= 0 && pathChapter?.blocks[pathIdx]?.type === 'reading-path'
        ? pathChapter.blocks[pathIdx]
        : null;

    const translation: ReadingTranslation = {
      schemaVersion: 2,
      locale: 'en',
      domain: 'readings',
      slug: 'marxismo',
      readingId: baseDossier.page.id,
      sourceLocale: 'pt-BR',
      sourceUpdatedAt: baseDossier.page.review.updatedAt,
      sourceDigest: 'b'.repeat(64),
      preparedBy: 'Ollama Hy-MT2-7B:Q4_K_M (IA)',
      preparedAt: '2026-11-24',
      text: {
        title: 'Marxism',
        kicker: 'Political economy and critique',
        summary: 'English summary of Marxism.',
        classificationNote: 'English classification note.',
        identitySignature: 'Materialist critique signature',
        chapters: [
          {
            id: baseDossier.page.chapters[0]!.id,
            title: 'Translated opening chapter',
            kicker: 'Opening',
            narrative: baseDossier.page.chapters[0]!.narrative.map((_, i) => `Paragraph EN ${i}`),
            blocks: [],
          },
          ...(pathChapter &&
          pathBlock &&
          pathBlock.type === 'reading-path' &&
          pathChapter.id !== baseDossier.page.chapters[0]!.id
            ? [
                {
                  id: pathChapter.id,
                  title: 'Translated path chapter',
                  kicker: 'Reading path',
                  narrative: pathChapter.narrative.map((_, i) => `Path para ${i}`),
                  blocks: [
                    {
                      index: pathIdx,
                      type: 'reading-path' as const,
                      works: pathBlock.works.map((work) => ({
                        title: work.title,
                        author: work.author,
                        edition: work.edition,
                        theme: `Theme EN: ${work.theme}`,
                        why: `Why EN: ${work.why}`,
                      })),
                    },
                  ],
                },
              ]
            : []),
        ],
        ...(baseDossier.supplement.edges[0]
          ? {
              edges: [
                {
                  id: baseDossier.supplement.edges[0].id,
                  label: 'Edge EN label',
                  context: 'Edge EN context',
                },
              ],
            }
          : {}),
        ...(baseDossier.supplement.positions[0]
          ? {
              positions: [
                {
                  id: baseDossier.supplement.positions[0].id,
                  statement: 'Position EN statement',
                },
              ],
            }
          : {}),
      },
      review: {
        status: 'approved',
        method: 'assistant',
        reviewer: 'Ollama Hy-MT2-7B (IA)',
        reviewedAt: '2026-11-24',
        reference: 'ATLAS-TR-TEST',
        note: 'Tradução assistida [conferência de IA].',
      },
    };

    const localized = localizeIdeologyDossier(baseDossier, translation);
    expect(localized.page.title).toBe('Marxism');
    expect(localized.page.chapters[0]?.title).toBe('Translated opening chapter');
    expect(localized.page.chapters[0]?.id).toBe(baseDossier.page.chapters[0]?.id);
    if (pathBlockIndex >= 0 && pathIdx >= 0) {
      const originalBlock = baseDossier.page.chapters[pathBlockIndex]!.blocks[pathIdx]!;
      const translatedBlock = localized.page.chapters[pathBlockIndex]!.blocks[pathIdx]!;
      if (originalBlock.type === 'reading-path' && translatedBlock.type === 'reading-path') {
        expect(translatedBlock.works[0]?.theme).toContain('Theme EN:');
        expect(translatedBlock.works[0]?.brazilianEdition).toEqual(
          originalBlock.works[0]?.brazilianEdition,
        );
      }
    }
    if (baseDossier.supplement.edges[0]) {
      expect(localized.supplement.edges[0]?.label).toBe('Edge EN label');
    }
    if (baseDossier.supplement.positions[0]) {
      expect(localized.supplement.positions[0]?.statement).toBe('Position EN statement');
    }
    expect(isAiTranslatedReading(translation)).toBe(true);
    expect(localizeIdeologyDossier(baseDossier, null)).toBe(baseDossier);
  });
});
