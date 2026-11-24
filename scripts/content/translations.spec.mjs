import './register-source-modules.mjs';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  compileTranslations,
  compileTranslationsDetailed,
  readTranslationCatalogue,
} from './translations.mjs';
import { readSourceGraph } from './source-graph.mjs';
import { buildContent } from './build-content.mjs';

const catalogue = await readTranslationCatalogue();

test('translation reviews explicitly identify assistant review and classify source drift as stale without throwing', async () => {
  const graph = await readSourceGraph();
  const initial = compileTranslationsDetailed(catalogue, graph);
  assert.equal(initial.approved.length, catalogue.entries.length);
  assert.ok(initial.approved.length >= 22);
  assert.equal(initial.pending.length, 0);
  assert.equal(initial.stale.length, 0);
  assert.ok(
    initial.approved.every(
      (t) => t.review.method === 'assistant' && t.review.note.includes('Sem revisão humana'),
    ),
  );

  const entity = graph.atlases
    .flatMap((a) => a.entities)
    .find((e) => e.id === initial.approved[0].entityId);
  entity.summary += ' Alteração sintética.';
  entity.revision += 1;
  const drifted = compileTranslationsDetailed(catalogue, graph);
  assert.equal(drifted.approved.length, catalogue.entries.length - 1);
  assert.equal(drifted.stale.length, 1);
  assert.equal(drifted.stale[0].entityId, entity.id);
  assert.deepEqual(drifted.stale[0].reasons, ['sourceRevision', 'sourceDigest']);

  const missing = structuredClone(catalogue);
  missing.entries[0].entityId = 'missing-entity-id';
  assert.throws(() => compileTranslations(missing, graph), /Tradução sem entidade/);
});

test('pending and stale entries stay out of public packs while PT-BR search/bundle stay free of EN bytes', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'atlas-translations-'));
  const staleQueuePath = join(directory, 'stale-queue.json');
  const draft = structuredClone(catalogue);
  draft.entries[0].review = { status: 'pending', note: 'Não publicar este rascunho.' };
  draft.entries[0].text.summary = 'SENTINEL-UNPUBLISHED-TRANSLATION';
  const manifest = await buildContent({
    translationCatalogue: draft,
    outputDirectory: directory,
    staleQueuePath,
  });
  for (const file of await readdir(directory))
    assert.equal(
      (await readFile(join(directory, file), 'utf8')).includes('SENTINEL-UNPUBLISHED-TRANSLATION'),
      false,
    );

  const search = JSON.parse(await readFile(join(directory, manifest.search.file), 'utf8'));
  const bundle = JSON.parse(await readFile(join(directory, manifest.bundle.file), 'utf8'));
  assert.ok(search.every((entry) => !entry.translations?.length));
  assert.ok(bundle.search.every((entry) => !entry.translations?.length));
  assert.ok(manifest.locales?.en?.entities);

  const previous = await readFile(join(directory, 'manifest.json'));
  const stale = structuredClone(catalogue);
  stale.entries[0].sourceDigest = '0'.repeat(64);
  stale.entries[0].text.summary = 'SENTINEL-STALE-TRANSLATION';
  const degraded = await buildContent({
    translationCatalogue: stale,
    outputDirectory: directory,
    staleQueuePath,
  });
  const enPack = JSON.parse(
    await readFile(join(directory, degraded.locales.en.entities.file), 'utf8'),
  );
  assert.equal(Boolean(enPack.entries[stale.entries[0].entityId]), false);
  const queue = JSON.parse(await readFile(staleQueuePath, 'utf8'));
  assert.equal(queue.totalStale, 1);
  assert.equal(queue.items[0].entityId, stale.entries[0].entityId);

  const invalid = structuredClone(catalogue);
  invalid.entries[0].entityId = 'missing-entity-id';
  const beforeInvalid = await readFile(join(directory, 'manifest.json'));
  await assert.rejects(
    buildContent({ translationCatalogue: invalid, outputDirectory: directory, staleQueuePath }),
    /Tradução sem entidade/,
  );
  assert.deepEqual(await readFile(join(directory, 'manifest.json')), beforeInvalid);
  assert.notEqual(beforeInvalid.length, 0);
  assert.ok(previous.length > 0);
});
