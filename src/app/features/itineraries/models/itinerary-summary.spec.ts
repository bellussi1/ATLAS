import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { destinationKey, itinerarySchema } from './itinerary.schema';
import { summaryKeys, toItinerarySummary } from './itinerary-summary';

const sample = itinerarySchema.parse(
  JSON.parse(
    readFileSync(
      join(process.cwd(), 'content/itineraries/examples/comparativo-liberdade.json'),
      'utf8',
    ),
  ),
);

describe('toItinerarySummary', () => {
  it('keeps what catalogue cards need and drops the stop text', () => {
    const summary = toItinerarySummary(sample);
    expect(summary.slug).toBe(sample.slug);
    expect(summary.branchCount).toBe(sample.branches.length);
    expect(summary.stops).toHaveLength(sample.stops.length);
    expect(Object.keys(summary.stops[0]).sort()).toEqual(['destination', 'id', 'title']);
    expect(JSON.stringify(summary).length).toBeLessThan(JSON.stringify(sample).length / 2);
  });

  it('derives every destination and context key for relatedness', () => {
    const summary = toItinerarySummary(sample);
    const expected = new Set([
      ...[...sample.stops, ...sample.branches].map((step) => destinationKey(step.destination)),
      ...sample.stops.flatMap((stop) =>
        stop.contextEntityId ? [`entity:${stop.contextEntityId}`] : [],
      ),
    ]);
    expect([...summaryKeys(summary)].sort()).toEqual([...expected].sort());
  });
});
