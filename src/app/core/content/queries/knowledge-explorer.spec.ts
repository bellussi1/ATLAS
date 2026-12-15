import { contentFixture } from '@testing/content-fixture';

import { localizeDiscoveryIndex } from './discovery-index';
import {
  catalogueForKind,
  explorerCatalogues,
  explorerContentGroup,
  explorerEntries,
  explorerFacets,
  explorerLayerCounts,
  explorerMatchKind,
  explorerPage,
  parseExplorerPage,
  safeExplorerReturn,
} from './knowledge-explorer';

const discoveryIndex = contentFixture.search;

describe('Knowledge Explorer', () => {
  it('counts passages available in the reading layer even when a record matches by name', () => {
    const query = 'arte';
    const readings = explorerEntries(discoveryIndex, { query, layer: 'editorial' });
    expect(readings.length).toBeGreaterThan(0);
    const layers = explorerLayerCounts(discoveryIndex, 'acervo', query);
    expect(layers.find((layer) => layer.id === 'editorial')?.count).toBe(readings.length);
  });

  it('returns grouped place kinds to their own catalogue', () => {
    for (const kind of ['region', 'continent', 'other', 'place']) {
      expect(catalogueForKind(kind)).toBe('lugares');
    }
    expect(catalogueForKind('country')).toBe('paises');
    expect(catalogueForKind('unknown')).toBe('entidades');
  });

  it('includes public readings and respects the explicit pending status of imported records', () => {
    expect(discoveryIndex.find((e) => e.id === 'reading-marxismo')?.path).toBe('/leitura/marxismo');
    expect(discoveryIndex.find((e) => e.id === 'ideology-liberalism')?.state).toBe('pending');
  });
  it('finds aliases without accents and requires every search term', () => {
    expect(
      explorerEntries(discoveryIndex, { query: 'guimaraes silveira' }).map((e) => e.title),
    ).toContain('Ulysses Guimarães');
    expect(explorerEntries(discoveryIndex, { query: 'guimaraes impossivel' })).toEqual([]);
  });
  it('matches names and aliases with different punctuation or word order', () => {
    expect(explorerEntries(discoveryIndex, { query: 'CF—88' })[0]?.path).toBe(
      '/verbete/constituicao-federal-1988',
    );
    expect(explorerEntries(discoveryIndex, { query: 'Marx, Karl' })[0]?.title).toBe('Karl Marx');
    expect(explorerMatchKind(discoveryIndex, { query: 'Guimarães, Silveira' })).toBe('name');
  });
  it('prioritizes exact aliases over title prefixes without matching inside words', () => {
    const arte = explorerEntries(discoveryIndex, { query: 'arte' }).map((entry) => entry.title);
    expect(arte).toContain('Arte');
    expect(arte).toContain('A Arte da Guerra (Maquiavel)');
    expect(arte).not.toContain('Napoleão Bonaparte');

    const entry = { ...discoveryIndex[0], kind: 'concept', path: '/verbete/teste', aliases: [] };
    const aliasMatch = { ...entry, id: 'alias', title: 'Título alternativo', aliases: ['AB'] };
    const titlePrefix = { ...entry, id: 'prefix', title: 'ABC' };
    const exactTitle = { ...entry, id: 'exact', title: 'AB' };
    expect(explorerEntries([titlePrefix, aliasMatch, exactTitle], { query: 'AB' })).toEqual([
      exactTitle,
      aliasMatch,
      titlePrefix,
    ]);
  });
  it('offers text matches when query words only match across separate names', () => {
    const entry = { ...discoveryIndex[0], kind: 'concept', path: '/verbete/teste', searchText: '' };
    const separateNames = { ...entry, id: 'names', title: 'Alfa', aliases: ['Beta'] };
    const textMatch = { ...entry, id: 'text', title: 'Passagem', searchText: 'alfa beta' };
    const index = [separateNames, textMatch];
    expect(explorerEntries(index, { query: 'alfa beta' })).toEqual([textMatch]);
    expect(explorerMatchKind(index, { query: 'alfa beta' })).toBe('text');
  });
  it('returns names before the passages that merely mention them', () => {
    const results = explorerEntries(discoveryIndex, { query: 'lula' });
    expect(results[0].title).toBe('Luiz Inácio Lula da Silva');
    expect(results.map((e) => e.title)).not.toContain('Partido dos Trabalhadores');
    expect(explorerMatchKind(discoveryIndex, { query: 'lula' })).toBe('name');
    // PT-BR index omits non-default translation bytes; localized index merges the EN pack on demand.
    expect(explorerMatchKind(discoveryIndex, { query: 'federative' })).toBe('none');
    const enDiscoveryIndex = localizeDiscoveryIndex(
      discoveryIndex,
      contentFixture.locales!.en!.entities!,
    );
    expect(explorerMatchKind(enDiscoveryIndex, { query: 'federative' })).toBe('name');
    expect(explorerMatchKind(enDiscoveryIndex, { catalogue: 'paises', query: 'federative' })).toBe(
      'text',
    );
    expect(
      explorerEntries(enDiscoveryIndex, { catalogue: 'paises', query: 'federative' }).map(
        (e) => e.title,
      ),
    ).toContain('Brasil');
    const naturalQuery = 'O que a Constituição Federal de 1988 prevê sobre igualdade';
    expect(explorerMatchKind(discoveryIndex, { query: naturalQuery })).toBe('text');
    expect(explorerEntries(discoveryIndex, { query: naturalQuery }).map((e) => e.path)).toContain(
      '/verbete/igualdade-perante-a-lei',
    );
  });
  it('orders by relevance, title, citations and type', () => {
    const base = { catalogue: 'acervo', layer: 'registros' };
    const titles = (sort: Parameters<typeof explorerEntries>[1]['sort']) =>
      explorerEntries(discoveryIndex, { ...base, sort }).map((e) => e.title);
    const az = titles('title');
    expect(az).toEqual([...az].sort((a, b) => a.localeCompare(b, 'pt-BR')));
    expect(titles('title-desc')).toEqual([...az].reverse());
    const cited = explorerEntries(discoveryIndex, { ...base, sort: 'cited' });
    for (let i = 1; i < cited.length; i++)
      expect(cited[i - 1].backlinks.length).toBeGreaterThanOrEqual(cited[i].backlinks.length);
    const byKind = explorerEntries(discoveryIndex, { ...base, sort: 'kind' }).map(
      (e) => e.kindLabel,
    );
    expect(byKind).toEqual([...byKind].sort((a, b) => a.localeCompare(b, 'pt-BR')));
    const rank = { nucleo: 0, contexto: 1, fora: 2 } as Record<string, number>;
    const relevance = explorerEntries(discoveryIndex, base).map((e) => rank[e.scope] ?? 3);
    expect(relevance).toEqual([...relevance].sort((a, b) => a - b));
  });
  it('keeps catalogues limited to graph records rather than methodological examples', () => {
    const people = explorerEntries(discoveryIndex, { catalogue: 'pessoas' });
    expect(people.length).toBeGreaterThan(0);
    expect(people.every((e) => e.path.startsWith('/verbete/') && e.kind === 'pessoa')).toBe(true);
    expect(
      explorerEntries(discoveryIndex, { catalogue: 'obras' }).every((e) => e.kind === 'work'),
    ).toBe(true);
    expect(
      explorerEntries(discoveryIndex, { catalogue: 'ideologias' }).every(
        (e) => e.kind === 'ideology',
      ),
    ).toBe(true);
  });
  it('combines state/type filters and exposes real available facets', () => {
    const entries = explorerEntries(discoveryIndex, {
      catalogue: 'entidades',
      kind: 'artigo',
      state: 'pending',
    });
    expect(entries.map((e) => e.title)).toEqual(['O caput do artigo 5º da Constituição de 1988']);
    expect(explorerFacets(discoveryIndex, 'pessoas').kinds.map((k) => k.value)).toEqual(['pessoa']);
    expect(explorerEntries(discoveryIndex, { kind: 'desconhecido' })).toEqual([]);
  });
  it('counts each category so the filters can show how many records they hold', () => {
    const facets = explorerFacets(discoveryIndex, 'acervo');
    expect(facets.total).toBe(explorerEntries(discoveryIndex, { catalogue: 'acervo' }).length);
    expect(facets.kinds.reduce((sum, kind) => sum + kind.count, 0)).toBe(facets.total);
  });
  it('separates records, sources and editorial pages into their own content groups', () => {
    expect(explorerContentGroup('pessoa')).toBe('registros');
    expect(explorerContentGroup('fonte')).toBe('fontes');
    expect(explorerContentGroup('leitura')).toBe('editorial');
  });
  it('filters the universal archive by layer and keeps sources isolated in their own catalogue', () => {
    const records = explorerEntries(discoveryIndex, { catalogue: 'acervo', layer: 'registros' });
    const readings = explorerEntries(discoveryIndex, { catalogue: 'acervo', layer: 'editorial' });
    const universal = explorerEntries(discoveryIndex, { catalogue: 'acervo' });
    const universalSearch = explorerEntries(discoveryIndex, { catalogue: 'acervo', query: 'Marx' });
    const sources = explorerEntries(discoveryIndex, { catalogue: 'fontes' });
    expect(records.length).toBeGreaterThan(0);
    expect(records.every((entry) => entry.path.startsWith('/verbete/'))).toBe(true);
    expect(readings.every((entry) => entry.kind === 'leitura')).toBe(true);
    expect(universal.some((entry) => entry.kind === 'fonte')).toBe(false);
    expect(universalSearch.some((entry) => entry.kind === 'fonte')).toBe(false);
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((entry) => entry.kind === 'fonte')).toBe(true);
    expect(explorerCatalogues.at(-1)?.path).toBe('fontes');
    const facets = explorerFacets(discoveryIndex, 'acervo', 'registros');
    expect(facets.total).toBe(records.length);
    expect(facets.layers.map((layer) => layer.id)).toEqual(['', 'registros', 'editorial']);
    const all = universal.length;
    expect(facets.layers[0].count).toBe(all);
    expect(
      facets.layers.filter((layer) => layer.id).reduce((sum, layer) => sum + layer.count, 0),
    ).toBe(all);
    expect(facets.kinds.every((kind) => kind.group === 'registros')).toBe(true);
  });
  it('routes each place category to its own catalogue', () => {
    const countries = explorerEntries(discoveryIndex, { catalogue: 'paises' });
    const cities = explorerEntries(discoveryIndex, { catalogue: 'cidades' });
    const states = explorerEntries(discoveryIndex, { catalogue: 'estados' });
    const sites = explorerEntries(discoveryIndex, { catalogue: 'locais' });
    const regions = explorerEntries(discoveryIndex, { catalogue: 'lugares' });
    expect(countries.length).toBeGreaterThan(10);
    expect(countries.every((entry) => entry.kind === 'country')).toBe(true);
    expect(cities.length).toBeGreaterThan(0);
    expect(cities.every((entry) => entry.kind === 'city')).toBe(true);
    expect(states.every((entry) => entry.kind === 'state')).toBe(true);
    expect(sites.every((entry) => entry.kind === 'site')).toBe(true);
    expect(
      regions.every((entry) => ['region', 'continent', 'other', 'place'].includes(entry.kind)),
    ).toBe(true);
  });
  it('paginates results, clamps out-of-range pages and parses only positive integers', () => {
    const items = Array.from({ length: 45 }, (_, index) => index);
    expect(explorerPage(items, 1, 20)).toMatchObject({ page: 1, pageCount: 3, start: 1, end: 20 });
    expect(explorerPage(items, 3, 20)).toMatchObject({ page: 3, start: 41, end: 45 });
    expect(explorerPage(items, 9, 20)).toMatchObject({ page: 3, start: 41, end: 45 });
    expect(explorerPage([], 4, 20)).toMatchObject({ page: 1, pageCount: 1, total: 0, start: 0 });
    expect(parseExplorerPage('2')).toBe(2);
    for (const value of [null, '', '0', '-1', '2x', '1.5'])
      expect(parseExplorerPage(value)).toBe(1);
  });
  it('pages the archive by a fixed size of 18 records (6 rows of 3 columns)', () => {
    const items = Array.from({ length: 50 }, (_, index) => index);
    expect(explorerPage(items, 1)).toMatchObject({ pageCount: 3, start: 1, end: 18 });
    expect(explorerPage(items, 3)).toMatchObject({ page: 3, start: 37, end: 50 });
  });
  it('accepts shareable catalog returns and rejects external or arbitrary destinations', () => {
    expect(safeExplorerReturn('/pessoas?q=marx&estado=pending')).toBe(
      '/pessoas?q=marx&estado=pending',
    );
    expect(safeExplorerReturn('/acervo/pessoas?q=marx&estado=pending')).toBe(
      '/acervo/pessoas?q=marx&estado=pending',
    );
    expect(safeExplorerReturn('/acervo?q=marx&pagina=2')).toBe('/acervo?q=marx&pagina=2');
    // 590e851e: the return link keeps the reader's language.
    expect(safeExplorerReturn('/acervo?q=marx&idioma=en')).toBe('/acervo?q=marx&idioma=en');
    for (const value of [
      'https://evil.test/pessoas',
      '//evil.test/pessoas',
      '/verbete/karl-marx',
      '/pessoas?next=https://evil.test',
      '/pessoas#bad',
    ])
      expect(safeExplorerReturn(value)).toBeNull();
  });
});
