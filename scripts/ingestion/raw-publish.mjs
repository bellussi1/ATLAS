// Publishing loop of `publish-raw.mjs`, kept apart from the CLI so it can be tested without R2.
import { gzipSync } from 'node:zlib';

import { sha256Hex } from '../content/r2-content.mjs';
import { rawKey } from './wikimedia/raw-store.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Gzip at level 9, or null when that would not make the body strictly smaller. */
export function gzipIfSmaller(body) {
  const packed = gzipSync(body, { level: 9 });
  return packed.byteLength < body.byteLength ? packed : null;
}

/** R2 answers 429 under bursts; retry those and transient server errors with backoff. */
export async function withRetry(
  label,
  run,
  { wait = sleep, attempts = 5, log = console.warn } = {},
) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      const message = String(error);
      if (!/HTTP (429|5\d\d)/.test(message) || attempt >= attempts) throw error;
      const pause = 1000 * 2 ** attempt;
      log(`${label}: ${message}; nova tentativa em ${pause} ms`);
      await wait(pause);
    }
  }
}

/**
 * Uploads every response whose `raw/<sha256>.bin` is not in the bucket yet. A capture already in
 * the bucket needs no local body; a missing body is counted and the others still publish.
 */
export async function publishResponses({
  responses,
  existingKeys,
  readBody,
  put,
  retry = withRetry,
  concurrency = 8,
  onProgress = () => {},
  warn = console.warn,
}) {
  const counts = { processed: 0, alreadyPublished: 0, uploaded: 0, missing: 0 };
  const pending = responses.entries();
  async function processEntry([sha256, response]) {
    const key = rawKey(sha256);
    counts.processed += 1;
    if (existingKeys.has(key)) {
      counts.alreadyPublished += 1;
      return;
    }
    let body;
    try {
      body = await readBody(response, sha256);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      counts.missing += 1;
      warn(`corpo ausente e não publicado: ${key} (${response.url})`);
      return;
    }
    if (sha256Hex(body) !== sha256) throw new Error(`Falha de integridade: ${response.url}`);
    await retry(key, () => put(key, body));
    counts.uploaded += 1;
    onProgress(counts);
  }
  async function worker() {
    for (const entry of pending) await processEntry(entry);
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return counts;
}
