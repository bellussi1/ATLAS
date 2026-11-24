import { editorialStatusLabels as statusLabels } from '@core/content/editorial/editorial-status';
import { publicReadings } from '@core/content/editorial/public-readings';
import type {
  Atlas,
  Claim,
  Entity,
  KnowledgeGraph,
  Scope,
  Source,
} from '@core/content/models/content-schema';
import type {
  ContentTranslation,
  LocaleEntitiesPack,
} from '@core/content/models/content-translation';
import { readingPath } from '@core/routing/reading-routes';

import { catalogueUrl } from './explorer-catalogues';

export interface DiscoveryBacklink {
  id: string;
  path: string;
  title: string;
  label: string;
  context: string;
  relationType: string;
}

export interface DiscoveryIndexEntry {
  sourceLocale?: string;
  translations?: ContentTranslation[];
  id: string;
  title: string;
  summary: string;
  aliases: string[];
  kind: string;
  kindLabel: string;
  state: string;
  stateLabel: string;
  scope: Scope;
  path: string;
  fragment?: string;
  context: string;
  backlinks: DiscoveryBacklink[];
  searchText: string;
}

export interface DiscoveryIndexFilter {
  query?: string;
  kind?: string;
  state?: string;
}

const kindLabels: Record<string, string> = {
  pessoa: 'Pessoa',
  person: 'Pessoa',
  ideology: 'Ideologia',
  evento: 'Evento',
  event: 'Evento',
  work: 'Obra',
  concept: 'Conceito',
  artigo: 'Artigo',
  fonte: 'Fonte',
  source: 'Fonte',
  institution: 'Instituição',
  place: 'Lugar',
  party: 'Partido',
  government: 'Governo',
  policy: 'Política pública',
  'historical-polity': 'Formação política histórica',
  article: 'Artigo',
  country: 'País',
  regime: 'Regime',
  city: 'Cidade',
  state: 'Estado',
  region: 'Região',
  continent: 'Continente',
  site: 'Local',
  other: 'Lugar',
};

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');

const PT_SEARCH_STOPWORDS: ReadonlySet<string> = new Set([
  'a',
  'aconteceu',
  'ao',
  'aos',
  'as',
  'com',
  'como',
  'consiste',
  'da',
  'das',
  'de',
  'defende',
  'determinava',
  'deve',
  'devem',
  'diz',
  'do',
  'dos',
  'e',
  'em',
  'entre',
  'era',
  'eram',
  'esta',
  'estao',
  'esteve',
  'existe',
  'existiu',
  'fala',
  'foi',
  'foram',
  'ha',
  'havia',
  'na',
  'nas',
  'no',
  'nos',
  'o',
  'ocorreu',
  'onde',
  'os',
  'ou',
  'para',
  'pela',
  'pelas',
  'pelo',
  'pelos',
  'pode',
  'podem',
  'por',
  'preve',
  'quais',
  'qual',
  'quando',
  'que',
  'quem',
  'sao',
  'se',
  'segundo',
  'sem',
  'ser',
  'seu',
  'seus',
  'significa',
  'sobre',
  'sua',
  'suas',
  'sustenta',
  'teve',
  'trata',
  'tratam',
  'um',
  'uma',
  'umas',
  'uns',
]);

function tokenizeSearchQuery(query: string): string[] {
  const rawTokens = normalize(query)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (!rawTokens.length) return [];
  const informative = rawTokens.filter((token) => !PT_SEARCH_STOPWORDS.has(token));
  const selected = informative.length ? informative : rawTokens;
  const multiChar = selected.filter((token) => token.length > 1 || /\d/.test(token));
  return Array.from(new Set(multiChar.length ? multiChar : selected));
}

function countTermOccurrences(haystack: string, term: string): number {
  if (!haystack || !term) return 0;
  const tokens = haystack.split(/[^a-z0-9]+/).filter(Boolean);
  let count = 0;
  for (const token of tokens) {
    if (token === term || (term.length >= 5 && token.startsWith(term))) {
      count += 1;
    }
  }
  return count;
}

