import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { buildContent } from './build-content.mjs';
import { buildExplorationLayout } from './exploration-layout.mjs';
import { buildReadingPackage } from './reading-package.mjs';
import {
  readSourceGraph,
  readSourceGraphBytes,
  sourceDirectory,
  writeSourceGraph,
} from './source-graph.mjs';

test('source shards round-trip the complete canonical graph without a second global JSON', async () => {
  const graph = await readSourceGraph();
  const directory = await mkdtemp(join(tmpdir(), 'atlas-source-roundtrip-'));
  const manifest = await writeSourceGraph(graph, { directory });
  const originalManifest = JSON.parse(await readFile(join(sourceDirectory, 'manifest.json')));
  assert.deepEqual(manifest, originalManifest);
  assert.deepEqual(await readSourceGraph(directory), graph);
  assert.deepEqual(await readSourceGraphBytes(directory), await readSourceGraphBytes());
  await assert.rejects(
    readFile(new URL('../../src/content/atlas.json', import.meta.url)),
    /ENOENT/,
  );
});

test('build is deterministic offline and emits search, directed adjacency and stable geometry', async (t) => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => {
    throw Error('Build attempted network');
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  const first = await mkdtemp(join(tmpdir(), 'atlas-content-first-'));
  const second = await mkdtemp(join(tmpdir(), 'atlas-content-second-'));
  const manifest = await buildContent({ outputDirectory: first });
  await buildContent({ outputDirectory: second });
  const files = (await readdir(first)).sort();
  assert.deepEqual(files, (await readdir(second)).sort());
  for (const file of files)
    assert.deepEqual(await readFile(join(first, file)), await readFile(join(second, file)));
  const read = async (asset) => JSON.parse(await readFile(join(first, asset.file)));
  const adjacency = await read(manifest.adjacency);
  assert.ok(
    adjacency['person-karl-marx'].some(
      (r) => r.relationId === 'relation-marx-capital' && r.direction === 'outgoing',
    ),
  );
  assert.ok(
    adjacency['work-capital-volume-i'].some(
      (r) => r.relationId === 'relation-marx-capital' && r.label === 'foi escrito por',
    ),
  );
  const search = await read(manifest.search);
  assert.ok(
    search.some((entry) => entry.id === 'person-karl-marx' && entry.searchText.includes('marx')),
  );
  const layouts = await read(manifest.layouts);
  const { buildKnowledgeNetwork } =
    await import('../../src/app/core/content/queries/knowledge-network.ts');
  const network = buildKnowledgeNetwork(await readSourceGraph());
  assert.deepEqual(
    Object.keys(layouts.network.positions).sort(),
    network.nodes.map((node) => node.id).sort(),
  );
  assert.deepEqual(layouts.atlases.center, {
    x: 460,
    y: 286,
  });
  assert.ok(layouts.editorial.marxismo.graphs['vertentes-1'].nodes.length > 0);
  assert.equal(
    Object.keys(layouts.exploration.networks.all.nodes).length,
    (await readSourceGraph()).atlases.flatMap((a) => a.entities).length,
  );
  assert.ok(layouts.exploration.networks.all.edges['relation-marx-capital']);
  assert.ok(Object.keys(layouts.exploration.networks).length > 1);
  const manifesto = layouts.exploration.timeline.markers['work-communist-manifesto'];
  assert.equal(manifesto.width, 0);
  assert.equal(manifesto.partial, true);
  assert.ok(layouts.exploration.timeline.markers['person-john-locke'].width > 0);
  const bundle = await read(manifest.bundle);
  assert.equal(bundle.graph.atlases.length, (await readSourceGraph()).atlases.length);
  assert.ok(bundle.search.some((entry) => entry.id === 'person-karl-marx'));
  assert.ok(bundle.search.every((entry) => !entry.translations?.length));
  assert.ok(manifest.locales?.en?.entities);
  const enEntitiesPack = await read(manifest.locales.en.entities);
  assert.equal(enEntitiesPack.locale, 'en');
  assert.equal(enEntitiesPack.entries['country-brazil'].text.title, 'Brazil');
  assert.ok(manifest.locales.en.entityShards);
  const shardIds = Object.keys(manifest.locales.en.entityShards);
  assert.ok(shardIds.length > 0);
  const shardedEntryIds = [];
  for (const shardId of shardIds) {
    const shardPack = await read(manifest.locales.en.entityShards[shardId]);
    assert.equal(shardPack.locale, 'en');
    assert.equal(shardPack.domain, 'entities');
    shardedEntryIds.push(...Object.keys(shardPack.entries));
  }
  assert.deepEqual(shardedEntryIds.sort(), Object.keys(enEntitiesPack.entries).sort());
  const brazilShard = await read(manifest.locales.en.entityShards['atlas-constitutional-contexts']);
  assert.equal(brazilShard.entries['country-brazil'].text.title, 'Brazil');
  assert.ok(bundle.adjacency['person-karl-marx'].length > 0);
  assert.deepEqual(bundle.layouts, { network: layouts.network });
  assert.ok(Object.keys(bundle.ideologies).length > 0);
  const networkBundle = await read(manifest.networkBundle);
  assert.equal(networkBundle.graph.atlases.length, (await readSourceGraph()).atlases.length);
  assert.deepEqual(networkBundle.layouts, { network: layouts.network });
  assert.ok(networkBundle.graph.atlases.every((atlas) => atlas.claims.length === 0));
  const details = Object.assign(
    {},
    ...(await Promise.all(Object.values(manifest.networkDetails).map(read))),
  );
  assert.ok(details['person-karl-marx']?.length);
  assert.ok(Object.values(details).every((claims) => claims.length > 0 && claims.length <= 3));
  assert.ok(Object.keys(manifest.networkDetails).length <= 16);

  const readingBundle = await read(manifest.readingBundle);
  assert.deepEqual(readingBundle.graph, bundle.graph);
  assert.deepEqual(readingBundle.adjacency, bundle.adjacency);
  assert.deepEqual(readingBundle.ideologies, bundle.ideologies);
  assert.equal(readingBundle.search.length, bundle.search.length);
  assert.ok(
    readingBundle.search.every((entry) => entry.searchText === '' && !entry.backlinks.length),
  );
  assert.ok(readingBundle.search.every((entry, index) => entry.path === bundle.search[index].path));
  assert.ok(manifest.readingBundle.bytes < manifest.bundle.bytes * 0.8);
  assert.ok(manifest.readingPackages);
  for (const ideology of manifest.ideologies) {
    const pkgResource = manifest.readingPackages[ideology.id];
    assert.ok(pkgResource, `missing readingPackage for ${ideology.id}`);
    assert.ok(pkgResource.bytes < manifest.readingBundle.bytes * 0.25);
    const pkg = await read(pkgResource);
    assert.ok(pkg.ideologies[ideology.id]);
    assert.equal(Object.keys(pkg.ideologies).length, 1);
  }
});

