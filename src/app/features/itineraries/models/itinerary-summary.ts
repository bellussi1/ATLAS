import {
  destinationKey,
  type Itinerary,
  type ItineraryDestination,
  type ItineraryKind,
} from '@itineraries/models/itinerary.schema';

/** A stop as the catalogue card shows it: no reasons, questions or justifications. */
export interface ItinerarySummaryStop {
  readonly id: string;
  readonly title: string;
  readonly destination: ItineraryDestination;
}

/**
 * The part of an itinerary that lists and related-itinerary rankings need. Prerendered pages
 * transfer this instead of every full itinerary, which kept each page near 1 MB.
 */
export interface ItinerarySummary {
  readonly id: string;
  readonly slug: string;
  readonly kind: ItineraryKind;
  readonly status: Itinerary['status'];
  readonly title: string;
  readonly question: string;
  readonly summary: string;
  readonly coverage: Itinerary['coverage'];
  readonly coverageNote?: string;
  readonly branchCount: number;
  readonly stops: readonly ItinerarySummaryStop[];
  /** Branch destinations and context entities; stop destinations are derived by `summaryKeys`. */
  readonly extraKeys: readonly string[];
}

/** Every destination and context-entity key of an itinerary, for relatedness. */
export function summaryKeys(summary: ItinerarySummary): ReadonlySet<string> {
  return new Set([
    ...summary.stops.map((stop) => destinationKey(stop.destination)),
    ...summary.extraKeys,
  ]);
}

export function toItinerarySummary(itinerary: Itinerary): ItinerarySummary {
  const stopKeys = new Set(itinerary.stops.map((stop) => destinationKey(stop.destination)));
  const extraKeys = new Set(
    [
      ...itinerary.branches.map((branch) => destinationKey(branch.destination)),
      ...itinerary.stops.flatMap((stop) =>
        stop.contextEntityId ? [`entity:${stop.contextEntityId}`] : [],
      ),
    ].filter((key) => !stopKeys.has(key)),
  );
  return {
    id: itinerary.id,
    slug: itinerary.slug,
    kind: itinerary.kind,
    status: itinerary.status,
    title: itinerary.title,
    question: itinerary.question,
    summary: itinerary.summary,
    coverage: itinerary.coverage,
    ...(itinerary.coverageNote ? { coverageNote: itinerary.coverageNote } : {}),
    branchCount: itinerary.branches.length,
    stops: itinerary.stops.map((stop) => ({
      id: stop.id,
      title: stop.title,
      destination: stop.destination,
    })),
    extraKeys: [...extraKeys],
  };
}
