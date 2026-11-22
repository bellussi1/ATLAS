import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { readingPath } from '@core/routing/reading-routes';
import { HomeLinkDirective } from '@layouts/home-link.directive';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';
import { filter, map } from 'rxjs';

type Section = 'leituras' | 'itinerarios' | 'acervo' | 'grafos' | 'mapa' | 'changelog' | null;

export interface HeaderReadingLink {
  readonly path: string;
  readonly titleKey: UiTranslationKey;
  readonly noteKey: UiTranslationKey;
  readonly shape: 'quarter' | 'circle' | 'half' | 'square';
  readonly color: string;
}

export const headerReadings: readonly HeaderReadingLink[] = [
  {
    path: readingPath('marxismo'),
    titleKey: 'reading.marxismo.title',
    noteKey: 'reading.marxismo.note',
    shape: 'quarter',
    color: 'var(--color-accent)',
  },
  {
    path: readingPath('liberalismo'),
    titleKey: 'reading.liberalismo.title',
    noteKey: 'reading.liberalismo.note',
    shape: 'circle',
    color: 'var(--color-indigo)',
  },
  {
    path: readingPath('social-democracia'),
    titleKey: 'reading.social-democracia.title',
    noteKey: 'reading.social-democracia.note',
    shape: 'half',
    color: 'var(--color-ochre-paper)',
  },
  {
    path: readingPath('anarquismo'),
    titleKey: 'reading.anarquismo.title',
    noteKey: 'reading.anarquismo.note',
    shape: 'square',
    color: 'var(--color-teal-paper)',
  },
];

// Every page outside the readings and the network belongs to the archive (catalogues, records, search).
const sectionOf = (url: string): Section => {
  const path = url.split(/[?#]/)[0];
  if (path === '/') return null;
  if (path.startsWith('/grafos')) return 'grafos';
  if (path.startsWith('/mapa')) return 'mapa';
  if (path.startsWith('/itinerario')) return 'itinerarios';
  if (path === '/leituras' || path.startsWith('/leitura/')) return 'leituras';
  if (path === '/changelog') return 'changelog';
  return 'acervo';
};

@Component({
  selector: 'app-site-header',
  imports: [HomeLinkDirective, RouterLink, AtlasIconComponent, TranslatePipe],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
  host: {
    '(document:keydown.escape)': 'close(true)',
    '(document:pointerdown)': 'closeOnOutsidePointer($event)',
    '(focusout)': 'closeWhenFocusLeaves($event)',
  },
})
export class SiteHeaderComponent {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  readonly i18n = inject(I18nService);
  private destroyed = false;
  private readonly menuToggle = viewChild.required<ElementRef<HTMLButtonElement>>('menuToggle');
  readonly menuOpen = signal(false);
  readonly query = signal('');
  readonly section = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => sectionOf(event.urlAfterRedirects)),
    ),
    { initialValue: sectionOf(this.router.url) },
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
    });
    // Sticky elements and fragment scrolling keep clear of the floating header.
    afterNextRender(() => {
      const host = this.element.nativeElement;
      const root = host.ownerDocument.documentElement;
      const publish = () =>
        root.style.setProperty('--header-offset', `${host.offsetHeight + 12}px`);
      publish();
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(publish);
      observer.observe(host);
      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        root.style.removeProperty('--header-offset');
      });
    });
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.menuOpen.set(false);
      });
  }

  toggle(): void {
    this.menuOpen.update((open) => !open);
  }

  warmArchive(): void {
    void import('@core/content/repositories/content-repository.service').then(
      ({ ContentRepository }) => {
        if (!this.destroyed) this.injector.get(ContentRepository).warmBundle();
      },
    );
  }
  /** Readings open from the lean bundle; only the archive explorer needs the full one. */
  warmReadings(): void {
    void import('@core/content/repositories/content-repository.service').then(
      ({ ContentRepository }) => {
        if (!this.destroyed) this.injector.get(ContentRepository).warmReading();
      },
    );
  }
  warmGraph(): void {
    void import('@core/content/repositories/content-repository.service').then(
      ({ ContentRepository }) => {
        if (!this.destroyed) this.injector.get(ContentRepository).warmNetwork();
      },
    );
  }

  search(event: Event): void {
    event.preventDefault();
    void this.router.navigate(['/acervo'], {
      queryParams: { q: this.query().trim() || null },
    });
  }

  close(returnFocus = false): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    if (returnFocus) this.menuToggle().nativeElement.focus();
  }

  closeOnOutsidePointer(event: PointerEvent): void {
    if (!this.element.nativeElement.contains(event.target as Node)) this.close();
  }

  // Tabbing out of an open panel closes it, so focus never moves behind a hidden menu.
  closeWhenFocusLeaves(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.menuOpen()) return;
    if (!this.element.nativeElement.contains(next)) this.close();
  }
}
