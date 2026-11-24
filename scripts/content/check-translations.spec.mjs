import './register-source-modules.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

import { auditTranslations } from './check-translations.mjs';
import { readSourceGraph } from './source-graph.mjs';
import {
  itineraryTranslationDigest,
  readingTranslationDigest,
  readTranslationCatalogue,
  readTranslationGlossary,
  translationDigest,
} from './translations.mjs';

const graph = await readSourceGraph();
const catalogue = await readTranslationCatalogue();
const glossaryEn = await readTranslationGlossary('en');

function entityById(id) {
  return graph.atlases.flatMap((a) => a.entities).find((e) => e.id === id);
}

test('partitioned English translations and glossary pass automated validation with 0 errors', () => {
  const report = auditTranslations({
    catalogue,
    graph,
    glossaries: { en: glossaryEn },
  });
  assert.equal(report.approved, catalogue.entries.length);
  assert.ok(report.approved >= 22);
  assert.equal(report.stale, 0);
  assert.deepEqual(report.errors, []);
});

test('auditTranslations enforces structure parity, years, URLs, quote disclosure and glossary rules', () => {
  const target = entityById('wiki-ideologia-trabalhismo-brasileiro');
  assert.ok(target, 'missing target entity');

  const cloneEntity = structuredClone(target);
  cloneEntity.summary =
    'O trabalhismo no Partido Trabalhista Brasileiro e o Estado Novo entre 1937 e 1945 em https://atlas.bellussi.dev com citação “Texto literal histórico extenso para teste”.';
  cloneEntity.sections = [
    {
      heading: 'Resumo',
      paragraphs: ['Parágrafo 1 sobre a CLT.', 'Parágrafo 2.'],
    },
  ];
  const syntheticGraph = {
    ...graph,
    atlases: [{ ...graph.atlases[0], entities: [cloneEntity] }],
  };
  const digest = translationDigest(cloneEntity);

  const validEntry = {
    entityId: cloneEntity.id,
    locale: 'en',
    sourceLocale: cloneEntity.textLocale ?? 'und',
    sourceRevision: cloneEntity.revision,
    sourceDigest: digest,
    preparedBy: 'Ollama (Hy-MT2-7B)',
    preparedAt: '2026-11-23',
    text: {
      title: 'Trabalhismo (Brazilian laborism)',
      summary:
        'Trabalhismo (Brazilian laborism) in the Brazilian Labor Party (PTB) and the Estado Novo between 1937 and 1945 at https://atlas.bellussi.dev quoting "Long historical literal quote [assisted translation]".',
      context: 'Context note.',
      sections: [
        {
          heading: 'Summary',
          paragraphs: ['Paragraph 1 on the Consolidation of Labor Laws (CLT).', 'Paragraph 2.'],
        },
      ],
    },
    review: {
      status: 'approved',
      method: 'assistant',
      reviewer: 'Ollama (IA)',
      reviewedAt: '2026-11-23',
      reference: 'ATLAS-TR-TEST-01',
      note: 'Revisão assistida por IA (assisted translation) sem revisão humana registrada.',
    },
  };

  const pass = auditTranslations({
    catalogue: {
      schemaVersion: 1,
      defaultLocale: 'pt-BR',
      locales: ['pt-BR', 'en'],
      entries: [validEntry],
    },
    graph: syntheticGraph,
    glossaries: { en: glossaryEn },
  });
  assert.deepEqual(pass.errors, []);

  // Context-aware forbidden check + PTB/PT confusion + dropped year/URL + section mismatch
  const broken = structuredClone(validEntry);
  broken.text.title = "Brazilian Workers' Party & New State laborism";
  broken.text.summary = 'Missing years, link, and original Portuguese terms.';
  broken.text.sections[0].paragraphs = ['Only one paragraph without tag'];
  broken.review.note = 'Revisão assistida por IA.';

  const fail = auditTranslations({
    catalogue: {
      schemaVersion: 1,
      defaultLocale: 'pt-BR',
      locales: ['pt-BR', 'en'],
      entries: [broken],
    },
    graph: syntheticGraph,
    glossaries: { en: glossaryEn },
  });
  assert.ok(fail.errors.some((e) => e.includes('parágrafos divergente')));
  assert.ok(fail.errors.some((e) => e.includes('ano de referência ausente') && e.includes('1937')));
  assert.ok(fail.errors.some((e) => e.includes('link/URL de origem ausente')));
  assert.ok(fail.errors.some((e) => e.includes('citação literal traduzida por assistente')));
  assert.ok(fail.errors.some((e) => e.includes('New State')));
  assert.ok(fail.errors.some((e) => e.includes("Brazilian Workers' Party")));
  assert.ok(fail.errors.some((e) => e.includes('"laborism"')));
});

