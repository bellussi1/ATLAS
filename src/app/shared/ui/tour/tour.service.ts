import { isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  type ComponentRef,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';

import { TourStylesComponent } from './tour.styles.component';
import type { TourId, TourStep } from './tour.types';
import { TourLauncherComponent } from './tour-launcher.component';
import { tourIdForUrl } from './tour-routes';
import { TOURS } from './tours';

/** Longest the first visit waits for the page to have something to point at. */
const INVITE_WAIT_MS = 8000;
/** How often the first visit looks for a target (and for the cookie banner to be answered). */
const INVITE_POLL_MS = 200;
/** Pages whose toolbar carries the Tour button; the others get the floating one. */
const OWN_BUTTON: ReadonlySet<TourId> = new Set(['grafo', 'mapa']);
/** Query keys that do not make a link "a shared view": any other key skips the automatic tour. */
const NEUTRAL_QUERY = new Set(['camada', 'pagina']);

interface ActiveTour {
  destroy: () => void;
}

/**
 * Guided tour of the page in view, built on driver.js (loaded only when a tour starts). Every
 * page has its own steps in `tours.ts`; the service offers the tour once, remembers that it was
 * offered, and lets the reader start it again whenever they want.
 */
@Injectable({ providedIn: 'root' })
export class TourService {
  private readonly router = inject(Router);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly consent = inject(CookieConsentService);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Tour that belongs to the page in view, or null where there is none. */
  readonly current = signal<TourId | null>(null);
  private launcher: ComponentRef<TourLauncherComponent> | null = null;
  private styles: { destroy: () => void } | null = null;
  private active: ActiveTour | null = null;
  private inviteTimer: ReturnType<typeof setTimeout> | undefined;
  private inviteToken = 0;

  /** Starts following navigation; called once when the app boots. */
  init(): void {
    if (!this.browser) return;
    const host = document.body.appendChild(document.createElement('div'));
    const launcher = createComponent(TourLauncherComponent, {
      environmentInjector: this.injector,
      hostElement: host,
    });
    launcher.instance.pressed.subscribe(() => void this.start());
    launcher.instance.dismissed.subscribe(() => this.closeInvite());
    this.launcher = launcher;
    this.appRef.attachView(launcher.hostView);
    this.follow(this.router.url);
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.active?.destroy();
        this.cancelInvite();
        this.showLauncher(false);
      } else if (event instanceof NavigationEnd) {
        this.follow(event.urlAfterRedirects);
      }
    });
  }

  seen(id: TourId): boolean {
    return this.consent.isRouteSeen(id);
  }

  markSeen(id: TourId): void {
    this.consent.markRouteSeen(id);
  }

  /** Forgets every "already shown" flag, so each page offers its tour again on the next visit. */
  resetAll(): void {
    this.consent.clearSeenRoutes();
  }

  /**
   * Runs the tour of the page in view (or of `id`), always at the reader's request. Steps whose
   * target is absent are skipped. When it ends the page goes back to where the reader was.
   */
  async start(id: TourId | null = this.current()): Promise<void> {
    if (!this.browser || !id) return;
    this.active?.destroy();
    this.cancelInvite();
    this.showLauncher(false);
    this.markSeen(id);
    this.ensureStyles();
    const opener = document.activeElement as HTMLElement | null;
    const origin = window.scrollY;
    // The page returns to its top before the spotlight appears, so nothing blinks while it scrolls.
    const [{ driver }] = await Promise.all([import('driver.js'), scrollTo(0)]);
    const opened = await this.revealFoldedTargets(TOURS[id].steps);
    const steps = TOURS[id].steps.flatMap((step) => {
      const element = visibleElement(step.selector);
      return element
        ? [
            {
              ...(step.centered ? {} : { element }),
              popover: {
                title: step.title,
                description: step.body,
                side: step.side ?? 'bottom',
                align: 'start' as const,
              },
            },
          ]
        : [];
    });
    if (!steps.length) {
      this.fold(opened);
      this.showLauncher(true);
      void scrollTo(origin);
      return;
    }
    const calm = prefersCalm();
    const tour = driver({
      steps,
      showProgress: true,
      progressText: '{{current}} de {{total}}',
      nextBtnText: 'Próximo',
      prevBtnText: 'Voltar',
      doneBtnText: 'Concluir',
      closeBtnLabel: 'Fechar o tour',
      popoverClass: 'atlas-tour',
      overlayColor: '#211e1e',
      overlayOpacity: 0.6,
      stagePadding: 6,
      stageRadius: 2,
      animate: !calm,
      smoothScroll: !calm,
      allowClose: true,
      onDestroyed: () => {
        this.active = null;
        this.showLauncher(true);
        this.fold(opened);
        if (opener?.isConnected) opener.focus({ preventScroll: true });
        void scrollTo(origin);
      },
    });
    this.active = { destroy: () => tour.destroy() };
    tour.drive();
  }

  private follow(url: string): void {
    this.current.set(tourIdForUrl(url));
    this.showLauncher(true);
    this.scheduleInvite(url);
  }

  private showLauncher(visible: boolean): void {
    const id = this.current();
    this.launcher?.setInput('visible', visible && !!id && !OWN_BUTTON.has(id) && !this.active);
  }

  /**
   * First visit to a page: a small card in the corner offers the tour as soon as the page has
   * something to point at. The tour itself never opens on its own, so a reader who is already
   * scrolling is never pulled back. The card waits for the cookie banner to be answered, and stays
   * away from shared views (a link that already picks a node or a territory), from pages the
   * reader has seen and from automated browsers. Showing it counts as having offered the tour.
   */
  private scheduleInvite(url: string): void {
    this.cancelInvite();
    const id = this.current();
    if (!id || this.seen(id) || navigator.webdriver || isSharedView(url)) return;
    const token = ++this.inviteToken;
    const first = Date.now();
    const poll = (): void => {
      if (token !== this.inviteToken || this.active) return;
      const ready = TOURS[id].steps.some((step) => visibleElement(step.selector));
      if (ready && !this.consent.needsBanner()) {
        this.markSeen(id);
        this.launcher?.setInput('invite', TOURS[id].page);
      } else if (ready || Date.now() - first < INVITE_WAIT_MS) {
        this.inviteTimer = setTimeout(poll, INVITE_POLL_MS);
      }
    };
    poll();
  }

  private closeInvite(): void {
    this.cancelInvite();
    this.showLauncher(true);
  }

  private cancelInvite(): void {
    this.inviteToken += 1;
    clearTimeout(this.inviteTimer);
    this.launcher?.setInput('invite', null);
  }

  private ensureStyles(): void {
    if (this.styles) return;
    const host = document.body.appendChild(document.createElement('div'));
    const ref = createComponent(TourStylesComponent, {
      environmentInjector: this.injector,
      hostElement: host,
    });
    this.appRef.attachView(ref.hostView);
    this.styles = { destroy: () => ref.destroy() };
  }

  /** Opens the drawers that hide a target, and reports which ones it opened. */
  private async revealFoldedTargets(steps: readonly TourStep[]): Promise<HTMLElement[]> {
    const opened: HTMLElement[] = [];
    for (const step of steps) {
      if (!step.reveal || visibleElement(step.selector)) continue;
      const control = document.querySelector<HTMLElement>(step.reveal);
      if (control && !opened.includes(control)) {
        control.click();
        opened.push(control);
      }
    }
    if (opened.length) await new Promise((resolve) => setTimeout(resolve, 280));
    return opened;
  }

  private fold(opened: readonly HTMLElement[]): void {
    for (const control of opened) {
      if (control.isConnected && control.getAttribute('aria-expanded') === 'true') control.click();
    }
  }
}

