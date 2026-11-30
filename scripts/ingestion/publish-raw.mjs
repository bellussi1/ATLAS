#!/usr/bin/env node
// Publishes the captured JSON responses to the public bucket as immutable raw/<sha256>.bin objects,
// so git can keep only the manifests. Image responses are not published: each file needs its own
// reproduction licence first, so they stay in the repository until that review.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { listR2Objects, loadR2Config, putImmutable } from '../content/r2-content.mjs';
import { DEFAULT_MAX_GB, DEFAULT_WARN_GB, evaluateBudget } from '../infra/r2-budget.mjs';
import { publishResponses } from './raw-publish.mjs';
import { listJsonResponses } from './wikimedia/raw-store.mjs';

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

const { uploaded, alreadyPublished, missing } = await publishResponses({
  responses,
  existingKeys,
  readBody: (response, sha256) => readFile(join(response.directory, 'blobs', `${sha256}.bin`)),
  put: (key, body) =>
    putImmutable(
      config,
      { key, body, contentType: 'application/json; charset=utf-8', compress: true },
      { dryRun, quiet: dryRun || responses.size > 100, skipHead: !dryRun },
    ),
  onProgress: ({ processed, uploaded: done, alreadyPublished: skipped }) => {
    if (processed % 1000 === 0 || processed === responses.size)
      console.log(
        `Progresso raw/: ${processed}/${responses.size} (${done} publicados, ${skipped} já no R2)`,
      );
  },
});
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
