import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  Injector,
  signal,
  untracked,
} from '@angular/core';
import { pendingUntilEvent, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { rankByPopularity } from '@core/analytics/popularity';
import { explorerPage } from '@core/content/queries/knowledge-explorer';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import {
  type ItineraryDestination,
  type ItineraryKind,
  itineraryKindLabels,
  itineraryKinds,
} from '@itineraries/models/itinerary.schema';
import type { ItinerarySummary } from '@itineraries/models/itinerary-summary';
import { ItineraryProgressService } from '@itineraries/services/itinerary-progress.service';
import { ItineraryRepository } from '@itineraries/services/itinerary-repository.service';
import { resolveItineraryDestination } from '@itineraries/utils/itinerary-destination';
import {
  ITINERARY_KIND_UI_KEYS,
  localizeItinerarySummary,
} from '@itineraries/utils/localized-itinerary';
import popularity from '@metrics/popularity.json';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';
import type { MosaicPalette } from '@shared/ui/geometric-mosaic/mosaic-tiles';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';
import {
  AtlasPaginationComponent,
  scrollToListTop,
} from '@shared/ui/pagination/pagination.component';
import { AtlasSealComponent } from '@shared/ui/seal/seal.component';
import { AtlasStampComponent } from '@shared/ui/stamp/stamp.component';
import { from } from 'rxjs';

/** Two rows of two cards. */
const ITINERARIES_PAGE_SIZE = 4;

const KIND_PALETTES: Record<ItineraryKind, MosaicPalette> = {
  historico: 'tissi',
  comparativo: 'atlas',
  conceitual: 'liberal',
  institucional: 'social-democracia',
};

@Component({
  selector: 'app-itineraries-index',
  imports: [
    RouterLink,
    AtlasGeometricMosaicComponent,
    AtlasIconComponent,
    AtlasPaginationComponent,
    AtlasSealComponent,
    AtlasStampComponent,
    TranslatePipe,
  ],
  templateUrl: './itineraries-index.component.html',
  styleUrl: './itineraries-index.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItinerariesIndexComponent {
  private readonly repository = inject(ItineraryRepository);
  private readonly content = inject(ContentRepository);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly i18n = inject(I18nService);
  private readonly progress = inject(ItineraryProgressService);

  readonly kindLabels = itineraryKindLabels;
  readonly kindUiKeys = ITINERARY_KIND_UI_KEYS;
  readonly kinds = itineraryKinds;
  readonly loading = signal(true);
  private readonly rawItems = signal<readonly ItinerarySummary[]>([]);
  readonly items = computed(() => {
    const list = this.rawItems();
    if (this.i18n.locale() !== 'en') return list;
    return list.map((item) =>
      localizeItinerarySummary(item, this.content.itineraryTranslation?.(item.slug, 'en')),
    );
  });
  readonly selectedKind = signal<ItineraryKind | 'all'>('all');
  readonly filteredItems = computed(() => {
    const kind = this.selectedKind();
    const all = this.items();
    return kind === 'all' ? all : all.filter((item) => item.kind === kind);
  });
  readonly page = signal(1);
  /** Side the new page enters from, so the cards follow the reader's direction. */
  readonly pageDirection = signal<'next' | 'prev'>('next');
  readonly paged = computed(() =>
    explorerPage(this.filteredItems(), this.page(), ITINERARIES_PAGE_SIZE),
  );

  constructor() {
    effect(() => {
      if (this.i18n.locale() === 'en') {
        void this.content.loadLocaleItineraries?.('en');
      }
    });
    // A new filter starts from the first page.
    effect(() => {
      this.selectedKind();
      untracked(() => this.page.set(1));
    });
    from(this.repository.summaries())
      .pipe(pendingUntilEvent(this.injector), takeUntilDestroyed())
      .subscribe({
        next: (items) => {
          this.rawItems.set(
            rankByPopularity(items, (item) => `/itinerario/${item.slug}`, popularity),
          );
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }

  countForKind(kind: ItineraryKind): number {
    return this.items().filter((item) => item.kind === kind).length;
  }

  paletteFor(kind: ItineraryKind): MosaicPalette {
    return KIND_PALETTES[kind];
  }

  seedFor(slug: string): number {
    let hash = 11;
    for (let i = 0; i < slug.length; i++) {
      hash = (hash * 31 + slug.charCodeAt(i)) % 997;
    }
    return hash;
  }

  /** Stops of this itinerary marked as read in the current browser session. */
  readCount(item: Pick<ItinerarySummary, 'slug' | 'stops'>): number {
    const read = this.progress.readStops(item.slug);
    return item.stops.filter((stop) => read.has(stop.id)).length;
  }

  /** First stop not marked as read, or null when the whole path is done. */
  nextStop<T extends { id: string }>(item: { slug: string; stops: readonly T[] }): T | null {
    const read = this.progress.readStops(item.slug);
    return item.stops.find((stop) => !read.has(stop.id)) ?? null;
  }

  isStopRead(slug: string, stopId: string): boolean {
    return this.progress.isRead(slug, stopId);
  }

  statusLabel(status: ItinerarySummary['status']): string {
    return this.i18n.t(
      status === 'verified' ? 'itineraries.status.verified' : 'itineraries.status.aiReviewed',
    );
  }

  destinationLabel(destination: ItineraryDestination): string {
    return resolveItineraryDestination(destination).kindLabel;
  }

  openRandomItinerary(): void {
    const list = this.filteredItems();
    if (!list.length) return;
    const picked = list[Math.floor(Math.random() * list.length)];
    void this.router.navigate(['/itinerario', picked.slug]);
  }

  goToPage(page: number): void {
    this.pageDirection.set(page < this.paged().page ? 'prev' : 'next');
    this.page.set(page);
    afterNextRender(() => scrollToListTop(this.document.getElementById('itineraries-results')), {
      injector: this.injector,
    });
  }
}
