#!/usr/bin/env node
// Audits R2 storage usage across buckets against the 10 GB free tier and evaluates upload budgets.
//   npm run infra:r2-budget
//   node scripts/infra/r2-budget.mjs --strict --max-gb 9 --warn-gb 7.5
//   node scripts/infra/r2-budget.mjs --json
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { listR2Objects, loadR2Config, loadR2DraftsConfig } from '../content/r2-content.mjs';

export const R2_FREE_TIER_BYTES = 10_000_000_000;
export const DEFAULT_WARN_GB = 7.5;
export const DEFAULT_MAX_GB = 9.0;

export function summarizeObjects(objects) {
  const byPrefix = {};
  let bytes = 0;
  for (const object of objects) {
    const size = Number(object.size ?? 0);
    bytes += size;
    const key = String(object.key ?? '');
    const slash = key.indexOf('/');
    const prefix = slash > 0 ? key.slice(0, slash + 1) : '(root)';
    if (!byPrefix[prefix]) byPrefix[prefix] = { count: 0, bytes: 0 };
    byPrefix[prefix].count += 1;
    byPrefix[prefix].bytes += size;
  }
  return { count: objects.length, bytes, byPrefix };
}

export function evaluateBudget({
  totalBytes,
  additionalBytes = 0,
  warnGb = DEFAULT_WARN_GB,
  maxGb = DEFAULT_MAX_GB,
  limitGb = 10,
}) {
  const limitBytes = limitGb * 1_000_000_000;
  const warnBytes = warnGb * 1_000_000_000;
  const maxBytes = maxGb * 1_000_000_000;
  const projectedBytes = totalBytes + additionalBytes;
  const projectedGb = Number((projectedBytes / 1_000_000_000).toFixed(3));
  const percentOfLimit = Number(((projectedBytes / limitBytes) * 100).toFixed(1));
  const remainingBytes = limitBytes - projectedBytes;
  const status =
    projectedBytes > maxBytes ? 'exceeded' : projectedBytes >= warnBytes ? 'warn' : 'ok';

  return {
    totalBytes,
    projectedBytes,
    projectedGb,
    percentOfLimit,
    status,
    remainingBytes,
  };
}

const formatMiB = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
const formatGb = (bytes) => `${(bytes / 1_000_000_000).toFixed(3)} GB`;

export function formatBudgetReport(buckets, evaluation) {
  const lines = [];
  for (const bucket of buckets) {
    lines.push(
      `Bucket ${bucket.name}: ${bucket.summary.count} objetos, ${formatMiB(bucket.summary.bytes)} (${formatGb(bucket.summary.bytes)})`,
    );
    const prefixes = Object.entries(bucket.summary.byPrefix).sort(
      (a, b) => b[1].bytes - a[1].bytes,
    );
    for (const [prefix, stats] of prefixes) {
      lines.push(
        `  ${prefix.padEnd(10)} ${String(stats.count).padStart(6)} objs  ${formatMiB(stats.bytes)}`,
      );
    }
  }
  lines.push(
    `Total R2 projetado: ${formatGb(evaluation.projectedBytes)} (${evaluation.percentOfLimit}% de 10 GB) [${evaluation.status}]`,
  );
  return lines.join('\n');
}

function parseCliArgs(args) {
  const strict = args.includes('--strict');
  const json = args.includes('--json');
  const readNumber = (flag, fallback) => {
    const index = args.indexOf(flag);
    if (index < 0) return fallback;
    const value = Number(args[index + 1]);
    if (!Number.isFinite(value) || value <= 0)
      throw new Error(`${flag} deve ser um número positivo.`);
    return value;
  };
  return {
    strict,
    json,
    warnGb: readNumber('--warn-gb', DEFAULT_WARN_GB),
    maxGb: readNumber('--max-gb', DEFAULT_MAX_GB),
  };
}

async function runCli() {
  const { strict, json, warnGb, maxGb } = parseCliArgs(process.argv.slice(2));
  const buckets = [];
  const warnings = [];

  const publicConfig = await loadR2Config();
  const publicObjects = await listR2Objects(publicConfig, '');
  buckets.push({ name: publicConfig.bucket, summary: summarizeObjects(publicObjects) });

  try {
    const draftsConfig = await loadR2DraftsConfig();
    const draftsObjects = await listR2Objects(draftsConfig, '');
    buckets.push({ name: draftsConfig.bucket, summary: summarizeObjects(draftsObjects) });
  } catch (error) {
    warnings.push(`atlas-drafts não auditado: ${error.message}`);
  }

  const totalBytes = buckets.reduce((sum, item) => sum + item.summary.bytes, 0);
  const evaluation = evaluateBudget({ totalBytes, warnGb, maxGb });

  if (json) {
    console.log(JSON.stringify({ buckets, evaluation, warnings }, null, 2));
  } else {
    console.log(formatBudgetReport(buckets, evaluation));
    for (const warning of warnings) console.warn(`Aviso: ${warning}`);
    if (evaluation.status !== 'ok') {
      console.warn(
        'Atenção ao limite gratuito de 10 GB. Rode `npm run infra:raw-prune -- --orphans` e `npm run infra:prune-releases`.',
      );
    }
  }

  if (strict && evaluation.status === 'exceeded') {
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runCli();
}
