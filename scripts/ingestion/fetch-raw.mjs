#!/usr/bin/env node
// Fills generated/raw-cache with the JSON responses that captures reference but git no longer
// keeps, so `ingest:verify` can replay offline. Every body is checked against its manifest digest
// before it is written.
import { readFile } from 'node:fs/promises';

import { parsePointer, pointerPath } from '../content/r2-content.mjs';
import { cacheResponse, download } from './raw-fetch.mjs';
import { rawCacheDirectory } from './wikimedia/archive.mjs';
import { listJsonResponses } from './wikimedia/raw-store.mjs';

const pointer = parsePointer(await readFile(pointerPath, 'utf8'));
const responses = await listJsonResponses();
let downloaded = 0;
const base = new URL(process.env.ATLAS_RAW_BASE_URL || pointer.baseUrl);
if (base.protocol !== 'https:' || base.username || base.password || base.pathname !== '/')
  throw new Error('ATLAS_RAW_BASE_URL deve ser uma origem HTTPS sem caminho ou credenciais.');

async function fetchResponse(entry) {
  const fetched = await cacheResponse(entry, {
    cacheDirectory: rawCacheDirectory,
    fetchBody: (key) => download(key, { base }),
  });
  if (fetched) downloaded += 1;
}
// Bound parallel downloads so a cold CI runner can replay large captures without
// opening a connection for every manifest entry at once.
const pending = responses.entries();
async function worker() {
  for (const entry of pending) await fetchResponse(entry);
}
const concurrency = base.hostname.endsWith('.r2.dev') ? 4 : process.env.ATLAS_RAW_BASE_URL ? 8 : 2;
await Promise.all(Array.from({ length: concurrency }, worker));
console.log(`Respostas brutas: ${downloaded} baixadas de ${responses.size}.`);
