#!/usr/bin/env node
/**
 * Audita e limpa relações no grafo canônico (`content/knowledge/`):
 * - Passo A: remove relações sintéticas `rel-graph-enrich-*` com template vazio
 *   ("Associação contextual entre ... no acervo ...").
 * - Passo B: audita relações geradas por IA (`rel-ai-exp-*`, `rel-exp-*`, `rel-ai-cand-*`
 *   ou com `[conferência de IA]` no contexto) usando Ollama local, com checkpoint retomável.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { readSourceGraph, writeSourceGraph } from './source-graph.mjs';

const MODEL = process.env.ATLAS_OLLAMA_MODEL || 'gemma2:9b-instruct-q4_K_M';
const OLLAMA_URL = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const CHECKPOINT_PATH = resolve('generated/relation-audit-checkpoint.json');
const REPORT_PATH = resolve('generated/relation-audit-report.json');

const SYNTHETIC_ENRICH_RE = /^\[conferência de IA\]\s*Associação contextual entre .+ no acervo /i;

function parseArgs() {
  const args = process.argv.slice(2);
  const dryRun = !args.includes('--apply') || args.includes('--dry-run');
  const skipLlm = args.includes('--skip-llm');
  let limit = Infinity;
  const limitIdx = args.indexOf('--limit');
  if (limitIdx >= 0 && args[limitIdx + 1]) {
    const n = Number(args[limitIdx + 1]);
    if (Number.isFinite(n) && n >= 0) limit = Math.floor(n);
  }
  return { dryRun, skipLlm, limit };
}

function isSyntheticEnrich(rel) {
  return (
    typeof rel.id === 'string' &&
    rel.id.startsWith('rel-graph-enrich-') &&
    SYNTHETIC_ENRICH_RE.test(rel.context || '')
  );
}

function isAiCandidate(rel) {
  if (typeof rel.id !== 'string') return false;
  if (
    rel.id.startsWith('rel-ai-exp-') ||
    rel.id.startsWith('rel-exp-') ||
    rel.id.startsWith('rel-ai-cand-')
  ) {
    return true;
  }
  return typeof rel.context === 'string' && rel.context.includes('[conferência de IA]');
}

async function loadCheckpoint() {
  if (!existsSync(CHECKPOINT_PATH)) return {};
  try {
    return JSON.parse(await readFile(CHECKPOINT_PATH, 'utf8'));
  } catch {
    return {};
  }
}

async function saveCheckpoint(data) {
  await mkdir(dirname(CHECKPOINT_PATH), { recursive: true });
  await writeFile(CHECKPOINT_PATH, JSON.stringify(data, null, 2), 'utf8');
}

async function auditWithOllama(rel, fromEntity, toEntity) {
  const fromLabel = fromEntity ? `${fromEntity.title} (${fromEntity.kind})` : rel.fromEntityId;
  const toLabel = toEntity ? `${toEntity.title} (${toEntity.kind})` : rel.toEntityId;

  const prompt = [
    'Você é um auditor historiográfico rigoroso de um grafo de conhecimento político e histórico.',
    'Avalie se a relação abaixo é historicamente coerente, específica e sustentada pelo contexto informado.',
    'Reprove (valid: false) se for associação vaga, anacrônica, acidental, sem nexo causal/histórico real ou se o contexto não justificar a ligação entre as duas entidades.',
    'Responda APENAS com JSON válido:',
    '{"valid": true|false, "reason": "<frase curta em português>"}',
    '',
    `Origem: ${fromLabel}`,
    `Relação (${rel.type}): ${rel.label}`,
    `Alvo: ${toLabel}`,
    `Contexto: ${rel.context || '(sem contexto)'}`,
  ].join('\n');

  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      model: MODEL,
      prompt,
      format: 'json',
      stream: false,
      options: { temperature: 0, num_predict: 120 },
    }),
  });
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
  const payload = await response.json();
  const parsed = JSON.parse(payload.response);
  if (
    typeof parsed.valid !== 'boolean' ||
    typeof parsed.reason !== 'string' ||
    !parsed.reason.trim()
  ) {
    throw new Error('Ollama devolveu um parecer incompleto');
  }
  return {
    valid: parsed.valid,
    reason: parsed.reason.trim(),
  };
}

async function main() {
  const { dryRun, skipLlm, limit } = parseArgs();
  const sourceDir = resolve('content/knowledge');
  const graph = await readSourceGraph(sourceDir);

  const entityById = new Map();
  const degree = new Map();
  let totalBefore = 0;
  for (const atlas of graph.atlases) {
    for (const entity of atlas.entities) entityById.set(entity.id, entity);
    totalBefore += atlas.relations.length;
    for (const rel of atlas.relations) {
      degree.set(rel.fromEntityId, (degree.get(rel.fromEntityId) ?? 0) + 1);
      degree.set(rel.toEntityId, (degree.get(rel.toEntityId) ?? 0) + 1);
    }
  }

  const removeIfConnected = (rel) => {
    const fromDegree = degree.get(rel.fromEntityId) ?? 0;
    const toDegree = degree.get(rel.toEntityId) ?? 0;
    if (fromDegree <= 1 || toDegree <= 1) return false;
    degree.set(rel.fromEntityId, fromDegree - 1);
    degree.set(rel.toEntityId, toDegree - 1);
    return true;
  };

  let removedSynthetic = 0;
  const aiCandidates = [];

  for (const atlas of graph.atlases) {
    const kept = [];
    for (const rel of atlas.relations) {
      if (isSyntheticEnrich(rel) && removeIfConnected(rel)) {
        removedSynthetic++;
        continue;
      }
      kept.push(rel);
      if (isAiCandidate(rel)) {
        aiCandidates.push({ atlasId: atlas.id, rel });
      }
    }
    atlas.relations = kept;
  }

  const checkpoint = await loadCheckpoint();
  let auditedNow = 0;
  let removedByLlm = 0;
  const rejectedSamples = [];

  if (!skipLlm && limit > 0) {
    for (const { rel } of aiCandidates) {
      if (auditedNow >= limit) break;
      if (typeof checkpoint[rel.id]?.valid === 'boolean' && checkpoint[rel.id].reason?.trim())
        continue;

      const fromEntity = entityById.get(rel.fromEntityId);
      const toEntity = entityById.get(rel.toEntityId);
      const result = await auditWithOllama(rel, fromEntity, toEntity);
      checkpoint[rel.id] = result;
      auditedNow++;

      if (auditedNow % 20 === 0) {
        await saveCheckpoint(checkpoint);
      }
    }
    await saveCheckpoint(checkpoint);
  }

  for (const atlas of graph.atlases) {
    const kept = [];
    for (const rel of atlas.relations) {
      const verdict = checkpoint[rel.id];
      if (isAiCandidate(rel) && verdict?.valid === false && removeIfConnected(rel)) {
        removedByLlm++;
        if (rejectedSamples.length < 30) {
          rejectedSamples.push({
            id: rel.id,
            from: entityById.get(rel.fromEntityId)?.title || rel.fromEntityId,
            label: rel.label,
            to: entityById.get(rel.toEntityId)?.title || rel.toEntityId,
            reason: verdict.reason,
          });
        }
        continue;
      }
      kept.push(rel);
    }
    atlas.relations = kept;
  }

  let totalAfter = 0;
  for (const atlas of graph.atlases) totalAfter += atlas.relations.length;

  if (!dryRun) {
    await writeSourceGraph(graph, { directory: sourceDir });
  }

  const pendingLlm = aiCandidates.filter(({ rel }) => !checkpoint[rel.id]).length;
  const report = {
    timestamp: new Date().toISOString(),
    dryRun,
    model: MODEL,
    totalBefore,
    removedSynthetic,
    aiCandidatesTotal: aiCandidates.length,
    auditedInCheckpoint: Object.keys(checkpoint).length,
    auditedNow,
    removedByLlm,
    pendingLlm,
    totalAfter,
    rejectedSamples,
  };

  await mkdir(dirname(REPORT_PATH), { recursive: true });
  await writeFile(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