function scoreEntryLexicalFallback(
  entry: DiscoveryIndexEntry,
  terms: string[],
  idfByTerm: Map<string, number>,
  avgDocLen: number,
): { matchedCount: number; score: number } {
  const titleAliasesText = normalize([entry.title, ...entry.aliases].join(' '));
  const backlinksText = entry.backlinks
    .map((backlink) => `${backlink.title} ${backlink.label} ${backlink.context}`)
    .join(' ');
  const summaryContextText = normalize(`${entry.summary} ${entry.context} ${backlinksText}`);
  const bodyText = entry.searchText;
  const docLen = Math.max(bodyText.length, avgDocLen * 0.5);
  const k1 = 1.2;
  const b = 0.5;
  const lengthNorm = 1 - b + b * (docLen / Math.max(avgDocLen, 1));

  let matchedCount = 0;
  let score = 0;
  for (const term of terms) {
    const titleHits = countTermOccurrences(titleAliasesText, term);
    const summaryHits = countTermOccurrences(summaryContextText, term);
    const bodyHits = countTermOccurrences(bodyText, term);
    const weightedTf = titleHits * 6 + summaryHits * 2 + Math.min(bodyHits, 2);
    if (weightedTf > 0) {
      matchedCount += 1;
      const idf = idfByTerm.get(term) ?? 0.5;
      score += (idf * (weightedTf * (k1 + 1))) / (weightedTf + k1 * lengthNorm);
    }
  }
  const kindWeight = entry.kind === 'fonte' ? 0.65 : 1.0;
  return { matchedCount, score: score * kindWeight };
}

function kindFacet(entity: Entity): string {
  if (entity.kind === 'place' && entity.placeCategory) return entity.placeCategory;
  if (entity.kind === 'place' && entity.placeType) return entity.placeType;
  return (
    ({ person: 'pessoa', event: 'evento', article: 'artigo' } as Record<string, string>)[
      entity.kind
    ] ?? entity.kind
  );
}

function entityState(atlas: Atlas, entityId: string, fallback = 'registered'): string {
  const states = new Set(
    atlas.claims
      .filter((claim) => claim.entityId === entityId)
      .map((claim) => claim.editorialStatus),
  );
  if (!states.size) return fallback;
  return states.size === 1 ? [...states][0] : 'mixed';
}

function searchContent(values: unknown[]): string {
  return normalize(
    values
      .flat(Infinity)
      .filter((value): value is string => typeof value === 'string')
      .join(' '),
  );
}

/**
 * Name text of a record: its title, aliases and approved translated titles. Search matches names,
 * not the narrative or the relations that mention them.
 */
export function recordName(
  entry: Pick<DiscoveryIndexEntry, 'title' | 'aliases' | 'translations'>,
): string {
  return normalize(
    [
      entry.title,
      ...entry.aliases,
      ...(entry.translations ?? []).map((translation) => translation.text.title),
    ].join(' '),
  );
}

/**
 * How well the query names a record: `0` exact title, `1` title prefix, `2` exact alias or
 * translated title, `3` alias prefix and `4` a name that only contains the terms. `null` means the
 * query is not a name of this record.
 */
export function nameMatchScore(
  entry: Pick<DiscoveryIndexEntry, 'title' | 'aliases' | 'translations'>,
  query: string,
): number | null {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return null;
  const name = recordName(entry);
  if (!terms.every((term) => name.includes(term))) return null;
  const phrase = terms.join(' ');
  const titles = [
    entry.title,
    ...(entry.translations ?? []).map((translation) => translation.text.title),
  ].map(normalize);
  const aliases = entry.aliases.map(normalize);
  if (titles.some((title) => title === phrase)) return 0;
  if (titles.some((title) => title.startsWith(phrase))) return 1;
  if (aliases.some((alias) => alias === phrase)) return 2;
  if (aliases.some((alias) => alias.startsWith(phrase))) return 3;
  return 4;
}

