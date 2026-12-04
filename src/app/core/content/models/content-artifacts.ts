import * as z from 'zod';

// The public CSP forbids eval and Zod's JIT compiles validators with `new Function`.
z.config({ jitless: true });

import {
  assetLicenseSchema,
  claimClassificationSchema,
  coordinatesSchema,
  editorialStatusSchema,
  type KnowledgeGraph,
  knowledgeGraphSchema,
  placeCategorySchema,
  placeTypeSchema,
  publishedCoordinatesSchema,
  publishedKnowledgeGraphSchema,
  relationSchema,
  scopeSchema,
  temporalExtentSchema,
} from './content-schema';
import {
  contentTranslationSchema,
  type LocaleEntitiesPack,
  type LocaleItinerariesPack,
  type LocaleReadingPack,
} from './content-translation';
import { explorationLayoutSchema } from './exploration-layout';

const resourceSchema = z.object({
  file: z.string().regex(/^[a-z0-9-]+\.[a-f0-9]{64}\.json$/),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  bytes: z.number().int().nonnegative(),
});
const networkIdentifier = z.string().regex(/^[a-z][a-z0-9-]*$/);
const networkSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const localeManifestPackSchema = z.object({
  entities: resourceSchema.optional(),
  entityShards: z.record(networkIdentifier, resourceSchema).optional(),
  readings: z.record(networkSlug, resourceSchema).optional(),
  itineraries: resourceSchema.optional(),
  search: resourceSchema.optional(),
});
const networkKinds = z.enum([
  'person',
  'ideology',
  'concept',
  'work',
  'event',
  'historical-polity',
  'place',
  'party',
  'institution',
  'government',
  'policy',
  'article',
]);
/**
 * The graph page does not need the long-form sections, reviews, evidences or citations. This
 * projection keeps only the fields `buildKnowledgeNetwork` reads, so `/grafos` does not download
 * the full collection bundles.
 */
export const networkClaimSchema = z.object({
  id: networkIdentifier,
  entityId: networkIdentifier,
  text: z.string().trim().min(1),
  classification: claimClassificationSchema,
  editorialStatus: editorialStatusSchema,
});
function createNetworkEntitySchema<T extends z.ZodTypeAny>(coordsSchema: T) {
  return z.object({
    id: networkIdentifier,
    slug: networkSlug,
    title: z.string().trim().min(1),
    kind: networkKinds,
    placeType: placeTypeSchema.optional(),
    placeCategory: placeCategorySchema.optional(),
    scope: scopeSchema.default('nucleo'),
    summary: z.string().trim().min(1),
    temporalExtent: temporalExtentSchema.nullable(),
    editorialStatus: editorialStatusSchema.optional(),
    discoveryMetadata: z.object({ description: z.string().trim().nullable() }).optional(),
    coordinates: coordsSchema.optional(),
    isoAlpha2: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .optional(),
    isoNumeric: z
      .string()
      .regex(/^\d{3}$/)
      .optional(),
    countryProfile: z
      .object({
        officialName: z.string().trim().min(1),
        territorialScope: z.string().trim().min(1),
        identityNote: z.string().trim().min(1),
      })
      .optional(),
    regimeProfile: z
      .object({
        countryIds: z.array(networkIdentifier).min(1),
        periodNote: z.string().trim().min(1),
        classifications: z
          .array(
            z.object({
              label: z.string().trim().min(1),
              attribution: z.string().trim().min(1),
              edition: z.string().trim().min(1),
              limits: z.string().trim().min(1),
            }),
          )
          .min(1),
      })
      .optional(),
  });
}
function createNetworkGraphSchema<T extends z.ZodTypeAny>(entitySchema: T) {
  const atlas = z.object({
    id: networkIdentifier,
    title: z.string().trim().min(1),
    entities: z.array(entitySchema),
    claims: z.array(networkClaimSchema),
    assetLicenses: z.array(assetLicenseSchema),
    relations: z.array(relationSchema),
  });
  return z.object({
    id: z.string(),
    version: z.string().regex(/^\d+\.\d+\.\d+$/, 'Use versão semântica major.minor.patch.'),
    updatedAt: z.iso.date(),
    atlases: z.array(atlas).min(1),
  });
}
export const networkEntitySchema = createNetworkEntitySchema(coordinatesSchema);
export const networkAtlasSchema = z.object({
  id: networkIdentifier,
  title: z.string().trim().min(1),
  entities: z.array(networkEntitySchema),
  claims: z.array(networkClaimSchema),
  assetLicenses: z.array(assetLicenseSchema),
  relations: z.array(relationSchema),
});
export const networkGraphSchema = z.object({
  id: z.string(),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, 'Use versão semântica major.minor.patch.'),
  updatedAt: z.iso.date(),
  atlases: z.array(networkAtlasSchema).min(1),
});
/** Compatibilidade apenas para leitura de releases R2 publicados até `v0.9.0`. */
export const publishedNetworkGraphSchema = createNetworkGraphSchema(
  createNetworkEntitySchema(publishedCoordinatesSchema),
);
export const networkDetailsSchema = z.record(networkIdentifier, z.array(networkClaimSchema));