test('auditTranslations validates itinerary and reading parity, seals, stale degradation and glossary rules', () => {
  const sampleItinerary = {
    id: 'itinerary-demo',
    slug: 'demo-itinerary',
    version: '1.0.0',
    title: 'Trabalhismo e Estado Novo entre 1937 e 1945',
    question: 'Como funcionou?',
    deck: 'Leitura introdutória.',
    summary: 'Resumo do percurso sobre a CLT.',
    stops: [
      {
        id: 'stop-1',
        title: 'Parada inicial',
        reason: 'Contextualiza 1937.',
        question: 'Qual o contexto?',
        justification: 'Define a entrada.',
      },
    ],
    branches: [],
    connections: [{ reason: 'Seguir adiante.' }],
  };
  const validItineraryTranslation = {
    schemaVersion: 2,
    locale: 'en',
    domain: 'itineraries',
    slug: 'demo-itinerary',
    itineraryId: 'itinerary-demo',
    sourceLocale: 'pt-BR',
    sourceVersion: '1.0.0',
    sourceDigest: itineraryTranslationDigest(sampleItinerary),
    preparedBy: 'Ollama Hy-MT2-7B:Q4_K_M (IA)',
    preparedAt: '2026-11-24',
    text: {
      title: 'Trabalhismo (Brazilian laborism) and Estado Novo between 1937 and 1945',
      question: 'How did it work?',
      deck: 'Introductory reading.',
      summary: 'Summary of the path on the Consolidation of Labor Laws (CLT).',
      stops: [
        {
          id: 'stop-1',
          title: 'Initial stop',
          reason: 'Contextualizes 1937.',
          question: 'What was the context?',
          justification: 'Defines the entry.',
        },
      ],
      branches: [],
      connections: [{ reason: 'Move ahead.' }],
    },
    review: {
      status: 'approved',
      method: 'assistant',
      reviewer: 'Ollama Hy-MT2-7B (IA)',
      reviewedAt: '2026-11-24',
      reference: 'ATLAS-TR-TEST-IT',
      note: 'Tradução assistida por IA [conferência de IA]. Sem revisão humana registrada.',
    },
  };

  const sampleReading = {
    slug: 'demo-reading',
    page: {
      id: 'ideology-page-demo',
      title: 'Trabalhismo em 1943',
      kicker: 'Corrente política',
      summary: 'Resumo sobre a CLT em https://atlas.bellussi.dev.',
      classificationNote: 'Nota de recorte.',
      identity: { signature: 'Assinatura visual' },
      review: { updatedAt: '2026-11-24' },
      chapters: [
        {
          id: 'cap-1',
          title: 'Capítulo 1',
          kicker: 'Abertura',
          narrative: ['Texto inicial de 1943.'],
          blocks: [],
        },
      ],
    },
    supplement: { edges: [], positions: [] },
  };
  const validReadingTranslation = {
    schemaVersion: 2,
    locale: 'en',
    domain: 'readings',
    slug: 'demo-reading',
    readingId: 'ideology-page-demo',
    sourceLocale: 'pt-BR',
    sourceUpdatedAt: '2026-11-24',
    sourceDigest: readingTranslationDigest(sampleReading.page, sampleReading.supplement),
    preparedBy: 'Ollama Hy-MT2-7B:Q4_K_M (IA)',
    preparedAt: '2026-11-24',
    text: {
      title: 'Trabalhismo (Brazilian laborism) in 1943',
      kicker: 'Political current',
      summary: 'Summary on the Consolidation of Labor Laws (CLT) at https://atlas.bellussi.dev.',
      classificationNote: 'Scope note.',
      identitySignature: 'Visual signature',
      chapters: [
        {
          id: 'cap-1',
          title: 'Chapter 1',
          kicker: 'Opening',
          narrative: ['Opening text from 1943.'],
          blocks: [],
        },
      ],
    },
    review: {
      status: 'approved',
      method: 'assistant',
      reviewer: 'Ollama Hy-MT2-7B (IA)',
      reviewedAt: '2026-11-24',
      reference: 'ATLAS-TR-TEST-RD',
      note: 'Tradução assistida por IA [conferência de IA]. Sem revisão humana registrada.',
    },
  };

  const emptyCat = {
    schemaVersion: 1,
    defaultLocale: 'pt-BR',
    locales: ['pt-BR', 'en'],
    entries: [],
  };
  const ok = auditTranslations({
    catalogue: emptyCat,
    graph,
    glossaries: { en: glossaryEn },
    itineraries: [sampleItinerary],
    itineraryTranslations: [validItineraryTranslation],
    readings: [sampleReading],
    readingTranslations: [validReadingTranslation],
  });
  assert.deepEqual(ok.errors, []);
  assert.equal(ok.approved, 2);

  // Stale degrades into warnings + staleItems rather than failing the build
  const staleIt = structuredClone(validItineraryTranslation);
  staleIt.sourceDigest = '0'.repeat(64);
  const staleReport = auditTranslations({
    catalogue: emptyCat,
    graph,
    glossaries: { en: glossaryEn },
    itineraries: [sampleItinerary],
    itineraryTranslations: [staleIt],
    readings: [sampleReading],
    readingTranslations: [validReadingTranslation],
  });
  assert.deepEqual(staleReport.errors, []);
  assert.equal(staleReport.stale, 1);
  assert.equal(staleReport.approved, 1);

  // Structural parity, missing AI marker, dropped year, forbidden glossary term
  const badReading = structuredClone(validReadingTranslation);
  badReading.text.summary = 'Broken translation using New State without link or year.';
  badReading.text.chapters[0].narrative = ['One', 'Two'];
  badReading.review.note = 'Nota sem marcador de IA';
  const badIt = structuredClone(validItineraryTranslation);
  badIt.text.stops[0].id = 'other-stop';
  badIt.text.title = 'Broken itinerary in New State without year';

  const failReport = auditTranslations({
    catalogue: emptyCat,
    graph,
    glossaries: { en: glossaryEn },
    itineraries: [sampleItinerary],
    itineraryTranslations: [badIt],
    readings: [sampleReading],
    readingTranslations: [badReading],
  });
  assert.ok(failReport.errors.some((e) => e.includes('id divergente')));
  assert.ok(failReport.errors.some((e) => e.includes('parágrafos divergente')));
  assert.ok(failReport.errors.some((e) => e.includes('sem marca de IA na nota')));
  assert.ok(failReport.errors.some((e) => e.includes('link/URL de origem ausente')));
  assert.ok(failReport.errors.some((e) => e.includes('New State')));
});
