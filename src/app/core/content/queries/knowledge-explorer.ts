import {
  type DiscoveryIndexEntry,
  lexicalFallbackMatches,
  nameMatchScore,
} from './discovery-index';
import { catalogueUrl, explorerCatalogues } from './explorer-catalogues';
export { explorerCatalogues, explorerGroups } from './explorer-catalogues';

// Fixed page: 6 columns × 4 rows of cards on desktop. The size is not a user choice.
/** Six rows of the three-column record grid. */
export const EXPLORER_PAGE_SIZE = 18;

// Separates what the archive holds: records, sources and editorial pages are read differently.
export const explorerContentGroups = [
  { id: 'registros', title: 'Registros' },
  { id: 'fontes', title: 'Fontes' },
  { id: 'editorial', title: 'Páginas editoriais' },
] as const;
export type ExplorerContentGroup = (typeof explorerContentGroups)[number]['id'];
const editorialKinds: readonly string[] = ['leitura'];

/** Top-level layers of the universal archive; a specific catalogue fixes its own layer. */
export const explorerLayers = [
  { id: '', title: 'Tudo' },
  { id: 'registros', title: 'Registros' },
  { id: 'editorial', title: 'Leituras' },
] as const;

/** Reader-facing groups of record kinds, used by the type index. */
export const explorerRecordGroups = [
  { id: 'pessoas-ideias', title: 'Pessoas e ideias', kinds: ['pessoa', 'ideology', 'concept'] },
  { id: 'obras', title: 'Obras', kinds: ['work', 'artigo'] },
  {
    id: 'contexto',
    title: 'Contexto',
    kinds: [
      'evento',
      'institution',
      'party',
      'place',
      'country',
      'regime',
      'city',
      'state',
      'region',
      'continent',
      'site',
      'other',
    ],
  },
] as const;

export function explorerContentGroup(kind: string): ExplorerContentGroup {
  if (kind === 'fonte') return 'fontes';
  return editorialKinds.includes(kind) ? 'editorial' : 'registros';
}

export const normalizeExplorerQuery = (value: string) =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase('pt-BR');

/** Catalogue path to the record kind(s) it lists. */
const catalogueKinds: Record<string, string | readonly string[]> = {
  pessoas: 'pessoa',
  obras: 'work',
  ideologias: 'ideology',
  fontes: 'fonte',
  paises: 'country',
  regimes: 'regime',
  partidos: 'party',
  instituicoes: 'institution',
  acontecimentos: 'evento',
  conceitos: 'concept',
  cidades: 'city',
  estados: 'state',
  locais: 'site',
  lugares: ['region', 'continent', 'other', 'place'],
};

/** The catalogue that lists a record of this kind; records without one stay in the general index. */
export function catalogueForKind(kind: string): string {
  return Object.keys(catalogueKinds).find((path) => catalogueKinds[path] === kind) ?? 'entidades';
}

export interface ExplorerFilter {
  catalogue?: string;
  query?: string;
  kind?: string;
  state?: string;
  layer?: string;
  scope?: string;
  sort?: ExplorerSort;
}

/**
 * `relevance`: on a query, names first; without one, core records before context, then the most
 * cited. `title`/`title-desc`: alphabetical. `cited`: most cited first. `kind`: grouped by type.
 */
export type ExplorerSort = 'relevance' | 'title' | 'title-desc' | 'cited' | 'kind';
export const explorerSorts: readonly ExplorerSort[] = [
  'relevance',
  'title',
  'title-desc',
  'cited',
  'kind',
];

const SCOPE_RANK: Record<string, number> = { nucleo: 0, contexto: 1, fora: 2 };
type Entry = DiscoveryIndexEntry;
const byTitle = (a: Entry, b: Entry) =>
  a.title.localeCompare(b.title, 'pt-BR') || a.id.localeCompare(b.id);
const byCitations = (a: Entry, b: Entry) => b.backlinks.length - a.backlinks.length;
const byScope = (a: Entry, b: Entry) => (SCOPE_RANK[a.scope] ?? 3) - (SCOPE_RANK[b.scope] ?? 3);

