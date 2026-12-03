import { isPlatformBrowser } from '@angular/common';
import {
  inject,
  Injectable,
  makeStateKey,
  PLATFORM_ID,
  signal,
  TransferState,
} from '@angular/core';
import { mirrorIndexSchema, mirrorSlot } from '@core/content/media/mirror-index';
import {
  adjacencySchema,
  type ContentBundle,
  type ContentManifest,
  contentManifestSchema,
  type ContentPackage,
  type IdeologyBundle,
  ideologyBundleSchema,
  layoutsSchema,
  type NetworkBundle,
  type NetworkClaim,
  networkDetailsSchema,
  networkDetailsShard,
  publishedContentBundleSchema,
  publishedNetworkBundleSchema,
  publishedNetworkGraphSchema,
  searchIndexSchema,
} from '@core/content/models/content-artifacts';
import {
  artifactKey,
  type ContentPointer,
  contentPointerSchema,
} from '@core/content/models/content-pointer';
import {
  type Atlas,
  type Entity,
  type KnowledgeGraph,
  publishedAtlasSchema,
  publishedKnowledgeGraphSchema,
} from '@core/content/models/content-schema';
import {
  type ContentTranslation,
  type ItineraryTranslation,
  type LocaleEntitiesPack,
  localeEntitiesPackSchema,
  type LocaleItinerariesPack,
  localeItinerariesPackSchema,
  type LocaleReadingPack,
  localeReadingPackSchema,
  type ReadingTranslation,
} from '@core/content/models/content-translation';
import {
  filterKnowledgeRelations,
  knowledgeEntityIndex,
  type KnowledgeEntityQuery,
  type KnowledgeRelationQuery,
  queryKnowledgeEntities,
} from '@core/content/queries/knowledge-graph';
import { defer, from, type Observable } from 'rxjs';

import {
  CONTENT_ASSET_READER,
  CONTENT_BASE_URL,
  CONTENT_INITIAL_PACKAGE,
  CONTENT_PREFETCH,
} from './content-assets';

/** Largest object, in characters, that the server hands to the browser through TransferState. */
const TRANSFER_LIMIT_CHARS = 16_000;

/** How much of the release the loaded state carries; a deeper state satisfies a shallower one. */
type ContentDepth = 'dossier' | 'network' | 'reading' | 'full';
const DEPTH_RANK: Record<ContentDepth, number> = { dossier: 0, network: 1, reading: 2, full: 3 };

/** Large immutable artifacts stay on R2 instead of repeating in every prerendered HTML. */
export const isTransferable = (value: string): boolean => value.length <= TRANSFER_LIMIT_CHARS;

interface ServerSnapshot {
  state: ContentPackage;
  assets: ReadonlyMap<string, string>;
}

@Injectable({ providedIn: 'root' })
export class ContentRepository {
  // Static builds reuse immutable, digest-verified packages between route renders.
  private static readonly serverSnapshots = new WeakMap<
    (key: string) => Promise<string>,
    Map<string, Promise<ServerSnapshot>>
  >();
  private readonly read = inject(CONTENT_ASSET_READER);
  private readonly localPreview = inject(CONTENT_BASE_URL) === '/content';
  private readonly transfer = inject(TransferState);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly prefetchEnabled = inject(CONTENT_PREFETCH);
  private state = inject(CONTENT_INITIAL_PACKAGE);
  private readonly requests = new Map<string, Promise<string>>();
  /** Keys some caller asked to carry in the prerendered HTML; snapshots copy only these. */
  private readonly transferredKeys = new Set<string>();
  private pointer?: Promise<ContentPointer>;
  private pinned?: ContentPointer;
  private mirror: ReadonlyMap<string, string> | null = null;
  private mirrorPending?: Promise<void>;
  private manifest?: Promise<ContentManifest>;
  private readonly loads = new Map<'reading' | 'full', Promise<KnowledgeGraph>>();
  private readonly dossierLoads = new Map<string, Promise<KnowledgeGraph>>();
  private networkPending?: Promise<KnowledgeGraph>;
  /** What the current state holds: a single dossier, the projection for /grafos, lean or full. */
  private depth: ContentDepth = 'full';
  private dossierSlug: string | null = null;
  private readonly readings = new Map<string, Promise<IdeologyBundle | null>>();
  private readonly localeEntities = signal<Readonly<Partial<Record<'en', LocaleEntitiesPack>>>>({});
  private readonly localeEntitiesLoads = new Map<'en', Promise<LocaleEntitiesPack | null>>();
  private readonly localeEntityShards = signal<
    Readonly<Partial<Record<'en', Readonly<Record<string, LocaleEntitiesPack>>>>>
  >({});
  private readonly localeEntityShardLoads = new Map<string, Promise<LocaleEntitiesPack | null>>();
  private readonly localeItineraries = signal<
    Readonly<Partial<Record<'en', LocaleItinerariesPack>>>
  >({});
  private readonly localeItinerariesLoads = new Map<'en', Promise<LocaleItinerariesPack | null>>();
  private readonly localeReadings = signal<
    Readonly<Partial<Record<'en', Readonly<Record<string, LocaleReadingPack>>>>>
  >({});
  private readonly localeReadingsLoads = new Map<string, Promise<LocaleReadingPack | null>>();