/** The reader asked for less motion, in the system or with the ATLAS motion control. */
function prefersCalm(): boolean {
  return (
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false) ||
    document.documentElement.classList.contains('atlas-reduced-motion')
  );
}

/**
 * Takes the page to `top`, smoothly, and resolves when it gets there (`scrollend`, with a poll and
 * a cap as fallback). With reduced motion the jump is immediate. A page already there, or one that
 * does not scroll (the graph, the map), resolves at once.
 */
async function scrollTo(top: number): Promise<void> {
  if (Math.abs(window.scrollY - top) <= 1) return;
  const calm = prefersCalm();
  window.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  if (calm) return;
  await new Promise<void>((resolve) => {
    let last = window.scrollY;
    let still = 0;
    const finish = (): void => {
      clearTimeout(cap);
      clearInterval(poll);
      document.removeEventListener('scrollend', finish);
      resolve();
    };
    const cap = setTimeout(finish, 1500);
    const poll = setInterval(() => {
      still = window.scrollY === last ? still + 1 : 0;
      last = window.scrollY;
      if (Math.abs(window.scrollY - top) <= 1 || still >= 5) finish();
    }, 60);
    document.addEventListener('scrollend', finish, { once: true });
  });
}

/** A link that already picks something (a node, a territory, a path) is a shared view. */
function isSharedView(url: string): boolean {
  const query = url.split('#')[0].split('?')[1];
  if (!query) return false;
  return [...new URLSearchParams(query).keys()].some((key) => !NEUTRAL_QUERY.has(key));
}

/** The first element for the selector that is actually on screen (not folded away). */
function visibleElement(selector: string): HTMLElement | null {
  for (const element of document.querySelectorAll<HTMLElement>(selector)) {
    if (element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden') {
      return element;
    }
  }
  return null;
}
