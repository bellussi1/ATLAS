import './register-source-modules.mjs';
import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { formatJson, readSourceGraph, sha256, validateSourceGraph } from './source-graph.mjs';
import { buildExplorationLayout } from './exploration-layout.mjs';
import {
  compileItineraryTranslationsDetailed,
  compileReadingTranslationsDetailed,
  compileTranslationsDetailed,
  readItineraryTranslations,
  readReadingTranslations,
  readTranslationCatalogue,
} from './translations.mjs';
import { artifactKey, buildPointer, serializeLocalePointers } from './r2-content.mjs';
import { buildReadingPackage } from './reading-package.mjs';
import { auditReviewSeals } from './review-seals.mjs';

const { buildDiscoveryIndex } =
  await import('../../src/app/core/content/queries/discovery-index.ts');
const { buildKnowledgeNetwork, rankClaims } =
  await import('../../src/app/core/content/queries/knowledge-network.ts');
const { layoutNetwork } = await import('../../src/app/core/content/queries/network-layout.ts');
const { queryKnowledgeRelations } =
  await import('../../src/app/core/content/queries/knowledge-graph.ts');
const { graphGeometry, temporalAxis } =
  await import('../../src/app/features/ideologies/utils/visualization-geometry.ts');
const { publishedIdeologies } =
  await import('../../src/app/features/ideologies/data/published-ideologies.ts');
const { ideologyReadings } =
  await import('../../src/app/features/ideologies/data/ideology-readings.ts');
const { publicReadings } = await import('../../src/app/core/content/editorial/public-readings.ts');
const { validateIdeologyDossier } =
  await import('../../src/app/features/ideologies/models/ideology-page.schema.ts');
const { validateItinerary } =
  await import('../../src/app/features/itineraries/models/itinerary.schema.ts');
const {
  contentBundleSchema,
  contentManifestSchema,
  networkBundleSchema,
  readingBundleSchema,
  networkGraphSchema,
  searchIndexSchema,
  adjacencySchema,
  layoutsSchema,
} = await import('../../src/app/core/content/models/content-artifacts.ts');
const { localeEntitiesPackSchema, localeItinerariesPackSchema, localeReadingPackSchema } =
  await import('../../src/app/core/content/models/content-translation.ts');
const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
const homeStatsPath = join(projectRoot, 'generated/home-stats.json');
const defaultStaleQueuePath = join(projectRoot, 'generated/translation-stale-queue.json');

/** Short copy for the home reading selector; new readings fall back to the public summary. */
const readingTaglines = {
  marxismo: 'Trabalho, valor e divergências',
  liberalismo: 'Liberdade, propriedade e mercado',
  'social-democracia': 'Reforma, Estado e bem-estar',
  anarquismo: 'Autoridade, autonomia e apoio mútuo',
  nazismo: 'Racismo de Estado, totalitarismo e Segunda Guerra',
  stalinismo: 'Partido único, industrialização forçada e expurgos',
  trabalhismo: 'Estado social, sindicatos e legislação trabalhista no Brasil',
};
const readingSeeds = { marxismo: 11, liberalismo: 23, 'social-democracia': 41, anarquismo: 53 };
const readingStatusLabels = {
  rascunho: 'Rascunho com fontes · revisão pendente',
  'com-fontes': 'Com fontes · revisão pendente',
  revisado: 'Revisão registrada',
};

/** A short passage already published in the reading, taken from its first content chapter. */
function readingExcerpt(page) {
  for (const chapter of page.chapters) {
    if (['introducao', 'fontes', 'conexoes'].includes(chapter.id)) continue;
    for (const block of chapter.blocks) {
      if (block.type === 'explorations' && block.items?.length) {
        const item = block.items[0];
        if (item.summary) return { heading: chapter.title, paragraph: item.summary };
      }
      if (block.type === 'entities') {
        const note = Object.values(block.notes ?? {})[0];
        if (note) return { heading: chapter.title, paragraph: note };
      }
    }
    const paragraph = (chapter.narrative ?? []).find(
      (value) => typeof value === 'string' && value.length >= 40,
    );
    if (paragraph) return { heading: chapter.title, paragraph };
  }
  return { heading: page.chapters[0]?.title ?? 'Leitura', paragraph: page.summary };
}

