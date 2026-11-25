Status: atual
Última verificação: 25/11/2026

# Contexto vivo do ATLAS

Handoff enxuto (≤ 5 KB). Histórico (18–22/11): [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Divulgação: [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` à frente de `origin/develop` (`v0.10.0`..`v0.16.0` locais; sem `git push`, `content:publish` ou `release --apply`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`).
- **Versão publicada (`v0.9.0`):** PR #122 em `master` (`90bcbaf`), tag `v0.9.0`, `deploy-pages` verde.
- **Acervo em `develop` (`content:build` + `test:content` `263/263`):** `24` coleções, `1.337` entidades (`928` verbetes), `3.481` relações, `1.658` fontes (`0` nós `deg0`), `153/153` coords, `14` países, `12` regimes, `14` leituras listadas + `conservadorismo`, `constituicao-brasileira-de-1988`, `redemocratizacao-do-brasil`, `feminismo` e `revolucao-russa` (`157/157` obras com `brazilianEdition`: `141` disponíveis, `16` indisponíveis) e `27` itinerários (`criticas-aos-autoritarismos` `v1.2.0` com fontes HTTP 200; `1` `wikiOnly` restante).
- **Fila em `develop`:**
  - **Infra & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`, `infra:r2-budget`); `dfefc16` (Fase 0 EN).
  - **Ondas 0–14 (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#119`, `#123`):** `7a5ad18`..`caa757f` (Ondas 0–8 e Firecrawl); `ccd8ceb`..`9724edc` (Ondas 9–12: `176/176` corpus, `7.648` chunks); `539b69a`/`0cf2552`/`d4af663` (Onda 13); `cadf1f6` (Onda 14A: `+20` pares no grafo), `5221ca9` (Onda 14B/14C: `feminismo` enriquecido + `revolucao-russa`) e Onda 14D (`capitalismo-trabalho-e-industrializacao` `7` fontes + EN + `2` novos itinerários).
  - **SemVer locais / `master`:** `v0.10.0`..`v0.16.0` publicadas em `master` (PRs `#124`–`#131`, tags e GitHub Releases) e mescladas em `develop` (`0235d2e`); `v0.17.0` pronta em `changelog-data.ts` (aguarda aprovação humana para release/push).
  - **UX `/mapa` e `/grafos`:** `AtlasSectionSwitcherComponent` ancorado ao botão `Seções` (`app-icon`, `aria-expanded`); picking em `/mapa` prioriza marcadores/países com filtro de conexões `Só do foco` / `Todas`, _debounce_ de hover (`55ms`), timeline em duas trilhas sem colisão com botão de recolher, e cabeçalhos fixos na legenda/dossiê.
  - **i18n EN Fase 1–2 (pós-`v0.16.0`):** contratos Zod, `entityShards` sob demanda (`0` bytes EN em `pt-BR`), overlay EN (`[conferência de IA]`), Lotes 2A/2B (`+111`), benchmark, glossário e Onda 1 (`#132`/`#141`: `323b798`, `cced7ed` com `4` itinerários EN; `133` entidades em `14` shards + `27/27` itinerários + `15` leituras = `175/175` aprovadas, `0` `stale`, `0` erros, `1` falso positivo DAP/NSDAP; `92/92` suítes / `550/550` Vitest e `build` `1.434` pré-renderizadas / `1.436` config verdes).
  - **Limpeza da raiz:** governança GitHub em `.github/`, `docs/README.pt-BR.md`, `content/metrics/`, skills em `.agents/skills/`, remoção de `.opencode/`, `opencode.jsonc`, `.codex/` e Biome, `.vscode/settings.json` com File Nesting.
  - **Agentes, visual e enriquecimento (25/11):** `mesa-aprovada.png` substituída por `telas-aprovadas/` (5 capturas) + gate visual; enxugamento de `AGENTS.md`, `PROMPT-SYSTEM.md`, `REGRAS-DETALHADAS.md` e `atlas-pipeline-tradicao`; `enrich-dates-llm` (`109/155` datas aplicadas sem `concept`/`a.C.`); `firecrawl:extract` + `ingest-firecrawl` (`177/177`, `7.694` chunks); `expand-claims`+`enrich:apply` (`0` novas); `lacunas-do-grafo`: `305` na fila (`38` sem fonte/afirmação, `20` conteúdo raso, `97` sem relação); `content:build` + `test:content` `263/263` + `format:check` verdes.
- **Automação:** `atlas-enrich-daily.ps1` (`09:30`); Ollama local (`gemma2`, `qwen3`, BGE-M3, Hy-MT2).

## Pendências abertas (`17` + `18` contínuas `#132`–`#149`)

1. **Infra & aprovação humana (`#117`, `#83`):** redeploy Workers (`infra:content-worker` + `infra:raw-worker`) com `[observability]` e `1a83e0e`; revisão `#83` e liberação de release/publish após limpar WIP paralelo.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
