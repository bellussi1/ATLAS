import { DOCUMENT, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  editorialSeal,
  readerDate,
  readerProse,
  relationGroups,
} from '@core/content/editorial/reader-voice';
import type { EntityKind } from '@core/content/models/content-schema';
import { amazonBookLink } from '@core/content/queries/amazon-books';
import { itinerariesForEntity, readingsForEntity } from '@core/content/queries/cross-links';
import { entityContext } from '@core/content/queries/entity-context';
import { catalogueUrl, explorerCatalogues } from '@core/content/queries/explorer-catalogues';
import { catalogueForKind, safeExplorerReturn } from '@core/content/queries/knowledge-explorer';
import { contentLanguageLabels, localizedEntity } from '@core/content/queries/localized-content';
import {
  buildRecordRecipe,
  formatTemporalExtent,
  type PersonTimelineCategory,
  recordTocDescriptors,
} from '@core/content/queries/record-recipe';
import { mapQueryParamsForEntity } from '@core/content/queries/world-map';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { EntityProfileComponent } from '@exploration/components/entity-profile/entity-profile.component';
import { AtlasClaimReferencesComponent } from '@shared/ui/claim-references/claim-references.component';
import { AtlasGeometricIllustrationComponent } from '@shared/ui/geometric-illustration/geometric-illustration.component';
import { illustrationPalette } from '@shared/ui/geometric-illustration/illustration';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';
import { AtlasLicensedAssetComponent } from '@shared/ui/licensed-asset/licensed-asset.component';
import { NotFoundMessageComponent } from '@shared/ui/not-found-message/not-found-message.component';
import { RelationEntryComponent } from '@shared/ui/relation-entry/relation-entry.component';
import { AtlasSealComponent } from '@shared/ui/seal/seal.component';

const LINKED_KIND_KEY: Partial<Record<EntityKind, UiTranslationKey>> = {
  person: 'recordCard.kind.person',
  work: 'recordCard.kind.work',
  concept: 'recordCard.kind.concept',
  event: 'recordCard.kind.event',
  ideology: 'recordCard.kind.ideology',
  institution: 'recordCard.kind.institution',
  party: 'recordCard.kind.party',
  place: 'recordCard.kind.place',
  government: 'recordCard.kind.government',
  'historical-polity': 'recordCard.kind.historical-polity',
};

function formatCoordinatesFact(coords: {
  lat: number;
  lon: number;
  source?: string;
  retrievedAt?: string;
}): string {
  const base = `${coords.lat}°, ${coords.lon}°`;
  const meta = [coords.source, coords.retrievedAt ? readerDate(coords.retrievedAt) : '']
    .filter(Boolean)
    .join(', ');
  return meta ? `${base} · ${meta}` : base;
}

