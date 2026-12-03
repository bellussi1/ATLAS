import type { TourId } from './tour.types';

/** Which tour belongs to a URL, or null on pages without one. */
export function tourIdForUrl(url: string): TourId | null {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (path === '/leituras') return 'leituras';
  if (path.startsWith('/leitura/')) return 'leitura';
  if (path === '/itinerarios') return 'itinerarios';
  if (path.startsWith('/itinerario/')) return 'itinerario';
  if (path === '/acervo' || path.startsWith('/acervo/')) return 'acervo';
  if (path === '/mapa') return 'mapa';
  if (path === '/grafos') return 'grafo';
  return null;
}