test('invalid references fail the build instead of emitting an inconsistent manifest', async () => {
  const graph = await readSourceGraph();
  graph.atlases[0].relations.push({ id: 'invalid-reference' });
  const outputDirectory = await mkdtemp(join(tmpdir(), 'atlas-content-invalid-'));
  await assert.rejects(buildContent({ graph, outputDirectory }));
  assert.deepEqual(await readdir(outputDirectory), []);
  const duplicate = await readSourceGraph();
  const locke = duplicate.atlases
    .flatMap((atlas) => atlas.entities)
    .find((entity) => entity.id === 'person-john-locke');
  duplicate.atlases[0].entities[0].externalIds = locke.externalIds;
  await assert.rejects(buildContent({ graph: duplicate, outputDirectory }), /Q9353/);
  assert.deepEqual(await readdir(outputDirectory), []);
});

test('exploration geometry is keyed by stable IDs and handles missing or single dates', async () => {
  const graph = await readSourceGraph();
  const first = buildExplorationLayout(graph);
  const focused = first.networks['focus:all:person-karl-marx'];
  assert.equal(focused.height, first.networks['focus:all:person-adam-smith'].height);
  assert.deepEqual(
    focused.nodes['person-karl-marx'],
    first.networks['focus:all:person-adam-smith'].nodes['person-adam-smith'],
  );
  const direct = graph.atlases
    .flatMap((a) => a.relations)
    .filter((r) => r.fromEntityId === 'person-karl-marx' || r.toEntityId === 'person-karl-marx');
  assert.deepEqual(Object.keys(focused.edges).sort(), direct.map((r) => r.id).sort());
  assert.deepEqual(
    Object.keys(focused.nodes).sort(),
    [
      ...new Set(['person-karl-marx', ...direct.flatMap((r) => [r.fromEntityId, r.toEntityId])]),
    ].sort(),
  );
  assert.deepEqual(focused.nodes['person-karl-marx'], { x: 460, y: focused.height / 2 });
  for (const atlas of graph.atlases) {
    atlas.entities.reverse();
    atlas.relations.reverse();
  }
  assert.deepEqual(buildExplorationLayout(graph), first);
  for (const atlas of graph.atlases)
    for (const entity of atlas.entities) entity.temporalExtent = null;
  const noDates = buildExplorationLayout(graph);
  assert.deepEqual(noDates.timeline, { ticks: [], markers: {} });
  graph.atlases[0].entities[0].temporalExtent = {
    startYear: 1800,
    endYear: null,
    precision: 'year',
    label: null,
  };
  const oneDate = buildExplorationLayout(graph).timeline;
  assert.deepEqual(oneDate.ticks, [{ year: 1800, x: 50 }]);
  assert.deepEqual(Object.values(oneDate.markers), [{ x: 50, width: 0, partial: true }]);
});

