import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';

import { sha256Hex } from '../content/r2-content.mjs';
import { cacheResponse, download } from './raw-fetch.mjs';

const base = new URL('https://raw.example/');
const body = Buffer.from('{"ok":true}');

/** fetch stub answering from a script: an Error is thrown, a number is a status, else 200. */
function scripted(steps) {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(String(url));
    const step = steps[Math.min(calls.length - 1, steps.length - 1)];
    if (step instanceof Error) throw step;
    if (typeof step === 'number')
      return new Response('', {
        status: step,
        headers: step === 429 ? { 'retry-after': '30' } : {},
      });
    return new Response(step ?? gzipSync(body), { status: 200 });
  };
  return { fetchImpl, calls };
}

test('a connection dropped mid-download is retried (f1052588)', async () => {
  const { fetchImpl, calls } = scripted([
    new TypeError('fetch failed'),
    new Error('socket hang up'),
    null,
  ]);
  const pauses = [];
  const result = await download('raw/x.bin', {
    base,
    fetchImpl,
    delay: async (ms) => pauses.push(ms),
  });
  assert.deepEqual(result, body);
  assert.equal(calls.length, 3);
  assert.deepEqual(pauses, [2000, 4000]);
});

test('429 and 5xx are retried honouring Retry-After; other statuses fail at once (10f79b58)', async () => {
  const pauses = [];
  const { fetchImpl, calls } = scripted([429, 503, null]);
  assert.deepEqual(
    await download('raw/x.bin', { base, fetchImpl, delay: async (ms) => pauses.push(ms) }),
    body,
  );
  assert.equal(calls.length, 3);
  assert.ok(pauses[0] >= 30_000, `Retry-After de 30 s respeitado (${pauses[0]})`);
  for (const status of [400, 403, 404]) {
    const { fetchImpl: once, calls: tried } = scripted([status]);
    await assert.rejects(
      download('raw/x.bin', { base, fetchImpl: once, delay: async () => {} }),
      /HTTP/,
    );
    assert.equal(tried.length, 1);
  }
});

test("a body in one capture's blobs fills the shared cache without downloading (de2e9195)", async () => {
  const root = await mkdtemp(join(tmpdir(), 'atlas-raw-fetch-'));
  const sha = sha256Hex(body);
  const directory = join(root, 'capture');
  const cacheDirectory = join(root, 'cache');
  await mkdir(join(directory, 'blobs'), { recursive: true });
  await mkdir(cacheDirectory, { recursive: true });
  await writeFile(join(directory, 'blobs', `${sha}.bin`), body);
  let downloads = 0;
  const fetched = await cacheResponse([sha, { directory, url: 'u' }], {
    cacheDirectory,
    fetchBody: async () => ((downloads += 1), body),
  });
  assert.equal(fetched, false);
  assert.equal(downloads, 0);
  assert.deepEqual(await readFile(join(cacheDirectory, `${sha}.bin`)), body);
  await rm(root, { recursive: true, force: true });
});

test('a downloaded body that does not match its digest is not cached', async () => {
  const root = await mkdtemp(join(tmpdir(), 'atlas-raw-fetch-'));
  const sha = sha256Hex(body);
  await assert.rejects(
    cacheResponse([sha, { directory: join(root, 'none'), url: 'u' }], {
      cacheDirectory: root,
      fetchBody: async () => Buffer.from('tampered'),
    }),
    /integridade/,
  );
  await assert.rejects(readFile(join(root, `${sha}.bin`)));
  await rm(root, { recursive: true, force: true });
});
