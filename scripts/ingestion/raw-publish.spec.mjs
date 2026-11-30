import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sha256Hex } from '../content/r2-content.mjs';
import { gzipIfSmaller, publishResponses, withRetry } from './raw-publish.mjs';
import { rawKey } from './wikimedia/raw-store.mjs';

const quiet = { log: () => {} };

test('429 and 5xx are retried with backoff until they succeed (a147be37)', async () => {
  for (const status of [429, 500, 503]) {
    const pauses = [];
    let calls = 0;
    const value = await withRetry(
      'k',
      async () => {
        calls += 1;
        if (calls < 3) throw new Error(`HTTP ${status} em PUT k`);
        return 'ok';
      },
      { wait: async (ms) => pauses.push(ms), ...quiet },
    );
    assert.equal(value, 'ok');
    assert.deepEqual(pauses, [1000, 2000]);
  }
});

test('other errors are not retried, and retries stop after the limit', async () => {
  let calls = 0;
  await assert.rejects(
    withRetry(
      'k',
      async () => {
        calls += 1;
        throw new Error('HTTP 403 em PUT k');
      },
      { wait: async () => {}, ...quiet },
    ),
    /403/,
  );
  assert.equal(calls, 1);
  calls = 0;
  await assert.rejects(
    withRetry(
      'k',
      async () => {
        calls += 1;
        throw new Error('HTTP 429');
      },
      { wait: async () => {}, attempts: 5, ...quiet },
    ),
  );
  assert.equal(calls, 6);
});

function capture(count, { published = [], missing = [] } = {}) {
  const bodies = new Map();
  const responses = new Map();
  for (let i = 0; i < count; i++) {
    const body = Buffer.from(`{"i":${i}}`);
    const sha = sha256Hex(body);
    bodies.set(sha, body);
    responses.set(sha, { url: `https://x/${i}`, directory: 'd' });
  }
  const shas = [...responses.keys()];
  return {
    responses,
    existingKeys: new Set(published.map((i) => rawKey(shas[i]))),
    readBody: async (_response, sha) => {
      if (missing.some((i) => shas[i] === sha))
        throw Object.assign(new Error('ENOENT'), { code: 'ENOENT' });
      return bodies.get(sha);
    },
    shas,
  };
}

test('a capture already in the bucket needs no local body (05a5e4a7)', async () => {
  const { shas, ...input } = capture(4, { published: [0, 1], missing: [0, 1] });
  const puts = [];
  const counts = await publishResponses({
    ...input,
    put: async (key) => puts.push(key),
    warn: () => {},
  });
  assert.deepEqual(counts, { processed: 4, alreadyPublished: 2, uploaded: 2, missing: 0 });
  assert.deepEqual(puts.sort(), [rawKey(shas[2]), rawKey(shas[3])].sort());
});

test('a lost body is counted and every other capture still publishes (8c913839)', async () => {
  for (const lost of [[0], [5], [0, 3, 9]]) {
    const { shas, ...input } = capture(10, { missing: lost });
    const puts = [];
    const counts = await publishResponses({
      ...input,
      put: async (key) => puts.push(key),
      warn: () => {},
      concurrency: 3,
    });
    assert.equal(counts.missing, lost.length);
    assert.equal(counts.uploaded, 10 - lost.length);
    assert.equal(new Set(puts).size, 10 - lost.length);
  }
});

test('a body that does not match its sha256 is refused', async () => {
  const { shas, ...input } = capture(1);
  await assert.rejects(
    publishResponses({ ...input, readBody: async () => Buffer.from('x'), put: async () => {} }),
    /integridade/,
  );
});

test('gzip is kept only when it makes the body smaller, and always round-trips (e09a43f6)', async () => {
  const { gunzipSync } = await import('node:zlib');
  const { randomBytes } = await import('node:crypto');
  const bodies = [
    Buffer.from(''),
    Buffer.from('{}'),
    Buffer.from('{"a":1}'),
    randomBytes(64),
    randomBytes(4096),
  ];
  for (let size = 1; size <= 2048; size *= 2) bodies.push(Buffer.from('{"x":"y"}'.repeat(size)));
  for (const body of bodies) {
    const packed = gzipIfSmaller(body);
    if (packed === null) continue;
    assert.ok(packed.byteLength < body.byteLength, `${body.byteLength} bytes`);
    assert.deepEqual(gunzipSync(packed), body);
  }
  assert.equal(gzipIfSmaller(randomBytes(4096)), null);
  assert.notEqual(gzipIfSmaller(Buffer.from('{"x":"y"}'.repeat(512))), null);
});
