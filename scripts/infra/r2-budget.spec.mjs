import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_MAX_GB,
  DEFAULT_WARN_GB,
  R2_FREE_TIER_BYTES,
  evaluateBudget,
  formatBudgetReport,
  summarizeObjects,
} from './r2-budget.mjs';

test('summarizeObjects groups counts and bytes by top-level prefix', () => {
  const summary = summarizeObjects([
    { key: 'raw/abc.bin', size: 1000 },
    { key: 'raw/def.bin', size: 2500 },
    { key: 'c/111.json', size: 500 },
    { key: 'm/222.jpg', size: 800 },
    { key: 'pointer.json', size: 200 },
  ]);

  assert.equal(summary.count, 5);
  assert.equal(summary.bytes, 5000);
  assert.deepEqual(summary.byPrefix, {
    'raw/': { count: 2, bytes: 3500 },
    'c/': { count: 1, bytes: 500 },
    'm/': { count: 1, bytes: 800 },
    '(root)': { count: 1, bytes: 200 },
  });
});

test('evaluateBudget classifies ok, warn and exceeded including additionalBytes', () => {
  assert.equal(R2_FREE_TIER_BYTES, 10_000_000_000);
  assert.equal(DEFAULT_WARN_GB, 7.5);
  assert.equal(DEFAULT_MAX_GB, 9.0);

  const ok = evaluateBudget({ totalBytes: 2_000_000_000, additionalBytes: 500_000_000 });
  assert.equal(ok.status, 'ok');
  assert.equal(ok.projectedGb, 2.5);
  assert.equal(ok.percentOfLimit, 25);
  assert.equal(ok.remainingBytes, 7_500_000_000);

  const warn = evaluateBudget({ totalBytes: 7_400_000_000, additionalBytes: 200_000_000 });
  assert.equal(warn.status, 'warn');
  assert.equal(warn.projectedGb, 7.6);

  const exceeded = evaluateBudget({ totalBytes: 8_900_000_000, additionalBytes: 200_000_000 });
  assert.equal(exceeded.status, 'exceeded');
  assert.equal(exceeded.projectedGb, 9.1);
  assert.equal(exceeded.remainingBytes, 900_000_000);
});

test('formatBudgetReport formats bucket breakdown and projected total', () => {
  const buckets = [
    {
      name: 'atlas-public',
      summary: summarizeObjects([
        { key: 'raw/a.bin', size: 1024 * 1024 },
        { key: 'c/b.json', size: 512 * 1024 },
      ]),
    },
  ];
  const evaluation = evaluateBudget({ totalBytes: 1_572_864 });
  const text = formatBudgetReport(buckets, evaluation);

  assert.match(text, /Bucket atlas-public: 2 objetos, 1\.50 MiB/);
  assert.match(text, /raw\/\s+1 objs\s+1\.00 MiB/);
  assert.match(text, /Total R2 projetado: 0\.002 GB \(0% de 10 GB\) \[ok\]/);
});
