// Invariants of the content pipeline and of the real collection, each checked exhaustively on the
// committed data and, where a generator makes sense, by a seeded property test. The table that maps
// each invariant to this file lives in docs/archive/2026-11/invariantes.md.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import './register-source-modules.mjs';
import { syncContentCache } from './fetch-content.mjs';
import {
  authorshipKindViolations,
  duplicateRelations,
  findCycles,
  orientedInfluence,
  orphanEntities,
  relationsOfType,
  temporalInfluenceViolations,
} from './graph-invariants.mjs';
import {
  artifactKey,
  assertContentAddressed,
  cacheDirectory,
  collectLocaleResources,
  mediaContentType,
  mediaKey,
  parsePointer,
  pointerPath,
  projectRoot,
  putImmutable,
  sha256Hex,
  verifyBytes,
} from './r2-content.mjs';
import { readSourceGraph } from './source-graph.mjs';
import {
  compileItineraryTranslationsDetailed,
  compileReadingTranslationsDetailed,
  compileTranslationsDetailed,
  readItineraryTranslations,
  readReadingTranslations,
  readTranslationCatalogue,
} from './translations.mjs';

const source = (path) => import(new URL(`../../src/app/${path}`, import.meta.url).href);
const { knowledgeGraphSchema } = await source('core/content/models/content-schema.ts');
const { localizedEntity } = await source('core/content/queries/localized-content.ts');
const { localizeIdeologyDossier } = await source('features/ideologies/utils/localized-reading.ts');
const { localizeItinerary } = await source('features/itineraries/utils/localized-itinerary.ts');
const { publishedIdeologies } = await source('features/ideologies/data/published-ideologies.ts');
const { validateIdeologyDossier } = await source(
  'features/ideologies/models/ideology-page.schema.ts',
);
const { validateItinerary } = await source('features/itineraries/models/itinerary.schema.ts');

const known = JSON.parse(
  await readFile(new URL('./invariants-known-violations.json', import.meta.url), 'utf8'),
);

/** Deterministic PRNG so a failing property run reproduces from its seed. */
function prng(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (max) => Math.floor(next() * max);
  return { next, int, pick: (list) => list[int(list.length)] };
}
const SEED = Number(process.env.ATLAS_INVARIANT_SEED ?? 20261129);

const pointerText = await readFile(pointerPath, 'utf8');
const pointer = parsePointer(pointerText);
const graph = await readSourceGraph();
const entities = graph.atlases.flatMap((atlas) => atlas.entities);
const relations = graph.atlases.flatMap((atlas) => atlas.relations);

// ---------------------------------------------------------------- pointer and R2 objects

test('I1 the committed pointer parses and every digest is lowercase hex of 64 characters', () => {
  const rng = prng(SEED);
  const digestPaths = [
    ['release'],
    ['manifest', 'sha256'],
    ['artifacts', rng.int(pointer.artifacts.length), 'sha256'],
  ];
  for (let run = 0; run < 60; run++) {
    const copy = JSON.parse(pointerText);
    const path = rng.pick(digestPaths);
    const holder = path.slice(0, -1).reduce((value, key) => value[key], copy);
    const last = path.at(-1);
    const value = typeof holder[last] === 'string' ? holder[last] : holder[last].sha256;
    const position = rng.int(64);
    const broken = rng.pick([
      value.slice(0, position) + rng.pick(['G', 'Z', '-', 'A']) + value.slice(position + 1),
      value.slice(0, 63),
      `${value}0`,
    ]);
    holder[last] = broken;
    assert.throws(() => parsePointer(JSON.stringify(copy)), undefined, `run ${run}: ${path}`);
  }
});

test('I2 every resource the pointer names is listed in artifacts with the same size, so content:fetch downloads it', () => {
  const listed = new Map(pointer.artifacts.map((artifact) => [artifact.sha256, artifact.bytes]));
  const named = [
    pointer.bundle,
    pointer.networkBundle,
    pointer.readingBundle,
    pointer.mirror,
    ...Object.values(pointer.readingPackages ?? {}),
    ...collectLocaleResources(pointer.locales),
  ].filter(Boolean);
  assert.ok(named.length > 0);
  const missing = named.filter((resource) => listed.get(resource.sha256) !== resource.bytes);
  assert.deepEqual(missing, []);
  assert.equal(listed.size, pointer.artifacts.length, 'artifacts repetidos no ponteiro');
});

