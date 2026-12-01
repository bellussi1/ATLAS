// Download and cache logic of `fetch-raw.mjs`, kept apart from the CLI so it can be tested offline.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import { atomicFile, sha256Hex } from '../content/r2-content.mjs';
import { decodeRawBody, rawKey } from './wikimedia/raw-store.mjs';

const RETRYABLE = [429, 500, 502, 503, 504];

export async function digestOf(path) {
  try {
    return sha256Hex(await readFile(path));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

/**
 * Downloads `key` from `base`, retrying dropped connections and 429/5xx (honouring Retry-After);
 * any other status fails at once.
 */
export async function download(
  key,
  { base, fetchImpl = fetch, delay = sleep, attempts = 7, now = Date.now } = {},
) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    let result;
    try {
      result = await fetchImpl(new URL(key, base), { signal: AbortSignal.timeout(60_000) });
      if (result.ok) {
        const body = await result.arrayBuffer();
        // R2 stores the capture gzip-encoded; the digest is of the original JSON.
        return decodeRawBody(Buffer.from(body));
      }
    } catch (error) {
      // A dropped connection or a timeout is worth another attempt, not a failed release.
      if (attempt === attempts - 1) throw error;
      await delay(2000 * 2 ** attempt);
      continue;
    }
    if (!RETRYABLE.includes(result.status) || attempt === attempts - 1)
      throw new Error(`Falha ao baixar ${key}: HTTP ${result.status}`);
    const retryAfter = result.headers.get('retry-after');
    const seconds = Number(retryAfter);
    const wait =
      retryAfter && !Number.isFinite(seconds) ? Date.parse(retryAfter) - now() : seconds * 1000;
    await result.body?.cancel();
    await delay(Math.max(Number.isFinite(wait) ? wait : 0, 5000 * 2 ** attempt));
  }
  throw new Error(`Tentativas esgotadas: ${key}`);
}

/**
 * Makes `<cacheDirectory>/<sha256>.bin` hold the response body: kept when already valid, copied
 * from the capture's own blobs when they have it, downloaded otherwise. Returns true on download.
 */
export async function cacheResponse([sha256, response], { cacheDirectory, fetchBody }) {
  const local = join(response.directory, 'blobs', `${sha256}.bin`);
  const cached = join(cacheDirectory, `${sha256}.bin`);
  if ((await digestOf(cached)) === sha256) return false;
  // The same response may live in one capture's blobs while every other capture needs it in the
  // shared cache; copy it instead of leaving the other captures without a body.
  if ((await digestOf(local)) === sha256) {
    await atomicFile(cached, await readFile(local));
    return false;
  }
  const body = await fetchBody(rawKey(sha256));
  if (sha256Hex(body) !== sha256) throw new Error(`Falha de integridade: ${response.url}`);
  await atomicFile(cached, body);
  return true;
}
