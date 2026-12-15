#!/usr/bin/env node
/**
 * Gera as ligações entre leituras, fichas do acervo e itinerários a partir do conteúdo versionado,
 * sem texto inventado: toda conexão derivada aponta para uma relação documentada do grafo ou para
 * o capítulo em que uma leitura trata do tema da outra.
 *
 * Saídas (versionadas, regeneradas por `npm run content:links`):
 * - src/app/core/content/editorial/reading-links.generated.ts: nó-raiz de cada leitura, leituras
 *   que tratam de cada ficha e leituras que cada itinerário percorre.
 * - src/app/features/ideologies/data/reading-connections.generated.ts: até três conexões extras
 *   por leitura, além das curadas em ideology-readings.ts.
 *
 * Uso: node scripts/content/build-reading-links.mjs [--check]
 */
import './register-source-modules.mjs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { readSourceGraph } from './source-graph.mjs';
import { authorshipKindViolations, temporalInfluenceViolations } from './graph-invariants.mjs';
import { readingCandidates, continuityQuestion } from './reading-candidates.mjs';

const { readingRegistry, isUnlistedReading } =
  await import('../../src/app/core/content/editorial/public-readings.ts');
const { ideologyReadings } =
  await import('../../src/app/features/ideologies/data/ideology-readings.ts');

const root = new URL('../../', import.meta.url);
const pagesDir = new URL('content/ideologies/', root);
const itinerariesDir = new URL('content/itineraries/', root);
const coreOut = fileURLToPath(
  new URL('src/app/core/content/editorial/reading-links.generated.ts', root),
);
const featureOut = fileURLToPath(
  new URL('src/app/features/ideologies/data/reading-connections.generated.ts', root),
);
const check = process.argv.includes('--check');

const DERIVED_PER_READING = 3;
const RELATION_BY_GRAPH_TYPE = {
  reacted_against: 'divergencia',
  influenced: 'continuidade',
  influenced_by: 'continuidade',
  influence: 'continuidade',
  developed_into: 'continuidade',
  event_influenced_ideology: 'continuidade',
};
/** Navigation links between Wikipedia pages are not historiographical relations. */
const WEAK_TYPES = new Set(['encyclopedic-link', 'editorial-link', 'related_to']);

const QUESTIONS = {
  divergencia: (source, target) => `Em que ponto ${target} e ${source} se separam?`,
  aprofundamento: (source, target) =>
    `Que contexto ${target} acrescenta ao que se leu em ${source}?`,
};

const registryTitle = new Map(readingRegistry.map((entry) => [entry.slug, entry.title]));
const curated = new Map(ideologyReadings.map((reading) => [reading.slug, reading]));

