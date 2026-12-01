import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { featureWithEditorialSlot, rankByPopularity } from '@core/analytics/popularity';
import { catalogueUrl, explorerCatalogues } from '@core/content/queries/explorer-catalogues';
import { WORLD_MAP_ERA_PRESETS } from '@core/content/queries/world-map-eras';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { readingPath } from '@core/routing/reading-routes';
import type { LastReadingState } from '@layouts/app-shell/app-shell.component';
import popularity from '@metrics/popularity.json';
import { AtlasRevealDirective } from '@shared/directives/reveal/reveal.directive';
import { AtlasChevronComponent } from '@shared/ui/chevron/chevron.component';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';
import type { MosaicPalette } from '@shared/ui/geometric-mosaic/mosaic-tiles';
import { AtlasStampComponent, type StampTone } from '@shared/ui/stamp/stamp.component';

import homeStats from '../../../../generated/home-stats.json';
import { HomeHeroComponent } from './hero/home-hero.component';
import { HomeHowtoComponent } from './howto/howto.component';
import type { PosterLoomMode } from './poster-loom/poster-loom.component';

interface HomeReading {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  statusLabel: string;
  palette: MosaicPalette;
  seed: number;
  excerpt: { heading: string; paragraph: string };
}

interface HomeData {
  updatedAt: string;
  counts: {
    verbetes: number;
    entities: number;
    relations: number;
    documentedRelations: number;
    dated: number;
    sources: number;
    nodes: number;
    links: number;
    readings: number;
    chapters: number;
  };
  readings: HomeReading[];
}

interface HomeItinerary {
  slug: string;
  kindKey: UiTranslationKey;
  titleKey: UiTranslationKey;
  questionKey: UiTranslationKey;
  stopsKey: UiTranslationKey;
  palette: MosaicPalette;
  seed: number;
}

const FEATURED_ITINERARIES: readonly HomeItinerary[] = [
  {
    slug: 'trabalhismo-e-estado-social',
    kindKey: 'home.itinerary.trabalhismo.kind',
    titleKey: 'home.itinerary.trabalhismo.title',
    questionKey: 'home.itinerary.trabalhismo.question',
    stopsKey: 'home.itinerary.trabalhismo.stops',
    palette: 'tissi',
    seed: 17,
  },
  {
    slug: 'comparativo-liberdade',
    kindKey: 'home.itinerary.liberdade.kind',
    titleKey: 'home.itinerary.liberdade.title',
    questionKey: 'home.itinerary.liberdade.question',
    stopsKey: 'home.itinerary.liberdade.stops',
    palette: 'atlas',
    seed: 23,
  },
  {
    slug: 'criticas-aos-autoritarismos',
    kindKey: 'home.itinerary.autoritarismos.kind',
    titleKey: 'home.itinerary.autoritarismos.title',
    questionKey: 'home.itinerary.autoritarismos.question',
    stopsKey: 'home.itinerary.autoritarismos.stops',
    palette: 'liberal',
    seed: 31,
  },
];

const compiledHome = homeStats as HomeData;

/** Same families as the record cards: people rose, works and sources ochre, polities jenipapo. */
const catalogueStamps: Record<string, StampTone> = {
  pessoas: 'rosa',
  obras: 'ocre',
  paises: 'jenipapo',
  acontecimentos: 'urucum',
  conceitos: 'mata',
  fontes: 'ocre',
};

