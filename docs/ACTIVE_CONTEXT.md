Status: atual
Última verificação: 23/11/2026

# Contexto vivo do ATLAS

Handoff enxuto entre sessões (regra: manter ≤ 5 KB). Histórico completo de 18/11 a 22/11 arquivado em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md). Para métricas de divulgação, ler [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` (fila local à frente de `origin/develop`, sem `git push`) · origem canônica `https://atlas.bellussi.dev` (Cloudflare Pages `atlas-bellussi`, Direct Upload via `master`; analytics em Cloudflare Web Analytics, sem GoatCounter).
- **Versão publicada (`v0.9.0`):** PR #122 mergeado em `master` (`90bcbaf`), tag `v0.9.0`, `deploy-pages` verde e `infra:doctor` (`5/5 ok`). Release R2 `b8d6d420080f31a2fde8f1bb42068690a9d62e8101ba57d8dd711564fa2f2030`: `24` coleções, `15` `readingPackages`, `1.078` imagens espelhadas; `1.318` entidades (`927` verbetes), `12.146` afirmações, `1.482` fontes, `3.138` relações, `14` leituras publicadas (`168` capítulos), `21` itinerários, `1.413` rotas prerenderizadas (`1.385` no sitemap), `140` territórios / `271` conexões em `/mapa/`.
- **Fila local em `develop` (pós-`v0.9.0`, sem push/release):**
  - `d96d86a` / `dbb2854` / `1a83e0e` / `a7610ed`: padronização de changelog e GitHub Releases (`v0.8.0`/`v0.9.0` atualizadas); `#120` fechada (CLS `0` em `/grafos`); `#117` prefixo `/` em chunks/estilos (`bundle-assets.mjs`); `#3` fechada (receitas declarativas em `/verbete/:slug`, `535/535` unit, `35/35` E2E/axe).
  - `3a8427c` (`#116`) + limpeza R2 (23/11): `verifyCaptures` pula `retired.json`; executados `raw-prune --orphans --apply` (`25.604` órfãos / `4.434,9 MB` removidos), `prune-releases --keep 4 --apply` (`353` objetos / `252,5 MB` removidos) e gzip em `atlas-drafts` (`13,3 MB -> 3,04 MiB`); criado `infra:r2-budget` + trava de cota (`9,0 GB`) e otimização de `HEAD` em `publish-raw`/`publish-r2`. Total R2 atual: **1,077 GB (10,8% de 10 GB)** (`atlas-public`: `1,074 GB`, `atlas-drafts`: `3,04 MiB`).
  - `9f94139` (`#117`): `raw-delivery.wrangler.toml`, script `infra:raw-worker` e testes de `[observability]` (`0.25` / `0.1`).
  - `abb6801` (`#117`): cache do HTML medido em produção (`max-age=0, must-revalidate`; bundles `immutable`); `_headers` não alterado (merge de regras da Pages), limite documentado em `PRODUCAO.md`; origem dos 404 de chunks stale segue em aberto (precisa de URL/data/headers da resposta).
  - `a5ad7ff`: zera avisos do Biome (`0` warnings) e atualiza `$schema` para 2.6.8; `lint`, `typecheck`, `test:content` `252/252` e `npm test` `535/535` (1ª rodada teve 2 timeouts de 5 s, passaram isolados).
  - `cd1a033` / `0cad943` (`#119`): guarda de `place` + prioridade por tipo em `enrich-dates-llm.mjs`; lotes Ollama (`+74` datas; `+16` relações `pending` `[conferência de IA]`).
  - `7a5ad18` (`#10`): coordenadas verificadas com fonte e data obrigatórias em `content-schema.ts`, `world-map`, `/verbete/:slug` e coleções (`538/538` unit, `252/252` `test:content`).
  - `12fbafb` (Onda 0 / `#119`): predicados `authored`/`influence` zerados (`15/1 -> 0/0`), `6` pares de `deduplicacao-entidades.json` triados (`ok: null`), `+16` fontes não-Wikimedia (`23 -> 39`), `+14` claims e `+7` relações (`3150` totais, `140` nós grau 0); `editorial-auditor` `APROVADO`, `538/538` unit.
- **Controle de releases por feature (prontas em `develop`, sem `git push`/`content:publish`):**
  - `v0.10.0` (Minor — `#10`): coordenadas verificadas com fonte/data (`7a5ad18`).
  - `v0.10.1` (Patch — Onda 0 / `#119`): saneamento de predicados e lote piloto de fontes primárias (`12fbafb`).
- **Automação local:** `atlas-enrich-daily.ps1` (`09:30`); Ollama local ativo (`gemma2:9b-instruct-q4_K_M`, `qwen3:8b-q4_K_M`).

## Pendências abertas (`16` issues)

1. **Infra & aprovação humana (`#117`, `#83`):** redeploy dos Workers com `[observability]` (`infra:content-worker` + `infra:raw-worker`) e `1a83e0e` em produção (`#117`); cópia segura de `~/.atlas/r2.env` e revisão `#83`.
2. **Revisão humana & QA (`#9`, `#13`, `#95`, `#94`, `#93`, `#92`, `#31`, `#32`):** triar rascunhos `ok: null` em `experiments/rag/eval/queues/` (`18` entidades, `57` relações-embedding [`9` com relação], `2` claims); marcar `30` rótulos em `questions.jsonl` (`#95`); revisar fontes (`#9`), `trabalhismo-e-estado-social` (`#92`), `20` imagens (`#94`), edições BR (`#32`), leitor de tela (`#13`), INP/zoom 200% (`#31`) e `/grafos` em Android real (`#93`).
3. **Produto & conteúdo (`#119`, `#10`, `#33`, `#8`, `#6`):** continuar enriquecimento (`#119`), coordenadas de lugares (`#10`), crop/lightbox mobile (`#33`), dossiê Conservadorismo (`#6`), marxismo/liberalismo na AL (`#8`) e promover leituras em rascunho.

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Índice de docs: [`README.md`](README.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
- Produção: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
