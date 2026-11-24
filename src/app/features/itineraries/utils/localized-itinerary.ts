import type { ItineraryTranslation } from '@core/content/models/content-translation';
import type { Itinerary, ItineraryKind } from '@itineraries/models/itinerary.schema';

export const ITINERARY_KIND_UI_KEYS = {
  historico: 'itinerary.kind.historico',
  comparativo: 'itinerary.kind.comparativo',
  conceitual: 'itinerary.kind.conceitual',
  institucional: 'itinerary.kind.institucional',
} as const satisfies Record<ItineraryKind, `itinerary.kind.${ItineraryKind}`>;

/**
 * Overlays translated itinerary text onto the canonical structure without changing IDs, slugs,
 * destinations, sources or publication status.
 */
export function localizeItinerary(
  itinerary: Itinerary,
  translation: ItineraryTranslation | null | undefined,
): Itinerary {
  if (!translation || translation.slug !== itinerary.slug) return itinerary;
  const stopsById = new Map(translation.text.stops.map((stop) => [stop.id, stop]));
  const branchesById = new Map(translation.text.branches.map((branch) => [branch.id, branch]));

  return {
    ...itinerary,
    title: translation.text.title,
    question: translation.text.question,
    deck: translation.text.deck,
    summary: translation.text.summary,
    coverageNote: translation.text.coverageNote ?? itinerary.coverageNote,
    stops: itinerary.stops.map((stop) => {
      const tr = stopsById.get(stop.id);
      if (!tr) return stop;
      return {
        ...stop,
        title: tr.title,
        reason: tr.reason,
        question: tr.question,
        justification: tr.justification ?? stop.justification,
        gap: tr.gap ?? stop.gap,
      };
    }),
    branches: itinerary.branches.map((branch) => {
      const tr = branchesById.get(branch.id);
      if (!tr) return branch;
      return {
        ...branch,
        title: tr.title,
        reason: tr.reason,
        question: tr.question,
        justification: tr.justification ?? branch.justification,
        exit: tr.exit ?? branch.exit,
      };
    }),
    connections: itinerary.connections.map((connection, index) => {
      const tr = translation.text.connections[index];
      return tr ? { ...connection, reason: tr.reason } : connection;
    }),
  };
}

/** True when the rendered itinerary translation was reviewed via assistant rather than human. */
export function isAiTranslatedItinerary(
  translation: ItineraryTranslation | null | undefined,
): boolean {
  return translation?.review.status === 'approved' && translation.review.method === 'assistant';
}
