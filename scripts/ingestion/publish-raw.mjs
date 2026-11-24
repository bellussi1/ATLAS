#!/usr/bin/env node
// Publishes the captured JSON responses to the public bucket as immutable raw/<sha256>.bin objects,
// so git can keep only the manifests. Image responses are not published: each file needs its own
// reproduction licence first, so they stay in the repository until that review.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { listR2Objects, loadR2Config, putImmutable, sha256Hex } from '../content/r2-content.mjs';
import { DEFAULT_MAX_GB, DEFAULT_WARN_GB, evaluateBudget } from '../infra/r2-budget.mjs';
import { listJsonResponses, rawKey } from './wikimedia/raw-store.mjs';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const force = args.includes('--force');
const maxGbIndex = args.indexOf('--max-gb');
const maxGb =
  maxGbIndex >= 0
    ? Number(args[maxGbIndex + 1])
    : Number(process.env.ATLAS_R2_MAX_GB ?? DEFAULT_MAX_GB);
if (!Number.isFinite(maxGb) || maxGb <= 0) throw new Error('--max-gb deve ser um número positivo.');

const config = dryRun ? null : await loadR2Config();
const responses = await listJsonResponses();
const bucketObjects = dryRun ? [] : await listR2Objects(config, '');
if (!dryRun) {
  const totalBytes = bucketObjects.reduce((sum, item) => sum + item.size, 0);
  const budget = evaluateBudget({ totalBytes, warnGb: DEFAULT_WARN_GB, maxGb });
  if (budget.status === 'warn') {
    console.warn(
      `Aviso de cota R2: ${budget.projectedGb} GB (${budget.percentOfLimit}% de 10 GB). Considere rodar \`npm run infra:raw-prune -- --orphans --apply\`.`,
    );
  } else if (budget.status === 'exceeded' && !force) {
    throw new Error(
      `Cota de segurança R2 excedida (${budget.projectedGb} GB > ${maxGb} GB). Rode \`npm run infra:raw-prune -- --orphans --apply\` e \`npm run infra:prune-releases -- --apply\` (ou use --force).`,
    );
  }
}
const rawObjects = bucketObjects.filter((item) => item.key.startsWith('raw/'));
const existingKeys = new Set(rawObjects.map((item) => item.key));

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** R2 answers 429 under bursts; retry those and transient server errors with backoff. */
async function withRetry(label, run) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      const message = String(error);
      if (!/HTTP (429|5\d\d)/.test(message) || attempt >= 5) throw error;
      const pause = 1000 * 2 ** attempt;
      console.warn(`${label}: ${message}; nova tentativa em ${pause} ms`);
      await wait(pause);
    }
  }
}

let processed = 0;
let alreadyPublished = 0;
let uploaded = 0;
let missing = 0;
const pending = responses.entries();

async function processEntry([sha256, response]) {
  const key = rawKey(sha256);
  if (existingKeys.has(key)) {
    alreadyPublished += 1;
    processed += 1;
    return;
  }
  let body;
  try {
    body = await readFile(join(response.directory, 'blobs', `${sha256}.bin`));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    missing += 1;
    processed += 1;
    console.warn(`corpo ausente e não publicado: ${key} (${response.url})`);
    return;
  }
  if (sha256Hex(body) !== sha256) throw new Error(`Falha de integridade: ${response.url}`);
  await withRetry(key, () =>
    putImmutable(
      config,
      { key, body, contentType: 'application/json; charset=utf-8', compress: true },
      { dryRun, quiet: dryRun || responses.size > 100, skipHead: !dryRun },
    ),
  );
  uploaded += 1;
  processed += 1;
  if (processed % 1000 === 0 || processed === responses.size) {
    console.log(
      `Progresso raw/: ${processed}/${responses.size} (${uploaded} publicados, ${alreadyPublished} já no R2)`,
    );
  }
}

async function worker() {
  for (const entry of pending) await processEntry(entry);
}

await Promise.all(Array.from({ length: 8 }, worker));
console.log(
  `${responses.size} respostas JSON verificadas para raw/ (${uploaded} publicados, ${alreadyPublished} já no R2, ${missing} ausentes).`,
);
if (!dryRun) {
  const orphans = rawObjects.filter((item) => {
    const sha256 = item.key.match(/^raw\/([a-f0-9]{64})\.bin$/)?.[1];
    return sha256 ? !responses.has(sha256) : false;
  });
  if (orphans.length > 0) {
    const orphanBytes = orphans.reduce((sum, item) => sum + item.size, 0);
    console.log(
      `Aviso: ${orphans.length} órfãos em raw/ (${(orphanBytes / 1024 / 1024).toFixed(1)} MiB). Rode \`npm run infra:raw-prune -- --orphans\` para revisar.`,
    );
  }
}
if (!dryRun && missing > 0) {
  throw new Error(`${missing} respostas JSON ausentes sem cópia no R2.`);
}
