import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { readerPredicate, readerProse } from '@core/content/editorial/reader-voice';
import { entityMedia } from '@core/content/media/asset-license';
import { ContentMediaPipe } from '@core/content/media/content-media.pipe';
import type { NetworkClaim } from '@core/content/models/content-artifacts';
import type { KnowledgeGraph, Scope } from '@core/content/models/content-schema';
import { itinerariesForEntity, readingsForEntity } from '@core/content/queries/cross-links';
import {
  buildKnowledgeNetwork,
  filterNetwork,
  findNetworkPaths,
  type KnowledgeNetwork,
  labelRelevance,
  linksOf,
  type NetworkEdge,
  type NetworkKindDefinition,
  networkKindDefinition,
  networkKindGroups,
  type NetworkKindId,
  networkKinds,
  type NetworkLayout,
  type NetworkNode,
  type NetworkPoint,
  type NodeLink,
  nodeRadius,
  nodeScaleFor,
  positionClaims,
  relationFamilies,
  relationFamilyDefinition,
  type RelationFamilyId,
  relationNatureDefinition,
  type RelationWeight,
  relationWeightDefinition,
  relationWeights,
  searchNodes,
  selectNetworkPath,
} from '@core/content/queries/knowledge-network';
import {
  LABEL_HEIGHT,
  labelBudget,
  type LabelCandidate,
  labelTextLimit,
  type LabelTier,
  labelWidth,
  type PlacedLabel,
  placeLabels,
  shortenLabel,
  spreadCandidates,
  stableLabelTier,
} from '@core/content/queries/network-labels';
import { mapQueryParamsForEntity } from '@core/content/queries/world-map';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { ThemeService } from '@core/theme/theme.service';
import { AtlasChevronComponent } from '@shared/ui/chevron/chevron.component';
import { AtlasGeometricIllustrationComponent } from '@shared/ui/geometric-illustration/geometric-illustration.component';
import { illustrationPalette } from '@shared/ui/geometric-illustration/illustration';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';
import { AtlasKindIconComponent } from '@shared/ui/kind-icon/kind-icon.component';
import { RelationEntryComponent } from '@shared/ui/relation-entry/relation-entry.component';
import { AtlasSectionSwitcherComponent } from '@shared/ui/section-switcher/section-switcher.component';
import { TourService } from '@shared/ui/tour/tour.service';

import { batchEdgeSegments, type EdgeSegment } from './network-batching';
import {
  AtlasNetworkNextComponent,
  type NetworkNextStep,
} from './network-next/network-next.component';
import { shapePath } from './network-shapes';
import { NetworkSpaceComponent } from './network-space/network-space.component';
import { SpatialNodeIndex } from './network-spatial-index';
import {
  AtlasNetworkStartComponent,
  type NetworkStartEntry,
  type NetworkStartRoute,
} from './network-start/network-start.component';

const ptBrCollator = new Intl.Collator('pt-BR');

interface LabelView extends PlacedLabel {
  worldX: number;
  worldY: number;
  boxWidth: number;
  neighbour: boolean;
  delay: number;
}

interface View {
  x: number;
  y: number;
  k: number;
}

interface PreparedNodeMeta {
  kind: NetworkKindDefinition;
  r: number;
  path: string;
  label: string;
}

interface CachedGraphRuntime {
  network: KnowledgeNetwork;
  nodeIndex: ReadonlyMap<string, NetworkNode>;
  edgeIndex: ReadonlyMap<string, NetworkEdge>;
  preparedNodes: ReadonlyMap<string, PreparedNodeMeta>;
  incidentEdges: ReadonlyMap<string, readonly NetworkEdge[]>;
  counts: {
    kinds: ReadonlyMap<NetworkKindId, number>;
    families: ReadonlyMap<RelationFamilyId, number>;
  };
}

const ALL_SCOPES: ReadonlySet<Scope> = new Set(['nucleo', 'contexto', 'fora']);
const graphRuntimeCache = new WeakMap<KnowledgeGraph, CachedGraphRuntime>();
const layoutPositionsCache = new WeakMap<object, Map<string, NetworkPoint>>();

function runtimeForGraph(graph: KnowledgeGraph): CachedGraphRuntime {
  const existing = graphRuntimeCache.get(graph);
  if (existing) return existing;
  const network = buildKnowledgeNetwork(graph);
  const nodeIndex = new Map<string, NetworkNode>();
  const edgeIndex = new Map<string, NetworkEdge>();
  const preparedNodes = new Map<string, PreparedNodeMeta>();
  const incidentEdges = new Map<string, NetworkEdge[]>();
  const kindCounts = new Map<NetworkKindId, number>();
  const familyCounts = new Map<RelationFamilyId, number>();

  for (const node of network.nodes) {
    nodeIndex.set(node.id, node);
    const kind = networkKindDefinition(node.kind);
    const r = nodeRadius(node.degree);
    preparedNodes.set(node.id, {
      kind,
      r,
      path: shapePath(kind.shape, r),
      label: `${node.title}, ${kind.label.toLowerCase()}, ${node.degree} ${
        node.degree === 1 ? 'ligação' : 'ligações'
      }`,
    });
    kindCounts.set(node.kind, (kindCounts.get(node.kind) ?? 0) + 1);
  }
  for (const edge of network.edges) {
    edgeIndex.set(edge.id, edge);
    familyCounts.set(edge.family, (familyCounts.get(edge.family) ?? 0) + 1);
    const fromList = incidentEdges.get(edge.source);
    if (fromList) fromList.push(edge);
    else incidentEdges.set(edge.source, [edge]);
    if (edge.target !== edge.source) {
      const toList = incidentEdges.get(edge.target);
      if (toList) toList.push(edge);
      else incidentEdges.set(edge.target, [edge]);
    }
  }

  const runtime: CachedGraphRuntime = {
    network,
    nodeIndex,
    edgeIndex,
    preparedNodes,
    incidentEdges,
    counts: { kinds: kindCounts, families: familyCounts },
  };
  graphRuntimeCache.set(graph, runtime);
  return runtime;
}

/** Doors into the graph: international and Brazilian references with many documented links. */
const START_IDS = [
  'person-karl-marx',
  'person-adam-smith',
  'event-french-revolution',
  'wiki-topic-getulio-vargas',
  'wiki-topic-guerra-fria',
  'wiki-topic-simon-bolivar',
  'wiki-topic-mahatma-gandhi',
];
const START_ROUTE = ['event-french-revolution', 'wiki-topic-getulio-vargas'] as const;

const classificationLabels: Record<string, string> = {
  'documented-fact': 'Fato documentado',
  'attributed-thesis': 'Tese atribuída',
  interpretation: 'Interpretação',
  hypothesis: 'Hipótese',
  inference: 'Inferência',
  'contested-claim': 'Afirmação contestada',
  unverified: 'Não verificado',
};

@Component({
  selector: 'app-knowledge-network',
  imports: [
    AtlasSectionSwitcherComponent,
    RouterLink,
    AtlasChevronComponent,
    AtlasKindIconComponent,
    AtlasGeometricIllustrationComponent,
    AtlasNetworkNextComponent,
    AtlasNetworkStartComponent,
    NetworkSpaceComponent,
    AtlasIconComponent,
    RelationEntryComponent,
    ContentMediaPipe,
    TranslatePipe,
  ],
  templateUrl: './knowledge-network.component.html',
  styleUrl: './knowledge-network.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'globalKey($event)',
    '[class.is-embedded]': 'embedded()',
  },
})
export class KnowledgeNetworkComponent {
  private readonly repository = inject(ContentRepository);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly tour = inject(TourService);
  protected readonly theme = inject(ThemeService);
  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');
  private readonly spaceDialog = viewChild<ElementRef<HTMLDialogElement>>('spaceDialog');
  readonly spatialOpen = signal(false);
  private readonly worldEl = viewChild<ElementRef<HTMLDivElement>>('world');
  private readonly labelLayer = viewChild<ElementRef<SVGSVGElement>>('labelLayer');
  private readonly labelOrigin = signal<View | null>(null);
  protected readonly labelCamera = computed(() => this.labelOrigin() ?? this.view());
  private readonly runtime = runtimeForGraph(this.repository.knowledgeGraph);
  private readonly network = this.runtime.network;
  private readonly nodeIndex = this.runtime.nodeIndex;
  private readonly edgeIndex = this.runtime.edgeIndex;
  private readonly preparedNodes = this.runtime.preparedNodes;
  private readonly incidentEdges = this.runtime.incidentEdges;
  readonly counts = this.runtime.counts;

  /** In a chapter, the graph keeps its own toolbar but gives up the page chrome and detail panel. */
  readonly embedded = input(false);
  /** Atlas ids that bound the graph; when set, the reader cannot widen the scope from the legend. */
  readonly scope = input<readonly string[] | null>(null);
  /** Selected node, kept in step with the record shown under the graph. */
  readonly focus = input<string | null>(null);
  /** Node picked in the map, so the chapter can open its record in place. */
  readonly picked = output<string | null>();
  /** The reader asked to see the selected record under the map. */
  readonly inspect = output<string>();

  readonly kinds = networkKinds;
  readonly kindGroups = networkKindGroups.map((group) => ({
    ...group,
    kinds: networkKinds.filter((kind) => kind.group === group.id),
  }));
  readonly families = relationFamilies;
  private readonly familyById = new Map(this.families.map((family) => [family.id, family]));
  readonly collections = this.network.collections.filter((c) => c.count > 0);
  readonly shape = shapePath;
  readonly radius = nodeRadius;
  readonly world = signal({ width: 1600, height: 1000 });
  private readonly fitK = signal(1);

  readonly kindsOn = signal<ReadonlySet<NetworkKindId>>(new Set(networkKinds.map((k) => k.id)));
  readonly familiesOn = signal<ReadonlySet<RelationFamilyId>>(
    new Set(relationFamilies.map((f) => f.id)),
  );
  readonly collectionsOn = signal<ReadonlySet<string>>(new Set(this.collections.map((c) => c.id)));
  /** Atlas ids merged into the scope, or null when the reader can pick any collection. */
  readonly scopeIds = computed(() => {
    const scope = this.scope();
    return scope?.length ? new Set(scope) : null;
  });
  /** The collections actually filter the map: the fixed scope wins over the legend checkboxes. */
  readonly activeCollections = computed(() => this.scopeIds() ?? this.collectionsOn());
  readonly onlyConnected = signal(false);
  readonly query = signal('');
  readonly selectedId = signal<string | null>(null);
  /** On a phone the detail sheet can step aside so the map keeps the screen. */
  readonly detailsCollapsed = signal(false);
  readonly hoveredId = signal<string | null>(null);
  readonly pointerOverNode = signal(false);
  readonly hoveredFamilyId = signal<RelationFamilyId | null>(null);
  readonly hoveredKindId = signal<NetworkKindId | null>(null);
  readonly focusId = signal<string | null>(null);
  /** Path mode: the next map clicks or search choices pick the endpoints. */
  readonly pathMode = signal(false);
  readonly pathTargetSlot = signal<'from' | 'to'>('from');
  readonly pathFrom = signal<string | null>(null);
  readonly pathTo = signal<string | null>(null);
  readonly pathVariant = signal(0);
  readonly pathEndpoints = computed(() => {
    const from = this.pathFrom();
    const to = this.pathTo();
    return from && to ? { from, to } : null;
  });
  /** Explicit choice of the reader; until then the panel follows the screen size. */
  readonly controlsOpen = signal<boolean | null>(null);
  readonly wide = signal(true);
  /** Room for legend, map and detail side by side; below it the detail takes the legend's place. */
  readonly roomy = signal(false);
  /** Bottom edge of the toolbar inside the stage, measured: it wraps to two or three rows. */
  readonly barBottom = signal(0);
  readonly controlsShown = computed(
    () =>
      this.controlsOpen() ??
      (this.wide() &&
        (this.roomy() ||
          this.embedded() ||
          !this.selected() ||
          this.pathMode() ||
          !!this.pathFrom() ||
          !!this.pathTo())),
  );
  readonly shortcutsOpen = signal(false);
  readonly view = signal<View>({ x: 0, y: 0, k: 1 });
  readonly size = signal({ width: 0, height: 0 });
  readonly positions = signal<ReadonlyMap<string, NetworkPoint> | null>(null);
  readonly reducedMotion = signal(false);
  readonly dragging = signal(false);
  protected readonly wheeling = signal(false);
  private readonly sliding = signal(false);
  private wheelTimer: ReturnType<typeof setTimeout> | undefined;
  /** Wheel events are coalesced into one view update per frame; trackpads emit dozens per frame. */
  private wheelFrame = 0;
  private wheelView: View | null = null;
  /** Slider drags use the same fast path as the wheel, one update per frame. */
  private slideTimer: ReturnType<typeof setTimeout> | undefined;
  private slideFrame = 0;
  private slidePercent: number | null = null;
  /** The view is moving (drag, pinch, wheel, slider or glide): heavy parts of the drawing wait. */
  readonly busy = computed(
    () => this.dragging() || this.animating() || this.wheeling() || this.sliding(),
  );
  private lastLabels: { k: number; items: readonly LabelView[] } = {
    k: 0,
    items: [],
  };
  /** Semantic zoom level kept between frames so thresholds do not flicker. */
  private lastTier: LabelTier | null = null;
  /** Names to draw: keep last placed labels tracking nodes smoothly while moving, then recompute on settle. */
  readonly shownLabels = computed(() => this.labels());
  readonly zoomTierLabel = computed(() => {
    const tier = stableLabelTier(this.zoomK() / this.fitK(), this.lastTier);
    switch (tier) {
      case 'global':
        return 'Visão geral';
      case 'middle':
        return 'Regiões';
      case 'local':
        return 'Detalhe';
    }
  });
  /** True while the view glides to a new place; labels wait until it settles. */
  readonly animating = signal(false);
  /** Edge under the pointer or focused in the detail list. */
  readonly hoveredEdgeId = signal<string | null>(null);
  /** Pointer position inside the stage, for the hover card. */
  readonly pointerAt = signal<{ x: number; y: number } | null>(null);