test('a new edition changes only affected hashes and a failed rebuild preserves the last manifest', async () => {
  const outputDirectory = await mkdtemp(join(tmpdir(), 'atlas-content-edition-'));
  const graph = await readSourceGraph();
  const first = await buildContent({ graph, outputDirectory });
  graph.atlases[0].entities[0].summary += ' Recorte sintético para o teste de edição.';
  const second = await buildContent({ graph, outputDirectory });
  assert.notEqual(second.release, first.release);
  assert.notEqual(second.collections[0].file, first.collections[0].file);
  assert.deepEqual(second.collections.slice(1), first.collections.slice(1));
  assert.notEqual(second.search.file, first.search.file);
  assert.equal(second.adjacency.file, first.adjacency.file);
  assert.equal(second.layouts.file, first.layouts.file);
  const before = await readFile(join(outputDirectory, 'manifest.json'));
  graph.atlases[0].relations.push({ id: 'invalid-after-valid-edition' });
  await assert.rejects(buildContent({ graph, outputDirectory }));
  assert.deepEqual(await readFile(join(outputDirectory, 'manifest.json')), before);
  assert.ok((await readFile(join(outputDirectory, first.collections[0].file))).length > 0);
});

test('content fixture ships an asset entry for every collection, reading and itinerary in its manifest', async () => {
  const fixtureRaw = await readFile(
    new URL('../../generated/testing/content-fixture.json', import.meta.url),
    'utf8',
  );
  const fixture = JSON.parse(fixtureRaw);
  for (const item of [
    ...fixture.manifest.collections,
    ...fixture.manifest.ideologies,
    ...(fixture.manifest.itineraries ?? []),
    ...(fixture.manifest.locales?.en?.entities ? [fixture.manifest.locales.en.entities] : []),
    ...Object.values(fixture.manifest.locales?.en?.entityShards ?? {}),
  ]) {
    assert.ok(
      typeof fixture.assets[`c/${item.sha256}.json`] === 'string' &&
        fixture.assets[`c/${item.sha256}.json`].length > 0,
      `fixture sem asset para ${item.file}`,
    );
  }
});