/** Comparator for an explicit order; `relevance` without a query ranks scope, then citations. */
function explorerComparator(sort: ExplorerSort | undefined): (a: Entry, b: Entry) => number {
  switch (sort) {
    case 'title':
      return byTitle;
    case 'title-desc':
      return (a, b) => byTitle(b, a);
    case 'cited':
      return (a, b) => byCitations(a, b) || byTitle(a, b);
    case 'kind':
      return (a, b) => a.kindLabel.localeCompare(b.kindLabel, 'pt-BR') || byTitle(a, b);
    default:
      return (a, b) => byScope(a, b) || byCitations(a, b) || byTitle(a, b);
  }
}

export function explorerEntries(
  index: readonly DiscoveryIndexEntry[],
  filter: ExplorerFilter,
): DiscoveryIndexEntry[] {
  const query = filter.query?.trim() ?? '';
  const terms = normalizeExplorerQuery(query).split(/\s+/).filter(Boolean);
  const base = explorerBase(index, filter);
  const explicit = filter.sort && filter.sort !== 'relevance';
  const order = explorerComparator(filter.sort);
  if (!terms.length) return base.sort(order);
  // Names first: a record that mentions the term in its text is not a search result while some
  // record carries the term as a title, alias or translated title.
  const named = base
    .map((entry) => ({ entry, score: nameMatchScore(entry, query) }))
    .filter((match): match is { entry: DiscoveryIndexEntry; score: number } => match.score !== null)
    .sort((a, b) =>
      explicit
        ? order(a.entry, b.entry)
        : a.score - b.score || byCitations(a.entry, b.entry) || byTitle(a.entry, b.entry),
    );
  if (named.length) return named.map((match) => match.entry);
  // A query that names no record still finds relevant passages via stop-word-free BM25 or exact terms.
  const fallback = lexicalFallbackMatches(base, query);
  if (fallback.length) return explicit ? fallback.sort(order) : fallback;
  return base
    .filter((entry) => terms.every((term) => entry.searchText.includes(term)))
    .sort(explicit ? order : byTitle);
}

function explorerBase(
  index: readonly DiscoveryIndexEntry[],
  filter: ExplorerFilter,
): DiscoveryIndexEntry[] {
  const catalogue = filter.catalogue ?? 'acervo';
  const kind = catalogueKinds[catalogue];
  const kindMatches = (entryKind: string) =>
    !kind || (Array.isArray(kind) ? kind.includes(entryKind) : entryKind === kind);
  return index.filter(
    (entry) =>
      (entry.kind === 'fonte'
        ? catalogue === 'fontes'
        : catalogue === 'acervo' || entry.path.startsWith('/verbete/')) &&
      kindMatches(entry.kind) &&
      (!filter.kind || entry.kind === filter.kind) &&
      (!filter.state || entry.state === filter.state) &&
      (!filter.layer || explorerContentGroup(entry.kind) === filter.layer) &&
      (!filter.scope || !entry.path.startsWith('/verbete/') || entry.scope === filter.scope),
  );
}