// ── Readings: root entity and every entity a chapter brings into view ──────────────────────────
const readings = [];
for (const entry of await readdir(pagesDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  let page;
  try {
    page = JSON.parse(await readFile(new URL(`${entry.name}/page.json`, pagesDir), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') continue;
    throw error;
  }
  if (!registryTitle.has(page.slug)) continue;
  let rootEntityId = null;
  const mentions = new Map();
  for (const chapter of page.chapters ?? []) {
    for (const block of chapter.blocks ?? []) {
      const ids = [
        ...(block.type === 'atlas' ? [block.rootEntityId] : []),
        ...(Array.isArray(block.entityIds) ? block.entityIds : []),
        ...(typeof block.entityId === 'string' ? [block.entityId] : []),
      ];
      if (block.type === 'atlas' && !rootEntityId) rootEntityId = block.rootEntityId;
      for (const id of ids) if (!mentions.has(id)) mentions.set(id, chapter.title);
    }
  }
  readings.push({ slug: page.slug, title: registryTitle.get(page.slug), rootEntityId, mentions });
}
readings.sort((a, b) => a.slug.localeCompare(b.slug, 'pt-BR'));

// ── Knowledge graph ────────────────────────────────────────────────────────────────────────────
const graph = await readSourceGraph();
const flagged = new Set([
  ...authorshipKindViolations(graph),
  ...temporalInfluenceViolations(graph),
]);
const entityTitle = new Map();
const relationByPair = new Map();
for (const atlas of Object.values(graph.atlases)) {
  for (const entity of atlas.entities ?? []) entityTitle.set(entity.id, entity.title);
  for (const relation of atlas.relations ?? []) {
    if (flagged.has(relation.id) || !relation.evidenceIds?.length || WEAK_TYPES.has(relation.type))
      continue;
    const key = [relation.fromEntityId, relation.toEntityId].sort().join('|');
    if (!relationByPair.has(key)) relationByPair.set(key, relation);
  }
}

const listed = readings.filter((reading) => !isUnlistedReading(reading.slug));
const rootOwner = new Map(
  listed.filter((reading) => reading.rootEntityId).map((r) => [r.rootEntityId, r.slug]),
);

// ── Derived connections between readings ───────────────────────────────────────────────────────
const inbound = new Map(listed.map((reading) => [reading.slug, 0]));
for (const reading of curated.values())
  for (const connection of reading.connections)
    if (inbound.has(connection.slug))
      inbound.set(connection.slug, inbound.get(connection.slug) + 1);

function evidenceFor(source, target) {
  const options = [];
  if (source.rootEntityId && target.rootEntityId) {
    const relation = relationByPair.get(
      [source.rootEntityId, target.rootEntityId].sort().join('|'),
    );
    if (relation) {
      const from = entityTitle.get(relation.fromEntityId);
      const to = entityTitle.get(relation.toEntityId);
      if (from && to && relation.label)
        options.push({
          score: 3,
          relation: RELATION_BY_GRAPH_TYPE[relation.type] ?? 'aprofundamento',
          question:
            RELATION_BY_GRAPH_TYPE[relation.type] === 'continuidade'
              ? continuityQuestion(relation, from, to)
              : undefined,
          reason: `${from} ${relation.label} ${to}.`,
        });
    }
  }
  const chapter = target.rootEntityId && source.mentions.get(target.rootEntityId);
  if (chapter)
    options.push({
      score: 2,
      relation: 'aprofundamento',
      reason: `A leitura de ${source.title} trata de ${target.title} no capítulo “${chapter}”.`,
    });
  const back = source.rootEntityId && target.mentions.get(source.rootEntityId);
  if (back)
    options.push({
      score: 1,
      relation: 'aprofundamento',
      reason: `A leitura de ${target.title} retoma ${source.title} no capítulo “${back}”.`,
    });
  if (!options.length) return null;
  options.sort((a, b) => b.score - a.score);
  return { ...options[0], score: options.reduce((sum, option) => sum + option.score, 0) };
}

const derived = {};
const neighbours = readingCandidates(listed, relationByPair.values());
for (const source of listed) {
  const taken = new Set([
    source.slug,
    ...(curated.get(source.slug)?.connections ?? []).map((c) => c.slug),
  ]);
  const candidates = [];
  for (const target of neighbours.get(source)) {
    if (taken.has(target.slug)) continue;
    const evidence = evidenceFor(source, target);
    if (!evidence) continue;
    const scarcity = inbound.get(target.slug) === 0 ? 1.5 : inbound.get(target.slug) < 3 ? 0.5 : 0;
    candidates.push({ target, evidence, score: evidence.score + scarcity });
  }
  candidates.sort((a, b) => b.score - a.score || a.target.slug.localeCompare(b.target.slug));
  const chosen = candidates.slice(0, DERIVED_PER_READING);
  if (!chosen.length) continue;
  derived[source.slug] = chosen.map(({ target, evidence }) => {
    inbound.set(target.slug, inbound.get(target.slug) + 1);
    return {
      slug: target.slug,
      relation: evidence.relation,
      question: evidence.question ?? QUESTIONS[evidence.relation](source.title, target.title),
      reason: evidence.reason,
    };
  });
}

// ── Entities and itineraries ───────────────────────────────────────────────────────────────────
const readingsByEntity = {};
for (const reading of readings) {
  for (const id of reading.mentions.keys()) {
    if (!entityTitle.has(id)) continue;
    (readingsByEntity[id] ??= []).push(reading.slug);
  }
}
for (const [id, slugs] of Object.entries(readingsByEntity)) {
  const owner = rootOwner.get(id);
  slugs.sort((a, b) => (a === owner ? -1 : b === owner ? 1 : a.localeCompare(b, 'pt-BR')));
}

const KIND_LABELS = {
  historico: 'Itinerário histórico',
  comparativo: 'Itinerário comparativo',
  conceitual: 'Itinerário conceitual',
  institucional: 'Itinerário institucional',
};
const itineraries = [];
for (const entry of await readdir(itinerariesDir, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
  const item = JSON.parse(await readFile(new URL(entry.name, itinerariesDir), 'utf8'));
  const nodes = [...(item.stops ?? []), ...(item.branches ?? [])];
  const readingSlugs = [
    ...new Set(
      nodes
        .map((node) => node.destination)
        .filter((destination) => destination?.type === 'leitura')
        .map((destination) => destination.slug),
    ),
  ];
  if (!readingSlugs.length) continue;
  itineraries.push({
    slug: item.slug,
    title: item.title,
    kindLabel: KIND_LABELS[item.kind] ?? 'Itinerário',
    readingSlugs,
  });
}
itineraries.sort((a, b) => a.slug.localeCompare(b.slug, 'pt-BR'));

const rootNodes = Object.fromEntries(
  readings.filter((reading) => reading.rootEntityId).map((r) => [r.slug, r.rootEntityId]),
);
const titles = Object.fromEntries(readings.map((reading) => [reading.slug, reading.title]));

const banner = `// Gerado por scripts/content/build-reading-links.mjs. Não editar à mão: rode \`npm run content:links\`.\n`;
const coreSource = `${banner}
export interface GeneratedItineraryLink {
  readonly slug: string;
  readonly title: string;
  readonly kindLabel: string;
  readonly readingSlugs: readonly string[];
}

/** Title of every compiled reading, by slug. */
export const READING_TITLES: Readonly<Record<string, string>> = ${JSON.stringify(titles)};

/** Entity that roots the network chapter of each reading. */
export const READING_ROOT_NODES: Readonly<Record<string, string>> = ${JSON.stringify(rootNodes)};

/** Readings whose chapters bring each record into view; the reading rooted at it comes first. */
export const READINGS_BY_ENTITY: Readonly<Record<string, readonly string[]>> = ${JSON.stringify(readingsByEntity)};

/** Itineraries with at least one stop or branch that opens a reading. */
export const ITINERARY_LINKS: readonly GeneratedItineraryLink[] = ${JSON.stringify(itineraries)};
`;
const featureSource = `${banner}
export interface DerivedReadingConnection {
  readonly slug: string;
  readonly relation: 'contraste' | 'continuidade' | 'divergencia' | 'aprofundamento';
  readonly question: string;
  /** Documented relation of the graph, or the chapter where one reading treats the other. */
  readonly reason: string;
}

/** Connections derived from the graph and the chapters, added after the curated ones. */
export const DERIVED_READING_CONNECTIONS: Readonly<
  Record<string, readonly DerivedReadingConnection[]>
> = ${JSON.stringify(derived)};
`;

const outputs = [
  [coreOut, coreSource],
  [featureOut, featureSource],
];
const prettier = await import('prettier');
let stale = false;
for (const [file, source] of outputs) {
  const config = (await prettier.resolveConfig(file)) ?? {};
  const formatted = await prettier.format(source, { ...config, filepath: file });
  const current = await readFile(file, 'utf8').catch(() => '');
  if (current === formatted) continue;
  stale = true;
  if (!check) await writeFile(file, formatted);
}

const finalZero = [...inbound.values()].filter((count) => count === 0).length;
console.log(
  `Leituras: ${readings.length} (${listed.length} listadas); com conexões derivadas: ${Object.keys(derived).length}; sem nenhuma entrada: ${finalZero}`,
);
console.log(
  `Fichas ligadas a leituras: ${Object.keys(readingsByEntity).length}; itinerários com leituras: ${itineraries.length}`,
);
if (check && stale) {
  console.error('Ligações de leituras desatualizadas: rode `npm run content:links`.');
  process.exit(1);
}
