import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

/** sessionStorage key: progress lives only for this tab session, nothing leaves the browser. */
export const ITINERARY_PROGRESS_KEY = 'atlas:itinerary-progress.v1';

type ProgressMap = Readonly<Record<string, readonly string[]>>;

function readStored(storage: Storage | null): ProgressMap {
  if (!storage) return {};
  try {
    const parsed: unknown = JSON.parse(storage.getItem(ITINERARY_PROGRESS_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, readonly string[]> = {};
    for (const [slug, ids] of Object.entries(parsed)) {
      if (Array.isArray(ids))
        result[slug] = ids.filter((id): id is string => typeof id === 'string');
    }
    return result;
  } catch {
    return {};
  }
}

/**
 * Stops the reader marked as read in each itinerary, kept in sessionStorage so a roadmap survives
 * reloads and the trip through readings, but not the end of the session. Private mode or a full
 * quota keeps the state in memory only.
 */
@Injectable({ providedIn: 'root' })
export class ItineraryProgressService {
  private readonly storage: Storage | null = isPlatformBrowser(inject(PLATFORM_ID))
    ? (() => {
        try {
          return globalThis.sessionStorage;
        } catch {
          return null;
        }
      })()
    : null;
  private readonly state = signal<ProgressMap>(readStored(this.storage));

  /** Ids of the stops marked as read in an itinerary. */
  readStops(slug: string): ReadonlySet<string> {
    return new Set(this.state()[slug] ?? []);
  }

  isRead(slug: string, stopId: string): boolean {
    return (this.state()[slug] ?? []).includes(stopId);
  }

  toggle(slug: string, stopId: string): void {
    this.set(slug, stopId, !this.isRead(slug, stopId));
  }

  set(slug: string, stopId: string, read: boolean): void {
    const current = this.state()[slug] ?? [];
    const next = read
      ? current.includes(stopId)
        ? current
        : [...current, stopId]
      : current.filter((id) => id !== stopId);
    if (next === current) return;
    this.commit({ ...this.state(), [slug]: next });
  }

  reset(slug: string): void {
    if (!this.state()[slug]) return;
    this.commit(Object.fromEntries(Object.entries(this.state()).filter(([key]) => key !== slug)));
  }

  private commit(next: ProgressMap): void {
    this.state.set(next);
    try {
      this.storage?.setItem(ITINERARY_PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Quota or private mode: the in-memory state still serves this page.
    }
  }
}