/** Whether a query matched names (`name`), only passages (`text`) or nothing (`none`). */
export function explorerMatchKind(
  index: readonly DiscoveryIndexEntry[],
  filter: ExplorerFilter,
): 'name' | 'text' | 'none' {
  const query = filter.query?.trim() ?? '';
  const terms = normalizeExplorerQuery(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return 'name';
  const base = explorerBase(index, filter);
  if (base.some((entry) => nameMatchScore(entry, query) !== null)) return 'name';
  if (lexicalFallbackMatches(base, query).length > 0) return 'text';
  return base.some((entry) => terms.every((term) => entry.searchText.includes(term)))
    ? 'text'
    : 'none';
}

export function explorerLayerCounts(
  index: readonly DiscoveryIndexEntry[],
  catalogue: string,
  query = '',
) {
  const entries = explorerEntries(index, { catalogue, query });
  return explorerLayers.map((layer) => ({
    ...layer,
    count: layer.id
      ? entries.filter((entry) => explorerContentGroup(entry.kind) === layer.id).length
      : entries.length,
  }));
}

export interface ExplorerFacetOptions {
  query?: string;
  kind?: string;
  state?: string;
}

export function explorerFacets(
  index: readonly DiscoveryIndexEntry[],
  catalogue: string,
  layer = '',
  scope = '',
  options: ExplorerFacetOptions = {},
) {
  const query = options.query ?? '';
  const entries = explorerEntries(index, {
    catalogue,
    layer,
    scope,
    query,
    kind: options.kind,
    state: options.state,
  });
  // The type index keeps every kind of the layer, even when the search narrows the counts to one
  // of them: hiding the way back to the other kinds would trap the reader inside a query.
  const kindEntries = explorerEntries(index, { catalogue, layer, scope });
  const kindMatches = explorerEntries(index, {
    catalogue,
    layer,
    scope,
    query,
    state: options.state,
  });
  const stateEntries = explorerEntries(index, {
    catalogue,
    layer,
    scope,
    query,
    kind: options.kind,
  });
  const scopeEntries = explorerEntries(index, {
    catalogue,
    layer,
    query,
    kind: options.kind,
    state: options.state,
  });
  const scopes = new Map<string, { value: string; label: string; count: number }>();
  const scopeLabels: Record<string, string> = {
    nucleo: 'Núcleo',
    contexto: 'Contexto',
    fora: 'Fora',
  };
  for (const entry of scopeEntries) {
    if (!entry.path.startsWith('/verbete/')) continue;
    const current = scopes.get(entry.scope);
    if (current) current.count += 1;
    else
      scopes.set(entry.scope, {
        value: entry.scope,
        label: scopeLabels[entry.scope] ?? entry.scope,
        count: 1,
      });
  }
  const facet = (
    list: readonly DiscoveryIndexEntry[],
    field: 'kind' | 'state',
    label: 'kindLabel' | 'stateLabel',
  ) => {
    const counts = new Map<string, { value: string; label: string; count: number }>();
    for (const entry of list) {
      const current = counts.get(entry[field]);
      if (current) current.count += 1;
      else counts.set(entry[field], { value: entry[field], label: entry[label], count: 1 });
    }
    return [...counts.values()].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  };
  const kindCounts = new Map(
    facet(kindMatches, 'kind', 'kindLabel').map((kind) => [kind.value, kind.count]),
  );
  return {
    total: entries.length,
    layers: explorerLayerCounts(index, catalogue, query),
    kinds: facet(kindEntries, 'kind', 'kindLabel').map((kind) => ({
      ...kind,
      count: kindCounts.get(kind.value) ?? 0,
      group: explorerContentGroup(kind.value),
    })),
    states: facet(stateEntries, 'state', 'stateLabel'),
    scopes: [...scopes.values()],
  };
}

export function parseExplorerPage(value: string | null): number {
  return /^\d+$/.test(value ?? '') ? Math.max(1, Number(value)) : 1;
}

// Clamps the requested page to the available range so a stale link never shows an empty page.
export function explorerPage<T>(items: readonly T[], requested: number, size = EXPLORER_PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(Math.max(1, requested), pageCount);
  const first = (page - 1) * size;
  const last = Math.min(first + size, items.length);
  return {
    items: items.slice(first, last),
    page,
    pageCount,
    total: items.length,
    start: items.length ? first + 1 : 0,
    end: last,
  };
}

export function safeExplorerReturn(value: string | null): string | null {
  if (!value?.startsWith('/') || value.startsWith('//')) return null;
  try {
    const url = new URL(value, 'https://atlas.invalid');
    if (
      url.origin !== 'https://atlas.invalid' ||
      url.hash ||
      !explorerCatalogues.some(
        (c) => '/' + c.path === url.pathname || catalogueUrl(c.path) === url.pathname,
      ) ||
      [...url.searchParams.keys()].some(
        (k) =>
          ![
            'q',
            'tipo',
            'estado',
            'pagina',
            'idioma',
            'camada',
            'escopo',
            'ordem',
            'vista',
          ].includes(k),
      )
    )
      return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}
