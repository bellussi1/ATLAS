import assert from 'node:assert/strict';
import test from 'node:test';

import { writesFor } from './enrichment-apply.mjs';

// 73f17a5b: rodada só com afirmações não reescreve relation-categories.
test('relation-categories só é reescrito quando há relação nova', () => {
  for (let relations = 0; relations < 4; relations++)
    for (let claims = 0; claims < 4; claims++) {
      const writes = writesFor({ relations, claims });
      assert.equal(writes.relationDecisions, relations > 0, `${relations}/${claims}`);
      assert.equal(writes.sourceGraph, relations + claims > 0, `${relations}/${claims}`);
    }
});