export function networkDetailsShard(entityId: string): string {
  let hash = 0;
  for (let i = 0; i < entityId.length; i++) hash = Math.imul(hash, 31) + entityId.charCodeAt(i);
  return (hash & 15).toString(16);
}

export type NetworkClaim = z.infer<typeof networkClaimSchema>;
export type NetworkGraph = z.infer<typeof networkGraphSchema>;
export const contentManifestSchema = z.object({
  schemaVersion: z.literal(1),
  release: z.string().regex(/^[a-f0-9]{64}$/),
  graph: z.object({ id: z.string(), version: z.string(), updatedAt: z.iso.date() }),
  collections: z.array(resourceSchema.extend({ id: z.string() })).min(1),
  ideologies: z.array(resourceSchema.extend({ id: z.string() })),
  search: resourceSchema,
  adjacency: resourceSchema,
  layouts: resourceSchema,
  /** Optional so a release published before the projection keeps working. */
  network: resourceSchema.nullable().default(null),
  /**
   * One object with everything a reading route needs. Optional so older releases, the fixture and
   * the graph fallback keep working; when present the route downloads it instead of 16 artifacts.
   */
  bundle: resourceSchema.nullable().default(null),
  /** The projection plus compiled layouts for `/grafos`, in one request. */
  networkBundle: resourceSchema.nullable().default(null),
  networkDetails: z.record(z.string().regex(/^[0-9a-f]$/), resourceSchema).optional(),
  /**
   * The bundle without the weight only the explorer reads (full-text index and backlinks), for
   * readings and records. Optional so older releases fall back to `bundle`.
   */
  /**
   * The bundle without the explorer-only index weight, for readings and records. Optional so older
   * releases fall back to `bundle`.
   */
  readingBundle: resourceSchema.nullable().default(null),
  /** Per-reading self-contained packages, keyed by reading slug. */
  readingPackages: z.record(networkSlug, resourceSchema).optional(),
  /** Optional locale translation packs loaded strictly on demand by the requested UI locale. */
  locales: z.partialRecord(z.enum(['en']), localeManifestPackSchema).optional(),
  /** Optional so releases published before itineraries keep working. */
  itineraries: z.array(resourceSchema.extend({ id: z.string(), slug: networkSlug })).optional(),
});
/** A published reading: its page and the sourced relations it cites, released as one object. */
export const ideologyBundleSchema = z.object({ page: z.unknown(), supplement: z.unknown() });
export type IdeologyBundle = z.infer<typeof ideologyBundleSchema>;
export const searchIndexSchema = z.array(
  z.object({
    sourceLocale: z.string().optional(),
    translations: z.array(contentTranslationSchema).optional(),
    id: z.string(),
    title: z.string(),
    summary: z.string(),
    aliases: z.array(z.string()),
    kind: z.string(),
    kindLabel: z.string(),
    state: z.string(),
    stateLabel: z.string(),
    scope: scopeSchema.default('nucleo'),
    path: z.string(),
    fragment: z.string().optional(),
    context: z.string(),
    searchText: z.string(),
    backlinks: z.array(
      z.object({
        id: z.string(),
        path: z.string(),
        title: z.string(),
        label: z.string(),
        context: z.string(),
        relationType: z.string(),
      }),
    ),
  }),
);
export const adjacencySchema = z.record(
  z.string(),
  z.array(
    z.object({
      atlasId: z.string(),
      relationId: z.string(),
      relationType: relationSchema.shape.type,
      direction: z.enum(['outgoing', 'incoming']),
      relatedEntityId: z.string(),
      label: z.string(),
      context: z.string(),
      uncertainty: relationSchema.shape.uncertainty,
      temporalExtent: temporalExtentSchema.nullable(),
      evidenceIds: z.array(z.string()),
    }),
  ),
);
const point = z.object({ x: z.number().finite(), y: z.number().finite() });
const graphLayout = z.object({
  nodes: z.array(point.extend({ id: z.string() })),
  height: z.number().positive(),
  paths: z.array(z.string()),
});
const timelineLayout = z
  .object({
    ticks: z.array(z.object({ year: z.number(), x: z.number() })),
    markers: z.array(z.object({ id: z.string(), year: z.number(), x: z.number() })),
  })
  .nullable();
