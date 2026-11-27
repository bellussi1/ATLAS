import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type AtlasTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'atlas.theme';

export function normalizeTheme(raw: string | null | undefined): AtlasTheme | null {
  if (raw === 'light' || raw === 'dark') return raw;
  return null;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly _theme = signal<AtlasTheme>(this.resolveInitialTheme());

  readonly theme = this._theme.asReadonly();
  readonly isDark = computed(() => this._theme() === 'dark');
  readonly logoSrc = computed(() =>
    this.isDark() ? '/brand/atlas-logo-inverse.svg' : '/brand/atlas-logo.svg',
  );

  constructor() {
    this.applyDocumentTheme(this._theme());
    this.listenSystemChanges();
  }

  setTheme(theme: AtlasTheme): void {
    this._theme.set(theme);
    this.applyDocumentTheme(theme);
    this.persistTheme(theme);
  }

  toggle(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  private resolveInitialTheme(): AtlasTheme {
    const fromDom = normalizeTheme(this.document.documentElement.getAttribute?.('data-theme'));
    if (fromDom) return fromDom;

    const fromStorage = this.readThemeFromStorage();
    if (fromStorage) return fromStorage;

    if (this.prefersDark()) return 'dark';
    return 'light';
  }

  private readThemeFromStorage(): AtlasTheme | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      return normalizeTheme(this.document.defaultView?.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return null;
    }
  }

  private persistTheme(theme: AtlasTheme): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      this.document.defaultView?.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }
  }

  private prefersDark(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    try {
      const win = this.document.defaultView;
      const isSamsung = /SamsungBrowser/i.test(win?.navigator?.userAgent ?? '');
      return isSamsung || (win?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
    } catch {
      return false;
    }
  }

  private listenSystemChanges(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const mql = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
      mql?.addEventListener?.('change', (event) => {
        if (this.readThemeFromStorage()) return;
        const next: AtlasTheme = event.matches ? 'dark' : 'light';
        this._theme.set(next);
        this.applyDocumentTheme(next);
      });
    } catch {
      // Ignore environments without matchMedia listener support.
    }
  }

  private applyDocumentTheme(theme: AtlasTheme): void {
    const root = this.document.documentElement;
    root.setAttribute?.('data-theme', theme);
    if (root.style) root.style.colorScheme = theme;
  }
}
