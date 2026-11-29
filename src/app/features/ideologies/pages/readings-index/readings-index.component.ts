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
import { Router, RouterLink } from '@angular/router';
import { rankByPopularity } from '@core/analytics/popularity';
import { explorerPage } from '@core/content/queries/knowledge-explorer';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { readingPath } from '@core/routing/reading-routes';
import popularity from '@metrics/popularity.json';
import { AtlasHeadingDirective } from '@shared/directives/heading/heading.directive';
import { AtlasChevronComponent } from '@shared/ui/chevron/chevron.component';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';
import type { MosaicPalette } from '@shared/ui/geometric-mosaic/mosaic-tiles';
import {
  AtlasPaginationComponent,
  scrollToListTop,
} from '@shared/ui/pagination/pagination.component';
import { AtlasSealComponent } from '@shared/ui/seal/seal.component';
import { AtlasStampComponent } from '@shared/ui/stamp/stamp.component';
import { AtlasTextFieldComponent } from '@shared/ui/text-field/text-field.component';

import homeStats from '../../../../../../generated/home-stats.json';

interface ReadingCard {
  slug: string;
  title: string;
  kind?: string;
  tagline: string;
  summary: string;
  statusLabel: string;
  minutes?: number;
  chapters?: number;
  completeChapters?: number;
  palette: MosaicPalette;
  seed: number;
  excerpt: { heading: string; paragraph: string };
}

type StatusFilter = 'all' | 'reviewed' | 'draft';

/** Catalogue key for each compiled (pt-BR) status label of a reading card. */
const STATUS_LABEL_KEYS: Readonly<Record<string, UiTranslationKey>> = {
  'Rascunho com fontes · revisão pendente': 'readingsIndex.card.status.draft',
  'Com fontes · revisão pendente': 'readingsIndex.card.status.sourced',
  'Revisão registrada': 'readingsIndex.card.status.reviewed',
  'Revisão pendente': 'readingsIndex.card.status.pending',
};

/** Two rows of two cards. */
const READINGS_PAGE_SIZE = 4;

const compiledStats = homeStats as { readings: ReadingCard[] };

@Component({
  selector: 'app-readings-index',
  imports: [
    RouterLink,
    AtlasHeadingDirective,
    AtlasGeometricMosaicComponent,
    AtlasTextFieldComponent,
    AtlasChevronComponent,
    AtlasPaginationComponent,
    AtlasSealComponent,
    AtlasStampComponent,
    TranslatePipe,
  ],
  templateUrl: './readings-index.component.html',
  styleUrl: './readings-index.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReadingsIndexComponent {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly repository = inject(ContentRepository);
  private readonly i18n = inject(I18nService);
  readonly readings = rankByPopularity(
    compiledStats.readings,
    (item) => `/leitura/${item.slug}`,
    popularity,
    { eligible: (item) => !this.isDraft(item) },
  );
  readonly query = signal('');

  readonly statusFilter = signal<StatusFilter>('all');

  readonly reviewedCount = computed(
    () => this.readings.filter((item) => !this.isDraft(item)).length,
  );
  readonly draftCount = computed(() => this.readings.filter((item) => this.isDraft(item)).length);

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.readings.filter((item) => {
      const isDraft = this.isDraft(item);
      if (filter === 'reviewed' && isDraft) {
        return false;
      }
      if (filter === 'draft' && !isDraft) {
        return false;
      }
      if (!q) return true;
      const haystack =
        `${item.title} ${item.kind ?? ''} ${item.tagline} ${item.summary}`.toLowerCase();
      return haystack.includes(q);
    });
  });

  readonly page = signal(1);
  /** Side the new page enters from, so the cards follow the reader's direction. */
  readonly pageDirection = signal<'next' | 'prev'>('next');
  readonly paged = computed(() => explorerPage(this.filtered(), this.page(), READINGS_PAGE_SIZE));

  /**
   * Cards of the current page in the active locale. English text comes from the on-demand reading
   * packs (`locale-en-reading-<slug>`), so pt-BR keeps zero extra bytes; untranslated readings keep
   * their pt-BR text.
   */
  readonly visibleCards = computed(() => {
    const locale = this.i18n.locale();
    const page = this.paged();
    if (locale !== 'en') return page.items;
    this.loadedTranslations();
    return page.items.map((item) => {
      const text = this.repository.readingTranslation(item.slug, 'en')?.text;
      return text
        ? {
            ...item,
            title: text.title,
            kind: text.kicker,
            tagline: text.kicker,
            summary: text.summary,
          }
        : item;
    });
  });
  private readonly loadedTranslations = signal(0);

  constructor() {
    // A new filter starts from the first page.
    effect(() => {
      this.query();
      this.statusFilter();
      untracked(() => this.page.set(1));
    });
    // In English, fetch the translation packs of the cards on the current page only.
    effect(() => {
      if (this.i18n.locale() !== 'en') return;
      const slugs = this.paged().items.map((item) => item.slug);
      void Promise.all(slugs.map((slug) => this.repository.loadLocaleReading('en', slug))).then(
        (packs) => {
          if (packs.some(Boolean)) this.loadedTranslations.update((value) => value + 1);
        },
      );
    });
  }

  /** Marks pt-BR card text shown inside the English interface (reading not translated yet). */
  contentLang(item: Pick<ReadingCard, 'slug'>): string | null {
    if (this.i18n.locale() !== 'en') return null;
    return this.repository.readingTranslation(item.slug, 'en') ? null : 'pt-BR';
  }

  statusKey(item: Pick<ReadingCard, 'statusLabel'>): UiTranslationKey {
    return STATUS_LABEL_KEYS[item.statusLabel] ?? 'readingsIndex.card.status.pending';
  }

  goToPage(page: number): void {
    this.pageDirection.set(page < this.paged().page ? 'prev' : 'next');
    this.page.set(page);
    afterNextRender(() => scrollToListTop(this.document.getElementById('readings-results')), {
      injector: this.injector,
    });
  }

  entryPath(slug: string): string {
    return readingPath(slug);
  }

  setFilter(filter: StatusFilter): void {
    this.statusFilter.set(filter);
  }

  clearFilters(): void {
    this.query.set('');
    this.statusFilter.set('all');
  }

  openRandomReading(): void {
    const list = this.filtered();
    const pool = list.length ? list : this.readings;
    if (!pool.length) return;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    void this.router.navigateByUrl(this.entryPath(picked.slug));
  }

  isDraft(item: Pick<ReadingCard, 'statusLabel'>): boolean {
    return item.statusLabel.toLowerCase().includes('rascunho');
  }
}
