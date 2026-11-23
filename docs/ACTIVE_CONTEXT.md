Status: atual
Última verificação: 23/11/2026

# Contexto vivo do ATLAS

Handoff enxuto entre sessões (regra: manter ≤ 5 KB). Histórico completo de 18/11 a 22/11 arquivado em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md). Para métricas de divulgação, ler [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` (fila local à frente de `origin/develop`, sem `git push`) · origem canônica `https://atlas.bellussi.dev` (Cloudflare Pages `atlas-bellussi`, Direct Upload via `master`; analytics em Cloudflare Web Analytics, sem GoatCounter).
- **Versão publicada (`v0.9.0`):** PR #122 mergeado em `master` (`90bcbaf`), tag `v0.9.0`, `deploy-pages` verde e `infra:doctor` (`5/5 ok`). Release R2 `b8d6d420080f31a2fde8f1bb42068690a9d62e8101ba57d8dd711564fa2f2030`: `24` coleções, `15` `readingPackages`, `1.078` imagens espelhadas; `1.318` entidades (`927` verbetes, `621` com datas), `12.146` afirmações, `1.482` fontes, `3.138` relações, `14` leituras publicadas (`168` capítulos), `21` itinerários, `1.413` rotas prerenderizadas (`1.385` no sitemap), `140` territórios / `271` conexões em `/mapa/`.
- **Fila local em `develop` (pós-`v0.9.0`, sem push/release):**
  - `d96d86a`: padronização editorial do changelog e GitHub Releases (`scripts/release/export-release-notes.mjs` + `release.yml`), com notas de `v0.8.0` e `v0.9.0` corrigidas no GitHub.
  - `dbb2854`: `#120` fechada — estado inicial da legenda de `/grafos` alinhado no SSR para zerar CLS (`0.129 → 0`).
  - `cd1a033`: `#119` — lote `250` via Ollama local com `+2` relações `pending` (`[conferência de IA]`).
  - `1a83e0e`: `#117` — prefixo `/` em `chunk-*.js` e `styles-*.css` nos HTMLs prerenderizados (`scripts/bundle-assets.mjs`) para eliminar `404` em subrotas.
  - `a7610ed`: `#3` fechada — receitas declarativas por tipo de entidade (`person`, `work`, `event`, fallback/perfis) em `/verbete/:slug` (`record-recipe.ts`), estados vazios na voz editorial, i18n PT-BR/EN, `npm test` `88/88` (`535/535`) e E2E/axe `35/35` em `1440px` e `320px`.
- **Automação local e ciclo 23/11:** `scripts/atlas-enrich-daily.ps1` (`09:30`) registrou `SKIP: working tree dirty` (`09:49` — docs locais abertos); ciclo executado via OpenBot (`344` lacunas em `lacunas-do-grafo.json`; `enrich:once` gerou `+3` rascunhos em `relacoes-por-embedding-drafts/` sem relação confirmada; `44` seeds/`19` pendentes e `0` problemas; `expand-relations --limit 80`: `0` novas; `content:build` `a0222dd4...`, `test:content` `247/247`, i18n `760/760`).

## Pendências abertas (`16` issues)

1. **Infra & aprovação humana (`#117`, `#116`, `#83`):** redeploy dos Workers com `[observability]` e `1a83e0e` em produção (`#117`); `raw-prune --keep 20 --apply` no R2 (`18.698` órfãos / `3.579,0 MB`, `#116`); cópia segura de `~/.atlas/r2.env` e revisão `#83`.
2. **Revisão humana & QA (`#9`, `#13`, `#95`, `#94`, `#93`, `#92`, `#31`, `#32`):** triar rascunhos `ok: null` em `experiments/rag/eval/queues/` (`18` entidades, `57` relações-embedding [`9` com relação], `2` claims); marcar `30` rótulos em `questions.jsonl` (`#95`); revisar fontes (`#9`), `trabalhismo-e-estado-social` (`#92`), `20` imagens (`#94`), edições BR (`#32`), leitor de tela (`#13`), INP/zoom 200% (`#31`) e `/grafos` em Android real (`#93`).
3. **Produto & conteúdo (`#119`, `#10`, `#33`, `#8`, `#6`):** continuar enriquecimento (`#119`), coordenadas de lugares (`#10`), crop/lightbox mobile (`#33`), dossiê Conservadorismo (`#6`), marxismo/liberalismo na AL (`#8`) e promover leituras em rascunho.

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Índice de docs: [`README.md`](README.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
- Produção: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
