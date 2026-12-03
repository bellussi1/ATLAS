import {
  destinationKey,
  type Itinerary,
  type ItineraryDestination,
  type ItineraryKind,
} from './itinerary.schema';

/** A stop as the catalogue card shows it: no reasons, questions or justifications. */
export interface ItinerarySummaryStop {
  readonly id: string;
  readonly title: string;
  readonly destination: ItineraryDestination;
}

/** Fields transferred for the catalogue's filters, pagination and progress. */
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
}

export interface RelatedItinerarySummary {
  readonly slug: string;
  readonly title: string;
  readonly question: string;
  readonly kind: ItineraryKind;
  readonly stopCount: number;
  readonly shared: number;
}

/** The three related paths shown at the end of an itinerary, ranked in catalogue order on ties. */
export function relatedItinerarySummaries(
  current: Itinerary,
  catalogue: readonly Itinerary[],
): readonly RelatedItinerarySummary[] {
  const own = itineraryKeys(current);
  return catalogue
    .filter((item) => item.slug !== current.slug)
    .map((item) => {
      const shared = [...itineraryKeys(item)].filter((key) => own.has(key)).length;
      return { item, shared, sameKind: Number(item.kind === current.kind) };
    })
    .filter((entry) => entry.shared > 0 || entry.sameKind)
    .sort((a, b) => b.shared - a.shared || b.sameKind - a.sameKind)
    .slice(0, 3)
    .map(({ item, shared }) => ({
      slug: item.slug,
      title: item.title,
      question: item.question,
      kind: item.kind,
      stopCount: item.stops.length,
      shared,
    }));
}

/** Every destination and context-entity key of an itinerary, for relatedness. */
export function itineraryKeys(itinerary: Itinerary): ReadonlySet<string> {
  return new Set([
    ...itinerary.stops.map((stop) => destinationKey(stop.destination)),
    ...itinerary.branches.map((branch) => destinationKey(branch.destination)),
    ...itinerary.stops.flatMap((stop) =>
      stop.contextEntityId ? [`entity:${stop.contextEntityId}`] : [],
    ),
  ]);
}

export function toItinerarySummary(itinerary: Itinerary): ItinerarySummary {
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
  };
}
