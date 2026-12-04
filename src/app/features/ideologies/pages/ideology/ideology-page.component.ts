import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { pendingUntilEvent, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { isUnlistedReading } from '@core/content/editorial/public-readings';
import type { Source } from '@core/content/models/content-schema';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { readingPath } from '@core/routing/reading-routes';
import { ChapterReviewComponent } from '@ideologies/components/chapter-review/chapter-review.component';
import { EditorialSourcesComponent } from '@ideologies/components/editorial-sources/editorial-sources.component';
import { IdeologyBlockComponent } from '@ideologies/components/ideology-block/ideology-block.component';
import { IdeologyPosterComponent } from '@ideologies/components/ideology-poster/ideology-poster.component';
import { IdeologyReadingComponent } from '@ideologies/components/ideology-reading/ideology-reading.component';
import { KnowledgeTextComponent } from '@ideologies/components/knowledge-text/knowledge-text.component';
import { IdeologyReadingEndComponent } from '@ideologies/components/reading-end/reading-end.component';
import { companionOf, connectionsOf, paletteOf } from '@ideologies/data/ideology-readings';
import { publishedIdeologies } from '@ideologies/data/published-ideologies';
import { chapterGroup } from '@ideologies/models/ideology-chapters';
import type { IdeologyDossier, PageBlock } from '@ideologies/models/ideology-page.schema';
import type {
  IdeologyReadingSection,
  StudyStatus,
} from '@ideologies/models/ideology-reading-section';
import { IdeologyRepository } from '@ideologies/services/ideology-repository.service';
import { chapterReviews } from '@ideologies/utils/chapter-review';
import {
  isAiTranslatedReading,
  localizeIdeologyDossier,
} from '@ideologies/utils/localized-reading';
import { planPageMedia } from '@ideologies/utils/page-media-plan';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';
import { AtlasSealComponent, type SealTone } from '@shared/ui/seal/seal.component';
import { BehaviorSubject, catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';

const STUDY_STORAGE_PREFIX = 'atlas.study.v1.';

function loadStudyMap(slug: string): Record<string, 'mastered' | 'review'> {
  if (!slug || typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(`${STUDY_STORAGE_PREFIX}${slug}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, 'mastered' | 'review'> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v === 'mastered' || v === 'review') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

type GalleryBlock = Extract<PageBlock, { type: 'entities' | 'explorations' }>;

export type ChapterBlockGroup =
  | {
      kind: 'gallery';
      items: readonly { block: GalleryBlock; blockId: string }[];
    }
  | {
      kind: 'single';
      block: PageBlock;
      blockId: string;
    };

function isGalleryBlock(block: PageBlock): block is GalleryBlock {
  return block.type === 'entities' || block.type === 'explorations';
}

function groupChapterBlocks(
  chapter: IdeologyDossier['page']['chapters'][number],
): ChapterBlockGroup[] {
  const groups: ChapterBlockGroup[] = [];
  chapter.blocks.forEach((block, blockIndex) => {
    const blockId = `${chapter.id}-${blockIndex}`;
    if (isGalleryBlock(block)) {
      const prev = groups.at(-1);
      if (prev?.kind === 'gallery') {
        groups[groups.length - 1] = {
          kind: 'gallery',
          items: [...prev.items, { block, blockId }],
        };
        return;
      }
      groups.push({ kind: 'gallery', items: [{ block, blockId }] });
      return;
    }
    groups.push({ kind: 'single', block, blockId });
  });
  return groups;
}

interface PageState {
  status: 'loading' | 'error' | 'missing' | 'ready';
  dossier: IdeologyDossier | null;
}
@Component({
  selector: 'app-ideology-page',
  imports: [
    TranslatePipe,
    RouterLink,
    IdeologyBlockComponent,
    ChapterReviewComponent,
    KnowledgeTextComponent,
    IdeologyReadingComponent,
    IdeologyReadingEndComponent,
    EditorialSourcesComponent,
    IdeologyPosterComponent,
    AtlasGeometricMosaicComponent,
    AtlasSealComponent,
  ],
  templateUrl: './ideology-page.component.html',
  styleUrl: './ideology-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdeologyPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly repository = inject(ContentRepository);
  private readonly ideologies = inject(IdeologyRepository);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly i18n = inject(I18nService);
  private readonly retry = new BehaviorSubject(0);
  private readonly injector = inject(Injector);
  readonly state = signal<PageState>({ status: 'loading', dossier: null });
  private readonly activeTranslation = computed(() => {
    const base = this.state().dossier;
    if (!base || this.i18n.locale() !== 'en') return null;
    return this.repository.readingTranslation?.(base.page.slug, 'en') ?? null;
  });
  readonly dossier = computed(() => {
    const base = this.state().dossier;
    if (!base) return null;
    return localizeIdeologyDossier(base, this.activeTranslation());
  });
  readonly page = computed(() => this.dossier()?.page);
  readonly showingAiTranslation = computed(() => isAiTranslatedReading(this.activeTranslation()));
  readonly contentLang = computed(() => (this.activeTranslation() ? 'en' : null));
  readonly basePath = computed(() => readingPath(this.page()?.slug ?? ''));
  readonly palette = computed(() => {
    const page = this.page();
    return page ? paletteOf(page) : 'atlas';
  });
  /** The editorial seal reads the recorded status; a draft never presents itself as reviewed. */
  readonly reviewSummary = computed(() => {
    const review = this.page()?.review;
    if (!review) return this.i18n.t('ideologyPage.review.fallbackSeal');
    const status = this.i18n.t(
      review.status === 'rascunho'
        ? 'ideologyPage.status.draft'
        : review.status === 'revisado'
          ? 'ideologyPage.status.reviewed'
          : 'ideologyPage.status.sourced',
    );
    const reviewer =
      review.status === 'revisado' && review.reviewer
        ? this.i18n.t('ideologyPage.reviewer.named', { reviewer: review.reviewer })
        : this.i18n.t('ideologyPage.reviewer.pending');
    return this.i18n.t('ideologyPage.review.summaryPattern', { status, reviewer });
  });
  /** Ink of the editorial seal: green once a review is recorded, neutral for drafts. */
  readonly reviewTone = computed<SealTone>(() => {
    const status = this.page()?.review?.status;
    return status === 'revisado' ? 'mata' : status === 'rascunho' ? 'neutral' : 'accent';
  });
  readonly roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  /** Text for the always-present status region: screen readers announce changes to a live region that already exists. */
  readonly stateAnnouncement = computed(() => {
    if (this.page()) return '';
    switch (this.state().status) {
      case 'loading':
        return 'Carregando a leitura.';
      case 'error':
        return 'Não foi possível carregar esta leitura.';
      default:
        return 'Esta leitura ainda não está disponível.';
    }
  });
  readonly sections = computed<IdeologyReadingSection[]>(() =>
    (this.page()?.chapters ?? []).map((c) => ({
      anchor: c.anchor,
      title: c.title,
      minutes: c.minutes,
      coverage: c.coverage,
      group: chapterGroup(c.id),
      studyStatus: this.chapterStudyStatus(c.anchor),
    })),
  );
  private readonly studyMap = signal<Record<string, 'mastered' | 'review'>>({});
  /** Chapters that already carry an editorial chronology block. */
  readonly chaptersWithChronology = computed(
    () =>
      new Set(
        (this.page()?.chapters ?? [])
          .filter((chapter) => chapter.blocks.some((block) => block.type === 'chronology'))
          .map((chapter) => chapter.anchor),
      ),
  );
  readonly mediaPlan = computed(() => {
    const page = this.page();
    return page ? planPageMedia(page, this.repository.knowledgeGraph) : new Map();
  });
  /** Recall question and spaced revisit per chapter, derived from the graph. */
  readonly reviews = computed(() => {
    const page = this.page();
    if (!page) return [];
    const graph = this.repository.knowledgeGraph;
    return chapterReviews(
      page.chapters,
      graph.atlases.find((a) => a.id === page.atlasId),
      (ids) => this.sources(ids),
    );
  });
  readonly minutes = computed(
    () => this.page()?.chapters.reduce((sum, c) => sum + c.minutes, 0) ?? 0,
  );
  /** Minutes left after each chapter, for the reading measure in the margin. */
  readonly remaining = computed(() => {
    const chapters = this.page()?.chapters ?? [];
    return chapters.map((_, i) => chapters.slice(i + 1).reduce((sum, c) => sum + c.minutes, 0));
  });
  readonly companion = computed(() => companionOf(this.page()?.slug ?? ''));
  readonly connections = computed(() => connectionsOf(this.page()?.slug ?? ''));

  constructor() {
    effect(() => {
      const slug = this.page()?.slug ?? '';
      this.studyMap.set(loadStudyMap(slug));
    });
    effect(() => {
      const slug = this.state().dossier?.page.slug;
      if (slug && this.i18n.locale() === 'en') {
        void this.repository.loadLocaleReading?.('en', slug);
      }
    });
    effect(() => {
      const state = this.state();
      const currentDossier = this.dossier();
      this.i18n.locale();
      this.title.setTitle(
        currentDossier
          ? this.i18n.t('ideologyPage.meta.titleReady', { title: currentDossier.page.title })
          : state.status === 'missing'
            ? this.i18n.t('ideologyPage.meta.titleMissing')
            : this.i18n.t('ideologyPage.meta.titleLoading'),
      );
    });
    combineLatest([this.route.paramMap, this.retry])
      .pipe(
        switchMap(([params]) =>
          this.ideologies
            .loadIdeology(params.get('slug') ?? this.route.snapshot.data['slug'] ?? 'marxismo')
            .pipe(
              pendingUntilEvent(this.injector),
              map((dossier): PageState => ({ status: dossier ? 'ready' : 'missing', dossier })),
              catchError(() => of<PageState>({ status: 'error', dossier: null })),
              startWith<PageState>({ status: 'loading', dossier: null }),
            ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((state) => {
        this.state.set(state);
        if (
          (state.dossier &&
            (isUnlistedReading(state.dossier.page.slug) ||
              publishedIdeologies[state.dossier.page.slug]?.unlisted)) ||
          state.status === 'missing'
        ) {
          this.meta.updateTag({ name: 'robots', content: 'noindex, follow' });
        } else if (state.dossier) {
          this.meta.updateTag({
            name: 'robots',
            content: 'index, follow, max-image-preview:large',
          });
        }
      });
  }
  blockGroups(chapter: IdeologyDossier['page']['chapters'][number]): ChapterBlockGroup[] {
    return groupChapterBlocks(chapter);
  }
  chapterStudyStatus(anchor: string): StudyStatus {
    return this.studyMap()[anchor] ?? 'unmarked';
  }
  setChapterStudyStatus(anchor: string, status: StudyStatus): void {
    const slug = this.page()?.slug;
    this.studyMap.update((current) => {
      const next = { ...current };
      if (status === 'unmarked') delete next[anchor];
      else next[anchor] = status;
      if (slug && typeof localStorage !== 'undefined') {
        try {
          if (Object.keys(next).length) {
            localStorage.setItem(`${STUDY_STORAGE_PREFIX}${slug}`, JSON.stringify(next));
          } else {
            localStorage.removeItem(`${STUDY_STORAGE_PREFIX}${slug}`);
          }
        } catch {
          // Storage may be unavailable in private browsing or when quota is full.
        }
      }
      return next;
    });
  }
  reload(): void {
    this.retry.next(this.retry.value + 1);
  }
  sources(ids: string[]): Source[] {
    const seen = new Set<string>();
    return ids.flatMap((id) => {
      if (seen.has(id)) return [];
      seen.add(id);
      return (
        [
          ...(this.state().dossier?.supplement.sources ?? []),
          ...this.repository.knowledgeGraph.atlases.flatMap((a) => a.sources),
        ].find((s) => s.id === id) ?? []
      );
    });
  }
  /** Unique references, so the chapter summary matches the rendered list. */
  sourceCount(ids: string[]): number {
    return this.sources(ids).length;
  }
  /** A bibliography block already lists the chapter's sources in its own section. */
  bibliographyCovers(chapter: IdeologyDossier['page']['chapters'][number]): boolean {
    const block = chapter.blocks.find((item) => item.type === 'sources');
    if (!block?.sourceIds.length) return false;
    const listed = new Set(block.sourceIds);
    return chapter.sourceIds.every((id) => listed.has(id));
  }
}