  get knowledgeGraph(): KnowledgeGraph {
    if (!this.state) throw new Error('Carregue o conteúdo antes de criar a página.');
    return this.state.graph;
  }
  get atlas(): Atlas {
    return this.knowledgeGraph.atlases[0];
  }
  get discoveryIndex() {
    return this.requireState().search;
  }
  get layouts() {
    return this.requireState().layouts;
  }
  get bundledItineraries(): Readonly<Record<string, unknown>> | undefined {
    return this.state?.itineraries;
  }
  manifestSnapshot(): Promise<ContentManifest> {
    return this.getManifest();
  }
  async hasPublishedArtifacts(resources: readonly { sha256: string }[]): Promise<boolean> {
    if (!resources.length) return false;
    const pointer = await this.getPointer();
    const available = new Set(pointer.artifacts.map((item) => item.sha256));
    return resources.every((resource) => available.has(resource.sha256));
  }
  /**
   * A release artifact verified by digest. `transfer: false` keeps it out of the prerendered HTML,
   * for callers that only derive a smaller value from it.
   */
  verifiedResource(
    resource: { sha256: string; bytes: number },
    label: string,
    options: { readonly transfer?: boolean } = {},
  ): Promise<unknown> {
    return this.resource(resource, label, options.transfer ?? true);
  }

  async loadNetworkClaims(entityId: string): Promise<NetworkClaim[]> {
    const shard = networkDetailsShard(entityId);
    const entry = (await this.getManifest()).networkDetails?.[shard];
    if (!entry) return [];
    const details = networkDetailsSchema.parse(await this.resource(entry, entry.file, false));
    return details[entityId] ?? [];
  }

  async loadCollection(id: string): Promise<Atlas | undefined> {
    const manifest = await this.getManifest();
    const entry = manifest.collections.find((collection) => collection.id === id);
    if (!entry) return undefined;
    const atlas = publishedAtlasSchema.parse(
      await this.resource(entry, entry.file),
    ) as unknown as Atlas;
    if (atlas.id !== id) throw new Error('Identidade da coleção incompatível com o manifesto.');
    return atlas;
  }

  /** A published reading's page and supplement from the release; null when the release lacks it. */
  loadIdeology(id: string): Promise<IdeologyBundle | null> {
    let reading = this.readings.get(id);
    if (!reading) {
      reading = (async () => {
        await this.prepareDossier(id);
        const bundled = this.state?.ideologies?.[id];
        if (bundled) return bundled;
        const manifest = await this.getManifest();
        const entry = manifest.ideologies.find((ideology) => ideology.id === id);
        if (!entry) return null;
        return ideologyBundleSchema.parse(await this.resource(entry, entry.file));
      })();
      this.readings.set(id, reading);
      reading.catch(() => this.readings.delete(id));
    }
    return reading;
  }

