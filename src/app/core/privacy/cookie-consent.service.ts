import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type CookieConsentDecision = 'unset' | 'essential' | 'all';

const CONSENT_COOKIE = 'atlas_consent';
const SEEN_ROUTES_COOKIE = 'atlas_seen_routes';
const LEGACY_TOUR_PREFIX = 'atlas:tour:v1:';
const ONE_YEAR_SECONDS = 31_536_000;

/**
 * Manages cookie consent and per-route tour history. Essential operation uses no tracking or
 * optional cookies; when the reader accepts all cookies, visited tour routes are persisted in
 * `atlas_seen_routes` and analytics can load.
 */
@Injectable({ providedIn: 'root' })
export class CookieConsentService {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly decision = signal<CookieConsentDecision>(this.readInitialDecision());
  readonly seenRoutes = signal<readonly string[]>(this.readInitialSeenRoutes());

  readonly needsBanner = computed(
    () => this.browser && this.decision() === 'unset' && !isAutomatedBrowser(this.document),
  );
  readonly analyticsAllowed = computed(() => this.decision() === 'all');

  acceptAll(): void {
    this.decision.set('all');
    if (!this.browser) return;
    this.writeCookie(CONSENT_COOKIE, 'all', ONE_YEAR_SECONDS);
    this.persistSeenRoutes(this.seenRoutes());
  }

  acceptEssential(): void {
    this.decision.set('essential');
    if (!this.browser) return;
    this.writeCookie(CONSENT_COOKIE, 'essential', ONE_YEAR_SECONDS);
    this.deleteCookie(SEEN_ROUTES_COOKIE);
    this.clearLegacyStorage();
  }

  isRouteSeen(id: string): boolean {
    return this.seenRoutes().includes(id);
  }

  markRouteSeen(id: string): void {
    if (!id) return;
    if (!this.seenRoutes().includes(id)) {
      this.seenRoutes.update((list) => [...list, id]);
    }
    if (!this.browser) return;
    if (this.decision() === 'all') {
      this.persistSeenRoutes(this.seenRoutes());
    }
  }

  clearSeenRoutes(): void {
    this.seenRoutes.set([]);
    if (!this.browser) return;
    this.deleteCookie(SEEN_ROUTES_COOKIE);
    this.clearLegacyStorage();
  }

  private readInitialDecision(): CookieConsentDecision {
    if (!this.browser) return 'unset';
    const raw = this.readCookie(CONSENT_COOKIE);
    if (raw === 'all' || raw === 'essential') return raw;
    return 'unset';
  }

  private readInitialSeenRoutes(): readonly string[] {
    if (!this.browser) return [];
    const fromCookie = (this.readCookie(SEEN_ROUTES_COOKIE) ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const seen = new Set<string>(fromCookie);
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(LEGACY_TOUR_PREFIX) && localStorage.getItem(key) === '1') {
          seen.add(key.slice(LEGACY_TOUR_PREFIX.length));
        }
      }
    } catch {
      // Storage can be blocked in strict privacy modes.
    }
    return [...seen];
  }

  private persistSeenRoutes(routes: readonly string[]): void {
    if (routes.length) {
      this.writeCookie(SEEN_ROUTES_COOKIE, routes.join(','), ONE_YEAR_SECONDS);
    } else {
      this.deleteCookie(SEEN_ROUTES_COOKIE);
    }
    try {
      for (const id of routes) {
        localStorage.setItem(LEGACY_TOUR_PREFIX + id, '1');
      }
    } catch {
      // Storage can be blocked; the cookie remains the primary persistence.
    }
  }

  private clearLegacyStorage(): void {
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(LEGACY_TOUR_PREFIX)) localStorage.removeItem(key);
      }
    } catch {
      // Storage can be blocked.
    }
  }

  private readCookie(name: string): string | null {
    const prefix = `${name}=`;
    for (const part of this.document.cookie.split(';')) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        try {
          return decodeURIComponent(trimmed.slice(prefix.length));
        } catch {
          return trimmed.slice(prefix.length);
        }
      }
    }
    return null;
  }

  private writeCookie(name: string, value: string, maxAgeSeconds: number): void {
    const secure = this.document.defaultView?.location.protocol === 'https:' ? '; Secure' : '';
    this.document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
  }

  private deleteCookie(name: string): void {
    const secure = this.document.defaultView?.location.protocol === 'https:' ? '; Secure' : '';
    this.document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
  }
}

function isAutomatedBrowser(document: Document): boolean {
  return Boolean(document.defaultView?.navigator?.webdriver);
}
