import assert from 'node:assert/strict';
import test from 'node:test';
import { readingCandidates, continuityQuestion } from './reading-candidates.mjs';

test('candidates match an exhaustive scan including backlinks, shared roots and missing roots', () => {
  const reading = (rootEntityId, ...ids) => ({
    rootEntityId,
    mentions: new Map(ids.map((id) => [id, 'Capítulo'])),
  });
  const readings = [
    reading('a', 'a', 'b'),
    reading('b'),
    reading('b'),
    reading(null, 'c'),
    reading('c'),
    reading('d'),
  ];
  const relations = [
    { fromEntityId: 'a', toEntityId: 'c' },
    { fromEntityId: 'd', toEntityId: 'unknown' },
  ];
  const graph = readingCandidates(readings, relations);
  for (const source of readings) {
    const expected = readings.filter((target) => {
      if (target === source) return false;
      const a = source.rootEntityId;
      const b = target.rootEntityId;
      return (
        source.mentions.has(b) ||
        target.mentions.has(a) ||
        relations.some(
          ({ fromEntityId: x, toEntityId: y }) => (x === a && y === b) || (x === b && y === a),
        )
      );
    });
    assert.deepEqual(graph.get(source), new Set(expected));
  }
});

test('both encodings of influence produce the same historical direction', () => {
  const question = continuityQuestion({ type: 'influenced' }, 'A', 'B');
  assert.match(question, /de A para B/);
  assert.equal(continuityQuestion({ type: 'influenced_by' }, 'B', 'A'), question);
});
