#!/usr/bin/env node
/**
 * Executa um lote de até 500 candidatas à expansão e audita as relações
 * existentes em lotes retomáveis. Use --skip-expand para rodar só a auditoria.
 * Use --apply para gravar as alterações no grafo canônico.
 */
import { spawnSync } from 'node:child_process';

function runStep(script, args) {
  const started = new Date().toISOString();
  console.log(`[${started}] Running: node ${script} ${args.join(' ')}`);
  const res = spawnSync(process.execPath, [script, ...args], {
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  if (res.error) throw res.error;
  if (res.stderr) console.error(res.stderr.trim());
  if (res.status !== 0) {
    throw new Error(`${script} exited with code ${res.status}`);
  }
  const out = res.stdout.trim();
  console.log(out);
  return JSON.parse(out);
}

async function main() {
  const skipExpand = process.argv.includes('--skip-expand');
  const apply = process.argv.includes('--apply') && !process.argv.includes('--dry-run');
  if (!skipExpand) {
    console.log('\n=== FASE 1: Expansão LLM ===');
    runStep('scripts/content/expand-graph-llm.mjs', [
      '--limit',
      '500',
      ...(apply ? [] : ['--dry-run']),
    ]);
  }

  let auditBatch = 0;
  while (true) {
    auditBatch++;
    console.log(`\n=== FASE 2: Auditoria RAG + LLM (lote ${auditBatch}) ===`);
    const result = runStep('scripts/content/audit-relations-rag.mjs', [
      '--all',
      '--limit',
      '500',
      ...(apply ? ['--apply'] : []),
    ]);
    if (result.auditedNow === 0) break;
    if (!Number.isInteger(result.auditedNow) || result.auditedNow < 0) {
      throw new Error('Relatório de auditoria sem contagem válida');
    }
  }

  console.log(`\n[${new Date().toISOString()}] Orquestração completa finalizada com sucesso.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
