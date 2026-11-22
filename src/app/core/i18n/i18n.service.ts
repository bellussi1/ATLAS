import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import {
  DEFAULT_LOCALE,
  normalizeLocale,
  translateUi,
  type UiLocale,
  type UiTranslationKey,
} from './ui-catalogue';

export const LOCALE_STORAGE_KEY = 'atlas.locale';
export const LOCALE_QUERY_PARAM = 'idioma';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router, { optional: true });
  private readonly _locale = signal<UiLocale>(this.resolveInitialLocale());

  readonly locale = this._locale.asReadonly();

  constructor() {
    this.applyDocumentLang(this._locale());

    this.router?.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        const tree = this.router?.parseUrl(event.urlAfterRedirects);
        const raw = tree?.queryParams[LOCALE_QUERY_PARAM];
        const fromUrl = normalizeLocale(typeof raw === 'string' ? raw : null);
        if (fromUrl && fromUrl !== this._locale()) {
          this._locale.set(fromUrl);
          this.applyDocumentLang(fromUrl);
          this.persistLocale(fromUrl);
        }
      });
  }

  setLocale(locale: UiLocale, options: { syncUrl?: boolean } = {}): void {
    const { syncUrl = true } = options;
    this._locale.set(locale);
    this.applyDocumentLang(locale);
    this.persistLocale(locale);

    if (syncUrl && this.router) {
      void this.router.navigate([], {
        queryParams: { [LOCALE_QUERY_PARAM]: locale === DEFAULT_LOCALE ? null : locale },
        queryParamsHandling: 'merge',
      });
    }
  }

  t(key: UiTranslationKey, params?: Record<string, string | number>): string {
    return translateUi(this._locale(), key, params);
  }

  private resolveInitialLocale(): UiLocale {
    const fromUrl = this.readLocaleFromUrl();
    if (fromUrl) return fromUrl;

    const fromStorage = this.readLocaleFromStorage();
    if (fromStorage) return fromStorage;

    return DEFAULT_LOCALE;
  }

  private readLocaleFromUrl(): UiLocale | null {
    const search = this.document.location?.search;
    if (search) {
      const raw = new URLSearchParams(search).get(LOCALE_QUERY_PARAM);
      const parsed = normalizeLocale(raw);
      if (parsed) return parsed;
    }
    if (this.router) {
      const raw = this.router.parseUrl(this.router.url).queryParams[LOCALE_QUERY_PARAM];
      const parsed = normalizeLocale(typeof raw === 'string' ? raw : null);
      if (parsed) return parsed;
    }
    return null;
  }

  private readLocaleFromStorage(): UiLocale | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const win = this.document.defaultView;
      return normalizeLocale(win?.localStorage.getItem(LOCALE_STORAGE_KEY));
    } catch {
      return null;
    }
  }

  private persistLocale(locale: UiLocale): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      this.document.defaultView?.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }
  }

  private applyDocumentLang(locale: UiLocale): void {
    this.document.documentElement.lang = locale;
  }
}