  readonly total = this.network.nodes.length;
  readonly loading = computed(() => this.positions() === null && this.total > 0);
  private readonly visibleCut = computed(() =>
    filterNetwork(this.network, {
      kinds: this.kindsOn(),
      scopes: ALL_SCOPES,
      families: this.familiesOn(),
      collections: this.activeCollections(),
      onlyConnected: this.onlyConnected(),
    }),
  );
  private readonly pathVariants = computed(() => {
    const endpoints = this.pathEndpoints();
    return endpoints ? findNetworkPaths(this.visibleCut(), endpoints.from, endpoints.to) : null;
  });
  readonly visible = computed(() => {
    const cut = this.visibleCut();
    const variants = this.pathVariants();
    return variants ? { ...cut, path: selectNetworkPath(variants, this.pathVariant()) } : cut;
  });
  readonly visibleIds = computed(() => new Set(this.visibleCut().nodes.map((node) => node.id)));
  private readonly visibleEdgeIds = computed(
    () => new Set(this.visibleCut().edges.map((edge) => edge.id)),
  );
  readonly filtersActive = computed(
    () =>
      this.kindsOn().size < this.kinds.length ||
      this.familiesOn().size < this.families.length ||
      (!this.scopeIds() && this.collectionsOn().size < this.collections.length) ||
      this.onlyConnected() ||
      !!this.pathEndpoints(),
  );
  readonly matches = computed(() => searchNodes(this.visibleCut().nodes, this.query()));
  readonly matchIds = computed(() => new Set(this.matches().map((node) => node.id)));
  readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? (this.nodeIndex.get(id) ?? null) : null;
  });
  readonly selectedKind = computed(() => {
    const node = this.selected();
    return node ? networkKindDefinition(node.kind) : null;
  });
  /** Licensed image of the selected record, shown at the top of the detail card. */
  readonly selectedMedia = computed(() => {
    const node = this.selected();
    return node ? entityMedia(this.repository.knowledgeGraph, { id: node.id }) : undefined;
  });
  /** Geometric art keeps the card visual when the record has no licensed picture. */
  readonly selectedIllustration = computed(() => {
    const node = this.selected();
    if (!node || this.selectedMedia()) return null;
    const atlas = this.repository.atlasForEntity(node.id);
    return atlas ? { id: node.id, kind: node.kind, palette: illustrationPalette(atlas.id) } : null;
  });
  readonly selectedLinks = computed(() => {
    const node = this.selected();
    return node ? this.fastLinksOf(node.id) : [];
  });
  /** Links grouped by what they assert; the panel renders one group at a time. */
  readonly linkGroups = computed(() => {
    const groups = new Map<RelationWeight, NodeLink[]>();
    for (const link of this.selectedLinks()) {
      const bucket = groups.get(link.edge.weight);
      if (bucket) bucket.push(link);
      else groups.set(link.edge.weight, [link]);
    }
    return relationWeights.flatMap((weight) => {
      const links = groups.get(weight.id);
      return links?.length ? [{ ...weight, links }] : [];
    });
  });
  readonly openGroups = signal<ReadonlySet<RelationWeight>>(new Set(['historical', 'action']));
  readonly expandedGroups = signal<ReadonlySet<RelationWeight>>(new Set());
  private readonly deferredClaims = signal<{ id: string; claims: NetworkClaim[] } | null>(null);
  private readonly canLoadClaims = signal(false);
  readonly selectedClaims = computed(() => {
    const node = this.selected();
    if (!node) return [];
    const deferred = this.deferredClaims();
    return (deferred?.id === node.id ? deferred.claims : positionClaims(node))
      .slice(0, 3)
      .map((claim) => ({ ...claim, text: readerProse(claim.text) ?? claim.text }));
  });
  readonly selectedReadings = computed(() => {
    const node = this.selected();
    return node ? readingsForEntity(node.id, node.slug, node.collections) : [];
  });
  readonly selectedItineraries = computed(() => {
    const node = this.selected();
    return node ? itinerariesForEntity(node.id, node.slug, this.repository.bundledItineraries) : [];
  });
  readonly selectedMapParams = computed(() => {
    const node = this.selected();
    if (!node) return null;
    for (const atlas of this.repository.knowledgeGraph.atlases) {
      const entity = atlas.entities.find((item) => item.id === node.id);
      if (entity) return mapQueryParamsForEntity(entity, this.repository.knowledgeGraph);
    }
    return null;
  });
  /** The reader closed the first card; it stays closed for this visit. */
  readonly startDismissed = signal(false);
  readonly startShown = computed(
    () =>
      !this.embedded() &&
      !this.startDismissed() &&
      !this.selected() &&
      !this.pathMode() &&
      !this.pathFrom() &&
      !this.pathTo(),
  );
  readonly startEntries = computed<readonly NetworkStartEntry[]>(() => {
    const visible = this.visibleIds();
    const entries = START_IDS.flatMap((id) => {
      const node = this.nodeIndex.get(id);
      return node && visible.has(id) ? [this.startEntry(node)] : [];
    });
    if (entries.length >= 4) return entries;
    // A narrower cut falls back to its best-connected records.
    return [...this.visibleCut().nodes]
      .sort((a, b) => b.degree - a.degree)
      .slice(0, 6)
      .map((node) => this.startEntry(node));
  });
  readonly startRoute = computed<NetworkStartRoute | null>(() => {
    const [from, to] = START_ROUTE.map((id) => this.nodeIndex.get(id));
    const visible = this.visibleIds();
    if (!from || !to || !visible.has(from.id) || !visible.has(to.id)) return null;
    return { from: this.startEntry(from), to: this.startEntry(to) };
  });
  /** The three best-connected neighbours of the selected record, each once. */
  readonly nextSteps = computed<readonly NetworkNextStep[]>(() => {
    const seen = new Set<string>();
    return [...this.selectedLinks()]
      .sort((a, b) => b.other.degree - a.other.degree)
      .filter((link) => !seen.has(link.other.id) && !!seen.add(link.other.id))
      .slice(0, 3)
      .map((link) => ({
        id: link.other.id,
        title: link.other.title,
        icon: this.networkIcon(link.other),
        verb: this.linkVerb(link),
        degree: link.other.degree,
      }));
  });
  readonly pathActive = computed(() => this.pathMode() || !!this.pathFrom() || !!this.pathTo());
  /** Collapsed by default so relation families stay in view; also folds when a path starts. */
  readonly kindsOpen = linkedSignal({
    source: () => this.pathActive(),
    computation: () => false,
  });
  readonly pathFromTitle = computed(() => {
    const id = this.pathFrom();
    return id ? (this.nodeIndex.get(id)?.title ?? id) : null;
  });
  readonly pathToTitle = computed(() => {
    const id = this.pathTo();
    return id ? (this.nodeIndex.get(id)?.title ?? id) : null;
  });
  /** Human summary of the route: the ordered names and the number of steps. */
  readonly pathSummary = computed(() => {
    const path = this.visible().path;
    if (!path) return '';
    if (!path.found) return 'Sem caminho entre os dois verbetes no recorte atual.';
    const titles = path.nodes.map((id) => this.nodeIndex.get(id)?.title ?? id);
    return `${titles.join(' → ')} · ${path.edges.length} ${
      path.edges.length === 1 ? 'passo' : 'passos'
    }`;
  });
  /** Clickable node trail for the active path, in traversal order. */
  readonly pathNodes = computed(() => {
    const path = this.visible().path;
    if (!path?.found) return [];
    return path.nodes
      .map((id) => this.nodeIndex.get(id))
      .filter((node): node is NetworkNode => !!node);
  });
  readonly pathRelations = computed(() => {
    const path = this.visible().path;
    if (!path?.found) return [];
    return path.edges.flatMap((id, index) => {
      const edge = this.edgeIndex.get(id);
      const from = this.nodeIndex.get(path.nodes[index]);
      const to = this.nodeIndex.get(path.nodes[index + 1]);
      if (!edge || !from || !to) return [];
      const verb = readerPredicate(this.linkVerb({ edge, outgoing: edge.source === from.id }));
      return [
        {
          id,
          sentence: `${from.title} ${verb} ${to.title}`,
          nature: this.natureOf(edge).label,
          family: relationFamilyDefinition(edge.family).label,
          evidence:
            edge.sourceName && edge.sourceUrl
              ? [{ id, title: edge.sourceName, url: edge.sourceUrl, quote: null, locator: null }]
              : [],
        },
      ];
    });
  });
  /**
   * The node whose surroundings are lit. Hovering takes precedence; without a hover, the
   * selection keeps its neighbourhood lit and dims the rest of the map.
   */
  readonly activeId = computed(() => this.hoveredId() ?? this.selectedId());
  readonly activeLinks = computed(() => {
    const id = this.activeId();
    return id ? this.fastLinksOf(id) : [];
  });
  readonly neighbours = computed(() => new Set(this.activeLinks().map((link) => link.other.id)));
  private readonly selectedNeighbours = computed(() => {
    const id = this.selectedId();
    return id ? new Set(this.fastLinksOf(id).map((link) => link.other.id)) : new Set<string>();
  });
  /** Nodes that stay lit: the path, a hovered legend family/kind, the hovered/selected node with its neighbours, or all. */
  private readonly litNodes = computed<ReadonlySet<string> | null>(() => {
    const path = this.visible().path;
    if (path?.found) return new Set(path.nodes);
    const hoveredFamily = this.hoveredFamilyId();
    if (hoveredFamily) {
      const ids = new Set<string>();
      for (const edge of this.visible().edges) {
        if (edge.family === hoveredFamily) {
          ids.add(edge.source);
          ids.add(edge.target);
        }
      }
      return ids;
    }
    const hoveredKind = this.hoveredKindId();
    if (hoveredKind) {
      return new Set(
        this.visible()
          .nodes.filter((node) => node.kind === hoveredKind)
          .map((node) => node.id),
      );
    }
    const active = this.activeId();
    if (!active) return null;
    const ids = new Set([active, ...this.neighbours()]);
    const selected = this.selectedId();
    if (selected && selected !== active) {
      ids.add(selected);
      for (const id of this.selectedNeighbours()) ids.add(id);
    }
    return ids;
  });
  /** Free part of the stage, in pixels, between the floating panels. */
  readonly insets = computed(() => {
    const { width, height } = this.size();
    const rem = 16;
    const wide = this.wide();
    return {
      left: wide && this.controlsShown() ? 19 * rem + 32 : 12,
      right:
        wide && (this.startShown() || (!this.embedded() && this.selected())) ? 23 * rem + 32 : 12,
      top: this.barBottom() ? this.barBottom() + 12 : wide ? 92 : 84,
      // On a phone the pill and the zoom stack over the bottom of the map; keep labels clear.
      bottom:
        !wide && this.embedded() && this.selectedVisible()
          ? 172
          : !wide && !this.embedded() && this.selected()
            ? Math.round(height * 0.5)
            : !wide && this.startShown()
              ? Math.round(height * 0.3)
              : 64,
      width,
    };
  });
  /**
   * Culling only needs the stage edges, not the detail panel. Keeping the selected-dependent
   * inset out of this calculation avoids rebuilding every node and edge when a record is picked.
   */
  private readonly contentInsets = computed(() => {
    const rem = 16;
    const wide = this.wide();
    return {
      left: wide && this.controlsShown() ? 19 * rem + 32 : 12,
      right: 12,
      top: wide ? 92 : 84,
      bottom: 64,
    };
  });

  /**
   * Visible part of the world, in content coordinates, with a screen margin. Off-screen records are
   * not rendered: at high zoom they are most of the map and repainting them is what made zoom slow.
   * Null before the stage is measured, when every record is drawn.
   */
  private lastCullingView: View = { x: 0, y: 0, k: 1 };
  /** While the map moves, CSS carries the world; culling updates when pan/zoom exceeds overscan. */
  private readonly cullingView = computed(() => {
    const view = this.view();
    if (this.busy()) {
      const last = this.lastCullingView;
      const dx = Math.abs(view.x - last.x);
      const dy = Math.abs(view.y - last.y);
      const dk = last.k > 0 ? Math.abs(view.k / last.k - 1) : 1;
      if (dx < 120 && dy < 120 && dk < 0.25) return last;
    }
    this.lastCullingView = view;
    return view;
  });
  private readonly contentBounds = computed(() => {
    const { x, y, k } = this.cullingView();
    const { width, height } = this.size();
    if (!width || !height) return null;
    const inset = this.contentInsets();
    const margin = 200 / k;
    return {
      left: (inset.left - x) / k - margin,
      top: (inset.top - y) / k - margin,
      right: (width - inset.right - x) / k + margin,
      bottom: (height - inset.bottom - y) / k + margin,
    };
  });
  private readonly positionedNodes = computed(() => {
    const positions = this.positions();
    if (!positions) return [];
    return this.visibleCut().nodes.flatMap((node) => {
      const point = positions.get(node.id);
      const meta = this.preparedNodes.get(node.id);
      if (!point || !meta) return [];
      return [{ node, ...meta, x: point.x, y: point.y }];
    });
  });
  readonly drawnNodes = computed(() => {
    const nodes = this.positionedNodes();
    const bounds = this.contentBounds();
    if (!bounds) return nodes;
    // Keep the keyboard target mounted even when it is outside the current viewport.
    const focus = this.focusId();
    return nodes.filter(
      ({ node, x, y }) =>
        node.id === focus ||
        (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom),
    );
  });
  private readonly spatialIndex = computed(() => new SpatialNodeIndex(this.drawnNodes()));
  /**
   * Copy of the highlighted records drawn above the dimmed base map: the lit neighbourhood, or
   * the search matches. Redrawing a few dozen shapes is far cheaper than toggling a dim class on
   * every one of the 1.100+ nodes at each hover or keystroke.
   */
  readonly highlightedNodes = computed(() => {
    const active = this.activeId();
    const keep = this.litNodes() ?? (this.query().trim() ? this.matchIds() : null);
    if (!keep) return [];
    return this.drawnNodes()
      .filter((item) => keep.has(item.node.id))
      .map((item) => ({
        ...item,
        hovered: item.node.id === this.hoveredId(),
        related: !!active && item.node.id !== active,
      }));
  });
  /** The base map dims whenever a path, a legend highlight, a neighbourhood or a search is in focus. */
  readonly dimmed = computed(
    () =>
      !!this.visible().path?.found ||
      !!this.hoveredFamilyId() ||
      !!this.hoveredKindId() ||
      !!this.activeId() ||
      (this.query().trim() !== '' && this.matchIds().size > 0),
  );
  /** Single tab stop for the map: the focused node, or the first drawn one. */
  readonly rovingId = computed(() => this.focusId() ?? this.drawnNodes()[0]?.node.id);
  readonly zoomK = computed(() => this.view().k);
  /** Close enough to read what each link says; farther away the lines alone are shown. */
  readonly near = computed(() => this.zoomK() / this.fitK() >= EDGE_LABEL_ZOOM);
  /** Zoom in quarter-octave steps: what depends on it is redrawn per step, not per frame. */
  private readonly zoomStep4 = computed(() => Math.round(Math.log2(this.zoomK()) * 4));
  private readonly steppedK = computed(() => 2 ** (this.zoomStep4() / 4));
  /** Halos sit behind every well-connected node; keeping them apart lets a node be one path. */
  readonly haloNodes = computed(() => this.drawnNodes().filter((item) => item.node.degree >= 6));
  /** The selected node pulses above the map. */
  readonly pulseNodes = computed(() => {
    const id = this.selectedId();
    return id ? this.drawnNodes().filter((item) => item.node.id === id) : [];
  });
  /** A persistent ring around the selected node, independent of the pulse animation. */
  readonly selectionNodes = computed(() => {
    const id = this.selectedId();
    return id ? this.drawnNodes().filter((item) => item.node.id === id) : [];
  });
  /** True when the selected record is one of the shapes drawn in this cut of the map. */
  readonly selectedVisible = computed(() => {
    const id = this.selectedId();
    return !!id && this.visibleIds().has(id);
  });
  /** Precomputed geometry and fade per visible edge; independent of pan and zoom. */
  private readonly baseEdges = computed(() => {
    const positions = this.positions();
    if (!positions) return [];
    const { width, height } = this.world();
    const spacing = Math.sqrt((width * height) / Math.max(1, this.total));
    return this.visibleCut().edges.flatMap((edge: NetworkEdge) => {
      const from = positions.get(edge.source);
      const to = positions.get(edge.target);
      const targetMeta = this.preparedNodes.get(edge.target);
      const family = this.familyById.get(edge.family);
      if (!from || !to || !targetMeta || !family) return [];
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.hypot(dx, dy) || 1;
      // Long links between far regions fade, so the map reads as areas, not a tangle.
      const fade = Math.max(0.08, 1 - length / (4 * spacing));
      return [
        {
          edge,
          family,
          delay: (hash(edge.id) % 10) * 28,
          fade,
          x1: from.x,
          y1: from.y,
          toX: to.x,
          toY: to.y,
          ux: dx / length,
          uy: dy / length,
          targetR: targetMeta.r,
          minX: Math.min(from.x, to.x),
          maxX: Math.max(from.x, to.x),
          minY: Math.min(from.y, to.y),
          maxY: Math.max(from.y, to.y),
        },
      ];
    });
  });
  readonly drawnEdges = computed(() => {
    const base = this.baseEdges();
    if (!base.length) return [];
    const scale = this.nodeScale();
    const invK = 4 / this.steppedK();
    const bounds = this.contentBounds();
    const out = [];
    for (const item of base) {
      if (
        bounds &&
        (item.maxX < bounds.left ||
          item.minX > bounds.right ||
          item.maxY < bounds.top ||
          item.minY > bounds.bottom)
      )
        continue;
      if (item.family.directed) {
        const pad = item.targetR * scale + invK;
        out.push({
          edge: item.edge,
          family: item.family,
          delay: item.delay,
          fade: item.fade,
          x1: item.x1,
          y1: item.y1,
          x2: item.toX - item.ux * pad,
          y2: item.toY - item.uy * pad,
        });
      } else {
        out.push({
          edge: item.edge,
          family: item.family,
          delay: item.delay,
          fade: item.fade,
          x1: item.x1,
          y1: item.y1,
          x2: item.toX,
          y2: item.toY,
        });
      }
    }
    return out;
  });
  /**
   * Base edges are batched once per zoom step. Selection and hover never rebuild these batches:
   * their links are drawn as a small individual overlay above the dimmed base.
   */
  readonly edgeBatches = computed(() => {
    const plain: EdgeSegment[] = [];
    const detailed = new Map<RelationFamilyId, EdgeSegment[]>();
    for (const item of this.drawnEdges()) {
      const segment: EdgeSegment = {
        key: 'plain',
        x1: item.x1,
        y1: item.y1,
        x2: item.x2,
        y2: item.y2,
        fade: item.fade,
      };
      if (this.near()) {
        const list = detailed.get(item.family.id) ?? [];
        list.push({ ...segment, key: item.family.id });
        detailed.set(item.family.id, list);
      } else {
        plain.push(segment);
      }
    }
    return {
      plain: batchEdgeSegments(plain),
      detailed: [...detailed].flatMap(([familyId, segments]) =>
        batchEdgeSegments(segments).map((batch) => ({
          ...batch,
          family: this.familyById.get(familyId),
        })),
      ),
    };
  });
  /** Links of the path, the hovered relation family or the active node stay individual so they animate above the dimmed base. */
  readonly litEdges = computed(() => {
    const hoveredFamily = this.hoveredFamilyId();
    if (hoveredFamily) {
      return this.drawnEdges().filter((item) => item.edge.family === hoveredFamily);
    }
    if (this.hoveredKindId()) return [];
    const path = this.visible().path;
    if (path?.found) {
      const ids = new Set(path.edges);
      return this.drawnEdges().filter((item) => ids.has(item.edge.id));
    }
    if (!this.activeId() && !this.selectedId() && !this.hoveredEdgeId()) return [];
    return this.drawnEdges().filter((item) => this.edgeLit(item.edge));
  });
  readonly transform = computed(() => {
    const { x, y, k } = this.view();
    return `translate3d(${x}px, ${y}px, 0) scale(${k})`;
  });
  /** Shapes keep a readable size on screen: larger when zoomed out, smaller when zoomed in. */
  private lastNodeScale = 1;
  readonly nodeScale = computed(() => {
    // Recomputing the scale for every wheel step invalidates the style of 1.100+ shapes mid-zoom.
    // Keep the last value while the view moves and apply one step when it settles.
    if (this.busy()) return this.lastNodeScale;
    const value = Math.round(nodeScaleFor(this.steppedK()) * 20) / 20;
    this.lastNodeScale = value;
    return value;
  });
  /**
   * Labels are placed in screen space so none covers another label or a node shape. Zoomed out
   * only the best connected nodes are named; each zoom step names more. While a node is lit,
   * only that node and its neighbours keep their names.
   */
  readonly labels = computed(() => {
    // While the view moves, names wait: placing hundreds of them every frame is what stutters.
    if (this.busy()) return this.lastLabels.items;
    const nodes = this.drawnNodes();
    if (!nodes.length) return [];
    const k = this.zoomK();
    const scale = nodeScaleFor(k);
    const zoom = k / this.fitK();
    const lit = this.litNodes();
    const selectedId = this.selectedId();
    const activeId = this.activeId();
    const matched = new Set(this.matchIds());
    const forced = new Set<string>([
      ...matched,
      ...[selectedId, this.hoveredId(), this.focusId()].filter((id): id is string => !!id),
    ]);
    const tier = stableLabelTier(zoom, this.lastTier);
    this.lastTier = tier;
    const { x: vx, y: vy } = this.view();
    const { width, height } = this.size();
    if (!width || !height) return [];
    const inset = this.insets();
    const bounds = {
      left: inset.left - vx,
      top: inset.top - vy,
      right: width - inset.right - vx,
      bottom: height - inset.bottom - vy,
    };
    const visible = nodes.filter((item) => {
      const x = item.x * k;
      const y = item.y * k;
      return x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom;
    });
    // A name that was already on the map keeps a small edge, so thresholds do not make it blink.
    const previous = new Set(this.lastLabels.items.map((item) => item.id));
    const forcedItems = visible.filter((item) => forced.has(item.node.id));
    // Hovering or selecting narrows the map to one neighbourhood: score and place only that
    // subset instead of sorting every visible record on each pointer settle.
    const pool = visible.filter((item) => !lit || lit.has(item.node.id));
    const poolIds = new Set(pool.map((item) => item.node.id));
    for (const item of forcedItems) if (!poolIds.has(item.node.id)) pool.push(item);
    const selectedNeighbours = this.selectedNeighbours();
    const scored = pool
      .map((item) => {
        const id = item.node.id;
        const keepSelectedContext = id === selectedId ? 1000 : selectedNeighbours.has(id) ? 100 : 0;
        return {
          item,
          score: labelRelevance(item.node) + keepSelectedContext + (previous.has(id) ? 0.6 : 0),
        };
      })
      .sort(
        (a, b) =>
          b.score - a.score ||
          ptBrCollator.compare(a.item.node.title, b.item.node.title) ||
          a.item.node.id.localeCompare(b.item.node.id),
      );
    const candidates: LabelCandidate[] = [];
    const optional: LabelCandidate[] = [];
    scored.forEach(({ item, score }, rank) => {
      const id = item.node.id;
      const important = lit !== null || forced.has(id);
      // Isolated records only enter the close view; global and middle names need some connection.
      if (!important && tier !== 'local' && (item.node.degree === 0 || score <= 0)) return;
      const candidate: LabelCandidate = {
        id,
        text: important ? item.node.title : shortenLabel(item.node.title, labelTextLimit(tier)),
        x: item.x * k,
        y: item.y * k,
        radius: item.r * scale * k,
        priority: important ? -1 : rank,
        forced: id === activeId || id === selectedId || matched.has(id),
      };
      if (important) candidates.push(candidate);
      else optional.push(candidate);
    });
    const obstacles = visible
      .filter((item) => !lit || lit.has(item.node.id))
      // Minor, unlabeled dots may pass under a name; large or well-connected shapes never do.
      .filter((item) => item.node.degree >= 8 || item.r * scale * k >= 10)
      .map((item) => ({
        id: item.node.id,
        x: item.x * k,
        y: item.y * k,
        radius: item.r * scale * k,
      }));
    const byId = new Map(nodes.map((item) => [item.node.id, item]));
    const budget = lit ? Infinity : labelBudget(tier);
    const selected = Number.isFinite(budget)
      ? spreadCandidates(optional, budget, { width, height }, budget * 4)
      : optional;
    const neighbours = this.neighbours();
    const placed = placeLabels([...candidates, ...selected], obstacles, budget, bounds).flatMap(
      (label, order) => {
        const item = byId.get(label.id);
        return item
          ? [
              {
                ...label,
                worldX: item.x,
                worldY: item.y,
                boxWidth: Math.ceil(labelWidth(label.text)) + 10,
                neighbour: neighbours.has(label.id) || selectedNeighbours.has(label.id),
                delay: Math.min(order, 14) * 24,
              },
            ]
          : [];
      },
    );
    this.lastLabels = { k: this.zoomK(), items: placed };
    return placed;
  });
  /** Short phrases on the links of the active node, placed at the middle of each link. */
  readonly edgeLabels = computed(() => {
    if (this.busy()) return [];
    const hovered = this.hoveredId();
    const hoveredEdge = this.hoveredEdgeId();
    if (!hovered && !hoveredEdge) return [];
    if (!this.near() || !this.positions()) return [];
    const positions = this.positions()!;
    // Phrases appear on hover; a selected node keeps the map clean and the panel lists the links.
    const links = hovered
      ? this.activeLinks()
      : this.selectedLinks().filter((link) => link.edge.id === hoveredEdge);
    const limit = hovered ? 18 : 1;
    const k = this.zoomK();
    const { x: vx, y: vy } = this.view();
    const taken = this.labels().map((label) => {
      const width = labelWidth(label.text);
      const x = vx + label.worldX * k + label.dx;
      const y = vy + label.worldY * k + label.dy;
      const left =
        label.anchor === 'start' ? x : label.anchor === 'end' ? x - width : x - width / 2;
      return { left, right: left + width, top: y - LABEL_HEIGHT / 2, bottom: y + LABEL_HEIGHT / 2 };
    });
    const placed: {
      id: string;
      text: string;
      x: number;
      y: number;
      boxWidth: number;
      delay: number;
    }[] = [];
    for (const link of links.slice(0, limit)) {
      const from = positions.get(link.edge.source);
      const to = positions.get(link.edge.target);
      if (!from || !to) continue;
      const text = this.linkVerb(link);
      const x = ((from.x + to.x) / 2) * k + vx;
      const y = ((from.y + to.y) / 2) * k + vy;
      const width = labelWidth(text);
      const box = { left: x - width / 2, right: x + width / 2, top: y - 8, bottom: y + 8 };
      const clash = taken.some(
        (other) =>
          box.left < other.right &&
          box.right > other.left &&
          box.top < other.bottom &&
          box.bottom > other.top,
      );
      if (clash) continue;
      taken.push(box);
      placed.push({
        id: link.edge.id,
        text,
        x,
        y,
        boxWidth: Math.ceil(width) + 8,
        delay: 120 + placed.length * 30,
      });
    }
    return placed;
  });
  /** Card that follows the pointer: the node, or the link, under it. */
  readonly hoverCard = computed(() => {
    const at = this.pointerAt();
    if (!at || this.busy()) return null;
    const { width, height } = this.size();
    const left = at.x > width - 340 ? at.x - 320 : at.x + 16;
    const top = Math.max(8, Math.min(at.y + 16, height - 200));
    const hoveredId = this.hoveredId();
    const edgeId = this.hoveredEdgeId();
    if (edgeId && !hoveredId && this.near()) {
      const edge = this.edgeIndex.get(edgeId);
      const source = edge && this.nodeIndex.get(edge.source);
      const target = edge && this.nodeIndex.get(edge.target);
      if (edge && source && target)
        return { left, top, relation: this.describeEdge(edge, source, target), node: null };
    }
    const node = hoveredId ? this.nodeIndex.get(hoveredId) : null;
    if (!node) return null;
    const links = this.activeLinks();
    return {
      left,
      top,
      relation: null,
      node: {
        title: node.title,
        kind: this.kindLabel(node),
        total: links.length,
        top: (this.near() ? links : [])
          .slice(0, 3)
          .map((link) => ({ verb: this.linkVerb(link), name: link.other.title })),
      },
    };
  });
  readonly zoomPercent = computed(() => Math.round((this.zoomK() / this.fitK()) * 100));
  readonly status = computed(() => {
    if (this.loading()) return 'Organizando o mapa…';
    const { nodes, edges } = this.visible();
    const selected = this.selected();
    const modeNote = this.pathMode()
      ? this.pathTargetSlot() === 'from'
        ? ' Modo caminho: escolha a origem.'
        : ' Modo caminho: escolha o destino.'
      : '';
    return (
      `${nodes.length} de ${this.total} registros e ${edges.length} ligações no recorte.` +
      (selected ? ` Selecionado: ${selected.title}.` : '') +
      modeNote
    );
  });

  private pointer: { id: number; x: number; y: number; origin: View; moved: boolean } | null = null;
  private suppressClick = false;
  private readonly touches = new Map<number, { x: number; y: number }>();
  private pinch: { distance: number; origin: View; midpoint: NetworkPoint } | null = null;
  /** The view follows window resizes until the reader moves or zooms it. */
  private autoFit = true;
  private stageRect: DOMRect | null = null;
  private panFrame = 0;
  private pendingPan: View | null = null;
  private livePanView: View | null = null;
  private pointerFrame = 0;
  private lastPointer: { x: number; y: number } | null = null;
  /** Hover is settled before labels are recalculated; sweeping across nodes must not rebuild them. */
  private hoverTimer: ReturnType<typeof setTimeout> | undefined;
  private hoverTargetId: string | null = null;
  private tweenToken = 0;
  private glideTarget: View | null = null;
  private glideTimer: ReturnType<typeof setTimeout> | undefined;
  private dragSettleTimer: ReturnType<typeof setTimeout> | undefined;
  private urlSyncTimer: ReturnType<typeof setTimeout> | undefined;
  private allK = 0.1;
  private cycleOrigin: string | null = null;
  /** Last selection received from the chapter, so the graph does not echo it back. */
  private lastFocus: string | null = null;
  /** Path already framed, so a resize does not re-frame it behind the reader. */
  private frameRestoredPath = false;

  constructor() {
    const compiled = this.repository.layouts?.network;
    if (compiled) {
      let positions = layoutPositionsCache.get(compiled);
      if (!positions) {
        positions = new Map(Object.entries(compiled.positions));
        layoutPositionsCache.set(compiled, positions);
      }
      this.world.set({ width: compiled.width, height: compiled.height });
      this.positions.set(positions);
      const initialFocus = this.focus();
      if (initialFocus) {
        this.selectedId.set(initialFocus);
        this.focusId.set(initialFocus);
      }
    }
    // The chapter owns the record panel; the map only mirrors the record it is showing.
    effect(() => {
      const id = this.focus();
      if (id === this.lastFocus) return;
      this.lastFocus = id;
      untracked(() => {
        if (!id || id === this.selectedId()) return;
        this.selectedId.set(id);
        this.focusId.set(id);
        if (this.positions()) this.reveal(id);
      });
    });
    // A shared ?no= link selects its node and ?de/?para restore the whole path, without rewriting
    // the address: the endpoints are restored before the selection so nothing drops them.
    effect(() => {
      const params = this.queryParams();
      const positions = this.positions();
      if (this.embedded()) return;
      untracked(() => {
        const de = params.get('de');
        const para = params.get('para');
        const nextFrom = de && this.nodeIndex.has(de) ? de : null;
        const nextTo = para && this.nodeIndex.has(para) ? para : null;
        if (this.pathFrom() !== nextFrom || this.pathTo() !== nextTo) {
          this.pathFrom.set(nextFrom);
          this.pathTo.set(nextTo);
          this.pathVariant.set(0);
          // Endpoints came from the address, not from the path controls: frame them once measured.
          this.frameRestoredPath = !!nextFrom && !!nextTo;
        }
        const id = params.get('no');
        if (!id) {
          if (this.selectedId()) this.clearSelection();
          return;
        }
        if (!positions || !this.nodeIndex.has(id)) return;
        if (this.selectedId() === id) return;
        // A restored path frames itself; otherwise the chosen record is centred as usual.
        this.select(id, !(nextFrom && nextTo), true);
      });
    });
    // A shared path is framed once the stage has been measured; the first read may precede layout.
    effect(() => {
      const path = this.pathEndpoints();
      const positions = this.positions();
      const { width, height } = this.size();
      if (!this.frameRestoredPath || !path || !positions || !width || !height) return;
      this.frameRestoredPath = false;
      untracked(() => this.fitPath(false));
    });
    // In a chapter the legend starts folded: the map should read as a map, not as a dashboard.
    effect(() => {
      if (this.embedded() && this.controlsOpen() === null) this.controlsOpen.set(false);
    });
    effect((onCleanup) => {
      const node = this.selected();
      if (!this.canLoadClaims() || !node || node.claims.length) return;
      let active = true;
      onCleanup(() => {
        active = false;
      });
      void this.repository.loadNetworkClaims(node.id).then(
        (claims) => {
          if (active) this.deferredClaims.set({ id: node.id, claims });
        },
        () => undefined,
      );
    });
    afterNextRender(() => {
      this.canLoadClaims.set(true);
      const element = this.stage()?.nativeElement;
      if (!this.embedded() && window.matchMedia?.('(max-width: 40rem)').matches)
        this.onlyConnected.set(true);
      const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      this.reducedMotion.set(media?.matches ?? false);
      const onMedia = (event: MediaQueryListEvent) => this.reducedMotion.set(event.matches);
      media?.addEventListener('change', onMedia);
      const roomyMedia = window.matchMedia?.('(min-width: 90rem)');
      this.roomy.set(roomyMedia?.matches ?? false);
      const onRoomy = (event: MediaQueryListEvent) => this.roomy.set(event.matches);
      roomyMedia?.addEventListener('change', onRoomy);
      const wideMedia = window.matchMedia?.('(min-width: 62rem)');
      this.wide.set(wideMedia?.matches ?? false);
      const onWide = (event: MediaQueryListEvent) => {
        this.wide.set(event.matches);
        if (this.autoFit) this.fit();
      };
      wideMedia?.addEventListener('change', onWide);
      let fitted = false;
      const observer = new (globalThis.ResizeObserver ?? FallbackObserver)(() => {
        // A hidden or collapsed stage reports no size; keep the last real one.
        if (!element?.clientWidth || !element.clientHeight) return;
        this.stageRect = element.getBoundingClientRect();
        this.measureBar(element);
        this.size.set({ width: element.clientWidth, height: element.clientHeight });
        if (this.positions() && (!fitted || this.autoFit)) {
          const initialFit = !fitted;
          fitted = true;
          this.fit();
          if (initialFit && !this.embedded() && window.matchMedia?.('(max-width: 40rem)').matches)
            this.zoomBy(1.45, { x: this.size().width / 2, y: this.size().height / 2 });
        }
      });
      const listeners = new AbortController();
      if (element) {
        // Template event handlers mark the view dirty even when the gesture only updates
        // the SVG transform. Let signal writes drive rendering when the gesture needs it.
        const canvas = element.querySelector<HTMLDivElement>('.canvas');
        const { signal } = listeners;
        canvas?.addEventListener('wheel', (event) => this.wheel(event), { passive: false, signal });
        canvas?.addEventListener('pointermove', (event) => this.pointerMove(event), { signal });
        element.addEventListener('pointermove', (event) => this.stagePointer(event), { signal });
        observer.observe(element);
        const bar = this.bar()?.nativeElement;
        if (bar) observer.observe(bar);
        this.measureBar(element);
        this.size.set({ width: element.clientWidth, height: element.clientHeight });
        if (this.positions() && this.size().width && !fitted) {
          fitted = true;
          this.fit();
          if (!this.embedded() && window.matchMedia?.('(max-width: 40rem)').matches)
            this.zoomBy(1.45, { x: this.size().width / 2, y: this.size().height / 2 });
        }
      }
      // Without a precompiled layout, run the simulation after first paint so the loading state shows.
      let cancelled = false;
      const timer = this.positions()
        ? undefined
        : setTimeout(async () => {
            const compiled = this.repository.layouts.network;
            let layout: NetworkLayout;
            if (compiled) {
              let positions = layoutPositionsCache.get(compiled);
              if (!positions) {
                positions = new Map(Object.entries(compiled.positions));
                layoutPositionsCache.set(compiled, positions);
              }
              layout = { ...compiled, positions };
            } else {
              // Only a release without the compiled layout pays for the simulation chunk.
              const { layoutNetwork } = await import('@core/content/queries/network-layout');
              if (cancelled) return;
              layout = layoutNetwork(this.network.nodes, this.network.edges);
            }
            if (cancelled) return;
            this.world.set({ width: layout.width, height: layout.height });
            this.positions.set(layout.positions);
            const selected = this.focus();
            if (selected) {
              this.selectedId.set(selected);
              this.focusId.set(selected);
            }
            if (this.size().width && !fitted) {
              fitted = true;
              this.fit();
              // On a phone the whole map is too small to read; start one step closer.
              if (!this.embedded() && window.matchMedia?.('(max-width: 40rem)').matches)
                this.zoomBy(1.45, { x: this.size().width / 2, y: this.size().height / 2 });
            }
          });
      this.destroyRef.onDestroy(() => {
        listeners.abort();
        cancelled = true;
        if (timer) clearTimeout(timer);
        clearTimeout(this.hoverTimer);
        if (this.glideTimer) clearTimeout(this.glideTimer);
        clearTimeout(this.wheelTimer);
        if (this.wheelFrame) cancelAnimationFrame(this.wheelFrame);
        clearTimeout(this.slideTimer);
        if (this.slideFrame) cancelAnimationFrame(this.slideFrame);
        if (this.panFrame) cancelAnimationFrame(this.panFrame);
        if (this.pointerFrame) cancelAnimationFrame(this.pointerFrame);
        clearTimeout(this.dragSettleTimer);
        clearTimeout(this.urlSyncTimer);
        observer.disconnect();
        media?.removeEventListener('change', onMedia);
        wideMedia?.removeEventListener('change', onWide);
        roomyMedia?.removeEventListener('change', onRoomy);
      });
    });
  }

  // ---- filters ----

  toggleKind(id: NetworkKindId): void {
    this.kindsOn.update((set) => toggled(set, id));
  }
  showAllKinds(): void {
    this.kindsOn.set(new Set(networkKinds.map((k) => k.id)));
  }
  toggleFamily(id: RelationFamilyId): void {
    this.familiesOn.update((set) => toggled(set, id));
  }
  showAllFamilies(): void {
    this.familiesOn.set(new Set(relationFamilies.map((f) => f.id)));
  }
  hoverFamily(id: RelationFamilyId | null): void {
    if (id && this.busy()) return;
    this.hoveredFamilyId.set(id);
  }
  soloFamily(id: RelationFamilyId): void {
    this.familiesOn.set(new Set([id]));
  }
  hoverKind(id: NetworkKindId | null): void {
    if (id && this.busy()) return;
    this.hoveredKindId.set(id);
  }
  selectRandomNode(): void {
    const nodes = this.visible().nodes;
    if (!nodes.length) return;
    const current = this.selectedId();
    const others = nodes.filter((node) => node.id !== current);
    const pool = others.length ? others : nodes;
    const political = pool.filter((node) => node.politicalConnections > 0);
    const connected = pool.filter((node) => node.degree > 0);
    const candidates = political.length ? political : connected.length ? connected : pool;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    this.select(picked.id, true);
  }
  toggleCollection(id: string): void {
    if (this.scopeIds()) return;
    this.collectionsOn.update((set) => toggled(set, id));
  }
  showAllCollections(): void {
    if (this.scopeIds()) return;
    this.collectionsOn.set(new Set(this.collections.map((c) => c.id)));
  }
  soloKind(id: NetworkKindId): void {
    this.kindsOn.set(new Set([id]));
  }
  resetFilters(): void {
    this.kindsOn.set(new Set(networkKinds.map((k) => k.id)));
    this.familiesOn.set(new Set(relationFamilies.map((f) => f.id)));
    if (!this.scopeIds()) this.collectionsOn.set(new Set(this.collections.map((c) => c.id)));
    this.onlyConnected.set(false);
    this.pathMode.set(false);
    this.pathTargetSlot.set('from');
    this.pathFrom.set(null);
    this.pathTo.set(null);
    this.pathVariant.set(0);
    this.query.set('');
    this.syncUrl(this.selectedId(), true);
  }
  setPathEndpoint(slot: 'from' | 'to', id: string | null): void {
    const valid = id && this.nodeIndex.has(id) ? id : null;
    if (slot === 'from') {
      this.pathFrom.set(valid);
      if (valid && this.pathTo() === valid) this.pathTo.set(null);
    } else {
      this.pathTo.set(valid);
      if (valid && this.pathFrom() === valid) this.pathFrom.set(null);
    }
    this.pathVariant.set(0);
    if (this.pathFrom() && this.pathTo()) {
      this.pathMode.set(false);
      this.pathTargetSlot.set('from');
      if (this.visible().path?.found) this.fitPath();
      this.revealPathPanel();
    }
    this.syncUrl(this.selectedId(), true);
  }

  dismissStart(): void {
    this.startDismissed.set(true);
    if (this.autoFit) this.fit();
  }
  traceRoute(route: NetworkStartRoute): void {
    this.setPathEndpoint('from', route.from.id);
    this.setPathEndpoint('to', route.to.id);
  }
  startPathSlot(slot: 'from' | 'to'): void {
    this.pathTargetSlot.set(slot);
    this.pathMode.set(true);
    this.stage()?.nativeElement.ownerDocument.getElementById('graph-search')?.focus();
  }
  startPathFromSelected(): void {
    const picked = this.selected();
    if (!picked) return;
    if (this.pathFrom() && this.pathFrom() !== picked.id && !this.pathTo()) {
      this.setPathEndpoint('to', picked.id);
      return;
    }
    this.setPathEndpoint('from', picked.id);
    this.pathTargetSlot.set('to');
    this.pathMode.set(true);
  }
  nextPathVariant(): void {
    const total = this.visible().path?.totalVariants ?? 1;
    if (total <= 1) return;
    this.pathVariant.update((v) => (v + 1) % total);
  }
  togglePathMode(): void {
    if (this.pathMode()) {
      this.pathMode.set(false);
      this.pathTargetSlot.set('from');
      return;
    }
    this.pathFrom.set(null);
    this.pathTo.set(null);
    this.pathVariant.set(0);
    this.pathTargetSlot.set('from');
    this.pathMode.set(true);
    this.syncUrl(this.selectedId(), true);
  }
  clearPath(): void {
    this.pathMode.set(false);
    this.pathTargetSlot.set('from');
    this.pathFrom.set(null);
    this.pathTo.set(null);
    this.pathVariant.set(0);
    this.syncUrl(this.selectedId());
  }
  setQuery(value: string): void {
    this.query.set(value);
    if (value.trim().length < 2 || this.busy()) return;
    const topMatches = this.matches().slice(0, 5);
    if (!topMatches.length) return;
    const positions = this.positions();
    const { width, height } = this.size();
    if (!positions || !width || !height) return;
    const { x: vx, y: vy, k } = this.view();
    const inset = this.insets();
    const anyInFreeArea = topMatches.some((node) => {
      const point = positions.get(node.id);
      if (!point) return false;
      const sx = point.x * k + vx;
      const sy = point.y * k + vy;
      return (
        sx >= inset.left &&
        sx <= width - inset.right &&
        sy >= inset.top &&
        sy <= height - inset.bottom
      );
    });
    if (!anyInFreeArea) this.reveal(topMatches[0].id);
  }
  toggleControls(): void {
    this.controlsOpen.set(!this.controlsShown());
    if (this.autoFit) this.fit();
  }
  /** Shortcuts that work anywhere on the page, unless the reader is typing in a field. */
  globalKey(event: KeyboardEvent): void {
    if (this.spatialOpen()) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    // Embedded in a reading page, the map listens only while the reader is inside it.
    if (this.embedded() && (!target || !this.host.nativeElement.contains(target))) return;
    if (target?.closest('input, textarea, select, [contenteditable]')) return;
    if (event.key === 'Escape') {
      try {
        if (this.stage()?.nativeElement.ownerDocument.querySelector(':popover-open')) return;
      } catch {
        // Ignore unsupported pseudo-class in test environments.
      }
    }
    const actions: Record<string, () => void> = {
      '/': () => this.stage()?.nativeElement.ownerDocument.getElementById('graph-search')?.focus(),
      '?': () => this.shortcutsOpen.update((open) => !open),
      l: () => this.toggleControls(),
      L: () => this.toggleControls(),
      o: () => this.openSelected(),
      O: () => this.openSelected(),
      '+': () => this.zoomStep(1.25),
      '=': () => this.zoomStep(1.25),
      '-': () => this.zoomStep(0.8),
      _: () => this.zoomStep(0.8),
      '0': () => this.fit(true),
      Home: () => this.fit(true),
      Escape: () => {
        if (this.shortcutsOpen()) this.shortcutsOpen.set(false);
        else if (this.selectedId() && !this.embedded()) this.clearSelection();
        else if (this.controlsOpen() && !this.wide()) this.controlsOpen.set(false);
      },
    };
    // Letter shortcuts stay out of the way of links, buttons and menus, which keep their own keys.
    if (/^[a-z]$/i.test(event.key) && target?.closest('a, button, summary, [role="menuitem"]'))
      return;
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }
  openSelected(): void {
    const node = this.selected();
    if (node) void this.router.navigate(['/verbete', node.slug]);
  }
  searchKey(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      const first = this.matches()[0];
      if (first) this.selectFromSearch(first.id);
      event.preventDefault();
    } else if (event.key === 'Escape') {
      this.query.set('');
      this.shortcutsOpen.set(false);
    } else if (event.key === 'ArrowDown' && this.matches().length) {
      event.preventDefault();
      this.searchResult(event, 'first');
    }
  }
  /** Picks a node from the search results; during path mode it fills the active path slot. */
  selectFromSearch(id: string): void {
    this.query.set('');
    if (this.pathMode()) {
      this.pickNode(id, true);
      if (this.pathMode()) {
        this.stage()?.nativeElement.ownerDocument.getElementById('graph-search')?.focus();
      }
      return;
    }
    this.select(id, true);
  }
  /** Arrow keys walk through the search results; Escape returns to the field. */
  resultKey(event: KeyboardEvent): void {
    const key = event.key;
    if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.searchResult(
      event,
      key === 'ArrowDown' ? 'next' : key === 'ArrowUp' ? 'previous' : 'field',
    );
  }
  // ---- selection and focus ----

  /**
   * Marks a node as selected. Clicking a node that is already on screen keeps the view still; only
   * a deliberate reveal, such as a search result, moves the map to the node.
   */
  select(id: string | null, reveal = false, preservePath = false): void {
    const switchingNode = id !== this.selectedId();
    if (!preservePath && !this.pathMode() && this.pathFrom() && this.pathTo() && switchingNode) {
      this.pathFrom.set(null);
      this.pathTo.set(null);
      this.pathVariant.set(0);
    }
    this.selectedId.set(id);
    this.detailsCollapsed.set(false);
    const groups = this.linkGroups();
    const preferred = groups
      .filter((group) => group.id === 'historical' || group.id === 'action')
      .map((group) => group.id);
    this.openGroups.set(
      new Set<RelationWeight>(preferred.length ? preferred : groups[0] ? [groups[0].id] : []),
    );
    this.expandedGroups.set(new Set());
    if (id) {
      this.focusId.set(id);
      if (reveal) {
        // Choosing a result closes the results list; the map returns to the whole cut.
        this.query.set('');
        if (this.embedded()) this.reveal(id);
        else this.center(id);
      } else {
        // Opening the right detail card can cover a node near the edge; nudge only if hidden.
        this.reveal(id);
      }
    }
    this.picked.emit(id);
    this.scheduleUrlSync(id);
  }
  /** Brings the record of the selected node into view under the map. */
  inspectSelected(): void {
    const node = this.selected();
    if (node) this.inspect.emit(node.id);
  }
  /** The selected node itself, used to restore focus after the shared context closes. */
  selectedTrigger(): HTMLElement | null {
    const id = this.selectedId();
    if (!id) return null;
    return this.host.nativeElement.querySelector<HTMLElement>(`[data-node="${id}"]`);
  }
  clearSelection(): void {
    this.selectedId.set(null);
    this.detailsCollapsed.set(false);
    this.picked.emit(null);
    this.scheduleUrlSync(null);
  }
  edgeDimmed(edge: NetworkEdge): boolean {
    const active = this.activeId();
    const selected = this.selectedId();
    return (
      !!active &&
      edge.source !== active &&
      edge.target !== active &&
      (!selected || (edge.source !== selected && edge.target !== selected))
    );
  }
  /**
   * Colour, dash and arrowhead tell the kind of link. Far away every link is the same plain line;
   * up close, or on the links of the selected node, the kind shows.
   */
  edgeDetailed(edge: NetworkEdge): boolean {
    if (this.near()) return true;
    if (this.hoveredFamilyId() === edge.family) return true;
    const path = this.visible().path;
    if (path?.found && path.edges.includes(edge.id)) return true;
    const selected = this.selectedId();
    return !!selected && (edge.source === selected || edge.target === selected);
  }
  edgeLit(edge: NetworkEdge): boolean {
    const active = this.activeId();
    const selected = this.selectedId();
    return (
      edge.id === this.hoveredEdgeId() ||
      (!!active && (edge.source === active || edge.target === active)) ||
      (!!selected && (edge.source === selected || edge.target === selected))
    );
  }
  /** Selection ring keeps the same screen gap from the shape at every zoom. */
  selectionRadius(radius: number): number {
    return radius * this.nodeScale() + 9 / this.steppedK();
  }
  /** Pulse starts just outside the shape, also measured on screen. */
  pulseRadius(radius: number): number {
    return radius * this.nodeScale() + 4 / this.steppedK();
  }
  networkIcon(node: NetworkNode) {
    return networkKindDefinition(node.kind).icon;
  }
  kindLabel(node: NetworkNode): string {
    return networkKindDefinition(node.kind).label;
  }
  /** Reading of a link from the lit node's side: "influenciou" or "foi influenciado por". */
  linkVerb(link: { edge: NetworkEdge; outgoing: boolean }): string {
    return link.outgoing ? link.edge.phrase : link.edge.phraseReverse;
  }
  natureOf(edge: NetworkEdge) {
    return relationNatureDefinition(edge.nature);
  }
  /** Why the link exists, in a sentence the reader can check against the source. */
  reasonOf(edge: NetworkEdge): string {
    const nature = relationNatureDefinition(edge.nature);
    if (edge.nature === 'stated' || edge.nature === 'editorial') {
      return readerProse(edge.context) ?? nature.note;
    }
    return nature.note;
  }
  weightOf(edge: NetworkEdge) {
    return relationWeightDefinition(edge.weight);
  }
  /** First six links of a group; the reader opens the rest on demand. */
  groupLinks(group: { id: RelationWeight; links: NodeLink[] }): NodeLink[] {
    return this.expandedGroups().has(group.id) ? group.links : group.links.slice(0, 6);
  }
  toggleGroup(id: RelationWeight): void {
    this.openGroups.update((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  toggleGroupLinks(id: RelationWeight): void {
    this.expandedGroups.update((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  classificationLabel(value: string): string {
    return classificationLabels[value] ?? value;
  }

  /** A click selects the node under the pointer, or clears selection when clicking empty canvas. */
  canvasClick(event: MouseEvent): void {
    if (this.suppressClick) return;
    const box = this.stageBox();
    if (!box) return;
    const node = this.nodeAt({ x: event.clientX - box.left, y: event.clientY - box.top });
    if (node) this.pickNode(node.id);
    else if (!this.embedded()) this.clearSelection();
  }
  nodeKey(event: KeyboardEvent, id: string): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.pickNode(id);
      return;
    }
    if (event.key === ']' || event.key === '[') {
      event.preventDefault();
      event.stopPropagation();
      this.cycleNeighbour(id, event.key === ']' ? 1 : -1);
      return;
    }
    const direction = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    }[event.key];
    if (!direction) return;
    event.preventDefault();
    event.stopPropagation();
    const next = this.nearestInDirection(id, direction[0], direction[1]);
    if (!next) return;
    this.focusId.set(next);
    this.reveal(next);
    this.focusNode(next);
  }

  // ---- relations: hover, path and neighbours ----

  hoverNode(id: string | null): void {
    if (id && this.busy()) return;
    if (this.hoverTimer) {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = undefined;
    }
    this.hoverTargetId = id;
    this.hoveredId.set(id);
    if (id) this.schedulePointer();
  }
  hoverEdge(id: string | null): void {
    if (id && this.busy()) return;
    this.hoveredEdgeId.set(id);
  }
  stageEnter(): void {
    const stage = this.stage()?.nativeElement;
    if (stage?.clientWidth) this.stageRect = stage.getBoundingClientRect();
  }
  stagePointer(event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.busy() || this.pointer) {
      if (this.pointerOverNode()) this.pointerOverNode.set(false);
      return;
    }
    const target = event.target as Element | null;
    if (target && !target.closest('.canvas')) {
      if (this.pointerOverNode()) this.pointerOverNode.set(false);
      if (this.hoverTargetId !== null) this.scheduleHover(null);
      return;
    }
    const box = this.stageBox();
    if (!box) return;
    const at = { x: event.clientX - box.left, y: event.clientY - box.top };
    this.lastPointer = at;
    const node = this.nodeAt(at);
    const overNode = !!node;
    if (overNode !== this.pointerOverNode()) this.pointerOverNode.set(overNode);
    const nextId = node?.id ?? null;
    if (nextId !== this.hoverTargetId) this.scheduleHover(nextId);
    // The card only exists over a node (or a lit link up close); elsewhere no signal is written.
    if (!node && !this.hoveredEdgeId() && !this.near()) return;
    this.schedulePointer();
  }
  stageLeave(): void {
    if (this.pointerFrame) cancelAnimationFrame(this.pointerFrame);
    this.pointerFrame = 0;
    if (this.hoverTimer) clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
    this.hoverTargetId = null;
    this.lastPointer = null;
    this.pointerOverNode.set(false);
    this.pointerAt.set(null);
    this.hoveredId.set(null);
    this.hoveredEdgeId.set(null);
  }
  /** Moves selection or focus to the next (or previous) neighbour of a node. */
  cycleNeighbour(id: string, step: 1 | -1): void {
    let origin = this.cycleOrigin;
    if (!origin || (id !== origin && !this.fastLinksOf(origin).some((l) => l.other.id === id)))
      origin = id;
    this.cycleOrigin = origin;
    const links = this.fastLinksOf(origin);
    if (!links.length) return;
    const at = links.findIndex((link) => link.other.id === id);
    const index =
      at === -1 ? (step > 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length;
    const next = links[index].other.id;
    this.focusId.set(next);
    this.reveal(next);
    this.focusNode(next);
  }
  // ---- view: zoom and pan ----

  fit(animate = false): void {
    this.clearHover();
    const { width, height } = this.size();
    if (!width || !height) return;
    this.autoFit = true;
    if (this.embedded() && this.scopeIds()) {
      this.fitScope(animate);
      return;
    }
    this.fitWhole(animate);
  }
  zoomStep(factor: number): void {
    this.clearHover();
    const { width, height } = this.size();
    const base = this.animating() && this.glideTarget ? this.glideTarget : this.view();
    const next = Math.min(this.fitK() * 12, Math.max(this.minK(), base.k * factor));
    const ratio = next / base.k;
    this.autoFit = false;
    this.glideTo(
      {
        k: next,
        x: width / 2 - (width / 2 - base.x) * ratio,
        y: height / 2 - (height / 2 - base.y) * ratio,
      },
      true,
      200,
    );
  }
  zoomToPercent(percent: number): void {
    this.clearHover();
    this.stopGlide();
    this.autoFit = false;
    const { width, height } = this.size();
    const { x, y, k } = this.view();
    const next = Math.min(this.fitK() * 12, Math.max(this.minK(), (percent / 100) * this.fitK()));
    const ratio = next / k;
    this.view.set({
      k: next,
      x: width / 2 - (width / 2 - x) * ratio,
      y: height / 2 - (height / 2 - y) * ratio,
    });
  }
  /** Slider input can arrive faster than a frame: one update per frame, same fast path as the wheel. */
  slideZoom(percent: number): void {
    this.clearHover();
    this.sliding.set(true);
    clearTimeout(this.slideTimer);
    this.slideTimer = setTimeout(() => this.sliding.set(false), 240);
    this.slidePercent = percent;
    if (this.slideFrame) return;
    const apply = () => {
      const pending = this.slidePercent;
      this.slidePercent = null;
      if (pending !== null) this.zoomToPercent(pending);
    };
    if (typeof requestAnimationFrame === 'undefined') {
      apply();
      return;
    }
    this.slideFrame = requestAnimationFrame(() => {
      this.slideFrame = 0;
      apply();
    });
  }
  /** Releasing the slider applies the exact value, then lets the map settle once. */
  settleZoom(percent: number): void {
    if (this.slideFrame) cancelAnimationFrame(this.slideFrame);
    this.slideFrame = 0;
    this.slidePercent = null;
    this.zoomToPercent(percent);
    clearTimeout(this.slideTimer);
    this.slideTimer = setTimeout(() => this.sliding.set(false), 160);
  }
  cycleZoomTier(): void {
    this.clearHover();
    const ratio = this.zoomK() / this.fitK();
    const targetPercent = ratio < 1.75 ? 260 : ratio < 3.5 ? 600 : 100;
    const { width, height } = this.size();
    const { x, y, k } = this.view();
    const next = Math.min(
      this.fitK() * 12,
      Math.max(this.minK(), (targetPercent / 100) * this.fitK()),
    );
    const scaleRatio = next / k;
    this.autoFit = targetPercent === 100;
    this.glideTo(
      {
        k: next,
        x: width / 2 - (width / 2 - x) * scaleRatio,
        y: height / 2 - (height / 2 - y) * scaleRatio,
      },
      true,
      260,
    );
  }
  zoomBy(factor: number, around?: { x: number; y: number }): void {
    this.finishWheel();
    this.clearHover();
    this.stopGlide();
    this.autoFit = false;
    const { width, height } = this.size();
    const point = around ?? { x: width / 2, y: height / 2 };
    this.view.update((view) => this.zoomedView(view, factor, point));
  }

  panBy(dx: number, dy: number): void {
    this.finishWheel();
    this.stopGlide();
    this.autoFit = false;
    this.view.update(({ x, y, k }) => ({ k, x: x + dx, y: y + dy }));
  }

  openSpace(): void {
    const dialog = this.spaceDialog()?.nativeElement;
    if (!dialog || dialog.open) return;
    this.finishWheel();
    this.stopGlide();
    dialog.showModal();
    this.spatialOpen.set(true);
  }

  closeSpace(): void {
    this.spaceDialog()?.nativeElement.close();
  }

  onSpaceClosed(): void {
    this.spatialOpen.set(false);
  }

  wheel(event: WheelEvent): void {
    // In a chapter the page keeps the wheel; Ctrl/Meta or the zoom buttons operate the graph.
    if (this.embedded() && !event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    if (!event.deltaY) return;
    const box = this.stageBox();
    if (!box) return;
    const rawDelta =
      event.deltaMode === 1
        ? event.deltaY * 16
        : event.deltaMode === 2
          ? event.deltaY * 240
          : event.deltaY;
    const clampedDelta = Math.max(-600, Math.min(600, rawDelta));
    const anchor = { x: event.clientX - box.left, y: event.clientY - box.top };
    const factor = Math.exp(-clampedDelta * 0.0015);
    const pointer = this.pointer;
    if (pointer?.moved) {
      const last = this.touches.get(pointer.id);
      const next = this.zoomedView(this.livePanView ?? this.view(), factor, anchor);
      if (last) this.pointer = { ...pointer, ...last, origin: next };
      this.schedulePan(next);
      return;
    }
    if (!this.wheeling()) {
      this.clearHover();
      this.stopGlide();
      this.autoFit = false;
      this.wheeling.set(true);
    }
    clearTimeout(this.wheelTimer);
    this.wheelTimer = setTimeout(() => this.finishWheel(), 120);
    this.wheelView = this.zoomedView(this.wheelView ?? this.view(), factor, anchor);
    if (this.wheelFrame) return;
    this.wheelFrame = requestAnimationFrame(() => this.renderWheel());
  }

  pointerDown(event: PointerEvent): void {
    if (this.touches.size >= 2 || (event.pointerType === 'mouse' && event.button !== 0)) return;
    this.finishWheel();
    clearTimeout(this.dragSettleTimer);
    this.clearHover();
    this.suppressClick = false;
    this.stopGlide();
    this.touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.touches.size === 2) {
      const box = this.stageBox();
      if (!box) return;
      this.flushPan();
      const [a, b] = [...this.touches.values()];
      this.pinch = {
        distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        origin: this.view(),
        midpoint: { x: (a.x + b.x) / 2 - box.left, y: (a.y + b.y) / 2 - box.top },
      };
      const target = event.currentTarget as Element;
      for (const id of this.touches.keys()) target.setPointerCapture?.(id);
      this.pointer = null;
      this.dragging.set(true);
      return;
    }
    // Inside a chapter, one finger belongs to the reading scroll, not to the map.
    if (this.embedded() && event.pointerType === 'touch') {
      this.pointer = null;
      return;
    }
    this.pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      origin: this.view(),
      moved: false,
    };
  }
  pointerMove(event: PointerEvent): void {
    if (this.touches.has(event.pointerId))
      this.touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pinch && this.touches.size === 2) {
      const box = this.stageBox();
      if (!box) return;
      const [a, b] = [...this.touches.values()];
      const ratio = (Math.hypot(a.x - b.x, a.y - b.y) || 1) / this.pinch.distance;
      const {
        origin: { x, y, k },
        midpoint,
      } = this.pinch;
      const next = Math.min(this.fitK() * 12, Math.max(this.minK(), k * ratio));
      const mid = { x: (a.x + b.x) / 2 - box.left, y: (a.y + b.y) / 2 - box.top };
      this.autoFit = false;
      this.schedulePan({
        k: next,
        x: mid.x - (midpoint.x - x) * (next / k),
        y: mid.y - (midpoint.y - y) * (next / k),
      });
      return;
    }
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.moved && Math.hypot(dx, dy) < 3) return;
    if (!pointer.moved) {
      pointer.moved = true;
      this.dragging.set(true);
      this.autoFit = false;
      (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    }
    this.schedulePan({ ...pointer.origin, x: pointer.origin.x + dx, y: pointer.origin.y + dy });
  }
  pointerUp(event: PointerEvent): void {
    if (!this.touches.delete(event.pointerId)) return;
    this.flushPan();
    const target = event.currentTarget as Element | null;
    if (target?.hasPointerCapture?.(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
    if (this.pinch) {
      if (this.touches.size < 2) {
        this.pinch = null;
        const remaining = this.touches.entries().next().value;
        if (remaining && !this.embedded()) {
          const [id, point] = remaining;
          this.pointer = { id, ...point, origin: this.view(), moved: true };
        } else this.settleDragEnd();
        this.suppressClick = true;
        setTimeout(() => (this.suppressClick = false));
      }
      return;
    }
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    if (pointer.moved) {
      this.suppressClick = true;
      // A drag ends with a click on whatever is under the pointer; let it pass first.
      setTimeout(() => (this.suppressClick = false));
      this.settleDragEnd();
    } else {
      this.dragging.set(false);
    }
    this.pointer = null;
  }
  canvasKey(event: KeyboardEvent): void {
    const step = event.shiftKey ? 240 : 60;
    const handlers: Record<string, () => void> = {
      ArrowLeft: () => this.panBy(step, 0),
      ArrowRight: () => this.panBy(-step, 0),
      ArrowUp: () => this.panBy(0, step),
      ArrowDown: () => this.panBy(0, -step),
    };
    const handler = handlers[event.key];
    if (!handler) return;
    event.preventDefault();
    handler();
  }
  canvasDoubleClick(event: MouseEvent): void {
    const box = this.stageBox();
    const node = box
      ? this.nodeAt({ x: event.clientX - box.left, y: event.clientY - box.top })
      : null;
    if (node) {
      void this.router.navigate(['/verbete', node.slug]);
    } else if (box) {
      this.zoomBy(1.7, { x: event.clientX - box.left, y: event.clientY - box.top });
    }
  }

  private scheduleUrlSync(id: string | null): void {
    clearTimeout(this.urlSyncTimer);
    this.urlSyncTimer = setTimeout(() => this.syncUrl(id), 0);
  }

  private settleDragEnd(): void {
    clearTimeout(this.dragSettleTimer);
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        this.dragSettleTimer = setTimeout(() => this.dragging.set(false), 16);
      });
    } else {
      this.dragSettleTimer = setTimeout(() => this.dragging.set(false), 16);
    }
  }

  private searchResult(event: Event, move: 'first' | 'next' | 'previous' | 'field'): void {
    const form = (event.target as HTMLElement).closest('form');
    const buttons = [
      ...(form?.querySelectorAll<HTMLButtonElement>('.search__results button') ?? []),
    ];
    const input = form?.querySelector<HTMLInputElement>('input');
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    if (move === 'first') buttons[0]?.focus();
    else if (move === 'next') buttons[Math.min(at + 1, buttons.length - 1)]?.focus();
    else if (move === 'previous') (at <= 0 ? input : buttons[at - 1])?.focus();
    else input?.focus();
  }

  private describeEdge(edge: NetworkEdge, source: NetworkNode, target: NetworkNode) {
    return {
      sentence: `${source.title} ${edge.phrase} ${target.title}`,
      family: relationFamilyDefinition(edge.family),
      nature: relationNatureDefinition(edge.nature),
      weight: relationWeightDefinition(edge.weight),
      reason: this.reasonOf(edge),
      source: edge.sourceName,
    };
  }
  /** Hover waits while the map is moving; the card must not follow a zoom or a drag. */
  private clearHover(): void {
    if (this.hoverTimer) clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
    this.hoverTargetId = null;
    this.lastPointer = null;
    this.pointerOverNode.set(false);
    this.pointerAt.set(null);
    this.hoveredId.set(null);
    this.hoveredEdgeId.set(null);
    this.hoveredFamilyId.set(null);
    this.hoveredKindId.set(null);
  }
  /** Pointer sweeps settle before labels are recalculated; crossing dense areas must not flicker. */
  private scheduleHover(id: string | null): void {
    if (id && this.busy()) return;
    if (this.hoverTimer) clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
    this.hoverTargetId = id;
    if (id === null) {
      if (this.hoveredId() === null) return;
      this.hoverTimer = setTimeout(() => {
        this.hoverTimer = undefined;
        if (this.hoverTargetId === null) this.hoverNode(null);
      }, 45);
      return;
    }
    this.hoverTimer = setTimeout(() => {
      this.hoverTimer = undefined;
      if (this.hoverTargetId === id && !this.busy()) this.hoverNode(id);
    }, 85);
  }
  private zoomedView({ x, y, k }: View, factor: number, point: { x: number; y: number }): View {
    const next = Math.min(this.fitK() * 12, Math.max(this.minK(), k * factor));
    const ratio = next / k;
    return { k: next, x: point.x - (point.x - x) * ratio, y: point.y - (point.y - y) * ratio };
  }
  private renderGesture(next: View): void {
    const world = this.worldEl()?.nativeElement;
    const layer = this.labelLayer()?.nativeElement;
    if (layer) {
      const base = this.labelCamera();
      this.labelOrigin.set(base);
      const ratio = next.k / base.k;
      layer.style.transform =
        'translate3d(' +
        (next.x - base.x * ratio) +
        'px, ' +
        (next.y - base.y * ratio) +
        'px, 0) scale(' +
        ratio +
        ')';
    }
    if (world && this.coversGestureViewport(next)) {
      world.style.transform =
        'translate3d(' + next.x + 'px, ' + next.y + 'px, 0) scale(' + next.k + ')';
    } else this.view.set(next);
  }

  /** The existing overscan can cover a zoom-in even when the translation changes a lot. */
  private coversGestureViewport({ x, y, k }: View): boolean {
    const nodes = this.drawnNodes();
    if (nodes.length === this.positionedNodes().length) return true;
    const bounds = this.contentBounds();
    if (!bounds) return true;
    const { width, height } = this.size();
    const inset = this.contentInsets();
    return (
      (inset.left - x) / k >= bounds.left &&
      (inset.top - y) / k >= bounds.top &&
      (width - inset.right - x) / k <= bounds.right &&
      (height - inset.bottom - y) / k <= bounds.bottom
    );
  }

  private commitGesture(next: View): void {
    this.view.set(next);
    this.labelOrigin.set(null);
    this.labelLayer()?.nativeElement.style.removeProperty('transform');
  }

  private renderWheel(): void {
    this.wheelFrame = 0;
    if (this.wheelView) this.renderGesture(this.wheelView);
  }

  private finishWheel(): void {
    clearTimeout(this.wheelTimer);
    if (this.wheelFrame) {
      cancelAnimationFrame(this.wheelFrame);
      this.renderWheel();
    }
    if (this.wheelView) this.commitGesture(this.wheelView);
    this.wheelView = null;
    this.wheeling.set(false);
  }
  private schedulePan(view: View): void {
    this.pendingPan = view;
    this.livePanView = view;
    if (typeof requestAnimationFrame !== 'function') {
      this.flushPan();
      return;
    }
    if (this.panFrame) return;
    this.panFrame = requestAnimationFrame(() => {
      this.panFrame = 0;
      const next = this.pendingPan;
      this.pendingPan = null;
      if (!next) return;
      this.renderGesture(next);
    });
  }
  private flushPan(): void {
    if (this.panFrame && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.panFrame);
    }
    this.panFrame = 0;
    const next = this.pendingPan ?? this.livePanView;
    this.pendingPan = null;
    this.livePanView = null;
    if (next) this.commitGesture(next);
  }
  private stageBox(): { left: number; top: number } | null {
    if (this.stageRect) return this.stageRect;
    return this.stage()?.nativeElement.getBoundingClientRect() ?? null;
  }
  private schedulePointer(): void {
    if (
      this.busy() ||
      this.pointerFrame ||
      !this.lastPointer ||
      typeof requestAnimationFrame !== 'function'
    )
      return;
    this.pointerFrame = requestAnimationFrame(() => {
      this.pointerFrame = 0;
      if (this.lastPointer && !this.busy()) this.pointerAt.set(this.lastPointer);
    });
  }
  /** The whole map is the 100% mark of the page view. */
  private fitWhole(animate: boolean): void {
    const { width, height } = this.size();
    const world = this.world();
    const inset = this.insets();
    const freeW = Math.max(120, width - inset.left - inset.right);
    const freeH = Math.max(120, height - inset.top - inset.bottom);
    const k = Math.min(freeW / world.width, freeH / world.height) * 0.98;
    this.allK = k;
    this.fitK.set(k);
    this.glideTo(
      {
        k,
        x: inset.left + freeW / 2 - (world.width / 2) * k,
        y: inset.top + freeH / 2 - (world.height / 2) * k,
      },
      animate,
    );
  }
  /** In a chapter, the 100% mark is the atlas it shows, not the whole archive. */
  private fitScope(animate: boolean): void {
    const positions = this.positions();
    const nodes = this.visible().nodes;
    if (!positions || !nodes.length) {
      this.fitWhole(animate);
      return;
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const node of nodes) {
      const point = positions.get(node.id);
      if (!point) continue;
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minY = Math.min(minY, point.y);
      maxY = Math.max(maxY, point.y);
    }
    if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
      this.fitWhole(animate);
      return;
    }
    const inset = this.insets();
    const freeW = Math.max(120, this.size().width - inset.left - inset.right);
    const freeH = Math.max(120, this.size().height - inset.top - inset.bottom);
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const padX = Math.max(48, spanX * 0.08);
    const padY = Math.max(48, spanY * 0.08);
    const k = Math.min(freeW / (spanX + padX * 2), freeH / (spanY + padY * 2)) * 0.98;
    this.allK = k;
    this.fitK.set(k);
    this.glideTo(
      {
        k,
        x: inset.left + freeW / 2 - ((minX + maxX) / 2) * k,
        y: inset.top + freeH / 2 - ((minY + maxY) / 2) * k,
      },
      animate,
    );
  }
  private minK(): number {
    return Math.min(this.allK * 0.9, this.fitK() * 0.5);
  }
  /** Moves the view; with animation it glides, unless the reader asked for reduced motion. */
  private glideTo(target: View, animate: boolean, duration = 520): void {
    this.finishWheel();
    const token = ++this.tweenToken;
    if (this.glideTimer) clearTimeout(this.glideTimer);
    this.glideTimer = undefined;
    if (!animate || this.reducedMotion() || typeof requestAnimationFrame === 'undefined') {
      this.glideTarget = null;
      this.animating.set(false);
      this.view.set(target);
      return;
    }
    this.glideTarget = target;
    const from = this.view();
    const start = performance.now();
    let done = false;
    const finish = () => {
      if (done || token !== this.tweenToken) return;
      done = true;
      if (this.glideTimer) clearTimeout(this.glideTimer);
      this.glideTimer = undefined;
      this.glideTarget = null;
      this.view.set(target);
      this.animating.set(false);
    };
    // A hidden tab can pause requestAnimationFrame; finish anyway instead of keeping the map busy.
    this.glideTimer = setTimeout(finish, duration + 140);
    this.animating.set(true);
    const step = () => {
      if (done || token !== this.tweenToken) return;
      const t = Math.max(0, Math.min(1, (performance.now() - start) / duration));
      const e = easeInOut(t);
      this.view.set({
        k: from.k * (target.k / from.k) ** e,
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
      });
      if (t < 1) requestAnimationFrame(step);
      else finish();
    };
    requestAnimationFrame(step);
  }
  private stopGlide(): void {
    this.tweenToken++;
    this.glideTarget = null;
    if (this.glideTimer) clearTimeout(this.glideTimer);
    this.glideTimer = undefined;
    this.animating.set(false);
  }

  /**
   * Nearest drawn node to a point inside the stage. Resolving by distance keeps hover and click on
   * the icon the reader is pointing at, even when two nodes overlap in a dense map; the reach is
   * never under 16 px on screen, whatever the zoom, so a click just beside an icon still lands.
   */
  /** Keeps the selected node in the address so a recorte can be shared or restored. */
  private syncUrl(id: string | null, replace = false): void {
    if (this.embedded()) return;
    const params = this.route.snapshot.queryParamMap;
    const de = this.pathFrom();
    const para = this.pathTo();
    if (params.get('no') === id && params.get('de') === de && params.get('para') === para) return;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { no: id, de, para },
      queryParamsHandling: 'merge',
      replaceUrl: replace,
    });
  }

  /** In path mode the next clicks or search choices become the endpoints; otherwise clicking another node clears any active path and selects it. */
  private pickNode(id: string, reveal = false): void {
    if (!this.pathMode()) {
      this.select(id, reveal, true);
      return;
    }
    const slot = this.pathTargetSlot();
    if (slot === 'from' || !this.pathFrom()) {
      this.pathFrom.set(id);
      if (this.pathTo() === id) this.pathTo.set(null);
      this.pathVariant.set(0);
      if (this.pathTo()) {
        this.pathMode.set(false);
        this.pathTargetSlot.set('from');
      } else {
        this.pathTargetSlot.set('to');
      }
    } else if (id !== this.pathFrom()) {
      this.pathTo.set(id);
      this.pathVariant.set(0);
      this.pathMode.set(false);
      this.pathTargetSlot.set('from');
    }
    this.select(id, reveal && !this.visible().path?.found, true);
    if (this.pathFrom() && this.pathTo() && this.visible().path?.found) {
      this.fitPath();
    }
  }

  private fastLinksOf(id: string): NodeLink[] {
    const incident = this.incidentEdges.get(id);
    return incident ? linksOf(id, incident, this.nodeIndex, this.visibleEdgeIds()) : [];
  }

  private nodeAt(point: { x: number; y: number }): NetworkNode | null {
    const { k, x: vx, y: vy } = this.view();
    if (!k) return null;
    const scale = this.nodeScale();
    const maxScreenReach = Math.max(13 * scale * k + 6, 16);
    const worldX = (point.x - vx) / k;
    const worldY = (point.y - vy) / k;
    const maxWorldReach = maxScreenReach / k;
    let bestNode: NetworkNode | null = null;
    let bestDistance = Infinity;
    this.spatialIndex().forEachInBox(
      worldX - maxWorldReach,
      worldY - maxWorldReach,
      worldX + maxWorldReach,
      worldY + maxWorldReach,
      (item) => {
        const dx = point.x - (item.x * k + vx);
        if (dx > maxScreenReach || dx < -maxScreenReach) return;
        const dy = point.y - (item.y * k + vy);
        if (dy > maxScreenReach || dy < -maxScreenReach) return;
        const reach = Math.max(item.r * scale * k + 6, 16);
        const distance = Math.hypot(dx, dy);
        if (distance <= reach && distance < bestDistance) {
          bestDistance = distance;
          bestNode = item.node;
        }
      },
    );
    return bestNode;
  }

  private nearestInDirection(id: string, dx: number, dy: number): string | null {
    const origin = this.positions()?.get(id);
    if (!origin) return null;
    let best: string | null = null;
    let bestScore = Infinity;
    for (const { node, x, y } of this.drawnNodes()) {
      if (node.id === id) continue;
      const vx = x - origin.x;
      const vy = y - origin.y;
      const along = vx * dx + vy * dy;
      if (along <= 0) continue;
      const across = Math.abs(vx * dy - vy * dx);
      const score = along + across * 2;
      if (score < bestScore) {
        bestScore = score;
        best = node.id;
      }
    }
    return best;
  }

  private center(id: string): void {
    const point = this.positions()?.get(id);
    const { width, height } = this.size();
    if (!point || !width) return;
    this.autoFit = false;
    // The node and its neighbours frame the view, within a readable range of zoom.
    const positions = this.positions();
    const near = this.fastLinksOf(id)
      .map((link) => positions?.get(link.other.id))
      .filter((p): p is NetworkPoint => !!p);
    const xs = [point.x, ...near.map((p) => p.x)];
    const ys = [point.y, ...near.map((p) => p.y)];
    const box = {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    };
    // The detail panel opens on the right: aim at the middle of what stays free.
    const inset = this.insets();
    const right = this.wide() && !this.embedded() ? 23 * 16 + 32 : inset.right;
    const freeW = Math.max(120, width - inset.left - right);
    const freeH = Math.max(120, height - inset.top - inset.bottom);
    const fitted = Math.min(
      freeW / (box.maxX - box.minX + 220),
      freeH / (box.maxY - box.minY + 180),
    );
    const k = Math.min(this.fitK() * 4.5, Math.max(this.fitK() * 2, fitted));
    const cx = inset.left + freeW / 2;
    const cy = inset.top + freeH / 2;
    // Neighbours too far apart to frame together: stay on the node itself.
    const spread = fitted < this.fitK() * 2;
    const mx = spread ? point.x : (box.minX + box.maxX) / 2;
    const my = spread ? point.y : (box.minY + box.maxY) / 2;
    this.glideTo({ k, x: cx - mx * k, y: cy - my * k }, true);
  }

  private focusNode(id: string): void {
    queueMicrotask(() =>
      [...(this.stage()?.nativeElement.querySelectorAll<SVGElement>('[data-node]') ?? [])]
        .find((el) => el.getAttribute('data-node') === id)
        ?.focus({ preventScroll: true }),
    );
  }

  private fitPath(animate = true): void {
    const path = this.visible().path;
    const positions = this.positions();
    const { width, height } = this.size();
    if (!path?.found || !path.nodes.length || !positions || !width || !height) return;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const id of path.nodes) {
      const point = positions.get(id);
      if (!point) continue;
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minY = Math.min(minY, point.y);
      maxY = Math.max(maxY, point.y);
    }
    if (!Number.isFinite(minX) || !Number.isFinite(minY)) return;
    const inset = this.insets();
    const freeW = Math.max(120, width - inset.left - inset.right);
    const freeH = Math.max(120, height - inset.top - inset.bottom);
    const spanX = Math.max(80, maxX - minX);
    const spanY = Math.max(80, maxY - minY);
    const padX = Math.max(72, spanX * 0.16);
    const padY = Math.max(72, spanY * 0.16);
    const k = Math.min(
      this.fitK() * 4.5,
      Math.max(
        this.fitK(),
        Math.min(freeW / (spanX + padX * 2), freeH / (spanY + padY * 2)) * 0.95,
      ),
    );
    this.autoFit = false;
    this.glideTo(
      {
        k,
        x: inset.left + freeW / 2 - ((minX + maxX) / 2) * k,
        y: inset.top + freeH / 2 - ((minY + maxY) / 2) * k,
      },
      animate,
    );
  }

  private reveal(id: string): void {
    const point = this.positions()?.get(id);
    const { width, height } = this.size();
    if (!point || !width) return;
    const { x, y, k } = this.view();
    const sx = point.x * k + x;
    const sy = point.y * k + y;
    const inset = this.insets();
    const left = Math.min(width / 2, inset.left + 32);
    const right = Math.max(width / 2, width - inset.right - 32);
    const top = Math.min(height / 2, inset.top + 32);
    const bottom = Math.max(height / 2, height - inset.bottom - 32);
    let dx = 0;
    let dy = 0;
    if (sx < left) dx = left - sx;
    else if (sx > right) dx = right - sx;
    if (sy < top) dy = top - sy;
    else if (sy > bottom) dy = bottom - sy;
    if (dx || dy) this.panBy(dx, dy);
  }

  private measureBar(stage: HTMLElement): void {
    const bar = this.bar()?.nativeElement;
    if (!bar) return;
    const bottom = bar.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
    if (bottom > 0) this.barBottom.set(Math.round(bottom));
  }

  /** The route is read in the legend: bring its panel into view once both ends are set. */
  private revealPathPanel(): void {
    afterNextRender(
      () => {
        const panel = this.host.nativeElement.querySelector<HTMLElement>('#graph-controls');
        const slots = panel?.querySelector<HTMLElement>('.path-slots');
        if (!panel || !slots) return;
        const top = slots.getBoundingClientRect().top - panel.getBoundingClientRect().top;
        panel.scrollTo?.({
          top: panel.scrollTop + top - 56,
          behavior: this.reducedMotion() ? 'auto' : 'smooth',
        });
      },
      { injector: this.injector },
    );
  }

  private startEntry(node: NetworkNode): NetworkStartEntry {
    return {
      id: node.id,
      title: node.title,
      kind: this.kindLabel(node),
      icon: this.networkIcon(node),
    };
  }
}

/** Environments without ResizeObserver keep the size measured at start. */
class FallbackObserver {
  observe(): void {
    /* no resize notifications available */
  }
  disconnect(): void {
    /* nothing to release */
  }
}

function toggled<T>(set: ReadonlySet<T>, value: T): ReadonlySet<T> {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
}

/** Zoom, relative to the first view, from which links show their wording. */
const EDGE_LABEL_ZOOM = 1.8;

function hash(text: string): number {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619);
  return value >>> 0;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}
