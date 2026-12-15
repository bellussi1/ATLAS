/** A pair can only score through a chapter mention (either way) or a graph edge. */
export function readingCandidates(readings, relations) {
  const neighbours = new Map();
  const roots = new Map();
  for (const reading of readings) {
    neighbours.set(reading, new Set());
    const id = reading.rootEntityId;
    if (!id) continue;
    if (!roots.has(id)) roots.set(id, []);
    roots.get(id).push(reading);
  }
  function connect(source, id) {
    for (const target of roots.get(id) ?? []) {
      if (source === target) continue;
      neighbours.get(source).add(target);
      neighbours.get(target).add(source);
    }
  }
  for (const reading of readings) for (const id of reading.mentions.keys()) connect(reading, id);
  for (const relation of relations)
    for (const source of roots.get(relation.fromEntityId) ?? [])
      connect(source, relation.toEntityId);
  return neighbours;
}

/** The direction of navigation has no bearing on the recorded direction of influence. */
export function continuityQuestion(relation, from, to) {
  const [origin, destination] = relation.type === 'influenced_by' ? [to, from] : [from, to];
  return `Que evidências ajudam a entender a passagem de ${origin} para ${destination}?`;
}
