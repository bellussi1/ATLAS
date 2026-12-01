// Structural checks over the knowledge graph that the Zod schema does not express: orphans,
// duplicated edges, cycles in directed relation types, temporal order of influence and the kinds
// joined by authorship. Every function is pure and reports relation or entity ids.

/** Relation types read as "A came before and shaped B". `influenced_by` is read reversed. */
export const influenceTypes = new Set([
  'influence',
  'influenced',
  'influenced_by',
  'developed_into',
  'event_influenced_ideology',
]);

const entitiesOf = (graph) => graph.atlases.flatMap((atlas) => atlas.entities);
const relationsOf = (graph) => graph.atlases.flatMap((atlas) => atlas.relations);

/** Influence edges oriented from the earlier entity to the later one. */
export function orientedInfluence(graph) {
  return relationsOf(graph)
    .filter((relation) => influenceTypes.has(relation.type))
    .map((relation) =>
      relation.type === 'influenced_by'
        ? { id: relation.id, from: relation.toEntityId, to: relation.fromEntityId }
        : { id: relation.id, from: relation.fromEntityId, to: relation.toEntityId },
    );
}

/** Entities that appear in no relation at all. */
export function orphanEntities(graph) {
  const linked = new Set(
    relationsOf(graph).flatMap((relation) => [relation.fromEntityId, relation.toEntityId]),
  );
  return entitiesOf(graph)
    .map((entity) => entity.id)
    .filter((id) => !linked.has(id));
}

/** Later relations repeating an earlier (from, to, type) triple. */
export function duplicateRelations(graph) {
  const seen = new Set();
  const duplicates = [];
  for (const relation of relationsOf(graph)) {
    const key = `${relation.fromEntityId}\u0000${relation.toEntityId}\u0000${relation.type}`;
    if (seen.has(key)) duplicates.push(relation.id);
    else seen.add(key);
  }
  return duplicates;
}

/**
 * Edge ids of every back edge found by an iterative depth-first search, each with the cycle it
 * closes. An empty result proves the edge set is acyclic.
 */
export function findCycles(edges) {
  const adjacency = new Map();
  for (const edge of edges) {
    if (!adjacency.has(edge.from)) adjacency.set(edge.from, []);
    adjacency.get(edge.from).push(edge);
  }
  const state = new Map();
  const cycles = [];
  for (const root of [...adjacency.keys()].sort()) {
    if (state.has(root)) continue;
    const path = [];
    const stack = [{ node: root, next: 0 }];
    state.set(root, 'open');
    while (stack.length) {
      const frame = stack.at(-1);
      const out = adjacency.get(frame.node) ?? [];
      if (frame.next >= out.length) {
        state.set(frame.node, 'done');
        stack.pop();
        path.pop();
        continue;
      }
      const edge = out[frame.next++];
      const target = state.get(edge.to);
      if (target === 'open') {
        const start = path.findIndex((item) => item.from === edge.to);
        cycles.push([...path.slice(start), edge].map((item) => item.id));
      } else if (!target) {
        state.set(edge.to, 'open');
        path.push(edge);
        stack.push({ node: edge.to, next: 0 });
      }
    }
  }
  return cycles;
}

export function relationsOfType(graph, type) {
  return relationsOf(graph)
    .filter((relation) => relation.type === type)
    .map((relation) => ({ id: relation.id, from: relation.fromEntityId, to: relation.toEntityId }));
}

/** Influence edges whose source starts after the target has ended. */
export function temporalInfluenceViolations(graph) {
  const extent = new Map(entitiesOf(graph).map((entity) => [entity.id, entity.temporalExtent]));
  return orientedInfluence(graph)
    .filter((edge) => {
      const start = extent.get(edge.from)?.startYear;
      const end = extent.get(edge.to)?.endYear;
      return start != null && end != null && start > end;
    })
    .map((edge) => edge.id);
}

/** `wrote` and `authored` must join a person to a work. */
export function authorshipKindViolations(graph) {
  const kind = new Map(entitiesOf(graph).map((entity) => [entity.id, entity.kind]));
  return relationsOf(graph)
    .filter((relation) => relation.type === 'wrote' || relation.type === 'authored')
    .filter(
      (relation) =>
        kind.get(relation.fromEntityId) !== 'person' || kind.get(relation.toEntityId) !== 'work',
    )
    .map((relation) => relation.id);
}