  /** The explorer needs the whole package, including the full-text index and backlinks. */
  loadKnowledgeGraph(): Observable<KnowledgeGraph> {
    return defer(() => from(this.prepare('full')));
  }
  /** Readings and records skip the explorer-only index weight when the release has the lean bundle. */
  loadReadingGraph(): Observable<KnowledgeGraph> {
    return defer(() => from(this.prepare('reading')));
  }
  /** A single reading route downloads only its own dossier package when the release provides it. */
  loadDossierGraph(slug: string): Observable<KnowledgeGraph> {
    return defer(() => from(this.prepareDossier(slug)));
  }
  /** The full-screen graph only needs the collections and the compiled positions. */
  loadNetworkGraph(): Observable<KnowledgeGraph> {
    return defer(() => from(this.prepareNetwork()));
  }
  loadAtlas(): Observable<Atlas> {
    return defer(async () => {
      await this.prepare('full');
      return this.atlas;
    });
  }
  /** Public R2 address of a licensed file in the pinned release; null when the release lacks it. */
  mediaUrl(assetPath: string): string | null {
    const entry = this.pinned?.media.find((item) => item.path === assetPath);
    return this.pinned && entry ? `${this.pinned.baseUrl}/${entry.key}` : null;
  }
  /** Mirrored copy of a Commons thumbnail in the pinned release; null when it was not mirrored. */
  mirrorUrl(assetPath: string): string | null {
    const object = this.mirror?.get(mirrorSlot(assetPath));
    return this.pinned && object ? `${this.pinned.baseUrl}/m/${object}` : null;
  }
  findBySlug(slug: string | null, atlas: Atlas = this.atlas): Entity | undefined {
    return atlas.entities.find((entity) => entity.slug === slug);
  }
  findEntityBySlug(
    slug: string | null,
    graph: KnowledgeGraph = this.knowledgeGraph,
  ): Entity | undefined {
    if (slug === null) return undefined;
    if (graph === this.state?.graph) return knowledgeEntityIndex(graph).bySlug.get(slug);
    for (const atlas of graph.atlases) {
      const entity = this.findBySlug(slug, atlas);
      if (entity) return entity;
    }
    return undefined;
  }
  atlasForEntity(id: string, graph: KnowledgeGraph = this.knowledgeGraph): Atlas | undefined {
    if (graph === this.state?.graph) return knowledgeEntityIndex(graph).atlasByEntityId.get(id);
    return graph.atlases.find((atlas) => atlas.entities.some((entity) => entity.id === id));
  }
  queryEntities(query: KnowledgeEntityQuery) {
    return queryKnowledgeEntities(this.knowledgeGraph, query);
  }
  queryRelations(id: string, query: KnowledgeRelationQuery = {}) {
    return filterKnowledgeRelations(this.requireState().adjacency[id] ?? [], query);
  }
  /**
   * Fetches the on-demand entity translation pack only when a non-default locale (`en`) is
   * active; returns null in `pt-BR` or on older releases without `locales`, keeping zero extra bytes
   * on the default Portuguese path.
   */
  loadLocaleEntities(locale: string | null | undefined): Promise<LocaleEntitiesPack | null> {
    if (locale !== 'en') return Promise.resolve(null);
    const loaded = this.localeEntities().en;
    if (loaded) return Promise.resolve(loaded);
    const bundled = this.state?.locales?.en?.entities;
    if (bundled) {
      this.localeEntities.update((current) => ({ ...current, en: bundled }));
      return Promise.resolve(bundled);
    }
    let pending = this.localeEntitiesLoads.get('en');
    if (!pending) {
      pending = (async () => {
        const pointer = await this.getPointer();
        const resource =
          pointer.locales?.en?.entities ?? (await this.getManifest()).locales?.en?.entities;
        if (!resource) return null;
        const pack = localeEntitiesPackSchema.parse(
          await this.resource(resource, 'locale-en-entities.json'),
        );
        this.localeEntities.update((current) => ({ ...current, en: pack }));
        return pack;
      })().catch((error: unknown) => {
        this.localeEntitiesLoads.delete('en');
        throw error;
      });
      this.localeEntitiesLoads.set('en', pending);
    }
    return pending;
  }
  localeEntitiesPack(locale: string | null | undefined): LocaleEntitiesPack | null {
    if (locale !== 'en') return null;
    return this.localeEntities().en ?? this.state?.locales?.en?.entities ?? null;
  }
  entityShardFor(entityId: string): string | null {
    if (!this.state || !entityId) return null;
    return this.atlasForEntity(entityId, this.state.graph)?.id ?? null;
  }
  /**
   * Fetches a single collection's English entity shard (`locale-en-entity-shard-<shardId>`) on
   * demand when `locale === 'en'` is active; returns null cleanly if absent or unreachable.
   */
  loadLocaleEntityShard(
    locale: string | null | undefined,
    shardId: string,
  ): Promise<LocaleEntitiesPack | null> {
    if (locale !== 'en' || !shardId) return Promise.resolve(null);
    const loaded = this.localeEntityShards().en?.[shardId];
    if (loaded) return Promise.resolve(loaded);
    const bundled = this.state?.locales?.en?.entityShards?.[shardId];
    if (bundled) {
      this.localeEntityShards.update((current) => ({
        ...current,
        en: { ...current.en, [shardId]: bundled },
      }));
      return Promise.resolve(bundled);
    }
    const key = `${locale}:${shardId}`;
    let pending = this.localeEntityShardLoads.get(key);
    if (!pending) {
      pending = (async () => {
        const pointer = await this.getPointer();
        const resource =
          pointer.locales?.en?.entityShards?.[shardId] ??
          (await this.getManifest()).locales?.en?.entityShards?.[shardId];
        if (!resource) return null;
        const pack = localeEntitiesPackSchema.parse(
          await this.resource(resource, `locale-en-entity-shard-${shardId}.json`),
        );
        this.localeEntityShards.update((current) => ({
          ...current,
          en: { ...current.en, [shardId]: pack },
        }));
        return pack;
      })().catch(() => {
        this.localeEntityShardLoads.delete(key);
        return null;
      });
      this.localeEntityShardLoads.set(key, pending);
    }
    return pending;
  }
  /**
   * Loads only the owning collection's English entity shard for `/verbete/:slug` when `entityShards`
   * exists in the release, avoiding monolithic downloads and skipping empty sharded collections;
   * falls back to the monolithic pack on older releases without `entityShards`.
   */
  async loadLocaleEntity(
    locale: string | null | undefined,
    entityId: string,
  ): Promise<LocaleEntitiesPack | null> {
    if (locale !== 'en' || !entityId) return null;
    const loadedPack = this.localeEntitiesPack('en');
    if (loadedPack) return loadedPack;
    const shardId = this.entityShardFor(entityId);
    if (!shardId) return this.loadLocaleEntities('en');
    if (
      this.localeEntityShards().en?.[shardId] ??
      this.state?.locales?.en?.entityShards?.[shardId]
    ) {
      return this.loadLocaleEntityShard('en', shardId);
    }
    const pointer = await this.getPointer();
    const shards =
      pointer.locales?.en?.entityShards ?? (await this.getManifest()).locales?.en?.entityShards;
    if (!shards) return this.loadLocaleEntities('en');
    if (!shards[shardId]) return null;
    return this.loadLocaleEntityShard('en', shardId);
  }
  /**
   * Fetches the on-demand English itinerary pack only when `locale === 'en'` is active, returning
   * null cleanly on `pt-BR`, older releases without `itineraries`, or network failures.
   */
  loadLocaleItineraries(locale: string | null | undefined): Promise<LocaleItinerariesPack | null> {
    if (locale !== 'en') return Promise.resolve(null);
    const loaded = this.localeItineraries().en;
    if (loaded) return Promise.resolve(loaded);
    const bundled = this.state?.locales?.en?.itineraries;
    if (bundled) {
      this.localeItineraries.update((current) => ({ ...current, en: bundled }));
      return Promise.resolve(bundled);
    }
    let pending = this.localeItinerariesLoads.get('en');
    if (!pending) {
      pending = (async () => {
        const pointer = await this.getPointer();
        const resource =
          pointer.locales?.en?.itineraries ?? (await this.getManifest()).locales?.en?.itineraries;
        if (!resource) return null;
        const pack = localeItinerariesPackSchema.parse(
          await this.resource(resource, 'locale-en-itineraries.json'),
        );
        this.localeItineraries.update((current) => ({ ...current, en: pack }));
        return pack;
      })().catch(() => {
        this.localeItinerariesLoads.delete('en');
        return null;
      });
      this.localeItinerariesLoads.set('en', pending);
    }
    return pending;
  }
  localeItinerariesPack(locale: string | null | undefined): LocaleItinerariesPack | null {
    if (locale !== 'en') return null;
    return this.localeItineraries().en ?? this.state?.locales?.en?.itineraries ?? null;
  }
  itineraryTranslation(
    slug: string,
    locale: string | null | undefined,
  ): ItineraryTranslation | null {
    if (locale !== 'en' || !slug) return null;
    return this.localeItinerariesPack('en')?.entries[slug] ?? null;
  }
  /**
   * Fetches a single on-demand English reading translation pack (`locale-en-reading-<slug>`)
   * only when `locale === 'en'` is active; returns null cleanly if absent or unreachable.
   */
  loadLocaleReading(
    locale: string | null | undefined,
    slug: string,
  ): Promise<LocaleReadingPack | null> {
    if (locale !== 'en' || !slug) return Promise.resolve(null);
    const loaded = this.localeReadings().en?.[slug];
    if (loaded) return Promise.resolve(loaded);
    const bundled = this.state?.locales?.en?.readings?.[slug];
    if (bundled) {
      this.localeReadings.update((current) => ({
        ...current,
        en: { ...current.en, [slug]: bundled },
      }));
      return Promise.resolve(bundled);
    }
    const key = `${locale}:${slug}`;
    let pending = this.localeReadingsLoads.get(key);
    if (!pending) {
      pending = (async () => {
        const pointer = await this.getPointer();
        const resource =
          pointer.locales?.en?.readings?.[slug] ??
          (await this.getManifest()).locales?.en?.readings?.[slug];
        if (!resource) return null;
        const pack = localeReadingPackSchema.parse(
          await this.resource(resource, `locale-en-reading-${slug}.json`),
        );
        this.localeReadings.update((current) => ({
          ...current,
          en: { ...current.en, [slug]: pack },
        }));
        return pack;
      })().catch(() => {
        this.localeReadingsLoads.delete(key);
        return null;
      });
      this.localeReadingsLoads.set(key, pending);
    }
    return pending;
  }
  localeReadingPack(locale: string | null | undefined, slug: string): LocaleReadingPack | null {
    if (locale !== 'en' || !slug) return null;
    return this.localeReadings().en?.[slug] ?? this.state?.locales?.en?.readings?.[slug] ?? null;
  }
  readingTranslation(slug: string, locale: string | null | undefined): ReadingTranslation | null {
    return this.localeReadingPack(locale, slug)?.entry ?? null;
  }
  entityTranslations(
    entityId: string,
    locale: string | null | undefined,
  ): readonly ContentTranslation[] {
    if (locale === 'en') {
      const shards = this.localeEntityShards().en;
      const shardId = this.entityShardFor(entityId);
      const fromShard = shardId
        ? (shards?.[shardId]?.entries[entityId] ??
          this.state?.locales?.en?.entityShards?.[shardId]?.entries[entityId])
        : Object.values(shards ?? this.state?.locales?.en?.entityShards ?? {})
            .map((pack) => pack.entries[entityId])
            .find(Boolean);
      if (fromShard) return [fromShard];
      const fromPack = this.localeEntitiesPack('en')?.entries[entityId];
      if (fromPack) return [fromPack];
    }
    return this.state?.search.find((entry) => entry.id === entityId)?.translations ?? [];
  }
  /**
   * Starts fetching the full bundle into the in-flight request cache before the user navigates.
   * Safe to call repeatedly; skipped on SSR, save-data or slow connections when `idle` is true.
   */
  warmBundle(idle = false): void {
    this.warm('full', idle);
  }
  /** Same as `warmBundle` for what a reading or a record needs: the lean bundle when published. */
  warmReading(idle = false): void {
    this.warm('reading', idle);
  }
  /** Starts fetching the network bundle into the in-flight request cache before opening `/grafos`. */
  warmNetwork(): void {
    if (
      !this.browser ||
      !this.prefetchEnabled ||
      this.state ||
      this.networkPending ||
      this.loads.size
    )
      return;
    void this.getPointer()
      .then((pointer) => {
        if (!pointer.networkBundle) return;
        const key = artifactKey(pointer.networkBundle.sha256);
        if (!this.requests.has(key)) void this.asset(key).catch(() => undefined);
      })
      .catch(() => undefined);
  }
  private warm(want: 'reading' | 'full', idle: boolean): void {
    if (!this.browser || !this.prefetchEnabled || this.loads.has(want)) return;
    if (this.state && DEPTH_RANK[this.depth] >= DEPTH_RANK[want]) return;
    if (idle && !this.canAutoPrefetch()) return;
    void this.getPointer()
      .then((pointer) => {
        const target = this.bundleFor(pointer, want);
        if (!target) return;
        const key = artifactKey(target.sha256);
        if (!this.requests.has(key)) void this.asset(key).catch(() => undefined);
      })
      .catch(() => undefined);
  }
  private requireState(): ContentPackage {
    if (!this.state) throw new Error('Índices de conteúdo indisponíveis.');
    return this.state;
  }
  /** Small assets hydrate directly. Larger objects use the browser cache and verified R2 release. */
  private asset(key: string, transfer = true): Promise<string> {
    const transferKey = makeStateKey<string>(`content:${key}`);
    let request = this.requests.get(key);
    if (!request) {
      request = (async () => {
        if (this.browser && this.transfer.hasKey(transferKey)) {
          const value = this.transfer.get(transferKey, '');
          this.transfer.remove(transferKey);
          return value;
        }
        return this.read(key);
      })().catch((error: unknown) => {
        this.requests.delete(key);
        throw error;
      });
      this.requests.set(key, request);
    }
    // Decided per caller, so a shared request still reaches the HTML when any page needs it.
    if (!transfer || this.browser) return request;
    this.transferredKeys.add(key);
    return request.then((value) => {
      if (isTransferable(value)) this.transfer.set(transferKey, value);
      return value;
    });
  }
  /** The live pointer is the only mutable object; everything it names is verified by digest. */
  private getPointer(): Promise<ContentPointer> {
    this.pointer ??= this.asset('pointer.json')
      .then((text) => contentPointerSchema.parse(JSON.parse(text)))
      .then((pointer) => {
        this.pinned = pointer;
        return pointer;
      })
      .catch((error: unknown) => {
        this.pointer = undefined;
        this.requests.delete('pointer.json');
        throw error;
      });
    return this.pointer;
  }
  /** Best effort: a missing or invalid mirror index leaves the original Commons addresses. */
  private loadMirror(pointer: ContentPointer): Promise<void> {
    const resource = pointer.mirror;
    if (!resource) return Promise.resolve();
    this.mirrorPending ??= this.resource(resource, 'media-mirror')
      .then((value) => {
        this.mirror = new Map(Object.entries(mirrorIndexSchema.parse(value).entries));
      })
      .catch(() => {
        this.mirrorPending = undefined;
      });
    return this.mirrorPending;
  }
  private getManifest(): Promise<ContentManifest> {
    this.manifest ??= this.getPointer()
      .then((pointer) => this.resource(pointer.manifest, 'manifest.json'))
      .then((value) => contentManifestSchema.parse(value))
      .catch((error: unknown) => {
        this.manifest = undefined;
        this.pointer = undefined;
        this.requests.delete('pointer.json');
        throw error;
      });
    return this.manifest;
  }
  private async resource(
    resource: { sha256: string; bytes: number },
    label: string,
    transfer = true,
  ): Promise<unknown> {
    const key = artifactKey(resource.sha256);
    try {
      const text = await this.asset(key, transfer);
      const bytes = new TextEncoder().encode(text);
      // Browsers expose Web Crypto on localhost and HTTPS, but not on a phone accessing LAN HTTP.
      const subtle = globalThis.crypto?.subtle;
      const digest =
        !subtle && this.localPreview
          ? (await import('@noble/hashes/sha2.js')).sha256(bytes)
          : new Uint8Array(await subtle.digest('SHA-256', bytes));
      const hash = Array.from(digest)
        .map((value) => value.toString(16).padStart(2, '0'))
        .join('');
      if (bytes.byteLength !== resource.bytes || hash !== resource.sha256)
        throw new Error(`Falha de integridade: ${label}`);
      return JSON.parse(text);
    } catch (error) {
      this.requests.delete(key);
      throw error;
    }
  }

