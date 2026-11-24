import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';

import { wikiRawRoot } from '../ingestion/wiki-extract/raw.mjs';
import { rawRoot } from '../ingestion/wikimedia/raw-store.mjs';
import { parseRawPruneArgs, planRawPrune } from './raw-prune.mjs';

const sha = (char) => char.repeat(64);

test('planRawPrune in --orphans mode keeps 100% of active SHAs and ignores non-raw keys', () => {
  const activeA = sha('a');
  const activeB = sha('b');
  const orphanC = sha('c');
  const activeResponses = new Map([
    [activeA, { directory: join(wikiRawRoot, 'marxismo', '2026-11-06T17-52-54-941Z') }],
    [activeB, { directory: join(rawRoot, 'marxism', '2026-11-05T10-00-00-000Z') }],
  ]);
  const objects = [
    { key: `raw/${activeA}.bin`, size: 100 },
    { key: `raw/${activeB}.bin`, size: 200 },
    { key: `raw/${orphanC}.bin`, size: 400 },
    { key: 'c/pointer.json', size: 50 },
    { key: 'raw/not-a-sha.bin', size: 999 },
  ];

  const plan = planRawPrune({ objects, activeResponses, mode: 'orphans' });
  assert.equal(plan.retained.size, 2);
  assert.equal(plan.affectedActiveCount, 0);
  assert.deepEqual(
    plan.removable.map((item) => item.key),
    [`raw/${orphanC}.bin`],
  );
  assert.equal(plan.bytes, 400);
});

test('planRawPrune in --keep mode retains newest N captures and reports affected active objects', () => {
  const shaNewest = sha('1');
  const shaOlderActive = sha('2');
  const shaOrphan = sha('3');
  const activeResponses = new Map([
    [shaNewest, { directory: join(wikiRawRoot, 'marxismo', '2026-11-18T00-00-00-000Z') }],
    [shaOlderActive, { directory: join(wikiRawRoot, 'liberalismo', '2026-11-06T00-00-00-000Z') }],
  ]);
  const objects = [
    { key: `raw/${shaNewest}.bin`, size: 120 },
    { key: `raw/${shaOlderActive}.bin`, size: 240 },
    { key: `raw/${shaOrphan}.bin`, size: 360 },
  ];

  const plan = planRawPrune({ objects, activeResponses, mode: 'keep', keep: 1 });
  assert.deepEqual([...plan.retained], ['marxismo/2026-11-18T00-00-00-000Z']);
  assert.deepEqual(
    plan.removable.map((item) => item.key),
    [`raw/${shaOlderActive}.bin`, `raw/${shaOrphan}.bin`],
  );
  assert.equal(plan.affectedActiveCount, 1);
  assert.equal(plan.bytes, 600);
});

test('raw-prune rejects invalid arguments and ambiguous --orphans combinations', () => {
  assert.throws(() => parseRawPruneArgs(['--keep', '0']), /--keep deve ser um inteiro positivo/);
  assert.throws(() => parseRawPruneArgs(['--days', '-1']), /--days deve ser um inteiro positivo/);
  assert.throws(
    () => parseRawPruneArgs(['--orphans', '--keep', '20']),
    /--orphans não pode ser combinado/,
  );
  assert.throws(
    () => parseRawPruneArgs(['--orphans', '--days', '90']),
    /--orphans não pode ser combinado/,
  );
  assert.throws(
    () =>
      planRawPrune({
        objects: [],
        activeResponses: new Map(),
        mode: 'orphans',
        keep: 20,
      }),
    /--orphans não pode ser combinado/,
  );
  assert.throws(
    () =>
      planRawPrune({
        objects: [],
        activeResponses: new Map(),
        mode: 'keep',
        keep: 0,
      }),
    /--keep deve ser um inteiro positivo/,
  );
  assert.throws(
    () =>
      planRawPrune({
        objects: [],
        activeResponses: new Map(),
        mode: 'days',
        days: -1,
      }),
    /--days deve ser um inteiro positivo/,
  );
});