export function buildDiscoveryIndex(
  graph: KnowledgeGraph,
  readingTexts: Record<string, string> = {},
  translations: ContentTranslation[] = [],
): DiscoveryIndexEntry[] {
  const entries: DiscoveryIndexEntry[] = [];
  const entityEntries = new Map<string, DiscoveryIndexEntry>();
  const sourceEntries = new Map<string, DiscoveryIndexEntry>();
  const entityPaths = new Map<string, string>();
  const entityTitles = new Map<string, string>();
  const allEntities = graph.atlases.flatMap((atlas) =>
    atlas.entities.map((entity) => ({ atlas, entity })),
  );
  const allSources = graph.atlases.flatMap((atlas) =>
    atlas.sources.map((source) => ({ atlas, source })),
  );
  const allClaims = graph.atlases.flatMap((atlas) =>
    atlas.claims.map((claim) => ({ atlas, claim })),
  );
  const citations = graph.atlases.flatMap((atlas) => atlas.citations);
  const evidences = graph.atlases.flatMap((atlas) => atlas.evidences);
  const sources = new Map(allSources.map(({ source }) => [source.id, source]));
  const entities = new Map(allEntities.map(({ entity }) => [entity.id, entity]));
  const citationById = new Map(citations.map((citation) => [citation.id, citation]));
  const evidenceById = new Map(evidences.map((evidence) => [evidence.id, evidence]));

  for (const { atlas, entity } of allEntities) {
    const state = entityState(atlas, entity.id, entity.editorialStatus);
    const entityTranslations = translations.filter(
      (t) => t.entityId === entity.id && t.review.status === 'approved',
    );
    const entry: DiscoveryIndexEntry = {
      sourceLocale: entity.textLocale ?? 'und',
      ...(entityTranslations.length ? { translations: entityTranslations } : {}),
      id: entity.id,
      title: entity.title,
      summary: entity.summary,
      aliases: [...entity.aliases],
      kind: kindFacet(entity),
      kindLabel: kindLabels[kindFacet(entity)] ?? 'Registro',
      state,
      stateLabel: statusLabels[state],
      scope: entity.scope ?? 'nucleo',
      path: `/verbete/${entity.slug}`,
      context: entity.context,
      backlinks: [],
      searchText: searchContent([
        entityTranslations.map((t) => [
          t.text.title,
          t.text.summary,
          t.text.context,
          t.text.sections.map((s) => [s.heading, s.paragraphs]),
        ]),
        entity.title,
        entity.summary,
        entity.aliases,
        entity.context,
        entity.sections.map((section) => [section.heading, section.paragraphs]),
        atlas.claims.filter((claim) => claim.entityId === entity.id).map((claim) => claim.text),
      ]),
    };
    entries.push(entry);
    entityEntries.set(entity.id, entry);
    entityPaths.set(entity.id, entry.path);
    entityTitles.set(entity.id, entity.title);
  }

  for (const { atlas, source } of allSources) {
    const entry: DiscoveryIndexEntry = {
      id: source.id,
      title: source.title,
      summary: source.edition,
      aliases: [],
      kind: 'fonte',
      kindLabel: 'Fonte',
      state: 'registered',
      stateLabel: statusLabels['registered'],
      scope: 'contexto',
      path: catalogueUrl('fontes'),
      fragment: `source-${source.id}`,
      context: source.edition,
      backlinks: [],
      searchText: searchContent([
        source.title,
        source.edition,
        source.publicationDate ?? '',
        atlas.evidences
          .filter((item) => item.sourceId === source.id)
          .flatMap((item) => [item.locator, item.note ?? '']),
      ]),
    };
    entries.push(entry);
    sourceEntries.set(source.id, entry);
  }

  for (const { claim } of allClaims) {
    addSourceBacklinks(
      claim,
      sourceEntries,
      sources,
      citationById,
      evidenceById,
      entityPaths,
      entityTitles,
    );
  }

  for (const atlas of graph.atlases) {
    for (const relation of atlas.relations) {
      const target = entityEntries.get(relation.toEntityId);
      const source = entities.get(relation.fromEntityId);
      const path = entityPaths.get(relation.fromEntityId);
      if (!target || !source || !path) continue;
      target.backlinks.push({
        id: relation.id,
        path,
        title: source.title,
        label: relation.reverseLabel,
        context: relation.context,
        relationType: relation.type,
      });
    }
  }

  for (const reading of publicReadings)
    entries.push({
      id: 'reading-' + reading.slug,
      title: reading.title,
      summary: reading.summary,
      aliases: [],
      kind: 'leitura',
      kindLabel: 'Leitura contínua',
      state: 'pending',
      stateLabel: statusLabels['pending'],
      scope: 'nucleo',
      path: reading.path,
      context: reading.summary,
      backlinks: [],
      searchText: searchContent([reading.title, reading.summary, readingTexts[reading.slug] ?? '']),
    });
  const errors = validateDiscoveryDestinations(entries, graph);
  if (errors.length)
    throw new Error(`Índice de descoberta contém destinos inválidos: ${errors.join('; ')}`);
  return entries;
}

/**
 * Merges an on-demand locale entity pack into the default index without mutating PT-BR entries.
 * Returns the original array untouched when no pack is active (zero extra cost in PT-BR).
 */
