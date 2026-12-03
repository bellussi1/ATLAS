import type {
  Atlas,
  Entity,
  EntityKind,
  KnowledgeGraph,
  Relation,
} from '@core/content/models/content-schema';

interface KnowledgeEntityIndex {
  bySlug: ReadonlyMap<string, Entity>;
  atlasByEntityId: ReadonlyMap<string, Atlas>;
}

const entityIndexes = new WeakMap<KnowledgeGraph, KnowledgeEntityIndex>();

/** Reuse lookups for an immutable release graph across repository instances. */
export function knowledgeEntityIndex(graph: KnowledgeGraph): KnowledgeEntityIndex {
  const cached = entityIndexes.get(graph);
  if (cached) return cached;

  const bySlug = new Map<string, Entity>();
  const atlasByEntityId = new Map<string, Atlas>();
  for (const atlas of graph.atlases) {
    for (const entity of atlas.entities) {
      if (!bySlug.has(entity.slug)) bySlug.set(entity.slug, entity);
      if (!atlasByEntityId.has(entity.id)) atlasByEntityId.set(entity.id, atlas);
    }
  }
  const index = { bySlug, atlasByEntityId };
  entityIndexes.set(graph, index);
  return index;
}

export interface KnowledgeEntityQuery {
  entityId?: string;
  atlasId?: string;
  type?: EntityKind;
  fromYear?: number;
  toYear?: number;
  term?: string;
}

export interface KnowledgeRelationQuery {
  atlasId?: string;
  direction?: 'outgoing' | 'incoming' | 'both';
  type?: Relation['type'];
  fromYear?: number;
  toYear?: number;
}

export interface KnowledgeEntityResult {
  atlasId: string;
  entity: KnowledgeGraph['atlases'][number]['entities'][number];
}

export interface KnowledgeRelationResult {
  atlasId: string;
  relationId: string;
  relationType: Relation['type'];
  direction: 'outgoing' | 'incoming';
  relatedEntityId: string;
  label: string;
  context: string;
  uncertainty: Relation['uncertainty'];
  temporalExtent: Relation['temporalExtent'];
  evidenceIds: string[];
}

function overlapsPeriod(
  extent: { startYear: number | null; endYear: number | null } | null,
  fromYear?: number,
  toYear?: number,
): boolean {
  if (fromYear === undefined && toYear === undefined) return true;
  if (!extent || (extent.startYear === null && extent.endYear === null)) return false;
  const start = extent.startYear ?? Number.NEGATIVE_INFINITY;
  const end = extent.endYear ?? Number.POSITIVE_INFINITY;
  return (toYear === undefined || start <= toYear) && (fromYear === undefined || end >= fromYear);
}

export function filterKnowledgeRelations(
  results: readonly KnowledgeRelationResult[],
  query: KnowledgeRelationQuery = {},
): KnowledgeRelationResult[] {
  return results.filter(
    (result) =>
      (query.atlasId === undefined || result.atlasId === query.atlasId) &&
      (!query.direction || query.direction === 'both' || result.direction === query.direction) &&
      (!query.type || result.relationType === query.type) &&
      overlapsPeriod(result.temporalExtent, query.fromYear, query.toYear),
  );
}

export function queryKnowledgeEntities(
  graph: KnowledgeGraph,
  query: KnowledgeEntityQuery = {},
): KnowledgeEntityResult[] {
  const term = query.term?.trim().toLocaleLowerCase('pt-BR');
  return graph.atlases.flatMap((atlas) =>
    atlas.id === query.atlasId || query.atlasId === undefined
      ? atlas.entities
          .filter((entity) => query.entityId === undefined || entity.id === query.entityId)
          .filter((entity) => query.type === undefined || entity.kind === query.type)
          .filter((entity) => overlapsPeriod(entity.temporalExtent, query.fromYear, query.toYear))
          .filter(
            (entity) =>
              !term ||
              [entity.title, entity.slug, ...entity.aliases].some((value) =>
                value.toLocaleLowerCase('pt-BR').includes(term),
              ),
          )
          .map((entity) => ({ atlasId: atlas.id, entity }))
      : [],
  );
}

function describeRelation(
  atlasId: string,
  relation: Relation,
  outgoing: boolean,
): KnowledgeRelationResult {
  return {
    atlasId,
    relationId: relation.id,
    relationType: relation.type,
    direction: outgoing ? 'outgoing' : 'incoming',
    relatedEntityId: outgoing ? relation.toEntityId : relation.fromEntityId,
    label: outgoing ? relation.label : relation.reverseLabel,
    context: relation.context,
    uncertainty: relation.uncertainty,
    temporalExtent: relation.temporalExtent,
    evidenceIds: relation.evidenceIds,
  };
}

/** Build the complete directed index in atlas/relation order, including isolated entities. */
export function buildKnowledgeAdjacency(
  graph: KnowledgeGraph,
): Record<string, KnowledgeRelationResult[]> {
  const entries = new Map<string, KnowledgeRelationResult[]>();
  for (const atlas of graph.atlases) {
    for (const { id } of atlas.entities) entries.set(id, []);
  }
  for (const atlas of graph.atlases) {
    for (const relation of atlas.relations) {
      entries.get(relation.fromEntityId)?.push(describeRelation(atlas.id, relation, true));
      if (relation.toEntityId !== relation.fromEntityId) {
        entries.get(relation.toEntityId)?.push(describeRelation(atlas.id, relation, false));
      }
    }
  }
  return Object.fromEntries(entries);
}

export function queryKnowledgeRelations(
  graph: KnowledgeGraph,
  entityId: string,
  query: KnowledgeRelationQuery = {},
): KnowledgeRelationResult[] {
  const direction = query.direction ?? 'both';
  return graph.atlases.flatMap((atlas) =>
    atlas.id === query.atlasId || query.atlasId === undefined
      ? atlas.relations.flatMap((relation) => {
          if (query.type && relation.type !== query.type) return [];
          if (!overlapsPeriod(relation.temporalExtent, query.fromYear, query.toYear)) return [];
          const outgoing = relation.fromEntityId === entityId && direction !== 'incoming';
          const incoming = relation.toEntityId === entityId && direction !== 'outgoing';
          if (!outgoing && !incoming) return [];
          return [describeRelation(atlas.id, relation, outgoing)];
        })
      : [],
  );
}