test('I3 each artifact file name embeds its own digest and each media key is m/<sha256>.<ext>', () => {
  for (const artifact of pointer.artifacts)
    assert.ok(artifact.file.endsWith(`.${artifact.sha256}.json`), artifact.file);
  for (const item of pointer.media) {
    const extension = item.path.split('.').pop().toLowerCase();
    assert.equal(item.key, mediaKey(item.sha256, extension));
    assert.equal(item.contentType, mediaContentType(extension));
  }
});

test('I4 verifyBytes accepts exactly the recorded bytes: any flip, cut or append is refused', () => {
  const rng = prng(SEED + 4);
  for (let run = 0; run < 300; run++) {
    const bytes = randomBytes(1 + rng.int(512));
    const expected = { sha256: sha256Hex(bytes), bytes: bytes.byteLength };
    assert.equal(verifyBytes(bytes, expected, 'ok'), bytes);
    const flipped = Buffer.from(bytes);
    flipped[rng.int(flipped.length)] ^= 1 + rng.int(255);
    const variants = [
      flipped,
      bytes.subarray(0, bytes.length - 1),
      Buffer.concat([bytes, Buffer.from([rng.int(256)])]),
    ];
    for (const variant of variants)
      assert.throws(() => verifyBytes(variant, expected, 'x'), /Falha de integridade/);
  }
});

test('I5 content:fetch never leaves a cache object whose bytes differ from its digest', async () => {
  const rng = prng(SEED + 5);
  for (let run = 0; run < 25; run++) {
    const directory = await mkdtemp(join(tmpdir(), 'atlas-invariant-'));
    const bodies = Array.from({ length: 1 + rng.int(5) }, (_, index) =>
      Buffer.from(JSON.stringify({ run, index, noise: randomBytes(8).toString('hex') })),
    );
    const manifest = Buffer.from(JSON.stringify({ run }));
    const tampered = new Set(bodies.filter(() => rng.next() < 0.4).map(sha256Hex));
    const objects = new Map(
      [manifest, ...bodies].map((body) => [artifactKey(sha256Hex(body)), body]),
    );
    const text = JSON.stringify({
      schemaVersion: 1,
      baseUrl: 'https://example.test',
      release: sha256Hex(manifest),
      manifest: { sha256: sha256Hex(manifest), bytes: manifest.byteLength },
      artifacts: bodies.map((body, index) => ({
        file: `part-${index}.${sha256Hex(body)}.json`,
        sha256: sha256Hex(body),
        bytes: body.byteLength,
      })),
      media: [],
    });
    const fetchImpl = async (url) => {
      const key = url.slice('https://example.test/'.length);
      const body = objects.get(key);
      const digest = key.slice(2, 66);
      const sent = tampered.has(digest) ? Buffer.concat([body, Buffer.from(' ')]) : body;
      return { ok: true, status: 200, arrayBuffer: async () => sent };
    };
    const outcome = await syncContentCache({ pointerText: text, directory, fetchImpl }).then(
      () => 'ok',
      (error) => error,
    );
    if (tampered.size === 0) assert.equal(outcome, 'ok');
    else assert.match(outcome.message, /Falha de integridade/);
    const written = await readdir(join(directory, 'c')).catch(() => []);
    for (const name of written) {
      assert.doesNotMatch(name, /\.pending-/);
      const bytes = await readFile(join(directory, 'c', name));
      assert.equal(`${sha256Hex(bytes)}.json`, name);
    }
  }
});