@Component({
  selector: 'app-home-page',
  imports: [
    AtlasChevronComponent,
    AtlasGeometricMosaicComponent,
    AtlasRevealDirective,
    AtlasStampComponent,
    HomeHeroComponent,
    HomeHowtoComponent,
    RouterLink,
    TranslatePipe,
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
  host: {
    '[attr.data-tone]': 'tone()',
    '[style.--tint]': 'tint()',
  },
})
export class HomePage {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly lastReading = signal<LastReadingState | null>(this.readLastReading());
  private readonly destroyRef = inject(DestroyRef);
  /** The poster keeps the base colour; each later section tints the page, as in the readings. */
  readonly tone = signal(0);
  /** Base colour for the poster, then one tint per section step (`--tint-n` in styles/tokens/_semantic.scss). */
  readonly tint = computed(() =>
    this.tone() ? `var(--tint-${this.tone()})` : 'var(--color-canvas)',
  );
  readonly seed = signal(7);
  /** Door under the pointer or focus; the poster previews that destination. */
  readonly doorMode = signal<PosterLoomMode | null>(null);
  /** Catalogues offered on the home page; the search page lists the rest. */
  readonly catalogues = explorerCatalogues
    .filter((catalogue) =>
      ['pessoas', 'obras', 'paises', 'acontecimentos', 'conceitos', 'fontes'].includes(
        catalogue.path,
      ),
    )
    .map((catalogue) => ({
      ...catalogue,
      titleKey: `catalogue.${catalogue.path}.title` as UiTranslationKey,
      descriptionKey: `catalogue.${catalogue.path}.description` as UiTranslationKey,
    }));
  readonly stats = compiledHome.counts;
  readonly catalogueUrl = catalogueUrl;
  /** Published readings compiled into the home, ranked by 30-day audiences with one editorial slot. */
  readonly readings = featureWithEditorialSlot(
    compiledHome.readings,
    (item) => `/leitura/${item.slug}`,
    popularity,
    4,
    { eligible: (item) => !item.statusLabel.toLowerCase().includes('rascunho') },
  );
  readonly featuredItineraries = rankByPopularity(
    FEATURED_ITINERARIES,
    (item) => `/itinerario/${item.slug}`,
    popularity,
  );
  /** Dated windows of the world map timeline, linked straight into `/mapa`. */
  readonly mapEras = WORLD_MAP_ERA_PRESETS.filter((era) => era.yearFrom !== null);

  constructor() {
    // The prerendered page ships one composition; each visit then draws its own, before the
    // poster's entrance finishes, so the swap reads as part of the entrance.
    afterNextRender(() => this.seed.set(Math.floor(Math.random() * 9973)));
    afterNextRender(() => {
      const win = this.document.defaultView;
      if (!win || typeof win.requestAnimationFrame !== 'function') return;
      const host = this.host.nativeElement;
      let sections: HTMLElement[] = [];
      let offsets: number[] = [];
      let frame = 0;
      // Reading the section rectangles is reserved for layout changes. Scroll only compares
      // against cached offsets, so it never forces a synchronous reflow.
      const update = () => {
        frame = 0;
        let active = 0;
        const line = win.scrollY + 150;
        for (let index = 0; index < offsets.length; index++)
          if (offsets[index] < line) active = index;
        this.tone.set(active % 6);
      };
      const scheduleUpdate = () => {
        if (!frame) frame = win.requestAnimationFrame(update);
      };
      const measure = () => {
        frame = 0;
        sections = [...host.querySelectorAll<HTMLElement>('[data-tone-section]')];
        const y = win.scrollY;
        offsets = sections.map((section) => section.getBoundingClientRect().top + y);
        update();
      };
      const scheduleMeasure = () => {
        if (!frame) frame = win.requestAnimationFrame(measure);
      };
      win.addEventListener('scroll', scheduleUpdate, { passive: true });
      win.addEventListener('resize', scheduleMeasure);
      const observer =
        typeof win.ResizeObserver === 'function' ? new win.ResizeObserver(scheduleMeasure) : null;
      observer?.observe(host);
      // Measure after the first paint so the read does not force a synchronous layout.
      frame = win.requestAnimationFrame(() => {
        frame = win.requestAnimationFrame(measure);
      });
      void this.document.fonts?.ready.then(scheduleMeasure);
      this.destroyRef.onDestroy(() => {
        win.removeEventListener('scroll', scheduleUpdate);
        win.removeEventListener('resize', scheduleMeasure);
        win.cancelAnimationFrame(frame);
        observer?.disconnect();
      });
    });
  }

  readonly entryPath = (slug: string) => readingPath(slug);

  recompose(): void {
    this.seed.update((seed) => (seed * 31 + 17) % 9973);
  }

  /** Stamp paper per catalogue, matching the record card families. */
  doorTone(path: string): StampTone {
    return catalogueStamps[path] ?? 'cal';
  }

  private readLastReading(): LastReadingState | null {
    if (!this.isBrowser) return null;
    try {
      const raw = this.document.defaultView?.localStorage.getItem('atlas.lastReading');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<LastReadingState>;
      if (typeof parsed.path === 'string' && typeof parsed.title === 'string') {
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
}