/** Counts and reading cards compiled into the home page; no content request at runtime. */
function homeStats(graph, network, readings) {
  const entities = graph.atlases.flatMap((atlas) => atlas.entities);
  const relations = graph.atlases.flatMap((atlas) => atlas.relations);
  const discovery = new Set(['encyclopedic-link', 'editorial-link', 'related_to']);
  const sources = new Set(graph.atlases.flatMap((atlas) => atlas.sources.map((s) => s.id)));
  // Unlisted readings are compiled and reachable by direct URL, but do not change the curated
  // four-reading home, search index or counts.
  const listed = readings.filter(({ slug }) => !publishedIdeologies[slug]?.unlisted);
  const cards = listed.map(({ slug, page }) => {
    const registry = ideologyReadings.find((reading) => reading.slug === slug);
    const publicEntry = publicReadings.find((reading) => reading.slug === slug);
    const status = page.review?.status ?? 'rascunho';
    const minutes = page.chapters.reduce((sum, ch) => sum + (ch.minutes ?? 0), 0);
    const completeChapters = page.chapters.filter(
      (ch) =>
        ch.coverage !== 'pending' &&
        ((ch.narrative?.length ?? 0) > 0 || (ch.blocks?.length ?? 0) > 0),
    ).length;
    return {
      slug,
      title: page.title,
      kind: page.kicker ?? 'Ideologia política',
      tagline: readingTaglines[slug] ?? publicEntry?.summary ?? page.kicker,
      summary: page.summary,
      statusLabel: readingStatusLabels[status] ?? 'Revisão pendente',
      minutes,
      chapters: page.chapters.length,
      completeChapters,
      palette: registry?.palette ?? 'atlas',
      seed:
        readingSeeds[slug] ?? [...slug].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 9973,
      excerpt: readingExcerpt(page),
    };
  });
  return {
    updatedAt: graph.updatedAt,
    counts: {
      verbetes:
        graph.atlases.find((atlas) => atlas.id === 'atlas-verbetes-citados')?.entities.length ?? 0,
      entities: entities.length,
      relations: relations.length,
      documentedRelations: relations.filter((relation) => !discovery.has(relation.type)).length,
      dated: entities.filter((entity) => entity.temporalExtent).length,
      sources: sources.size,
      nodes: network.nodes.length,
      links: network.edges.length,
      readings: listed.length,
      chapters: listed.reduce((sum, { page }) => sum + page.chapters.length, 0),
    },
    readings: cards,
  };
}

async function atomicFile(path, body) {
  const pending = `${path}.pending-${randomUUID()}`;
  try {
    await writeFile(pending, body, { flag: 'wx' });
    await rename(pending, path);
  } finally {
    await unlink(pending).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }
}

