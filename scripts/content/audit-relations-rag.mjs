#!/usr/bin/env node
/**
 * Auditoria completa de relações do grafo canônico (`content/knowledge/`) usando
 * embeddings locais (nomic-embed-text) + RAG de afirmações/contexto + LLM local (Ollama).
 *
 * Uso:
 *   node scripts/content/audit-relations-rag.mjs --limit 100
 *   node scripts/content/audit-relations-rag.mjs --all --limit 500
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import { readSourceGraph, writeSourceGraph } from './source-graph.mjs';

const OLLAMA_URL = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const EMBED_MODEL = process.env.ATLAS_EMBED_MODEL || 'nomic-embed-text';
const LLM_MODEL = process.env.ATLAS_OLLAMA_MODEL || 'gemma2:9b-instruct-q4_K_M';

const EMBED_CACHE_PATH = resolve('generated/entity-embeddings.json');
const CHECKPOINT_PATH = resolve('generated/rag-audit-checkpoint.json');
const REPORT_PATH = resolve('generated/rag-audit-report.json');
const MISSING_PATH = resolve('generated/missing-relations-candidates.json');

function parseArgs() {
  const args = process.argv.slice(2);
  const dryRun = !args.includes('--apply') || args.includes('--dry-run');
  const all = args.includes('--all');
  let limit = 100;
  const limitIdx = args.indexOf('--limit');
  if (limitIdx >= 0 && args[limitIdx + 1]) {
    const n = Number(args[limitIdx + 1]);
    if (Number.isFinite(n) && n >= 0) limit = Math.floor(n);
  }
  let threshold = 0.55;
  const threshIdx = args.indexOf('--threshold');
  if (threshIdx >= 0 && args[threshIdx + 1]) {
    const t = Number(args[threshIdx + 1]);
    if (Number.isFinite(t) && t >= 0 && t <= 1) threshold = t;
  }
  return { dryRun, all, limit, threshold };
}

function cosine(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 0 ? dot / denom : 0;
}

async function embedBatch(texts) {
  const res = await fetch(`${OLLAMA_URL}/api/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({ model: EMBED_MODEL, input: texts }),
  });
  if (!res.ok) throw new Error(`Ollama embed HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.embeddings;
}

async function loadJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return fallback;
  }
}

async function saveJson(path, data) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(data, null, 2), 'utf8');
}

function buildEntityText(entity, claims) {
  const parts = [`${entity.title} (${entity.kind})`];
  if (entity.summary) parts.push(entity.summary);
  for (const c of claims.slice(0, 6)) {
    if (c.text) parts.push(c.text);
  }
  return parts.join('\n').slice(0, 1800);
}

function retrieveRagPassages(fromEntity, toEntity, fromClaims, toClaims) {
  const passages = [];
  const toTitle = toEntity?.title?.toLowerCase() || '';
  const fromTitle = fromEntity?.title?.toLowerCase() || '';

  for (const c of fromClaims) {
    if (toTitle && c.text?.toLowerCase().includes(toTitle)) {
      passages.push(`[${fromEntity.title}] ${c.text}`);
    }
  }
  for (const c of toClaims) {
    if (fromTitle && c.text?.toLowerCase().includes(fromTitle)) {
      passages.push(`[${toEntity.title}] ${c.text}`);
    }
  }
  const hasCrossMention = passages.length > 0;
  if (!hasCrossMention) {
    for (const c of fromClaims.slice(0, 2)) passages.push(`[${fromEntity?.title}] ${c.text}`);
    for (const c of toClaims.slice(0, 2)) passages.push(`[${toEntity?.title}] ${c.text}`);
  }
  return { passages: passages.slice(0, 5), hasCrossMention };
}

async function auditWithRagLlm(rel, fromEntity, toEntity, sim, passages) {
  const prompt = [
    'Você é um auditor historiográfico rigoroso.',
    'Avalie se a relação abaixo entre Origem e Alvo é historicamente coerente e sustentada pelo contexto e pelas passagens recuperadas (RAG).',
    'Reprove (valid: false) se for associação vaga, anacrônica, acidental ou sem nexo histórico real.',
    'Responda APENAS com JSON válido:',
    '{"valid": true|false, "reason": "<frase curta em português>"}',
    '',
    `Origem: ${fromEntity?.title || rel.fromEntityId} (${fromEntity?.kind || '?'})`,
    `Relação (${rel.type}): ${rel.label}`,
    `Alvo: ${toEntity?.title || rel.toEntityId} (${toEntity?.kind || '?'})`,
    `Similaridade semântica (embedding): ${sim.toFixed(3)}`,
    `Contexto da relação: ${rel.context || '(sem contexto)'}`,
    'Passagens recuperadas (RAG):',
    ...(passages.length ? passages : ['(nenhuma passagem cruzada encontrada)']),
  ].join('\n');

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${OLLAMA_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(60000),
        body: JSON.stringify({
          model: LLM_MODEL,
          prompt,
          format: 'json',
          stream: false,
          options: { temperature: 0, num_predict: 120 },
        }),
      });
      if (!res.ok) throw new Error(`Ollama generate HTTP ${res.status}`);
      const payload = await res.json();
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
        similarity: Number(sim.toFixed(4)),
      };
    } catch (err) {
      if (attempt === 2) {
        throw err;
      }
    }
  }
}

async function main() {
  const { dryRun, all, limit, threshold } = parseArgs();
  const sourceDir = resolve('content/knowledge');
  const graph = await readSourceGraph(sourceDir);

  const entityById = new Map();
  const claimsByEntity = new Map();
  const allRelations = [];
  const existingPairs = new Set();

  for (const atlas of graph.atlases) {
    for (const entity of atlas.entities) {
      entityById.set(entity.id, entity);
      claimsByEntity.set(entity.id, []);
    }
  }
  for (const atlas of graph.atlases) {
    for (const c of atlas.claims) {
      const list = claimsByEntity.get(c.entityId);
      if (list) list.push(c);
    }
    for (const r of atlas.relations) {
      allRelations.push(r);
      existingPairs.add(`${r.fromEntityId}::${r.toEntityId}`);
      existingPairs.add(`${r.toEntityId}::${r.fromEntityId}`);
    }
  }

  // Etapa 1: Embeddings locais de todas as entidades
  const embedCache = await loadJson(EMBED_CACHE_PATH, {});
  const missingEntities = [...entityById.values()].filter((e) => !Array.isArray(embedCache[e.id]));
  const BATCH = 32;
  for (let i = 0; i < missingEntities.length; i += BATCH) {
    const batch = missingEntities.slice(i, i + BATCH);
    const texts = batch.map((e) => buildEntityText(e, claimsByEntity.get(e.id) || []));
    const vecs = await embedBatch(texts);
    batch.forEach((e, idx) => {
      embedCache[e.id] = vecs[idx];
    });
    if ((i / BATCH) % 5 === 0) await saveJson(EMBED_CACHE_PATH, embedCache);
  }
  if (missingEntities.length > 0) await saveJson(EMBED_CACHE_PATH, embedCache);

  // Etapa 2: Pontuar 100% das relações com cosseno + menção cruzada
  const scored = allRelations.map((rel) => {
    const fromE = entityById.get(rel.fromEntityId);
    const toE = entityById.get(rel.toEntityId);
    const sim = cosine(embedCache[rel.fromEntityId], embedCache[rel.toEntityId]);
    const fromClaims = claimsByEntity.get(rel.fromEntityId) || [];
    const toClaims = claimsByEntity.get(rel.toEntityId) || [];
    const { passages, hasCrossMention } = retrieveRagPassages(fromE, toE, fromClaims, toClaims);
    return { rel, fromE, toE, sim, passages, hasCrossMention };
  });

  const suspects = scored
    .filter((item) => all || item.sim < threshold || !item.hasCrossMention)
    .sort((a, b) => a.sim - b.sim);

  const checkpoint = await loadJson(CHECKPOINT_PATH, {});
  let auditedNow = 0;
  for (const item of suspects) {
    if (auditedNow >= limit) break;
    const cached = checkpoint[item.rel.id];
    if (
      typeof cached?.valid === 'boolean' &&
      cached.reason?.trim() &&
      !cached.reason.startsWith('skip-on-error:')
    )
      continue;
    checkpoint[item.rel.id] = await auditWithRagLlm(
      item.rel,
      item.fromE,
      item.toE,
      item.sim,
      item.passages,
    );
    auditedNow++;
    if (auditedNow % 20 === 0) await saveJson(CHECKPOINT_PATH, checkpoint);
  }
  await saveJson(CHECKPOINT_PATH, checkpoint);

  // Aplicar remoções respeitando invariante I10 (sem nós órfãos)
  const degree = new Map();
  for (const atlas of graph.atlases) {
    for (const rel of atlas.relations) {
      degree.set(rel.fromEntityId, (degree.get(rel.fromEntityId) || 0) + 1);
      degree.set(rel.toEntityId, (degree.get(rel.toEntityId) || 0) + 1);
    }
  }

  let removedByRagLlm = 0;
  const rejectedSamples = [];
  for (const atlas of graph.atlases) {
    const kept = [];
    for (const rel of atlas.relations) {
      const verdict = checkpoint[rel.id];
      const canRemove =
        (degree.get(rel.fromEntityId) || 0) > 1 && (degree.get(rel.toEntityId) || 0) > 1;
      if (verdict && verdict.valid === false && canRemove) {
        degree.set(rel.fromEntityId, (degree.get(rel.fromEntityId) || 1) - 1);
        degree.set(rel.toEntityId, (degree.get(rel.toEntityId) || 1) - 1);
        removedByRagLlm++;
        if (rejectedSamples.length < 25) {
          rejectedSamples.push({
            id: rel.id,
            from: entityById.get(rel.fromEntityId)?.title || rel.fromEntityId,
            label: rel.label,
            to: entityById.get(rel.toEntityId)?.title || rel.toEntityId,
            similarity: verdict.similarity,
            reason: verdict.reason,
          });
        }
        continue;
      }
      kept.push(rel);
    }
    if (!dryRun) atlas.relations = kept;
  }

  if (!dryRun && removedByRagLlm > 0) {
    await writeSourceGraph(graph, { directory: sourceDir });
  }

  // Candidatos faltantes de alta similaridade + menção direta nas claims
  const missingCandidates = [];
  const entitiesList = [...entityById.values()];
  for (const fromE of entitiesList) {
    const fromClaims = claimsByEntity.get(fromE.id) || [];
    if (!fromClaims.length) continue;
    const joinedText = fromClaims
      .map((c) => c.text || '')
      .join('\n')
      .toLowerCase();
    for (const toE of entitiesList) {
      if (fromE.id === toE.id) continue;
      if (existingPairs.has(`${fromE.id}::${toE.id}`)) continue;
      if (!toE.title || toE.title.length < 4) continue;
      if (!joinedText.includes(toE.title.toLowerCase())) continue;
      const sim = cosine(embedCache[fromE.id], embedCache[toE.id]);
      if (sim >= 0.62) {
        missingCandidates.push({
          fromId: fromE.id,
          fromTitle: fromE.title,
          toId: toE.id,
          toTitle: toE.title,
          similarity: Number(sim.toFixed(4)),
        });
      }
    }
  }
  missingCandidates.sort((a, b) => b.similarity - a.similarity);
  await saveJson(MISSING_PATH, missingCandidates.slice(0, 300));

  const report = {
    timestamp: new Date().toISOString(),
    dryRun,
    embedModel: EMBED_MODEL,
    llmModel: LLM_MODEL,
    entitiesEmbedded: Object.keys(embedCache).length,
    relationsScored: scored.length,
    suspectsCount: suspects.length,
    auditedInCheckpoint: Object.keys(checkpoint).length,
    auditedNow,
    removedByRagLlm,
    missingCandidatesTop300: Math.min(300, missingCandidates.length),
    rejectedSamples,
  };
  await saveJson(REPORT_PATH, report);
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