export const layoutsSchema = z.object({
  network: z
    .object({
      width: z.number().positive(),
      height: z.number().positive(),
      positions: z.record(z.string(), point),
      regions: z.array(
        z.object({
          id: z.string(),
          x: z.number(),
          y: z.number(),
          radius: z.number().nonnegative(),
          count: z.number().int().nonnegative(),
        }),
      ),
    })
    .optional(),
  exploration: explorationLayoutSchema,
  atlases: z.object({
    center: point,
    order: z.record(z.string(), z.number().int().nonnegative()),
    slots: z.array(point),
  }),
  editorial: z.record(
    z.string(),
    z.object({
      graphs: z.record(z.string(), graphLayout),
      timelines: z.record(z.string(), timelineLayout),
    }),
  ),
});
/** The only layout the app reads at runtime; the other layouts stay in the standalone artifact. */
export const runtimeLayoutsSchema = z.object({ network: layoutsSchema.shape.network });
function createContentBundleSchema<T extends z.ZodTypeAny>(graph: T) {
  return z.object({
    graph,
    search: searchIndexSchema,
    adjacency: adjacencySchema,
    layouts: runtimeLayoutsSchema,
    /** Readings travel with the bundle so opening one does not cost another request. */
    ideologies: z.record(z.string(), ideologyBundleSchema).default({}),
    /** Verified itineraries travel with the bundle when present. */
    itineraries: z.record(z.string(), z.unknown()).optional(),
  });
}
/** The complete payload of a reading route, released as one immutable object. */
export const contentBundleSchema = createContentBundleSchema(knowledgeGraphSchema);
/** Same shape as the full bundle; `search` entries carry an empty `searchText` and `backlinks`. */
export const readingBundleSchema = contentBundleSchema;
export const networkBundleSchema = z.object({
  graph: networkGraphSchema,
  layouts: runtimeLayoutsSchema,
});
/** Compatibilidade apenas para leitura de releases R2 publicados até `v0.9.0`. */
export const publishedContentBundleSchema = createContentBundleSchema(
  publishedKnowledgeGraphSchema,
);
export const publishedNetworkBundleSchema = z.object({
  graph: publishedNetworkGraphSchema,
  layouts: runtimeLayoutsSchema,
});
export type ContentManifest = z.infer<typeof contentManifestSchema>;
export type ContentLayouts = z.infer<typeof runtimeLayoutsSchema>;
export type ContentAdjacency = z.infer<typeof adjacencySchema>;
export type ContentBundle = z.infer<typeof contentBundleSchema>;
export type NetworkBundle = z.infer<typeof networkBundleSchema>;
export interface ContentPackage {
  graph: KnowledgeGraph;
  search: z.infer<typeof searchIndexSchema>;
  adjacency: ContentAdjacency;
  layouts: ContentLayouts;
  /** Present when the route read the single bundle; absent on the fallback path. */
  ideologies?: Readonly<Record<string, IdeologyBundle>>;
  /** Present when the release carries verified itineraries. */
  itineraries?: Readonly<Record<string, unknown>>;
  /** Optional on-demand locale packs bundled in test fixtures. */
  locales?: Readonly<
    Partial<
      Record<
        'en',
        {
          entities?: LocaleEntitiesPack;
          entityShards?: Readonly<Record<string, LocaleEntitiesPack>>;
          itineraries?: LocaleItinerariesPack;
          readings?: Readonly<Record<string, LocaleReadingPack>>;
        }
      >
    >
  >;
}