test('I6 putImmutable only accepts keys named by the SHA-256 of their own body, before any request', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('nenhuma requisição deveria sair deste teste');
  });
  const rng = prng(SEED + 6);
  for (let run = 0; run < 200; run++) {
    const body = randomBytes(1 + rng.int(256));
    const digest = sha256Hex(body);
    const other = sha256Hex(Buffer.concat([body, Buffer.from([run & 255])]));
    for (const key of [
      artifactKey(digest),
      mediaKey(digest, 'png'),
      `raw/${digest}.bin`,
      `wiki/x/${digest}.json`,
    ])
      assert.doesNotThrow(() => assertContentAddressed(key, body), key);
    for (const key of [
      artifactKey(other),
      `c/${digest.slice(0, 63)}.json`,
      `c/${digest}x.json`,
      `c/${digest}..json`,
      `c/${digest}.JSON`,
      'pointer.json',
      `${digest}/pointer.json`,
    ])
      await assert.rejects(
        putImmutable(
          {},
          { key, body, contentType: 'application/json' },
          { dryRun: true, quiet: true },
        ),
        /Chave não endereçada/,
        key,
      );
  }
});

test('I7 pointer.json is the only key the publish path writes outside putImmutable', async () => {
  // Reviewed direct PUT sites: publish-r2 (pointer.json), putImmutable itself, and tools that do
  // not run in content:publish (drafts bucket, lifecycle config, raw recompression of equal bytes).
  const reviewed = {
    'scripts/content/r2-content.mjs': 1,
    'scripts/publish-r2.mjs': 1,
    'scripts/infra/backup-drafts.mjs': 1,
    'scripts/infra/raw-lifecycle.mjs': 1,
    'scripts/ingestion/compress-raw.mjs': 1,
    'scripts/wiki-extract.mjs': 1,
  };
  const found = {};
  const walk = async (directory) => {
    for (const entry of await readdir(join(projectRoot, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`;
      if (entry.isDirectory()) await walk(path);
      else if (entry.name.endsWith('.mjs') && !entry.name.endsWith('.spec.mjs')) {
        const text = await readFile(join(projectRoot, path), 'utf8');
        const count = text.match(/\br2\(\s*config\s*,\s*'PUT'/g)?.length ?? 0;
        if (count) found[path] = count;
      }
    }
  };
  await walk('scripts');
  assert.deepEqual(found, reviewed);
  const publish = await readFile(join(projectRoot, 'scripts/publish-r2.mjs'), 'utf8');
  assert.match(publish, /r2\(config, 'PUT', 'pointer\.json'/);
});

test('I8 every object in the local content cache matches the digest in its name', async (t) => {
  const directory = join(cacheDirectory, 'c');
  if (!existsSync(directory)) return t.skip('generated/content-cache ausente (rode content:fetch)');
  for (const name of await readdir(directory)) {
    assert.match(name, /^[a-f0-9]{64}\.json$/, name);
    const bytes = await readFile(join(directory, name));
    assert.equal(sha256Hex(bytes), name.slice(0, 64), name);
  }
});

// ---------------------------------------------------------------- knowledge graph

test('I9 the schema refuses any dangling reference planted in the real graph', () => {
  assert.equal(knowledgeGraphSchema.safeParse(graph).success, true);
  const rng = prng(SEED + 9);
  const atlasesWith = (key) => graph.atlases.filter((atlas) => atlas[key].length);
  const plant = [
    ['relations', 'toEntityId'],
    ['relations', 'fromEntityId'],
    ['claims', 'entityId'],
    ['citations', 'evidenceId'],
    ['evidences', 'sourceId'],
    ['reviews', 'claimId'],
  ];
  for (let run = 0; run < 8; run++) {
    const [collection, field] = plant[run % plant.length];
    const record = rng.pick(rng.pick(atlasesWith(collection))[collection]);
    const original = record[field];
    record[field] = `inexistente-${run}`;
    try {
      assert.equal(knowledgeGraphSchema.safeParse(graph).success, false, `${collection}.${field}`);
    } finally {
      record[field] = original;
    }
  }
  const relation = rng.pick(relations.filter((item) => item.evidenceIds.length));
  relation.evidenceIds.push('evidencia-inexistente');
  try {
    assert.equal(knowledgeGraphSchema.safeParse(graph).success, false);
  } finally {
    relation.evidenceIds.pop();
  }
});

test('I10 only editorially quarantined entries may lack documented connections', () => {
  ratchet(orphanEntities(graph), known.auditIsolatedEntities ?? [], 'verbetes sem ligações');
});

test('I11 developed_into is acyclic, and the cycle detector finds every planted cycle', () => {
  assert.deepEqual(findCycles(relationsOfType(graph, 'developed_into')), []);
  const rng = prng(SEED + 11);
  for (let run = 0; run < 200; run++) {
    const size = 2 + rng.int(30);
    const edges = [];
    for (let index = 0; index < size * 2; index++) {
      const a = rng.int(size);
      const b = rng.int(size);
      if (a < b) edges.push({ id: `e${index}`, from: `n${a}`, to: `n${b}` });
    }
    assert.deepEqual(findCycles(edges), [], `DAG ${run}`);
    const length = 2 + rng.int(Math.min(size, 6) - 1);
    const start = rng.int(size - length + 1);
    for (let step = 0; step < length - 1; step++)
      edges.push({ id: `c${step}`, from: `n${start + step}`, to: `n${start + step + 1}` });
    edges.push({ id: 'back', from: `n${start + length - 1}`, to: `n${start}` });
    assert.ok(findCycles(edges).length > 0, `ciclo plantado ${run}`);
  }
});

test('I12 every itinerary validates against the graph and the published readings', async () => {
  const readings = new Map(
    Object.entries(publishedIdeologies).map(([slug, entry]) => [
      slug,
      { listed: !entry?.unlisted },
    ]),
  );
  const directory = join(projectRoot, 'content/itineraries');
  const files = (await readdir(directory)).filter((name) => name.endsWith('.json'));
  assert.ok(files.length > 0);
  for (const file of files) {
    const checked = validateItinerary(JSON.parse(await readFile(join(directory, file), 'utf8')), {
      graph,
      readings,
    });
    assert.ok(checked.ok, `${file}: ${checked.errors?.join('; ')}`);
  }
});

/** Ratchet: known counterexamples may only shrink, and a fixed one must leave the list. */
function ratchet(current, allowed, label) {
  const added = current.filter((id) => !allowed.includes(id));
  const fixed = allowed.filter((id) => !current.includes(id));
  assert.deepEqual(added, [], `${label}: violação nova`);
  assert.deepEqual(fixed, [], `${label}: corrigida, remova de invariants-known-violations.json`);
}

test('C1 no two relations repeat (from, to, type) beyond the known counterexamples', () => {
  ratchet(duplicateRelations(graph), known.duplicateRelations, 'arestas duplicadas');
});

test('C2 influence is acyclic once the known counterexamples are set aside', () => {
  const allowed = new Set(known.influenceCycles);
  const rest = orientedInfluence(graph).filter((edge) => !allowed.has(edge.id));
  assert.deepEqual(findCycles(rest), []);
  const inCycles = new Set(findCycles(orientedInfluence(graph)).flat());
  ratchet([...inCycles], known.influenceCycles, 'ciclos de influência');
});

test('C3 an influence never starts after its target ended, beyond the known counterexamples', () => {
  ratchet(temporalInfluenceViolations(graph), known.temporalInfluence, 'influência anacrônica');
});

test('C4 wrote/authored join a person to a work, beyond the known counterexamples', () => {
  ratchet(authorshipKindViolations(graph), known.authorshipKinds, 'autoria');
});

// ---------------------------------------------------------------- translations and fallback

const catalogue = await readTranslationCatalogue();

test('I13 every translation names an existing pt-BR source, and every translated entity field exists in pt-BR', async () => {
  compileTranslationsDetailed(catalogue, graph);
  const byId = new Map(entities.map((entity) => [entity.id, entity]));
  for (const entry of catalogue.entries)
    for (const field of Object.keys(entry.text))
      assert.notEqual(byId.get(entry.entityId)[field], undefined, `${entry.entityId}.${field}`);
  const itineraries = [];
  for (const file of await readdir(join(projectRoot, 'content/itineraries')))
    if (file.endsWith('.json'))
      itineraries.push(
        JSON.parse(await readFile(join(projectRoot, 'content/itineraries', file), 'utf8')),
      );
  compileItineraryTranslationsDetailed(await readItineraryTranslations(), itineraries);
  compileReadingTranslationsDetailed(await readReadingTranslations(), await loadReadings());
});

async function loadReadings() {
  const readings = [];
  for (const [slug, entry] of Object.entries(publishedIdeologies)) {
    const load = async (path) => JSON.parse(await readFile(join(projectRoot, path), 'utf8'));
    readings.push({ slug, page: await load(entry.page), supplement: await load(entry.supplement) });
  }
  return readings;
}

/** Object key paths with array indices folded, for values that are not undefined. */
function keyPaths(value, prefix = '', into = new Set()) {
  if (Array.isArray(value)) value.forEach((item) => keyPaths(item, `${prefix}[]`, into));
  else if (value && typeof value === 'object')
    for (const [key, item] of Object.entries(value))
      if (item !== undefined) {
        into.add(`${prefix}.${key}`);
        keyPaths(item, `${prefix}.${key}`, into);
      }
  return into;
}
const missingPaths = (base, localized) => {
  const have = keyPaths(localized);
  return [...keyPaths(base)].filter((path) => !have.has(path));
};

test('I14 an entity always falls back to pt-BR: no approved current translation means the pt-BR record itself', () => {
  const rng = prng(SEED + 14);
  const byId = new Map(entities.map((entity) => [entity.id, entity]));
  const entries = catalogue.entries.filter((entry) => byId.has(entry.entityId));
  for (let run = 0; run < 400; run++) {
    const entry = rng.pick(entries);
    const entity = byId.get(entry.entityId);
    const variant = rng.pick([
      entry,
      { ...entry, review: { ...entry.review, status: 'pending' } },
      { ...entry, sourceRevision: `${entry.sourceRevision}-x` },
      { ...entry, entityId: 'outra' },
    ]);
    const requested = rng.pick(['en', 'pt-BR', 'fr', null]);
    const result = localizedEntity(entity, requested, [variant]);
    const applies =
      variant.entityId === entity.id &&
      variant.locale === requested &&
      variant.review.status === 'approved' &&
      variant.sourceRevision === entity.revision;
    if (!applies) assert.equal(result.entity, entity);
    assert.deepEqual(missingPaths(entity, result.entity), [], entity.id);
  }
});

test('I15 readings and itineraries keep every pt-BR field when translated, even partially', async () => {
  const rng = prng(SEED + 15);
  const readingTranslations = (await readReadingTranslations()).entries;
  const readings = new Map((await loadReadings()).map((item) => [item.slug, item]));
  const drop = (list) => list.filter(() => rng.next() < 0.6);
  for (const translation of readingTranslations) {
    const reading = readings.get(translation.slug);
    if (!reading) continue;
    const dossier = validateIdeologyDossier(reading.page, reading.supplement, graph);
    for (const variant of [
      translation,
      {
        ...translation,
        text: {
          ...translation.text,
          chapters: drop(translation.text.chapters).map((chapter) => ({
            ...chapter,
            blocks: drop(chapter.blocks),
          })),
        },
      },
    ])
      assert.deepEqual(
        missingPaths(dossier, localizeIdeologyDossier(dossier, variant)),
        [],
        translation.slug,
      );
  }
  const itineraryTranslations = (await readItineraryTranslations()).entries;
  for (const translation of itineraryTranslations) {
    const path = join(projectRoot, 'content/itineraries', `${translation.slug}.json`);
    const itinerary = JSON.parse(await readFile(path, 'utf8'));
    for (const variant of [
      translation,
      {
        ...translation,
        text: {
          ...translation.text,
          stops: drop(translation.text.stops),
          branches: drop(translation.text.branches),
          connections: drop(translation.text.connections),
        },
      },
    ])
      assert.deepEqual(
        missingPaths(itinerary, localizeItinerary(itinerary, variant)),
        [],
        translation.slug,
      );
    assert.equal(localizeItinerary(itinerary, null), itinerary);
  }
});
