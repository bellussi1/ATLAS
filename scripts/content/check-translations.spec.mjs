import './register-source-modules.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

import { auditTranslations } from './check-translations.mjs';
import { readSourceGraph } from './source-graph.mjs';
import {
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
  assert.equal(report.approved, 4);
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
