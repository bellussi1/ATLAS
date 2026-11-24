Status: atual
Última verificação: 23/11/2026

# Contexto vivo do ATLAS

Handoff enxuto entre sessões (regra: manter ≤ 5 KB). Histórico completo de 18/11 a 22/11 arquivado em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md). Para métricas de divulgação, ler [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` (fila local à frente de `origin/develop`, sem `git push`) · origem canônica `https://atlas.bellussi.dev` (Cloudflare Pages `atlas-bellussi`, Direct Upload via `master`; analytics em Cloudflare Web Analytics, sem GoatCounter).
- **Versão publicada (`v0.9.0`):** PR #122 mergeado em `master` (`90bcbaf`), tag `v0.9.0`, `deploy-pages` verde e `infra:doctor` (`5/5 ok`). Release R2 `b8d6d420080f31a2fde8f1bb42068690a9d62e8101ba57d8dd711564fa2f2030`: `24` coleções, `15` `readingPackages`, `1.078` imagens espelhadas; `1.318` entidades (`927` verbetes), `12.146` afirmações, `1.482` fontes, `3.138` relações, `14` leituras publicadas (`168` capítulos), `21` itinerários, `1.413` rotas prerenderizadas (`1.385` no sitemap), `140` territórios / `271` conexões em `/mapa/`.
- **Fila local em `develop` (pós-`v0.9.0`, sem push/release):**
  - `d96d86a`..`a7610ed`, `9f94139`, `abb6801`, `a5ad7ff`: padronização de changelog/Releases (`v0.8.0`/`v0.9.0`), `#120` (CLS `0` em `/grafos`), `#3` (receitas `/verbete/:slug`), `#117` (`raw-delivery.wrangler.toml`, `[observability]`, cache HTML medido; 404 stale segue em aberto) e Biome `0` warnings.
  - `3a8427c` / `ed460e1` (`#116`): `raw-prune` (`4.434,9 MB`), `prune-releases` (`252,5 MB`), gzip `atlas-drafts` e `infra:r2-budget` (R2 atual: **1,077 GB / 10,8%**); `.husky/pre-commit` limitado a arquivos *staged*.
  - `7a5ad18` (`#10`): coordenadas verificadas com fonte/data obrigatórias (`content-schema.ts`, `world-map`, `/verbete/:slug`).
  - `12fbafb` (Onda 0 / `#119`): predicados `authored`/`influence` zerados (`15/1 -> 0/0`), `6` pares de `deduplicacao-entidades.json` triados (`ok: null`), `+16` fontes não-Wikimedia (`23 -> 39`), `+7` relações (`3150`).
  - `8998c60` (Header): dropdown de idioma com bandeira (`PT`/`EN`), `aria-expanded`, `Escape` e clique fora (`e2e/editorial-i18n.spec.ts` atualizado).
  - `acc2888` (Verbetes): removida filtragem halftone das fotos (`app-licensed-asset`) e redesenhados `Antes e depois`, `Lugares associados` e `Participantes` em cartões editoriais.
  - Onda 1 Lote 1 (`#119`): `+38` relações válidas via `expand-relations --isolated` + `40` novas relações e `+28` fontes primárias/públicas não-Wikimedia (`39 -> 67`) em 15 nós prioritários (`3.229` relações totais, `12.189` claims, `111` nós grau 0; `editorial-auditor` `APROVADO`).
- **Controle de releases por feature (prontas em `develop`, sem `git push`/`content:publish`):**
  - `v0.10.0` (Minor — `#10`): coordenadas verificadas com fonte/data (`7a5ad18`).
  - `v0.10.1` (Patch — Onda 0 + pre-commit): saneamento de predicados, piloto primário e hook staged (`12fbafb`, `ed460e1`).
  - `v0.11.0` (Minor — UI/UX): dropdown de idioma (`8998c60`) + UI/UX de Verbetes e fotos sem filtro (`acc2888`).
  - `v0.12.0` (Minor — Onda 1 Lote 1 / `#119`): expansão Ollama + 15 nós isolados com fontes primárias/públicas.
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
