import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { provideHttpClient } from '@angular/common/http';
import { makeStateKey, PLATFORM_ID, TransferState } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CONTENT_INITIAL_PACKAGE } from '@core/content/repositories/content-assets';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { provideContentFixture } from '@testing/content-fixture';
import { throwError } from 'rxjs';

import { ItineraryRepository } from './itinerary-repository.service';

const sampleItinerary = JSON.parse(
  readFileSync(
    join(process.cwd(), 'content/itineraries/examples/comparativo-liberdade.json'),
    'utf8',
  ),
);

describe('ItineraryRepository', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), ...provideContentFixture()],
    });
  });

  it('returns an empty list when the release predates itineraries', async () => {
    const repo = TestBed.inject(ItineraryRepository);
    const items = await repo.list();
    expect(items).toEqual([]);
    expect(await repo.bySlug('comparativo-liberdade')).toBeNull();
  });

  it('loads individual itinerary resources without fetching the full bundle when published', async () => {
    const loadKnowledgeGraph = vi.fn(() => throwError(() => new Error('bundle unnecessary')));
    const verifiedResource = vi.fn(async () => sampleItinerary);
    TestBed.overrideProvider(CONTENT_INITIAL_PACKAGE, { useValue: null });
    TestBed.overrideProvider(ContentRepository, {
      useValue: {
        bundledItineraries: undefined,
        manifestSnapshot: async () => ({
          itineraries: [
            {
              id: sampleItinerary.id,
              slug: sampleItinerary.slug,
              file: 'itinerary-comparativo-liberdade.abc.json',
              sha256: 'a'.repeat(64),
              bytes: 123,
            },
          ],
        }),
        hasPublishedArtifacts: async () => true,
        verifiedResource,
        loadKnowledgeGraph,
      },
    });
    const repo = TestBed.inject(ItineraryRepository);
    const items = await repo.list();
    expect(items.map((item) => item.slug)).toEqual([sampleItinerary.slug]);
    expect(verifiedResource).toHaveBeenCalledTimes(1);
    expect(loadKnowledgeGraph).not.toHaveBeenCalled();
  });

  function publishedRelease(verifiedResource: ReturnType<typeof vi.fn>) {
    TestBed.overrideProvider(CONTENT_INITIAL_PACKAGE, { useValue: null });
    TestBed.overrideProvider(ContentRepository, {
      useValue: {
        bundledItineraries: undefined,
        manifestSnapshot: async () => ({
          itineraries: [
            {
              id: sampleItinerary.id,
              slug: sampleItinerary.slug,
              file: 'itinerary-comparativo-liberdade.abc.json',
              sha256: 'a'.repeat(64),
              bytes: 123,
            },
          ],
        }),
        hasPublishedArtifacts: async () => true,
        verifiedResource,
        loadKnowledgeGraph: vi.fn(),
      },
    });
  }

  it('keeps full itineraries out of the prerendered page when listing', async () => {
    const verifiedResource = vi.fn(async () => sampleItinerary);
    publishedRelease(verifiedResource);
    await TestBed.inject(ItineraryRepository).list();
    expect(verifiedResource).toHaveBeenCalledWith(expect.anything(), expect.any(String), {
      transfer: false,
    });
  });

  it('transfers only the summaries when prerendering', async () => {
    const verifiedResource = vi.fn(async () => sampleItinerary);
    publishedRelease(verifiedResource);
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const summaries = await TestBed.inject(ItineraryRepository).summaries();
    expect(summaries.map((item) => item.slug)).toEqual([sampleItinerary.slug]);
    expect(summaries[0]).not.toHaveProperty('branches');
    const state = TestBed.inject(TransferState);
    expect(state.get(makeStateKey<unknown[]>('itinerary-summaries'), [])).toHaveLength(1);
  });

  it('hydrates summaries from the page without loading itineraries', async () => {
    const verifiedResource = vi.fn(async () => sampleItinerary);
    publishedRelease(verifiedResource);
    const summary = { slug: sampleItinerary.slug };
    TestBed.inject(TransferState).set(makeStateKey<unknown[]>('itinerary-summaries'), [summary]);
    const summaries = await TestBed.inject(ItineraryRepository).summaries();
    expect(summaries).toEqual([summary]);
    expect(verifiedResource).not.toHaveBeenCalled();
  });

  it('transfers only the ranked cards from a detail route', async () => {
    const related = {
      ...sampleItinerary,
      id: 'itinerary-related-route',
      slug: 'related-route',
    };
    TestBed.overrideProvider(CONTENT_INITIAL_PACKAGE, {
      useValue: {
        itineraries: { [sampleItinerary.slug]: sampleItinerary, [related.slug]: related },
      },
    });
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });

    const result = await TestBed.inject(ItineraryRepository).relatedForSlug(sampleItinerary.slug);
    expect(result).toEqual([
      {
        slug: related.slug,
        title: related.title,
        question: related.question,
        kind: related.kind,
        stopCount: related.stops.length,
        shared: expect.any(Number),
      },
    ]);
    const state = TestBed.inject(TransferState);
    expect(
      state.get(makeStateKey<typeof result>('itinerary-related:comparativo-liberdade'), []),
    ).toEqual(result);
    expect(state.hasKey(makeStateKey('itinerary-summaries'))).toBe(false);
  });

  it('hydrates related cards by slug and uses the catalogue on SPA navigation', async () => {
    const verifiedResource = vi.fn(async () => sampleItinerary);
    publishedRelease(verifiedResource);
    const transfer = TestBed.inject(TransferState);
    const cards = [
      {
        slug: 'related-route',
        title: 'Title',
        question: 'Question',
        kind: 'historico',
        stopCount: 2,
        shared: 1,
      },
    ];
    const key = makeStateKey<typeof cards>('itinerary-related:initial-route');
    transfer.set(key, cards);
    const repo = TestBed.inject(ItineraryRepository);

    expect(await repo.relatedForSlug('initial-route')).toEqual(cards);
    expect(transfer.hasKey(key)).toBe(false);
    expect(verifiedResource).not.toHaveBeenCalled();
    expect(await repo.relatedForSlug(sampleItinerary.slug)).toEqual([]);
    expect(verifiedResource).toHaveBeenCalled();
  });

  it('loads one itinerary by slug without the rest of the catalogue', async () => {
    const verifiedResource = vi.fn(async () => sampleItinerary);
    publishedRelease(verifiedResource);
    const item = await TestBed.inject(ItineraryRepository).bySlug(sampleItinerary.slug);
    expect(item?.slug).toBe(sampleItinerary.slug);
    expect(verifiedResource).toHaveBeenCalledTimes(1);
    expect(verifiedResource).toHaveBeenCalledWith(expect.anything(), expect.any(String));
  });
});
