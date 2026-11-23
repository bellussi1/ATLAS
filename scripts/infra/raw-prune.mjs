#!/usr/bin/env node
// Keeps only the raw captures referenced by active capture manifests (--orphans) or by the newest
// N captures / day window. Raw objects are content-addressed and shared by digests, so the union
// of the retained manifests is what stays. Default is a dry run; deletion requires --apply.
//   node scripts/infra/raw-prune.mjs --orphans
//   node scripts/infra/raw-prune.mjs --keep 20
//   node scripts/infra/raw-prune.mjs --days 90 --apply
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { deleteR2Objects, listR2Objects, loadR2Config } from '../content/r2-content.mjs';
import { listJsonResponses, rawRoot } from '../ingestion/wikimedia/raw-store.mjs';
import { wikiRawRoot } from '../ingestion/wiki-extract/raw.mjs';

function captureOf(directory, roots) {
  for (const root of roots) {
    const path = relative(root, directory);
    if (!path.startsWith('..')) return path.split(/[\\/]/).slice(0, 2).join('/');
  }
  return directory;
}

export function parseRawPruneArgs(args) {
  const apply = args.includes('--apply');
  const orphans = args.includes('--orphans');
  const keepIndex = args.indexOf('--keep');
  const daysIndex = args.indexOf('--days');
  if (orphans && (keepIndex >= 0 || daysIndex >= 0))
    throw new Error('--orphans não pode ser combinado com --keep ou --days.');
  if (keepIndex >= 0 && daysIndex >= 0)
    throw new Error('--keep e --days não podem ser combinados.');

  const keep = keepIndex >= 0 ? Number(args[keepIndex + 1]) : undefined;
  const days = daysIndex >= 0 ? Number(args[daysIndex + 1]) : undefined;
  if (keep !== undefined && (!Number.isInteger(keep) || keep < 1))
    throw new Error('--keep deve ser um inteiro positivo.');
  if (days !== undefined && (!Number.isInteger(days) || days < 1))
    throw new Error('--days deve ser um inteiro positivo.');

  const mode = orphans ? 'orphans' : days !== undefined ? 'days' : 'keep';
  return {
    apply,
    mode,
    keep: mode === 'keep' ? (keep ?? 20) : undefined,
    days: mode === 'days' ? days : undefined,
  };
}

export function planRawPrune({
  objects,
  activeResponses,
  mode = 'keep',
  keep,
  days,
  now = Date.now(),
  roots = [rawRoot, wikiRawRoot],
}) {
  if (mode === 'orphans') {
    if (keep != null || days != null)
      throw new Error('--orphans não pode ser combinado com --keep ou --days.');
  } else if (mode === 'keep') {
    const effectiveKeep = keep ?? 20;
    if (!Number.isInteger(effectiveKeep) || effectiveKeep < 1)
      throw new Error('--keep deve ser um inteiro positivo.');
  } else if (mode === 'days') {
    if (days == null || !Number.isInteger(days) || days < 1)
      throw new Error('--days deve ser um inteiro positivo.');
  } else {
    throw new Error(`Modo de poda inválido: ${mode}`);
  }

  const activeShas = new Set(activeResponses.keys());
  const captures = new Map();
  for (const [sha256, response] of activeResponses) {
    const capture = captureOf(response.directory, roots);
    captures.set(capture, [...(captures.get(capture) ?? []), sha256]);
  }
  const ordered = [...captures.keys()].sort().reverse();

  let retained;
  let keepShas;
  if (mode === 'orphans') {
    retained = new Set(captures.keys());
    keepShas = activeShas;
  } else if (mode === 'keep') {
    retained = new Set(ordered.slice(0, keep ?? 20));
    keepShas = new Set([...retained].flatMap((capture) => captures.get(capture) ?? []));
  } else {
    const cutoff = now - days * 86_400_000;
    retained = new Set(
      ordered.filter((capture) => {
        const stamp = capture.split('/')[1] ?? '';
        const date = new Date(stamp.replace(/T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z$/, 'T$1:$2:$3.$4Z'));
        return Number.isNaN(date.getTime()) || date.getTime() >= cutoff;
      }),
    );
    keepShas = new Set([...retained].flatMap((capture) => captures.get(capture) ?? []));
  }

  const removable = objects.filter(({ key }) => {
    const sha256 = key.match(/^raw\/([a-f0-9]{64})\.bin$/)?.[1];
    return sha256 ? !keepShas.has(sha256) : false;
  });
  const bytes = removable.reduce((sum, object) => sum + object.size, 0);
  const affectedActiveCount = removable.filter(({ key }) => {
    const sha256 = key.match(/^raw\/([a-f0-9]{64})\.bin$/)?.[1];
    return sha256 ? activeShas.has(sha256) : false;
  }).length;

  return {
    mode,
    retained,
    keepShas,
    activeShas,
    removable,
    bytes,
    affectedActiveCount,
  };
}

async function runCli() {
  const { apply, mode, keep, days } = parseRawPruneArgs(process.argv.slice(2));
  const activeResponses = await listJsonResponses();
  const config = await loadR2Config();
  const objects = await listR2Objects(config, 'raw/');
  const plan = planRawPrune({ objects, activeResponses, mode, keep, days });

  console.log(
    `${objects.length} capturas no R2; ${plan.retained.size} recortes retidos (${plan.keepShas.size} SHAs); ` +
      `${plan.removable.length} objetos removíveis (${(plan.bytes / 1024 / 1024).toFixed(1)} MB).`,
  );
  if (plan.affectedActiveCount > 0) {
    console.log(
      `Aviso: ${plan.affectedActiveCount} dos objetos removíveis ainda são referenciados por manifestos ativos fora do recorte retido.`,
    );
  }
  console.log(
    `Retendo: ${[...plan.retained].sort().slice(0, 8).join(', ')}${plan.retained.size > 8 ? ', …' : ''}`,
  );
  if (!apply) {
    console.log('Plano apenas. Use --apply para apagar.');
    process.exit(0);
  }
  const deleted = await deleteR2Objects(
    config,
    plan.removable.map((object) => object.key),
  );
  console.log(`${deleted} objetos apagados do prefixo raw/.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await runCli();
}