test('buildReadingPackage preserves regimeProfile classification evidences and referenced countries across atlases', async () => {
  const { publishedIdeologies } =
    await import('../../src/app/features/ideologies/data/published-ideologies.ts');
  const { readingBundleSchema } =
    await import('../../src/app/core/content/models/content-artifacts.ts');
  const graph = await readSourceGraph();
  const baseSource = publishedIdeologies.marxismo;
  assert.ok(baseSource);
  const page = JSON.parse(
    await readFile(new URL(`../../${baseSource.page}`, import.meta.url), 'utf8'),
  );
  const supplement = JSON.parse(
    await readFile(new URL(`../../${baseSource.supplement}`, import.meta.url), 'utf8'),
  );

  let regimeEntry = null;
  for (const atlas of graph.atlases) {
    if (atlas.id === page.atlasId || atlas.id === 'atlas-marx-valor') continue;
    const candidate = atlas.entities.find(
      (entity) =>
        (entity.regimeProfile?.classifications.length ?? 0) > 0 &&
        (entity.regimeProfile?.countryIds.length ?? 0) > 0,
    );
    if (candidate) {
      regimeEntry = { atlasId: atlas.id, entity: candidate };
      break;
    }
  }
  assert.ok(regimeEntry, 'expected at least one regime entity outside required atlases');

  page.chapters[0].title = `${page.chapters[0].title} ${regimeEntry.entity.title}`;
  const pkg = readingBundleSchema.parse(
    buildReadingPackage({
      slug: 'marxismo',
      page,
      supplement,
      graph,
      leanSearch: [],
      adjacency: {},
      layouts: buildExplorationLayout(graph),
    }),
  );

  const packagedEntities = pkg.graph.atlases.flatMap((atlas) => atlas.entities);
  const packagedEntityIds = new Set(packagedEntities.map((entity) => entity.id));
  const packagedEvidenceIds = new Set(
    pkg.graph.atlases.flatMap((atlas) => (atlas.evidences ?? []).map((evidence) => evidence.id)),
  );
  for (const countryId of regimeEntry.entity.regimeProfile.countryIds) {
    assert.ok(packagedEntityIds.has(countryId), `missing referenced country ${countryId}`);
  }
  for (const classification of regimeEntry.entity.regimeProfile.classifications) {
    for (const evidenceId of classification.evidenceIds) {
      assert.ok(
        packagedEvidenceIds.has(evidenceId),
        `missing classification evidence ${evidenceId}`,
      );
    }
  }
});

test('home snapshot ships only the featured links and keeps the full catalogue separate', async () => {
  const [home, cards, popularity] = await Promise.all(
    [
      'generated/home-stats.json',
      'generated/reading-cards.json',
      'content/metrics/popularity.json',
    ].map(async (path) =>
      JSON.parse(await readFile(new URL(`../../${path}`, import.meta.url), 'utf8')),
    ),
  );
  const { featureWithEditorialSlot } = await import('../../src/app/core/analytics/popularity.ts');
  const featured = featureWithEditorialSlot(
    cards,
    (card) => `/leitura/${card.slug}`,
    popularity,
    4,
    {
      eligible: (card) => !card.statusLabel.toLowerCase().includes('rascunho'),
    },
  ).map(({ slug, title, tagline }) => ({ slug, title, tagline }));
  assert.equal(cards.length, home.counts.readings);
  assert.ok(cards.length > 4);
  assert.deepEqual(home.readings, featured);
  assert.ok(cards.every((card) => !('excerpt' in card)));
});

test('compiled adjacency matches directional queries for every entity', async () => {
  const { buildKnowledgeAdjacency, queryKnowledgeRelations } =
    await import('../../src/app/core/content/queries/knowledge-graph.ts');
  const graph = await readSourceGraph();
  const expected = Object.fromEntries(
    graph.atlases.flatMap(({ entities }) =>
      entities.map(({ id }) => [id, queryKnowledgeRelations(graph, id)]),
    ),
  );
  assert.deepEqual(buildKnowledgeAdjacency(graph), expected);
});