export function localizeDiscoveryIndex(
  entries: readonly DiscoveryIndexEntry[],
  pack: LocaleEntitiesPack | null | undefined,
): DiscoveryIndexEntry[] {
  if (!pack) return entries as DiscoveryIndexEntry[];
  return entries.map((entry) => {
    const translation = pack.entries[entry.id];
    if (translation?.review.status !== 'approved') return entry;
    const translatedSearch = entry.searchText
      ? `${entry.searchText} ${searchContent([
          translation.text.title,
          translation.text.summary,
          translation.text.context,
          translation.text.sections.map((section) => [section.heading, section.paragraphs]),
        ])}`
      : '';
    return {
      ...entry,
      translations: [translation],
      searchText: translatedSearch,
    };
  });
}

function addSourceBacklinks(
  claim: Claim,
  sourceEntries: Map<string, DiscoveryIndexEntry>,
  sources: Map<string, Source>,
  citations: Map<string, { id: string; evidenceId: string; relation: string }>,
  evidences: Map<string, { id: string; sourceId: string; locator: string }>,
  entityPaths: Map<string, string>,
  entityTitles: Map<string, string>,
): void {
  const path = entityPaths.get(claim.entityId);
  if (!path) return;
  for (const citationId of claim.citationIds) {
    const citation = citations.get(citationId);
    const evidence = citation ? evidences.get(citation.evidenceId) : undefined;
    const source = evidence ? sources.get(evidence.sourceId) : undefined;
    const entry = evidence ? sourceEntries.get(evidence.sourceId) : undefined;
    if (!citation || !evidence || !source || !entry) continue;
    entry.backlinks.push({
      id: `${claim.id}-${citation.id}`,
      path,
      title: entityTitles.get(claim.entityId) ?? 'Registro',
      label: `${citation.relation === 'supports' ? 'sustenta' : citation.relation === 'contests' ? 'contesta' : 'contextualiza'} esta afirmação`,
      context: `${claim.text} · ${evidence.locator}`,
      relationType: citation.relation,
    });
  }
}

function rankByLexicalBM25(
  entries: readonly DiscoveryIndexEntry[],
  terms: string[],
  minMatch: number,
): DiscoveryIndexEntry[] {
  if (!terms.length || !entries.length) return [];
  const totalDocs = entries.length;
  const avgDocLen =
    entries.reduce((sum, entry) => sum + Math.max(entry.searchText.length, 1), 0) / totalDocs;
  const idfByTerm = new Map<string, number>();
  for (const term of terms) {
    let df = 0;
    for (const entry of entries) {
      if (countTermOccurrences(entry.searchText, term) > 0) df += 1;
    }
    idfByTerm.set(term, Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5)));
  }

  return entries
    .map((entry) => ({
      entry,
      ...scoreEntryLexicalFallback(entry, terms, idfByTerm, avgDocLen),
    }))
    .filter((item) => item.matchedCount >= minMatch && item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.matchedCount - a.matchedCount ||
        a.entry.title.localeCompare(b.entry.title, 'pt-BR') ||
        a.entry.id.localeCompare(b.entry.id),
    )
    .map((item) => item.entry);
}

/** Natural-language BM25 fallback when a multi-term query has prepositions or 3+ words. */
export function lexicalFallbackMatches(
  entries: readonly DiscoveryIndexEntry[],
  query: string,
): DiscoveryIndexEntry[] {
  const rawTokens = normalize(query)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (!rawTokens.length || !entries.length) return [];
  const hasStopWord = rawTokens.some((token) => PT_SEARCH_STOPWORDS.has(token));
  if (rawTokens.length < 3 && !hasStopWord) return [];
  const terms = tokenizeSearchQuery(query);
  if (terms.length < 2) return [];
  const minMatch = Math.max(2, Math.ceil(terms.length * 0.6));
  return rankByLexicalBM25(entries, terms, minMatch);
}

