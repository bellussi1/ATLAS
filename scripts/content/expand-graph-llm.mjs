#!/usr/bin/env node
/**
 * Expande ligações no grafo canônico (`content/knowledge/`) a partir de afirmações já citadas
 * que mencionam literalmente outra entidade do grafo sem aresta existente.
 * Cada par candidato passa por verificação profunda com LLM local (Ollama) antes da promoção.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { readSourceGraph, writeSourceGraph } from './source-graph.mjs';

const MODEL = process.env.ATLAS_OLLAMA_MODEL || 'gemma2:9b-instruct-q4_K_M';
const OLLAMA_URL = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

const RELATION_LABELS = {
  'documented-association': ['associação documentada com', 'associado a'],
  influence: ['influenciou', 'recebeu influência de'],
  influenced: ['influenciou', 'foi influenciado por'],
  influenced_by: ['foi influenciado por', 'influenciou'],
  associated_with: ['associado a', 'associado a'],
  reacted_against: ['criticou / reagiu contra', 'foi criticado por'],
  developed_into: ['desenvolveu-se em', 'originou-se de'],
  participated_in: ['participou de', 'teve participação de'],
  wrote: ['escreveu', 'escrito por'],
  authored: ['foi autor de', 'teve autoria de'],
  'causal-claim': ['contribuiu para', 'decorreu de'],
  event_influenced_ideology: ['influenciou a ideologia', 'foi influenciada por'],
};

const VALID_TYPES = new Set(Object.keys(RELATION_LABELS));

function parseLimit() {
  const idx = process.argv.indexOf('--limit');
  if (idx >= 0 && process.argv[idx + 1]) {
    const n = Number(process.argv[idx + 1]);
    if (Number.isFinite(n) && n > 0) return Math.floor(n);
  }
  return 200;
}

function parseFocus() {
  const idx = process.argv.indexOf('--focus');
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1].toLowerCase() : null;
}

function parseCandidatesPath() {
  const idx = process.argv.indexOf('--candidates');
  return idx >= 0 && process.argv[idx + 1] ? resolve(process.argv[idx + 1]) : null;
}

const BRAZIL_RE =
  /\b(brasil|brasileir[ao]s?|vargas|getúlio|goulart|jango|brizola|juscelino|kubitschek|lula|bolsonaro|fhc|fernando henrique|tancredo|sarney|itamar|dilma|temer|collor|dutra|janio|jânio|quadros|costa e silva|médici|geisel|figueiredo|castelo branco|pedro i|dom pedro|tiradentes|prestes|marighella|darcy ribeiro|celso furtado|raymundo faoro|caio prado|sérgio buarque|gilberto freyre|florestan|ptb|pdt|mdb|pmdb|psdb|pcb|pcdob|udn|psd|arena|pl|psol|integralism[oa]|tenentism[oa]|coronelism[oa]|trabalhism[oa]|estado novo|república velha|nova república|ditadura militar|golpe de 1964|diretas já|plano real|constituição de 1988|constituição de 1934|constituição de 1946|clt|petrobras|bndes|eletrobras|brasília|rio de janeiro|são paulo|minas gerais|bahia|pernambuco|rio grande do sul|paraná|ceará|amazônia|nordeste|sudeste|inconfidência|abolição|escravidão no brasil|proclamação da república|independência do brasil|revolução de 1930|revolução de 1932|guerra do paraguai|canudos|contestado|impeachment|lava jato|mensalão|reformas de base)\b/i;

function isBrazilEntity(entity) {
  const hay = `${entity.id} ${entity.title} ${entity.summary ?? ''} ${entity.countryId ?? ''}`;
  return BRAZIL_RE.test(hay);
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function verifyWithOllama(pair) {
  const prompt = [
    'Você é um verificador editorial de relações históricas e políticas.',
    'Avalie se a passagem citada abaixo sustenta uma relação real, específica e não acidental entre Origem e Alvo.',
    'Rejeite (sustenta: false) se for apenas menção geográfica incidental ou homonímia.',
    'Responda APENAS com JSON válido:',
    '{"sustenta": true|false, "type": "<tipo>", "reverse_direction": true|false, "reason": "<frase curta em português>"}',
    `Tipos válidos: ${[...VALID_TYPES].join(', ')}.`,
    '',
    `Origem (${pair.from.kind}): ${pair.from.title}`,
    `Alvo (${pair.to.kind}): ${pair.to.title}`,
    `Passagem citada: "${pair.claim.text}"`,
  ].join('\n');

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(`${OLLAMA_URL}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(60000),
        body: JSON.stringify({
          model: MODEL,
          prompt,
          format: 'json',
          stream: false,
          options: { temperature: 0, num_predict: 180 },
        }),
      });
      if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
      const payload = await response.json();
      const parsed = JSON.parse(payload.response);
      if (
        typeof parsed.sustenta !== 'boolean' ||
        typeof parsed.reverse_direction !== 'boolean' ||
        typeof parsed.reason !== 'string' ||
        !parsed.reason.trim()
      ) {
        throw new Error('Ollama devolveu um parecer incompleto');
      }
      let type = VALID_TYPES.has(parsed.type) ? parsed.type : 'documented-association';
      const reverse = parsed.reverse_direction;
      const effectiveFrom = reverse ? pair.to : pair.from;
      const effectiveTo = reverse ? pair.from : pair.to;
      if (
        (type === 'wrote' || type === 'authored') &&
        !(effectiveFrom.kind === 'person' && effectiveTo.kind === 'work')
      ) {
        type = 'documented-association';
      }
      return {
        sustenta: parsed.sustenta,
        type,
        reverse_direction: reverse,
        reason: parsed.reason.trim(),
      };
    } catch (err) {
      if (attempt === 2) throw err;
    }
  }
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const limit = parseLimit();
  const focus = parseFocus();
  const candidatesPath = parseCandidatesPath();
  const brazilOnly = focus === 'brazil' || focus === 'brasil';
  const graph = await readSourceGraph(resolve('content/knowledge'));

  const atlasById = new Map(graph.atlases.map((a) => [a.id, a]));
  const entityById = new Map();
  const degree = new Map();
  const existingPairs = new Set();
  const citationById = new Map();
  const claimsByEntity = new Map();

  for (const atlas of graph.atlases) {
    for (const entity of atlas.entities) {
      entityById.set(entity.id, entity);
      if (!degree.has(entity.id)) degree.set(entity.id, 0);
    }
    for (const citation of atlas.citations) citationById.set(citation.id, citation);
    for (const claim of atlas.claims) {
      if (!claim.citationIds?.length) continue;
      const list = claimsByEntity.get(claim.entityId) ?? [];
      list.push(claim);
      claimsByEntity.set(claim.entityId, list);
    }
    for (const rel of atlas.relations) {
      degree.set(rel.fromEntityId, (degree.get(rel.fromEntityId) ?? 0) + 1);
      degree.set(rel.toEntityId, (degree.get(rel.toEntityId) ?? 0) + 1);
      existingPairs.add(`${rel.fromEntityId}|${rel.toEntityId}`);
      existingPairs.add(`${rel.toEntityId}|${rel.fromEntityId}`);
    }
  }

  const candidates = [];
  const seenPair = new Set();

  if (candidatesPath) {
    const raw = JSON.parse(await readFile(candidatesPath, 'utf8'));
    for (const item of raw.candidates ?? []) {
      const from = entityById.get(item.from?.id);
      const to = entityById.get(item.to?.id);
      const atlas = atlasById.get(item.atlasId);
      if (!from || !to || !atlas || from.id === to.id) continue;
      const key = from.id < to.id ? `${from.id}|${to.id}` : `${to.id}|${from.id}`;
      if (existingPairs.has(`${from.id}|${to.id}`) || seenPair.has(key)) continue;

      const fromClaims = claimsByEntity.get(from.id) ?? [];
      const toClaims = claimsByEntity.get(to.id) ?? [];
      const primaryClaim = fromClaims[0] ?? toClaims[0];
      if (!primaryClaim) continue;
      const evidenceIds = [
        ...new Set(
          [...fromClaims.slice(0, 2), ...toClaims.slice(0, 2)]
            .flatMap((c) => c.citationIds ?? [])
            .map((cid) => citationById.get(cid)?.evidenceId)
            .filter(Boolean),
        ),
      ];
      if (!evidenceIds.length) continue;

      seenPair.add(key);
      const excerpt = [
        ...fromClaims.slice(0, 2).map((c) => `[${from.title}] ${c.text}`),
        ...toClaims.slice(0, 2).map((c) => `[${to.title}] ${c.text}`),
      ].join(' | ');
      candidates.push({
        score: -(item.priority ?? item.similarity ?? 0),
        atlas,
        from,
        to,
        claim: { id: primaryClaim.id, text: excerpt.slice(0, 900) },
        evidenceIds: evidenceIds.slice(0, 2),
      });
    }
  } else {
    const targets = [...entityById.values()]
      .filter((e) => e.title.length >= (brazilOnly ? 4 : 6) && (brazilOnly || e.kind !== 'place'))
      .map((e) => ({
        entity: e,
        regex: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(e.title)}(?![\\p{L}\\p{N}])`, 'iu'),
      }));

    const priorityAtlases = new Set([
      'atlas-nazismo',
      'atlas-trabalhismo',
      'atlas-stalinismo',
      'atlas-social-democracia',
      'atlas-anarquismo',
      'atlas-marxismo',
      'atlas-liberalism',
    ]);

    for (const atlas of graph.atlases) {
      if (atlas.id === 'atlas-methodology') continue;
      for (const claim of atlas.claims) {
        const from = entityById.get(claim.entityId);
        if (!from || !claim.citationIds?.length) continue;
        const evidenceIds = [
          ...new Set(
            claim.citationIds.map((cid) => citationById.get(cid)?.evidenceId).filter(Boolean),
          ),
        ];
        if (!evidenceIds.length) continue;

        for (const { entity: to, regex } of targets) {
          if (to.id === from.id) continue;
          if (
            brazilOnly &&
            !(
              atlas.id === 'atlas-trabalhismo' ||
              isBrazilEntity(from) ||
              isBrazilEntity(to) ||
              BRAZIL_RE.test(claim.text)
            )
          ) {
            continue;
          }
          const key = from.id < to.id ? `${from.id}|${to.id}` : `${to.id}|${from.id}`;
          if (existingPairs.has(`${from.id}|${to.id}`) || seenPair.has(key)) continue;
          if (!regex.test(claim.text)) continue;

          seenPair.add(key);
          const minDeg = Math.min(degree.get(from.id) ?? 0, degree.get(to.id) ?? 0);
          const boost = priorityAtlases.has(atlas.id) ? -10 : 0;
          candidates.push({
            score: minDeg + boost,
            atlas,
            from,
            to,
            claim,
            evidenceIds: evidenceIds.slice(0, 2),
          });
        }
      }
    }
  }

  candidates.sort((a, b) => a.score - b.score);
  const batch = candidates.slice(0, limit);

  let promoted = 0;
  let rejected = 0;
  const audit = [];

  for (let i = 0; i < batch.length; i += 1) {
    const pair = batch[i];
    const verdict = await verifyWithOllama(pair);
    if (!verdict.sustenta) {
      rejected += 1;
      audit.push({
        from: pair.from.id,
        to: pair.to.id,
        claimId: pair.claim.id,
        status: 'rejected_llm',
        ...verdict,
      });
      continue;
    }

    const fromId = verdict.reverse_direction ? pair.to.id : pair.from.id;
    const toId = verdict.reverse_direction ? pair.from.id : pair.to.id;
    const [label, reverseLabel] = RELATION_LABELS[verdict.type];
    const pairHash = createHash('sha1').update(`${fromId}|${toId}`).digest('hex').slice(0, 6);
    const relId = `rel-ai-exp-${pair.from.id.slice(0, 20)}-${pair.to.id.slice(0, 20)}-${pairHash}`
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '');

    const relation = {
      id: relId,
      fromEntityId: fromId,
      toEntityId: toId,
      type: verdict.type,
      label,
      reverseLabel,
      context: `[conferência de IA] ${pair.claim.text}`,
      temporalExtent: null,
      uncertainty: 'low',
      evidenceIds: pair.evidenceIds,
      editorialStatus: 'pending',
    };

    if (!dryRun) {
      pair.atlas.relations.push(relation);
    }
    promoted += 1;
    audit.push({
      relationId: relId,
      atlas: pair.atlas.id,
      from: fromId,
      to: toId,
      claimId: pair.claim.id,
      status: 'promoted',
      ...verdict,
    });
  }

  if (!dryRun && promoted > 0) {
    await writeSourceGraph(graph, { directory: resolve('content/knowledge') });
  }

  const outName = brazilOnly ? 'expand_graph_llm_brazil.json' : 'expand_graph_llm.json';
  const outputDirectory = resolve(dryRun ? 'generated' : 'experiments/rag/eval/runs');
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(
    join(outputDirectory, outName),
    `${JSON.stringify(
      {
        generated_at: new Date().toISOString(),
        model: MODEL,
        dry_run: dryRun,
        total_unlinked_candidates: candidates.length,
        evaluated: batch.length,
        promoted,
        rejected,
        results: audit,
      },
      null,
      2,
    )}\n`,
  );

  console.log(
    JSON.stringify(
      {
        total_unlinked_candidates: candidates.length,
        evaluated: batch.length,
        promoted,
        rejected,
      },
      null,
      2,
    ),
  );
}

await main();
