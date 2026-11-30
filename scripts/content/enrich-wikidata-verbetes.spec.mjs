import assert from 'node:assert/strict';
import test from 'node:test';

import { applyWikidata } from './enrich-wikidata-verbetes.mjs';

const entity = (id, kind, qid) => ({ id, kind, title: id, externalIds: { wikidata: qid } });
const claim = (id) => ({ rank: 'normal', mainsnak: { datavalue: { value: { id } } } });

function graph(relations = [], evidences = []) {
  return {
    atlases: [
      {
        id: 'atlas-verbetes-citados',
        entities: [entity('karl-marx', 'person', 'Q9061'), entity('o-capital', 'work', 'Q58784')],
        relations,
        evidences,
        sources: [],
      },
    ],
  };
}

// 8b57d478: P800 (obra notável) está no criador; a relação "escreveu" vai do autor para a obra.
test('P800 liga o autor à obra, não a obra ao autor', () => {
  const input = graph();
  applyWikidata(input, { batches: [{ Q9061: { P800: [claim('Q58784')] } }] });
  const [relation] = input.atlases[0].relations;
  assert.equal(relation.fromEntityId, 'karl-marx');
  assert.equal(relation.toEntityId, 'o-capital');
  assert.equal(relation.label, 'escreveu');
});

test('a passada anterior de P800 invertida é removida com a evidência', () => {
  const input = graph(
    [
      {
        id: 'rel-wd-o-capital-p800-karl-marx',
        fromEntityId: 'o-capital',
        toEntityId: 'karl-marx',
        evidenceIds: ['ev-x'],
      },
    ],
    [{ id: 'ev-x' }],
  );
  const result = applyWikidata(input, { batches: [] });
  assert.equal(result.normalized, 1);
  assert.deepEqual(input.atlases[0].relations, []);
  assert.deepEqual(input.atlases[0].evidences, []);
});
