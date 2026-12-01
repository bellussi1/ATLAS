import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { inputDigest, isFresh, writeStamp } from './build-cache.mjs';

const manifestPath = 'generated/content/manifest.json';
const outputs = [manifestPath, 'generated/home-stats.json'];

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'atlas-build-cache-'));
  const put = async (path, body) => {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), body);
  };
  await put('content/a.json', '{"a":1}');
  await put('src/app/x.ts', 'export const x = 1;');
  await put('scripts/content/b.mjs', 'export const b = 1;');
  await put('scripts/ingestion/raw/huge.json', '{}');
  await put('generated/content/c.abc.json', '12345');
  await put(manifestPath, JSON.stringify({ search: { file: 'c.abc.json', bytes: 5 } }));
  await put('generated/home-stats.json', '{}');
  const digest = await inputDigest(root);
  await writeStamp(root, digest, outputs, manifestPath);
  return { root, put, digest };
}

test('stamp stays fresh while inputs and outputs are untouched', async () => {
  const { root, digest } = await fixture();
  assert.equal(await isFresh(root, digest, outputs), true);
  await rm(root, { recursive: true, force: true });
});

test('any input change, addition or removal invalidates the stamp', async () => {
  const { root, put } = await fixture();
  for (const change of [
    () => put('content/a.json', '{"a":2}'),
    () => put('content/new.json', '{}'),
    () => rm(join(root, 'content/new.json')),
    () => put('src/app/x.ts', 'export const x = 2;'),
    () => put('scripts/content/b.mjs', 'export const b = 2;'),
  ]) {
    const before = await inputDigest(root);
    await change();
    assert.notEqual(await inputDigest(root), before);
  }
  await rm(root, { recursive: true, force: true });
});

test('non-code files under scripts/ are not inputs', async () => {
  const { root, put, digest } = await fixture();
  await put('scripts/ingestion/raw/huge.json', '{"changed":true}');
  assert.equal(await inputDigest(root), digest);
  await rm(root, { recursive: true, force: true });
});

test('a changed, missing or truncated output forces a rebuild', async () => {
  for (const damage of [
    (root) => writeFile(join(root, 'generated/home-stats.json'), '{"x":1}'),
    (root) => rm(join(root, 'generated/home-stats.json')),
    (root) => rm(join(root, 'generated/content/c.abc.json')),
    (root) => writeFile(join(root, 'generated/content/c.abc.json'), '1'),
  ]) {
    const { root, digest } = await fixture();
    await damage(root);
    assert.equal(await isFresh(root, digest, outputs), false);
    await rm(root, { recursive: true, force: true });
  }
});