export async function buildContent({
  graph: input,
  outputDirectory = join(projectRoot, 'generated/content'),
  fixture = false,
  translationCatalogue,
  itineraryTranslations,
  readingTranslations,
  staleQueuePath,
} = {}) {
  const graph = validateSourceGraph(input ?? (await readSourceGraph()));
  const compiledTranslations = compileTranslationsDetailed(
    translationCatalogue ?? (await readTranslationCatalogue()),
    graph,
  );
  const translations = compiledTranslations.approved;
  const resolvedStaleQueuePath =
    staleQueuePath ??
    (resolve(outputDirectory) === resolve(join(projectRoot, 'generated/content'))
      ? defaultStaleQueuePath
      : null);
  const entities = graph.atlases.flatMap((atlas) => atlas.entities);
  const readingTexts = {};
  const adjacency = adjacencySchema.parse(
    Object.fromEntries(
      entities.map((entity) => [entity.id, queryKnowledgeRelations(graph, entity.id)]),
    ),
  );
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const network = buildKnowledgeNetwork(graph);
  const networkGraph = networkGraphSchema.parse({
    id: graph.id,
    version: graph.version,
    updatedAt: graph.updatedAt,
    atlases: graph.atlases.map((atlas) => ({
      id: atlas.id,
      title: atlas.title,
      entities: atlas.entities.map((entity) => ({
        id: entity.id,
        slug: entity.slug,
        title: entity.title,
        kind: entity.kind,
        placeType: entity.placeType,
        placeCategory: entity.placeCategory,
        scope: entity.scope,
        summary: entity.summary,
        temporalExtent: entity.temporalExtent,
        editorialStatus: entity.editorialStatus,
        discoveryMetadata: entity.discoveryMetadata
          ? { description: entity.discoveryMetadata.description }
          : undefined,
        ...(entity.kind === 'place'
          ? {
              coordinates: entity.coordinates,
              isoAlpha2: entity.isoAlpha2,
              isoNumeric: entity.isoNumeric,
              countryProfile: entity.countryProfile
                ? {
                    officialName: entity.countryProfile.officialName,
                    territorialScope: entity.countryProfile.territorialScope,
                    identityNote: entity.countryProfile.identityNote,
                  }
                : undefined,
              regimeProfile: entity.regimeProfile
                ? {
                    countryIds: entity.regimeProfile.countryIds,
                    periodNote: entity.regimeProfile.periodNote,
                    classifications: entity.regimeProfile.classifications.map((c) => ({
                      label: c.label,
                      attribution: c.attribution,
                      edition: c.edition,
                      limits: c.limits,
                    })),
                  }
                : undefined,
            }
          : {}),
      })),
      claims: [...new Set(atlas.claims.map((claim) => claim.entityId))].flatMap((entityId) =>
        rankClaims(
          atlas.claims
            .filter((claim) => claim.entityId === entityId)
            .map((claim) => ({
              id: claim.id,
              entityId: claim.entityId,
              text: claim.text,
              classification: claim.classification,
              editorialStatus: claim.editorialStatus,
            })),
        ).slice(0, 3),
      ),
      assetLicenses: atlas.assetLicenses,
      relations: atlas.relations,
    })),
  });
  const networkLayout = layoutNetwork(network.nodes, network.edges);
  const layouts = {
    network: { ...networkLayout, positions: Object.fromEntries(networkLayout.positions) },
    exploration: buildExplorationLayout(graph),
    atlases: {
      center: { x: 460, y: 286 },
      order: Object.fromEntries(entities.map((entity, index) => [entity.id, index])),
      slots: entities.slice(1).map((_, position) => {
        const angle = -Math.PI / 2 + position * goldenAngle;
        return { x: 460 + Math.cos(angle) * 350, y: 286 + Math.sin(angle) * 205 };
      }),
    },
    editorial: {},
  };
  const readings = [];
  for (const [slug, source] of Object.entries(publishedIdeologies)) {
    const load = async (path) => JSON.parse(await readFile(join(projectRoot, path), 'utf8'));
    const page = await load(source.page);
    const supplement = await load(source.supplement);
    let dossier;
    try {
      dossier = validateIdeologyDossier(page, supplement, graph);
    } catch (error) {
      throw new Error(`Leitura ${slug}: ${error.message}`);
    }
    readings.push({ slug, page, supplement });
    const text = (value) =>
      typeof value === 'string'
        ? value
        : value && typeof value === 'object'
          ? Object.values(value).map(text).join(' ')
          : '';
    readingTexts[slug] = text(dossier.page);
    const geometry = { graphs: {}, timelines: {} };
    for (const chapter of dossier.page.chapters) {
      chapter.blocks.forEach((block, index) => {
        const key = `${chapter.id}-${index}`;
        if (block.type === 'graph')
          geometry.graphs[key] = graphGeometry(
            dossier.supplement.edges.filter((edge) => block.edgeIds.includes(edge.id)),
          );
        if (block.type === 'timeline') {
          const dated = block.entityIds.flatMap((id) => {
            const entity = entities.find((entity) => entity.id === id);
            const year = entity?.temporalExtent?.startYear;
            return year == null ? [] : [{ id, year }];
          });
          const axis = temporalAxis(dated.map((entry) => entry.year));
          geometry.timelines[key] = axis
            ? {
                ticks: axis.ticks,
                markers: dated.map((entry, i) => ({ ...entry, x: axis.positions[i] })),
              }
            : null;
        }
      });
    }
    layouts.editorial[slug] = geometry;
  }
  layoutsSchema.parse(layouts);
  const sealIssues = auditReviewSeals({
    graph,
    translations,
    readings: readings.map((reading) => reading.page),
  });
  if (sealIssues.length) throw new Error(`Selos de revisão: ${sealIssues.join('; ')}`);
  // The home carries a compiled snapshot of the release: no content request on the first screen.
  if (resolve(outputDirectory) === resolve(join(projectRoot, 'generated/content'))) {
    await mkdir(join(projectRoot, 'generated'), { recursive: true });
    await writeFile(
      homeStatsPath,
      `${JSON.stringify(homeStats(graph, network, readings), null, 2)}\n`,
    );
  }
  // Readings and records keep 0 bytes of non-default translations; English packs travel separately on demand.
  const search = searchIndexSchema.parse(buildDiscoveryIndex(graph, readingTexts, []));
  const assets = [];
  const asset = async (name, value) => {
    const bytes = `${JSON.stringify(value)}\n`;
    const hash = sha256(bytes);
    const resource = {
      file: `${name}.${hash}.json`,
      sha256: hash,
      bytes: Buffer.byteLength(bytes),
    };
    assets.push({ ...resource, body: bytes });
    return resource;
  };
  const collections = [];
  for (const atlas of graph.atlases)
    collections.push({ id: atlas.id, ...(await asset(atlas.id, atlas)) });
  const ideologies = [];
  for (const { slug, page, supplement } of readings)
    ideologies.push({ id: slug, ...(await asset(`ideology-${slug}`, { page, supplement })) });

  const itineraryFiles = (await readdir(join(projectRoot, 'content/itineraries')).catch(() => []))
    .filter((name) => name.endsWith('.json'))
    .sort();
  const readingStatusMap = new Map(
    Object.entries(publishedIdeologies).map(([slug, entry]) => [
      slug,
      { listed: !entry?.unlisted },
    ]),
  );
  const parsedItineraries = [];
  const verifiedItineraries = [];
  for (const file of itineraryFiles) {
    const raw = JSON.parse(await readFile(join(projectRoot, 'content/itineraries', file), 'utf8'));
    const checked = validateItinerary(raw, { graph, readings: readingStatusMap });
    if (!checked.ok) {
      throw new Error(`Itinerário inválido (${file}): ${checked.errors.join('; ')}`);
    }
    parsedItineraries.push(checked.value);
    if (checked.value.status === 'verified' || checked.value.status === 'reviewed-ai')
      verifiedItineraries.push(checked.value);
  }
  const verifiedItinerarySlugs = new Set(verifiedItineraries.map((item) => item.slug));
  const compiledItineraries = compileItineraryTranslationsDetailed(
    itineraryTranslations ?? (await readItineraryTranslations()),
    parsedItineraries,
  );
  const compiledReadings = compileReadingTranslationsDetailed(
    readingTranslations ?? (await readReadingTranslations()),
    readings,
  );
  const domainSealIssues = auditReviewSeals({
    translations: [...compiledItineraries.approved, ...compiledReadings.approved],
  });
  if (domainSealIssues.length) {
    throw new Error(`Selos de revisão: ${domainSealIssues.join('; ')}`);
  }
  const itineraryResources = [];
  for (const itinerary of verifiedItineraries) {
    itineraryResources.push({
      id: itinerary.id,
      slug: itinerary.slug,
      ...(await asset(`itinerary-${itinerary.slug}`, itinerary)),
    });
  }

  const graphDocument = { id: graph.id, version: graph.version, updatedAt: graph.updatedAt };
  // The app reads only `layouts.network` at runtime; the other layouts stay in layouts.<hash>.json.
  const runtimeLayouts = { network: layouts.network };
  const bundle = contentBundleSchema.parse({
    graph: { ...graphDocument, atlases: graph.atlases },
    search,
    adjacency,
    layouts: runtimeLayouts,
    ideologies: Object.fromEntries(
      readings.map(({ slug, page, supplement }) => [slug, { page, supplement }]),
    ),
    ...(verifiedItineraries.length
      ? {
          itineraries: Object.fromEntries(
            verifiedItineraries.map((itinerary) => [itinerary.slug, itinerary]),
          ),
        }
      : {}),
  });
  const networkBundle = networkBundleSchema.parse({ graph: networkGraph, layouts: runtimeLayouts });
  // Readings and records never run the explorer's full-text search or read backlinks; those two
  // fields are most of the index (about 10 of 12 MB), so the lean bundle blanks them.
  const leanSearch = search.map((entry) => ({ ...entry, searchText: '', backlinks: [] }));
  const readingBundle = readingBundleSchema.parse({
    ...bundle,
    search: leanSearch,
  });
  const readingPackages = {};
  for (const { slug, page, supplement } of readings) {
    const pkg = readingBundleSchema.parse(
      buildReadingPackage({
        slug,
        page,
        supplement,
        graph: bundle.graph,
        leanSearch,
        adjacency,
        layouts: runtimeLayouts,
      }),
    );
    readingPackages[slug] = await asset(`reading-package-${slug}`, pkg);
  }
  const locales = {};
  const localePackValues = {};
  const enLocale = {};
  const enLocaleValues = {};
  const enEntries = translations
    .filter((entry) => entry.locale === 'en')
    .sort((a, b) => a.entityId.localeCompare(b.entityId));
  if (enEntries.length) {
    const enEntitiesPack = localeEntitiesPackSchema.parse({
      schemaVersion: 1,
      locale: 'en',
      domain: 'entities',
      entries: Object.fromEntries(enEntries.map((entry) => [entry.entityId, entry])),
    });
    enLocale.entities = await asset('locale-en-entities', enEntitiesPack);
    enLocaleValues.entities = enEntitiesPack;

    const atlasByEntityId = new Map();
    for (const atlas of graph.atlases) {
      for (const entity of atlas.entities) {
        if (!atlasByEntityId.has(entity.id)) atlasByEntityId.set(entity.id, atlas.id);
      }
    }
    const enShards = new Map();
    for (const entry of enEntries) {
      const atlasId = atlasByEntityId.get(entry.entityId);
      if (!atlasId) throw new Error(`Entidade traduzida sem coleção de origem: ${entry.entityId}`);
      const shardEntries = enShards.get(atlasId);
      if (shardEntries) shardEntries.push(entry);
      else enShards.set(atlasId, [entry]);
    }
    enLocale.entityShards = {};
    enLocaleValues.entityShards = {};
    for (const atlasId of [...enShards.keys()].sort((a, b) => a.localeCompare(b))) {
      const shardPack = localeEntitiesPackSchema.parse({
        schemaVersion: 1,
        locale: 'en',
        domain: 'entities',
        entries: Object.fromEntries(enShards.get(atlasId).map((entry) => [entry.entityId, entry])),
      });
      enLocale.entityShards[atlasId] = await asset(`locale-en-entity-shard-${atlasId}`, shardPack);
      enLocaleValues.entityShards[atlasId] = shardPack;
    }
  }
  const enItineraries = compiledItineraries.approved
    .filter((entry) => entry.locale === 'en' && verifiedItinerarySlugs.has(entry.slug))
    .sort((a, b) => a.slug.localeCompare(b.slug));
  if (enItineraries.length) {
    const enItinerariesPack = localeItinerariesPackSchema.parse({
      schemaVersion: 1,
      locale: 'en',
      domain: 'itineraries',
      entries: Object.fromEntries(enItineraries.map((entry) => [entry.slug, entry])),
    });
    enLocale.itineraries = await asset('locale-en-itineraries', enItinerariesPack);
    enLocaleValues.itineraries = enItinerariesPack;
  }
  const enReadings = compiledReadings.approved
    .filter((entry) => entry.locale === 'en')
    .sort((a, b) => a.slug.localeCompare(b.slug));
  if (enReadings.length) {
    enLocale.readings = {};
    enLocaleValues.readings = {};
    for (const entry of enReadings) {
      const pack = localeReadingPackSchema.parse({
        schemaVersion: 1,
        locale: 'en',
        domain: 'readings',
        slug: entry.slug,
        entry,
      });
      enLocale.readings[entry.slug] = await asset(`locale-en-reading-${entry.slug}`, pack);
      enLocaleValues.readings[entry.slug] = pack;
    }
  }
  if (Object.keys(enLocale).length) {
    locales.en = enLocale;
    localePackValues.en = enLocaleValues;
  }
  const resources = {
    schemaVersion: 1,
    graph: graphDocument,
    collections,
    ideologies,
    ...(itineraryResources.length ? { itineraries: itineraryResources } : {}),
    network: await asset('network', networkGraph),
    networkBundle: await asset('network-bundle', networkBundle),
    bundle: await asset('bundle', bundle),
    readingBundle: await asset('reading-bundle', readingBundle),
    ...(Object.keys(readingPackages).length ? { readingPackages } : {}),
    ...(Object.keys(locales).length ? { locales } : {}),
    search: await asset('search', search),
    adjacency: await asset('adjacency', adjacency),
    layouts: await asset('layouts', layouts),
  };
  const manifest = contentManifestSchema.parse({
    ...resources,
    release: sha256(JSON.stringify(resources)),
  });
  await mkdir(outputDirectory, { recursive: true });
  const BATCH_SIZE = 16;
  for (let i = 0; i < assets.length; i += BATCH_SIZE) {
    await Promise.all(
      assets
        .slice(i, i + BATCH_SIZE)
        .map((resource) => atomicFile(join(outputDirectory, resource.file), resource.body)),
    );
  }
  await atomicFile(join(outputDirectory, 'manifest.json'), await formatJson(manifest));
  if (resolvedStaleQueuePath) {
    const totalPending =
      compiledTranslations.pending.length +
      compiledItineraries.pending.length +
      compiledReadings.pending.length;
    const staleItems = [
      ...compiledTranslations.stale,
      ...compiledItineraries.stale,
      ...compiledReadings.stale,
    ];
    await atomicFile(
      resolvedStaleQueuePath,
      `${JSON.stringify(
        {
          schemaVersion: 1,
          totalPending,
          totalStale: staleItems.length,
          items: staleItems,
        },
        null,
        2,
      )}\n`,
    );
  }
  if (fixture) {
    // The fixture keeps the pre-bundle path small for unit/e2e tests while including all compiled
    // collections, readings (even unlisted ones) and itineraries referenced in the manifest.
    const fixtureAssets = assets.filter(
      ({ file }) =>
        !file.startsWith('bundle.') &&
        !file.startsWith('network-bundle.') &&
        !file.startsWith('reading-bundle.') &&
        !file.startsWith('reading-package-'),
    );
    const manifestBody = `${JSON.stringify(manifest)}\n`;
    const pointer = buildPointer({
      baseUrl: 'https://fixture.invalid',
      release: manifest.release,
      manifest: { sha256: sha256(manifestBody), bytes: Buffer.byteLength(manifestBody) },
      locales: serializeLocalePointers(locales),
      artifacts: fixtureAssets.map(({ file, sha256: digest, bytes }) => ({
        file,
        sha256: digest,
        bytes,
      })),
      media: [],
      bundle: null,
      networkBundle: null,
      readingBundle: null,
    });
    await mkdir(join(projectRoot, 'generated/testing'), { recursive: true });
    await atomicFile(
      join(projectRoot, 'generated/testing/content-fixture.json'),
      `${JSON.stringify({
        graph,
        search,
        adjacency,
        layouts,
        ...(Object.keys(localePackValues).length ? { locales: localePackValues } : {}),
        manifest,
        assets: {
          'pointer.json': JSON.stringify(pointer),
          [artifactKey(sha256(manifestBody))]: manifestBody,
          ...Object.fromEntries(
            fixtureAssets.map((resource) => [artifactKey(resource.sha256), resource.body]),
          ),
        },
      })}\n`,
    );
  }
  return manifest;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  // Direct run always rebuilds; `content:build` goes through build-content-cli.mjs (sha256 cache).
  const manifest = await buildContent({ fixture: true });
  console.log(
    `Conteúdo compilado: ${manifest.collections.length} coleções; release ${manifest.release}`,
  );
}