export function filterDiscoveryIndex(
  index: DiscoveryIndexEntry[],
  filter: DiscoveryIndexFilter,
): DiscoveryIndexEntry[] {
  const query = filter.query?.trim() ?? '';
  const allowed = (entry: DiscoveryIndexEntry) =>
    (!filter.kind || entry.kind === filter.kind) && (!filter.state || entry.state === filter.state);
  const base = index.filter(allowed);
  if (!query) return base;
  const named = base
    .map((entry) => ({ entry, score: nameMatchScore(entry, query) }))
    .filter((match): match is { entry: DiscoveryIndexEntry; score: number } => match.score !== null)
    .sort(
      (a, b) =>
        a.score - b.score ||
        a.entry.title.localeCompare(b.entry.title, 'pt-BR') ||
        a.entry.id.localeCompare(b.entry.id),
    );
  // A query that names no record still ranks passages by stop-word-free field-weighted BM25 (ADR-001).
  if (named.length) return named.map((match) => match.entry);
  const terms = tokenizeSearchQuery(query);
  const minMatch = terms.length <= 2 ? terms.length : Math.ceil(terms.length * 0.5);
  return rankByLexicalBM25(base, terms, minMatch);
}

export function validateDiscoveryDestinations(
  index: DiscoveryIndexEntry[],
  graph: KnowledgeGraph,
): string[] {
  const entityPaths = new Set(
    graph.atlases.flatMap((atlas) => atlas.entities.map((entity) => `/verbete/${entity.slug}`)),
  );
  const sourceIds = new Set(
    graph.atlases.flatMap((atlas) => atlas.sources.map((source) => source.id)),
  );
  const errors: string[] = [];
  const hasDestination = (path: string, fragment?: string): boolean => {
    if (path.startsWith('/verbete/')) return entityPaths.has(path) && !fragment;
    if (path === catalogueUrl('fontes'))
      return !fragment || (fragment.startsWith('source-') && sourceIds.has(fragment.slice(7)));
    return publicReadings.some((reading) => reading.path === path) && !fragment;
  };
  for (const entry of index) {
    if (!hasDestination(entry.path, entry.fragment))
      errors.push(
        `Destino inexistente: ${entry.path}${entry.fragment ? `#${entry.fragment}` : ''}`,
      );
    for (const backlink of entry.backlinks) {
      if (!hasDestination(backlink.path)) errors.push(`Destino inexistente: ${backlink.path}`);
    }
  }
  return errors;
}

export function safeDiscoveryOrigin(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, 'https://atlas.invalid');
    if (url.origin !== 'https://atlas.invalid') return null;
    if (
      url.pathname === readingPath('marxismo') ||
      url.pathname === '/marxismo' ||
      url.pathname === '/ideologias/marxismo'
    ) {
      const allowed = [
        'argumento',
        'vinculo',
        'periodo',
        'relacao',
        'bibliografia',
        'evento',
        'debate',
        'pensadores-0',
        'origens-0',
        'conceitos-0',
      ];
      const anchors = [
        'introducao',
        'origens',
        'principios',
        'conceitos',
        'epocas',
        'pensadores',
        'vertentes',
        'experiencias',
        'debates',
        'conexoes',
        'leituras',
        'fontes',
      ];
      if (
        (url.hash && !anchors.includes(url.hash.slice(1))) ||
        [...url.searchParams.keys()].some((key) => !allowed.includes(key))
      )
        return null;
      if (
        url.searchParams.has('argumento') &&
        !['smith', 'marx'].includes(url.searchParams.get('argumento')!)
      )
        return null;
      if (
        url.searchParams.has('vinculo') &&
        !['todas', 'comparacao', 'critica'].includes(url.searchParams.get('vinculo')!)
      )
        return null;
      return `${url.pathname}${url.search}${url.hash}`;
    }
    if (url.hash) return null;
    if (url.pathname === '/atlas/marxismo' && !url.search) return url.pathname;
    if (url.pathname === '/atlas/marxismo' || url.pathname === '/atlas/marxismo/valor-e-trabalho') {
      if (
        [...url.searchParams.keys()].some((key) => !['argumento', 'vinculo'].includes(key)) ||
        url.searchParams.getAll('argumento').length !== 1 ||
        !['smith', 'marx'].includes(url.searchParams.get('argumento') ?? '') ||
        url.searchParams.getAll('vinculo').length > 1 ||
        (url.searchParams.has('vinculo') &&
          !['todas', 'comparacao', 'critica'].includes(url.searchParams.get('vinculo') ?? ''))
      )
        return null;
      return `${url.pathname}${url.search}`;
    }
    if (url.pathname !== '/acervo' && url.pathname !== '/conhecimento') return null;
    if ([...url.searchParams.keys()].some((key) => !['q', 'tipo', 'estado'].includes(key)))
      return null;
    return `${url.pathname}${url.search}`;
  } catch {
    return null;
  }
}
