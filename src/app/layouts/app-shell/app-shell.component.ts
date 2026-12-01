import { DOCUMENT, isPlatformBrowser, PlatformLocation } from '@angular/common';
import { Component, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { AnalyticsService } from '@core/analytics/analytics.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { absoluteSiteUrl } from '@core/routing/site-url';
import { SiteFooterComponent } from '@layouts/site-footer/site-footer.component';
import { SiteHeaderComponent } from '@layouts/site-header/site-header.component';
import { BreadcrumbsComponent } from '@shared/ui/breadcrumbs/breadcrumbs.component';
import { CookieBannerComponent } from '@shared/ui/cookie-banner/cookie-banner.component';

import {
  NavigationFailureComponent,
  type NavigationFailureKind,
} from './navigation-failure/navigation-failure.component';

const fullscreenPath = /^\/(grafos|grafo|rede|mapa|mapa-mundi)(?:\/|$)/;
const readingRoutePattern = /^\/(leituras|ideologias)\/[^/?#]+/;
const LAST_READING_STORAGE_KEY = 'atlas.lastReading';

export interface LastReadingState {
  path: string;
  title: string;
  progress: number;
  updatedAt: number;
}

/** Keys that navigate or activate with the keyboard, as opposed to closing or typing. */
const NAVIGATION_KEYS = new Set([
  'Tab',
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'PageUp',
  'PageDown',
]);

@Component({
  selector: 'app-root',
  imports: [
    SiteFooterComponent,
    SiteHeaderComponent,
    NavigationFailureComponent,
    BreadcrumbsComponent,
    CookieBannerComponent,
    RouterLink,
    RouterOutlet,
    TranslatePipe,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  host: {
    '(document:keydown)': 'onKeydown($event)',
    '(document:pointerdown)': 'setInputMode(false)',
  },
})
export class AppComponent {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject(I18nService);
  private currentPath: string | null = null;
  private loadingTimer: ReturnType<typeof setTimeout> | undefined;
  readonly failedNavigation = signal<string | null>(null);
  readonly failureKind = signal<NavigationFailureKind>('route');
  readonly previousTitle = signal<string | null>(null);
  readonly retrying = signal(false);
  readonly navigating = signal(false);
  readonly showLoadingScreen = signal(false);
  readonly loadingLabel = signal(this.i18n.t('shell.loading.default'));
  /** Routes with `data.fullscreen` own the whole window: no header, breadcrumbs or footer. */
  readonly fullscreen = signal(
    // `router.url` is still '/' while the shell is built, so the prerendered and first client
    // renders showed the header and then dropped it (a layout shift). The location is already right.
    fullscreenPath.test(inject(PlatformLocation).pathname),
  );
  readonly pageTitle = signal(this.i18n.t('shell.meta.defaultTitle'));
  readonly isReadingRoute = signal(false);
  readonly readingProgress = signal(0);
  readonly lastReading = signal<LastReadingState | null>(this.readLastReading());
  readonly activePath = signal('/');

  constructor() {
    inject(AnalyticsService).start();
    this.destroyRef.onDestroy(() => {
      this.clearLoading();
    });
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationError) {
        this.clearLoading();
        const kind = this.failureKindFor(event.error);
        // A tab opened before a deploy asks for chunks the new build no longer serves.
        // One full load fetches the current build; the guard stops a reload loop.
        if (kind === 'chunk' && this.reloadOnce(event.url)) return;
        this.failedNavigation.set(event.url);
        this.failureKind.set(kind);
        this.previousTitle.set(this.currentPath === null ? null : this.previousPageLabel());
        this.fullscreen.set(false);
        this.retrying.set(false);
        return;
      }
      if (event instanceof NavigationCancel) {
        this.clearLoading();
        return;
      }
      if (event instanceof NavigationStart) {
        const path = event.url.split(/[?#]/)[0];
        if (this.currentPath !== null && path !== this.currentPath) {
          this.startLoading(path);
        }
        return;
      }
      if (!(event instanceof NavigationEnd)) return;
      this.clearLoading();
      this.failedNavigation.set(null);
      this.failureKind.set('route');
      this.previousTitle.set(null);
      this.retrying.set(false);
      const path = event.urlAfterRedirects.split(/[?#]/)[0];
      this.fullscreen.set(fullscreenPath.test(path));
      // Moving to another page hands focus to its content; query and fragment changes keep it.
      if (this.currentPath !== null && path !== this.currentPath) this.focusMainContent();
      this.currentPath = path;
      this.activePath.set(path);
      this.updatePageMetadata();
      this.syncReadingTracking(path);
    });
    if (this.isBrowser) {
      const win = this.document.defaultView;
      const onScroll = () => this.updateReadingProgress();
      win?.addEventListener('scroll', onScroll, { passive: true });
      this.destroyRef.onDestroy(() => win?.removeEventListener('scroll', onScroll));
    }
  }

  retryNavigation(): void {
    const path = this.failedNavigation();
    if (!path || this.retrying()) return;
    this.retrying.set(true);
    if (this.failureKind() === 'chunk') {
      // Retrying inside the stale build would request the same missing chunk.
      this.document.defaultView?.location.assign(path);
      return;
    }
    void this.router
      .navigateByUrl(path)
      .then((success) => {
        if (success) this.focusMainContent();
      })
      .catch(() => undefined)
      .finally(() => this.retrying.set(false));
  }

  /** The previous page is still mounted; dismissing only removes the recovery notice. */
  dismissFailure(): void {
    this.failedNavigation.set(null);
    this.failureKind.set('route');
    this.previousTitle.set(null);
    this.retrying.set(false);
    this.focusMainContent();
  }

  /** Keys that move focus or act on it switch the page to keyboard mode; Escape and typing do not. */
  onKeydown(event: KeyboardEvent): void {
    if (NAVIGATION_KEYS.has(event.key)) this.setInputMode(true);
  }

  /**
   * `data-input` on the root restyles the whole page (keyboard mode makes motion instant), so it
   * is written only when the mode really changes, never on every key or click.
   */
  setInputMode(keyboard: boolean): void {
    const mode = keyboard ? 'keyboard' : 'pointer';
    const root = this.document.documentElement;
    if (root.dataset['input'] !== mode) root.dataset['input'] = mode;
  }

  focusMainContent(): void {
    this.document.getElementById('conteudo')?.focus({ preventScroll: true });
  }

  private startLoading(path: string): void {
    this.clearLoading();
    this.navigating.set(true);
    this.loadingLabel.set(this.loadingLabelFor(path));
    this.loadingTimer = setTimeout(() => {
      if (this.navigating()) this.showLoadingScreen.set(true);
    }, 150);
  }

  private clearLoading(): void {
    if (this.loadingTimer !== undefined) {
      clearTimeout(this.loadingTimer);
      this.loadingTimer = undefined;
    }
    this.navigating.set(false);
    this.showLoadingScreen.set(false);
  }

  private loadingLabelFor(path: string): string {
    if (/^\/(grafos|grafo|rede)(?:\/|$)/.test(path)) return this.i18n.t('shell.loading.graph');
    if (/^\/(mapa|mapa-mundi)(?:\/|$)/.test(path)) return this.i18n.t('shell.loading.map');
    if (path.startsWith('/leitura')) return this.i18n.t('shell.loading.reading');
    if (path.startsWith('/verbete')) return this.i18n.t('shell.loading.entry');
    return this.i18n.t('shell.loading.archive');
  }

  private failureKindFor(error: unknown): NavigationFailureKind {
    const message = error instanceof Error ? error.message : String(error ?? '');
    return /dynamically imported module|Loading chunk|module script failed|Failed to fetch/i.test(
      message,
    )
      ? 'chunk'
      : 'route';
  }

  /** Full page load of `url`, at most once per URL per minute in this tab. */
  private reloadOnce(url: string): boolean {
    const view = this.document.defaultView;
    // Offline, a full load would only swap the page for the browser's error screen.
    if (!view || view.navigator.onLine === false) return false;
    const key = 'atlas:chunk-reload';
    try {
      const previous = JSON.parse(view.sessionStorage.getItem(key) ?? 'null') as {
        url: string;
        at: number;
      } | null;
      if (previous?.url === url && Date.now() - previous.at < 60_000) return false;
      view.sessionStorage.setItem(key, JSON.stringify({ url, at: Date.now() }));
    } catch {
      return false;
    }
    view.location.assign(url);
    return true;
  }

  private previousPageLabel(): string {
    const home = this.i18n.t('shell.previous.home');
    if (this.currentPath === '/') return home;
    const title = this.pageTitle()
      .replace(/\s+—\s+ATLAS$/, '')
      .trim();
    return title && title !== this.i18n.t('shell.meta.defaultTitle') ? title : home;
  }

  private updatePageMetadata(): void {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) route = route.firstChild;
    // NavigationEnd precedes the Router's title update; use the resolved snapshot.
    const pageTitle =
      route.title || this.title.getTitle() || this.i18n.t('shell.meta.defaultTitle');
    const description =
      this.activeRouteDescription() || this.i18n.t('shell.meta.defaultDescription');
    const canonicalUrl = absoluteSiteUrl(this.currentPath || '/');
    this.pageTitle.set(pageTitle);
    this.fullscreen.set(route.data['fullscreen'] === true);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({
      property: 'og:locale',
      content: this.i18n.locale() === 'en' ? 'en_US' : 'pt_BR',
    });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    // The canonical is absolute in the build and must stay absolute after client navigation.
    canonical.href = canonicalUrl;
    this.title.setTitle(pageTitle);
  }

  private activeRouteDescription(): string | undefined {
    let route = this.router.routerState.snapshot.root;
    while (route) {
      const description = route.data['metaDescription'];
      if (typeof description === 'string') return description;
      route = route.firstChild!;
    }
    return undefined;
  }

  private readLastReading(): LastReadingState | null {
    if (!this.isBrowser) return null;
    try {
      const raw = this.document.defaultView?.localStorage.getItem(LAST_READING_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<LastReadingState>;
      if (
        typeof parsed.path === 'string' &&
        typeof parsed.title === 'string' &&
        readingRoutePattern.test(parsed.path)
      ) {
        return {
          path: parsed.path,
          title: parsed.title,
          progress: typeof parsed.progress === 'number' ? parsed.progress : 0,
          updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
        };
      }
    } catch {
      return null;
    }
    return null;
  }

  private syncReadingTracking(path: string): void {
    const isReading = readingRoutePattern.test(path);
    this.isReadingRoute.set(isReading);
    if (!isReading) {
      this.readingProgress.set(0);
      return;
    }
    this.updateReadingProgress(path);
  }

  private updateReadingProgress(explicitPath?: string): void {
    if (!this.isBrowser || !this.isReadingRoute()) return;
    const win = this.document.defaultView;
    const docEl = this.document.documentElement;
    if (!win || !docEl) return;
    const scrollable = Math.max(1, docEl.scrollHeight - win.innerHeight);
    const pct = Math.min(100, Math.max(0, Math.round((win.scrollY / scrollable) * 100)));
    this.readingProgress.set(pct);

    const path = explicitPath ?? this.activePath();
    if (!readingRoutePattern.test(path)) return;
    const rawTitle = this.pageTitle().split('·')[0]?.trim() || this.pageTitle();
    const state: LastReadingState = {
      path,
      title: rawTitle,
      progress: pct,
      updatedAt: Date.now(),
    };
    this.lastReading.set(state);
    try {
      win.localStorage.setItem(LAST_READING_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private mode errors.
    }
  }
}
