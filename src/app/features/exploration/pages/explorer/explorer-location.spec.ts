import { currentSearch } from './explorer-location';

describe('currentSearch', () => {
  it('prefers the address bar query', () => {
    expect(currentSearch('?q=marx', '/acervo?q=engels')).toBe('?q=marx');
  });

  // 76570d2d: an address without a query still reads the search from the route.
  it('falls back to the router query when the address has none', () => {
    expect(currentSearch('', '/acervo?q=engels&pagina=2')).toBe('q=engels&pagina=2');
    expect(currentSearch('', '/acervo')).toBe('');
  });
});
