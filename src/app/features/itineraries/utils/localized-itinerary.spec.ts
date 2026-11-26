import type { ItineraryTranslation } from '@core/content/models/content-translation';
import type { Itinerary } from '@itineraries/models/itinerary.schema';

import { isAiTranslatedItinerary, localizeItinerary } from './localized-itinerary';

const baseItinerary: Itinerary = {
  schemaVersion: 1,
  id: 'itinerary-demo',
  slug: 'demo-itinerary',
  version: '1.0.0',
  kind: 'conceitual',
  status: 'verified',
  coverage: 'complete',
  review: { status: 'human', reviewer: 'editor', reviewedAt: '2026-11-24' },
  title: 'Título original',
  question: 'Pergunta original?',
  deck: 'Abertura original.',
  summary: 'Resumo original.',
  coverageNote: 'Nota de cobertura.',
  updatedAt: '2026-11-24',
  stops: [
    {
      id: 'parada-1',
      title: 'Parada 1 PT',
      reason: 'Motivo PT.',
      question: 'Questão 1?',
      justification: 'Justificativa 1.',
      gap: 'Lacuna 1.',
      destination: { type: 'verbete', slug: 'adam-smith', anchor: 'origem' },
      contextEntityId: 'wiki-adam-smith',
      sourceIds: ['src-1'],
    },
  ],
  branches: [
    {
      id: 'desvio-1',
      fromStop: 'parada-1',
      title: 'Desvio PT',
      reason: 'Motivo desvio.',
      question: 'Questão desvio?',
      destination: { type: 'leitura', slug: 'liberalismo' },
      justification: 'Justificativa desvio.',
      exit: 'Sai para Liberalismo.',
    },
  ],
  connections: [{ destination: { type: 'roteiro', slug: 'outro' }, reason: 'Conexão PT.' }],
  sources: [{ id: 'src-1', title: 'Fonte 1' }],
};

const sampleTranslation: ItineraryTranslation = {
  schemaVersion: 2,
  locale: 'en',
  domain: 'itineraries',
  slug: 'demo-itinerary',
  itineraryId: 'itinerary-demo',
  sourceLocale: 'pt-BR',
  sourceVersion: '1.0.0',
  sourceDigest: 'a'.repeat(64),
  preparedBy: 'Ollama Hy-MT2-7B:Q4_K_M (IA)',
  preparedAt: '2026-11-24',
  text: {
    title: 'Original title',
    question: 'Original question?',
    deck: 'Original deck.',
    summary: 'Original summary.',
    coverageNote: 'Coverage note.',
    stops: [
      {
        id: 'parada-1',
        title: 'Stop 1 EN',
        reason: 'Reason EN.',
        question: 'Question 1?',
        justification: 'Justification 1.',
        gap: 'Gap 1.',
      },
    ],
    branches: [
      {
        id: 'desvio-1',
        title: 'Branch EN',
        reason: 'Branch reason.',
        question: 'Branch question?',
        justification: 'Branch justification.',
        exit: 'Exits to Liberalism.',
      },
    ],
    connections: [{ reason: 'Connection EN.' }],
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

describe('localizeItinerary', () => {
  it('overlays translated text while preserving destinations, sources, dates and IDs', () => {
    const localized = localizeItinerary(baseItinerary, sampleTranslation);

    expect(localized.title).toBe('Original title');
    expect(localized.stops[0]?.title).toBe('Stop 1 EN');
    expect(localized.stops[0]?.destination).toEqual(baseItinerary.stops[0]?.destination);
    expect(localized.stops[0]?.contextEntityId).toBe('wiki-adam-smith');
    expect(localized.branches[0]?.exit).toBe('Exits to Liberalism.');
    expect(localized.branches[0]?.fromStop).toBe('parada-1');
    expect(localized.connections[0]?.reason).toBe('Connection EN.');
    expect(localized.sources).toEqual(baseItinerary.sources);
    expect(localized.updatedAt).toBe('2026-11-24');
    expect(isAiTranslatedItinerary(sampleTranslation)).toBe(true);
  });

  it('returns the original itinerary unchanged when translation is missing or mismatched', () => {
    expect(localizeItinerary(baseItinerary, null)).toBe(baseItinerary);
    expect(localizeItinerary(baseItinerary, { ...sampleTranslation, slug: 'other' })).toBe(
      baseItinerary,
    );
    expect(isAiTranslatedItinerary(null)).toBe(false);
  });
});