@Component({
  selector: 'app-record',
  imports: [
    AtlasIconComponent,
    AtlasGeometricIllustrationComponent,
    RouterLink,
    AtlasLicensedAssetComponent,
    AtlasSealComponent,
    AtlasClaimReferencesComponent,
    EntityProfileComponent,
    NotFoundMessageComponent,
    RelationEntryComponent,
    TranslatePipe,
  ],
  templateUrl: './record.component.html',
  styleUrl: './record.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);
  private readonly location = inject(Location);
  private readonly i18n = inject(I18nService);
  readonly repository = inject(ContentRepository);
  protected readonly sequenceColumns = [
    {
      side: 'before',
      heading: 'record.recipe.event.sequence.beforeHeading',
      empty: 'record.recipe.event.sequence.beforeEmpty',
    },
    {
      side: 'after',
      heading: 'record.recipe.event.sequence.afterHeading',
      empty: 'record.recipe.event.sequence.afterEmpty',
    },
  ] as const;
  readonly copyStatus = signal('');
  readonly precisionLabel = computed<Record<string, string>>(() => ({
    year: this.i18n.t('record.precision.year'),
    approximate: this.i18n.t('record.precision.approximate'),
    range: this.i18n.t('record.precision.range'),
    unknown: this.i18n.t('record.precision.unknown'),
  }));
  readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  readonly query = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly origin = computed(() => safeExplorerReturn(this.query().get('origem')));
  readonly returnTree = computed(() =>
    this.origin() ? this.router.parseUrl(this.origin()!) : null,
  );
  readonly originalEntity = computed(() =>
    this.repository.findEntityBySlug(this.params().get('slug')),
  );
  readonly requestedLocale = computed(
    () =>
      this.query().get('idioma') ?? (this.i18n.locale() === 'pt-BR' ? null : this.i18n.locale()),
  );
  readonly presentation = computed(() => {
    const entity = this.originalEntity();
    const locale = this.requestedLocale();
    return entity
      ? localizedEntity(entity, locale, this.repository.entityTranslations(entity.id, locale))
      : undefined;
  });
  readonly entity = computed(() => this.presentation()?.entity);
  /** Country and state records use a flag, which must be shown whole rather than cropped. */
  readonly isFlag = computed(() => {
    const entity = this.entity();
    return (
      entity?.kind === 'place' &&
      (entity.placeCategory === 'country' || entity.placeCategory === 'state')
    );
  });
  readonly languages = contentLanguageLabels;
  /** The hero repeats the context only when it is prose and no section already carries it. */
  readonly heroContext = computed(() => {
    const entity = this.entity();
    const prose = readerProse(entity?.context);
    if (!entity || !prose || prose === entity.summary) return null;
    return entity.sections.some((section) => section.paragraphs.includes(prose)) ? null : prose;
  });
  /** Sections keep their source index, the public `section-N` anchor; ones equal to the lead or with only process notes are skipped. */
  readonly readableSections = computed(() => {
    const entity = this.entity();
    return (entity?.sections ?? [])
      .map((section, index) => ({
        index,
        section: {
          heading: section.heading,
          paragraphs: section.paragraphs.flatMap((paragraph) => readerProse(paragraph) ?? []),
        },
      }))
      .filter(
        ({ section }) =>
          section.paragraphs.length && section.paragraphs.join(' ') !== entity?.summary,
      );
  });
  readonly context = computed(() =>
    this.entity() ? entityContext(this.repository, this.entity()!.id) : undefined,
  );
  /** Own illustration when the record has no licensed picture, so the hero always has an image. */
  readonly illustration = computed(() => {
    const entity = this.entity();
    const atlas = this.atlas();
    if (!entity || !atlas || this.context()?.media) return null;
    return { id: entity.id, kind: entity.kind, palette: illustrationPalette(atlas.id) };
  });
  readonly atlas = computed(() =>
    this.entity() ? this.repository.atlasForEntity(this.entity()!.id) : undefined,
  );
  readonly entry = computed(() =>
    this.repository.discoveryIndex.find((e) => e.id === this.entity()?.id),
  );
  /** Continuous reading that frames this record or its collection. */
  readonly dossier = computed(() => {
    const entity = this.entity();
    return entity ? (readingsForEntity(entity.id, entity.slug, this.atlas()?.id)[0] ?? null) : null;
  });
  /** Published itineraries that visit this record. */
  readonly itineraries = computed(() => {
    const entity = this.entity();
    return entity
      ? itinerariesForEntity(entity.id, entity.slug, this.repository.bundledItineraries)
      : [];
  });
  readonly mapParams = computed(() => {
    const entity = this.originalEntity();
    return entity ? mapQueryParamsForEntity(entity, this.repository.knowledgeGraph) : null;
  });
  /** Purchase link only for records that are books with a known author. */
  readonly amazon = computed(() => {
    const entity = this.entity();
    return entity?.kind === 'work' ? amazonBookLink(entity.slug, entity.title) : null;
  });
  readonly readingMinutes = computed(() => {
    const entity = this.entity();
    if (!entity) return 0;
    const words = [
      entity.summary,
      ...this.readableSections().flatMap(({ section }) => section.paragraphs),
    ]
      .join(' ')
      .match(/\S+/g)?.length;
    return Math.max(1, Math.round((words ?? 0) / 200));
  });
  readonly claims = computed(() =>
    this.repository.knowledgeGraph.atlases.flatMap((atlas) =>
      atlas.claims
        .filter((c) => c.entityId === this.entity()?.id)
        .map((claim) => ({ claim, atlas })),
    ),
  );
  /** Connections by weight of evidence, each read as a sentence. */
  readonly connectionGroups = computed(() => relationGroups(this.context()?.connections ?? []));
  /** Editorial state as a discreet seal, away from the running text. */
  readonly seal = computed(() => {
    const context = this.context();
    return context ? editorialSeal(context) : '';
  });
  /** Direct graph neighbours first, completed with records of the same kind. */
  readonly related = computed(() => {
    const current = this.entry();
    if (!current) return [];
    const byId = new Map(this.repository.discoveryIndex.map((item) => [item.id, item]));
    const picked = new Set<string>([current.id]);
    const list: (typeof this.repository.discoveryIndex)[number][] = [];
    for (const conn of this.context()?.connections ?? []) {
      const target = byId.get(conn.entityId);
      if (target && !picked.has(target.id) && target.path.startsWith('/verbete/')) {
        picked.add(target.id);
        list.push(target);
        if (list.length >= 6) return list;
      }
    }
    for (const item of this.repository.discoveryIndex) {
      if (item.kind === current.kind && !picked.has(item.id) && item.path.startsWith('/verbete/')) {
        picked.add(item.id);
        list.push(item);
        if (list.length >= 6) break;
      }
    }
    return list;
  });
  readonly catalogue = computed(() => {
    const kind = this.entry()?.kind;
    const catalogue = kind
      ? explorerCatalogues.find((item) => item.path === catalogueForKind(kind))
      : undefined;
    return catalogue ? { title: catalogue.title, path: catalogueUrl(catalogue.path) } : undefined;
  });
  readonly facts = computed(() => {
    const entity = this.entity();
    if (!entity) return [];
    const period = entity.temporalExtent;
    const count = (label: string, total: number, target: string) => ({
      label,
      value: String(total),
      target: total ? target : undefined,
    });
    return [
      ...(period
        ? [
            {
              label: this.i18n.t('record.facts.period'),
              value: formatTemporalExtent(period) ?? this.precisionLabel()[period.precision],
              target: undefined,
            },
          ]
        : []),
      ...(entity.kind === 'place' && entity.coordinates
        ? [
            {
              label: this.i18n.t('record.facts.coordinates'),
              value: formatCoordinatesFact(entity.coordinates),
              target: undefined,
            },
          ]
        : []),
      {
        label: this.i18n.t('record.facts.reading'),
        value: this.i18n.t('record.facts.readingMinutes', { minutes: this.readingMinutes() }),
        target: undefined,
      },
      {
        label: this.i18n.t('record.facts.sections'),
        value: String(this.readableSections().length),
        target: undefined,
      },
      count(this.i18n.t('record.facts.claims'), this.claims().length, 'claims-title'),
      count(
        this.i18n.t('record.facts.connections'),
        this.context()?.connections.length ?? 0,
        'connections-title',
      ),
      count(
        this.i18n.t('record.facts.sources'),
        this.context()?.sources.length ?? 0,
        'sources-title',
      ),
    ];
  });
  readonly recipe = computed(() => {
    const entity = this.entity();
    if (!entity) return null;
    return buildRecordRecipe({
      entity,
      graph: this.repository.knowledgeGraph,
      connections: this.context()?.connections ?? [],
      hasMedia: Boolean(this.context()?.media),
      hasIllustration: Boolean(this.illustration()),
      narrativeSections: this.readableSections(),
      hasRelated: this.related().length > 0,
    });
  });
  readonly toc = computed(() => {
    const currentRecipe = this.recipe();
    if (!currentRecipe) return [];
    return recordTocDescriptors(currentRecipe).map((item) => ({
      id: item.id,
      label: item.labelKey ? this.i18n.t(item.labelKey) : (item.label ?? ''),
    }));
  });
  readonly linkQueryParams = computed(() => ({
    idioma: this.query().get('idioma'),
    origem: this.query().get('origem'),
  }));
  readonly consulted = readerDate;

  constructor() {
    effect(() => {
      if (this.requestedLocale() !== 'en') return;
      const entity = this.originalEntity();
      if (entity) {
        void this.repository.loadLocaleEntity('en', entity.id).catch(() => null);
      }
    });
  }

  timelineCategoryKey(category: PersonTimelineCategory) {
    return `record.recipe.person.timeline.category.${category}` as const;
  }
  linkedKindKey(kind: EntityKind): UiTranslationKey {
    return LINKED_KIND_KEY[kind] ?? 'recordCard.kind.record';
  }
  pathFor(id: string): string {
    return (
      this.repository.discoveryIndex.find((e) => e.id === id)?.path ?? catalogueUrl('entidades')
    );
  }
  anchorHref(id: string): string {
    const path = this.entry()?.path ?? this.doc.location?.pathname ?? '';
    const params = new URLSearchParams();
    const query = this.query();
    for (const key of query.keys) {
      for (const value of query.getAll(key)) {
        params.append(key, value);
      }
    }
    const search = params.toString();
    return `${path}${search ? `?${search}` : ''}#${encodeURIComponent(id)}`;
  }
  scrollToSection(event: MouseEvent, id: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const href = this.anchorHref(id);
    if (this.location.path(true) !== href) {
      this.location.go(href);
    }
    const target = this.doc.getElementById(id);
    const win = this.doc.defaultView;
    if (!target || !win) return;
    const focusEl = target.matches('h1, h2, h3, h4, h5, h6')
      ? target
      : (target.querySelector<HTMLElement>('h2, h3') ?? target);
    const headerOffset =
      Number.parseFloat(
        win.getComputedStyle(this.doc.documentElement).getPropertyValue('--header-offset'),
      ) || 0;
    const headerClearance = headerOffset + 16;
    const rect = focusEl.getBoundingClientRect();
    const available = Math.max(0, win.innerHeight - headerClearance);
    const desiredTop = headerClearance + Math.max(24, Math.round((available - rect.height) * 0.4));
    const top = Math.max(0, Math.round(win.scrollY + rect.top - desiredTop));
    const reducedMotion =
      this.doc.documentElement.classList.contains('atlas-reduced-motion') ||
      Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    win.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
    target.focus?.({ preventScroll: true });
  }
  /** Copies the record's permanent address; the button replaces the link to the page itself. */
  async copyLink(): Promise<void> {
    const url = new URL(this.entry()?.path ?? this.doc.location.pathname, this.doc.location.origin);
    const clipboard = this.doc.defaultView?.navigator.clipboard;
    if (!clipboard) {
      this.copyStatus.set(this.i18n.t('record.actions.copyFallback'));
      return;
    }
    try {
      await clipboard.writeText(url.href);
      this.copyStatus.set(this.i18n.t('record.actions.copied'));
    } catch {
      this.copyStatus.set(this.i18n.t('record.actions.copyFallback'));
    }
  }
}