  /** The lean bundle serves readings when the release has it; otherwise the full one does. */
  private bundleFor(pointer: ContentPointer, want: 'reading' | 'full') {
    return want === 'reading' ? (pointer.readingBundle ?? pointer.bundle) : pointer.bundle;
  }
  private satisfies(want: 'reading' | 'full'): boolean {
    return (
      !!this.state &&
      (this.depth === 'reading' || this.depth === 'full') &&
      DEPTH_RANK[this.depth] >= DEPTH_RANK[want]
    );
  }
  private async prepare(want: 'reading' | 'full'): Promise<KnowledgeGraph> {
    if (this.satisfies(want)) return this.requireState().graph;
    if (this.networkPending) await this.networkPending.catch(() => undefined);
    if (this.satisfies(want)) return this.requireState().graph;
    // The full package already holds everything the lean one does; do not download both.
    const full = this.loads.get('full');
    if (want === 'reading' && full) return full;
    // A network-only or single-dossier package is upgraded in place when a route needs more.
    if (this.state && (this.depth === 'network' || this.depth === 'dossier')) this.state = null;
    let load = this.loads.get(want);
    if (!load) {
      load = this.load(want).catch((error: unknown) => {
        this.loads.delete(want);
        this.manifest = undefined;
        this.pointer = undefined;
        this.requests.delete('pointer.json');
        throw error;
      });
      this.loads.set(want, load);
    }
    return load;
  }
  private async prepareDossier(slug: string): Promise<KnowledgeGraph> {
    if (this.satisfies('reading')) return this.requireState().graph;
    if (this.state && this.depth === 'dossier' && this.dossierSlug === slug) {
      return this.state.graph;
    }
    const loading = this.loads.get('full') ?? this.loads.get('reading');
    if (loading) return loading;
    let load = this.dossierLoads.get(slug);
    if (!load) {
      load = (async () => {
        const pointer = await this.getPointer();
        const target = pointer.readingPackages?.[slug];
        if (!target) return this.prepare('reading');
        const mirror = this.loadMirror(pointer);
        const state = await this.loadPackageState(target.sha256, () =>
          this.buildBundleState(target, `reading-package-${slug}.json`),
        );
        if (!this.state || this.depth === 'dossier' || this.depth === 'network') {
          this.state = state;
          this.depth = 'dossier';
          this.dossierSlug = slug;
        }
        await mirror;
        return this.requireState().graph;
      })().catch((error: unknown) => {
        this.dossierLoads.delete(slug);
        this.manifest = undefined;
        this.pointer = undefined;
        this.requests.delete('pointer.json');
        throw error;
      });
      this.dossierLoads.set(slug, load);
    }
    return load;
  }
  private async load(want: 'reading' | 'full'): Promise<KnowledgeGraph> {
    const pointer = await this.getPointer();
    const mirror = this.loadMirror(pointer);
    const target = this.bundleFor(pointer, want);
    // Without a bundle the manifest path loads every collection, which is the full package.
    const depth: ContentDepth = want === 'reading' && pointer.readingBundle ? 'reading' : 'full';
    const hash = target?.sha256 ?? pointer.manifest.sha256;
    const state = await this.loadPackageState(hash, async () =>
      target ? this.buildBundleState(target) : this.buildState(await this.getManifest()),
    );
    // A slower lean load must not replace a full package that finished first.
    if (!this.state || DEPTH_RANK[depth] >= DEPTH_RANK[this.depth]) {
      this.state = state;
      this.depth = depth;
      this.dossierSlug = null;
    }
    await mirror;
    return this.requireState().graph;
  }
  private async loadPackageState(
    hash: string,
    build: () => Promise<ContentPackage>,
  ): Promise<ContentPackage> {
    if (this.browser) return build();
    let snapshots = ContentRepository.serverSnapshots.get(this.read);
    if (!snapshots) {
      snapshots = new Map();
      ContentRepository.serverSnapshots.set(this.read, snapshots);
    }
    let snapshot = snapshots.get(hash);
    if (!snapshot) {
      // Prerendering alternates between reading packages and the full package; keep recent ones.
      if (snapshots.size >= 8) snapshots.clear();
      snapshot = (async () => {
        const built = await build();
        const assets = await Promise.all(
          [...this.requests]
            .filter(([key]) => key !== 'pointer.json' && this.transferredKeys.has(key))
            .map(async ([key, request]) => [key, await request] as const),
        );
        return {
          state: built,
          assets: new Map(assets.filter(([, text]) => isTransferable(text))),
        };
      })();
      snapshots.set(hash, snapshot);
      snapshot.catch(() => {
        if (snapshots.get(hash) === snapshot) snapshots.delete(hash);
      });
    }
    const cached = await snapshot;
    for (const [key, text] of cached.assets) {
      this.requests.set(key, Promise.resolve(text));
      this.transferredKeys.add(key);
      this.transfer.set(makeStateKey<string>(`content:${key}`), text);
    }
    return cached.state;
  }
  private async prepareNetwork(): Promise<KnowledgeGraph> {
    if (this.state && this.depth !== 'dossier') return this.state.graph;
    const loading = this.loads.get('full') ?? this.loads.get('reading');
    if (loading) return loading;
    this.networkPending ??= (async () => {
      const pointer = await this.getPointer();
      const mirror = this.loadMirror(pointer);
      this.state = pointer.networkBundle
        ? await this.buildNetworkBundleState(pointer.networkBundle)
        : await this.buildNetworkState(await this.getManifest());
      this.depth = 'network';
      this.dossierSlug = null;
      await mirror;
      return this.state.graph;
    })().catch((error: unknown) => {
      this.networkPending = undefined;
      this.manifest = undefined;
      this.pointer = undefined;
      this.requests.delete('pointer.json');
      throw error;
    });
    return this.networkPending;
  }
  private canAutoPrefetch(): boolean {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? ''))
      return false;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    return typeof memory !== 'number' || memory >= 4;
  }

  private async buildBundleState(
    resource: {
      sha256: string;
      bytes: number;
    },
    label = 'bundle.json',
  ): Promise<ContentPackage> {
    const value = await this.resource(resource, label);
    this.requests.delete(artifactKey(resource.sha256));
    // `content:build` validates this shape before publishing and the digest pins the bytes. The
    // browser trusts both instead of validating the whole release a second time.
    const bundle = (this.browser
      ? value
      : publishedContentBundleSchema.parse(value)) as unknown as ContentBundle;
    return {
      graph: bundle.graph,
      search: bundle.search,
      adjacency: bundle.adjacency,
      layouts: bundle.layouts,
      ideologies: bundle.ideologies,
      itineraries: bundle.itineraries,
    };
  }
  private async buildNetworkBundleState(resource: {
    sha256: string;
    bytes: number;
  }): Promise<ContentPackage> {
    const value = await this.resource(resource, 'network-bundle.json');
    this.requests.delete(artifactKey(resource.sha256));
    // Same release/SHA-256 contract as `buildBundleState`: skip redundant Zod validation in the
    // browser so `/grafos` mounts immediately after digest verification.
    const bundle = (this.browser
      ? value
      : publishedNetworkBundleSchema.parse(value)) as unknown as NetworkBundle;
    return {
      // The graph page only reads the projected fields; a later full load upgrades this state.
      graph: bundle.graph as unknown as KnowledgeGraph,
      search: [],
      adjacency: {},
      layouts: bundle.layouts,
    };
  }
  private async buildState(manifest: ContentManifest): Promise<ContentPackage> {
    const [atlases, search, adjacency, layouts] = await Promise.all([
      Promise.all(manifest.collections.map((entry) => this.resource(entry, entry.file))),
      this.resource(manifest.search, manifest.search.file),
      this.resource(manifest.adjacency, manifest.adjacency.file),
      this.resource(manifest.layouts, manifest.layouts.file),
    ]);
    const graph = publishedKnowledgeGraphSchema.parse({
      ...manifest.graph,
      atlases,
    }) as unknown as KnowledgeGraph;
    if (graph.atlases.some((atlas, index) => atlas.id !== manifest.collections[index].id))
      throw new Error('Identidade da coleção incompatível com o manifesto.');
    return {
      graph,
      search: searchIndexSchema.parse(search),
      adjacency: adjacencySchema.parse(adjacency),
      layouts: layoutsSchema.parse(layouts),
    };
  }
  private async buildNetworkState(manifest: ContentManifest): Promise<ContentPackage> {
    const layouts = layoutsSchema.parse(
      await this.resource(manifest.layouts, manifest.layouts.file),
    );
    if (manifest.network) {
      const graph = publishedNetworkGraphSchema.parse(
        await this.resource(manifest.network, manifest.network.file),
      );
      // The graph page only reads the projected fields; a later full load upgrades this state.
      return {
        graph: graph as unknown as KnowledgeGraph,
        search: [],
        adjacency: {},
        layouts,
      };
    }
    const atlases = await Promise.all(
      manifest.collections.map((entry) => this.resource(entry, entry.file)),
    );
    const graph = publishedKnowledgeGraphSchema.parse({
      ...manifest.graph,
      atlases,
    }) as unknown as KnowledgeGraph;
    if (graph.atlases.some((atlas, index) => atlas.id !== manifest.collections[index].id))
      throw new Error('Identidade da coleção incompatível com o manifesto.');
    return {
      graph,
      search: [],
      adjacency: {},
      layouts,
    };
  }
}
