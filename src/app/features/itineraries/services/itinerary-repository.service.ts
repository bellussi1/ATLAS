import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, makeStateKey, PLATFORM_ID, TransferState } from '@angular/core';
import { CONTENT_INITIAL_PACKAGE } from '@core/content/repositories/content-assets';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { type Itinerary, itinerarySchema } from '@itineraries/models/itinerary.schema';
import {
  type ItinerarySummary,
  relatedItinerarySummaries,
  type RelatedItinerarySummary,
  toItinerarySummary,
} from '@itineraries/models/itinerary-summary';
import { firstValueFrom } from 'rxjs';

const SUMMARIES_KEY = makeStateKey<readonly ItinerarySummary[]>('itinerary-summaries');

/**
 * Loads verified itineraries from the pinned release (`ContentRepository`), sharing its
 * manifest/bundle cache and SHA-256 verification. The catalogue transfers summaries. A detail
 * page transfers its own itinerary when small enough and the related cards it displays.
 */
@Injectable({ providedIn: 'root' })
export class ItineraryRepository {
  private readonly content = inject(ContentRepository);
  private readonly initialPackage = inject(CONTENT_INITIAL_PACKAGE);
  private readonly transfer = inject(TransferState);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly cache = new Map<string, Promise<Itinerary | null>>();
  private readonly relatedCache = new Map<string, Promise<readonly RelatedItinerarySummary[]>>();
  private listCache?: Promise<readonly Itinerary[]>;
  private summaryCache?: Promise<readonly ItinerarySummary[]>;

  /** All verified itineraries in the current release; empty when the release predates itineraries. */
  list(): Promise<readonly Itinerary[]> {
    this.listCache ??= (async () => {
      const local = this.localItineraries();
      if (local) return local;
      const manifest = await this.content.manifestSnapshot();
      const entries = manifest.itineraries ?? [];
      if (!entries.length) return [];
      if (await this.content.hasPublishedArtifacts(entries)) {
        return Promise.all(
          entries.map(async (entry) =>
            itinerarySchema.parse(
              await this.content.verifiedResource(entry, `itinerary-${entry.slug}`, {
                transfer: false,
              }),
            ),
          ),
        );
      }
      await firstValueFrom(this.content.loadKnowledgeGraph());
      return Object.values(this.content.bundledItineraries ?? {}).map((item) =>
        itinerarySchema.parse(item),
      );
    })().catch((error: unknown) => {
      this.listCache = undefined;
      throw error;
    });
    return this.listCache;
  }

  /** Catalogue cards; hydrates from the prerendered page when present. */
  summaries(): Promise<readonly ItinerarySummary[]> {
    this.summaryCache ??= (async () => {
      if (this.browser && this.transfer.hasKey(SUMMARIES_KEY)) {
        const transferred = this.transfer.get(SUMMARIES_KEY, []);
        this.transfer.remove(SUMMARIES_KEY);
        return transferred;
      }
      const summaries = (await this.list()).map(toItinerarySummary);
      if (!this.browser) this.transfer.set(SUMMARIES_KEY, summaries);
      return summaries;
    })().catch((error: unknown) => {
      this.summaryCache = undefined;
      throw error;
    });
    return this.summaryCache;
  }

  /** Related cards for this itinerary; the prerender passes just these cards to the browser. */
  relatedForSlug(slug: string): Promise<readonly RelatedItinerarySummary[]> {
    let pending = this.relatedCache.get(slug);
    if (!pending) {
      const key = makeStateKey<readonly RelatedItinerarySummary[]>(`itinerary-related:${slug}`);
      pending = (async () => {
        if (this.browser && this.transfer.hasKey(key)) {
          const cards = this.transfer.get(key, []);
          this.transfer.remove(key);
          return cards;
        }
        const current = await this.bySlug(slug);
        if (!current) return [];
        const related = relatedItinerarySummaries(current, await this.list());
        if (!this.browser) this.transfer.set(key, related);
        return related;
      })();
      this.relatedCache.set(slug, pending);
      pending.catch(() => this.relatedCache.delete(slug));
    }
    return pending;
  }

  /** Loads one verified itinerary by slug; null when absent or not verified in the release. */
  bySlug(slug: string): Promise<Itinerary | null> {
    let entry = this.cache.get(slug);
    if (!entry) {
      entry = (async () => {
        const local = this.localItineraries();
        if (local) return local.find((item) => item.slug === slug) ?? null;
        const manifest = await this.content.manifestSnapshot();
        const published = (manifest.itineraries ?? []).find((item) => item.slug === slug);
        if (!published) return null;
        if (await this.content.hasPublishedArtifacts([published])) {
          return itinerarySchema.parse(
            await this.content.verifiedResource(published, `itinerary-${slug}`),
          );
        }
        const items = await this.list();
        return items.find((item) => item.slug === slug) ?? null;
      })();
      this.cache.set(slug, entry);
      entry.catch(() => this.cache.delete(slug));
    }
    return entry;
  }

  /** Itineraries already in memory: the build's initial package or the loaded bundle. */
  private localItineraries(): readonly Itinerary[] | null {
    const source = this.initialPackage
      ? (this.initialPackage.itineraries ?? {})
      : this.content.bundledItineraries;
    return source ? Object.values(source).map((item) => itinerarySchema.parse(item)) : null;
  }
}
