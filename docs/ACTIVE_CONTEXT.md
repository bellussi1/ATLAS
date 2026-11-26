Status: atual
Última verificação: 25/11/2026

# Contexto vivo do ATLAS

Handoff enxuto (≤ 5 KB). Histórico (18–22/11): [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Divulgação: [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` sincronizada com `origin/develop` (`v0.17.0` publicada em `master` `11ca2ac` e R2 `55e8839e`, Ondas 3–4/15 locais pós-`v0.17.0`; sem `git push`, `content:publish` ou `release --apply`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`).
- **Versão publicada (`v0.17.0`):** PR #150 em `master` (`11ca2ac`), tag/Release `v0.17.0`, `sync-changelog.mjs` preserva curadas sem tag (`045d193`).
- **Acervo em `develop` (`content:build` + `test:content` `263/263`):** `24` coleções, `1.337` entidades (`928` verbetes), `3.501` relações, `1.658` fontes (`0` nós `deg0`), `153/153` coords, `14` países, `12` regimes, `14` leituras listadas + `conservadorismo`, `constituicao-brasileira-de-1988`, `redemocratizacao-do-brasil`, `feminismo`, `revolucao-russa`, `capitalismo` e `primeira-guerra-mundial` (`163/163` `brazilianEdition`: `147` disponíveis, `16` indisponíveis) e `30` itinerários (`0/30` `wikiOnly`; inclui `primeira-guerra-mundial-e-o-fim-dos-imperios` `4014d73` e `primeira-guerra-mundial-e-fim-dos-imperios` `b5d52ba` — colisão duplicada pendente de decisão humana).
- **Fila em `develop`:**
  - **Infra & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`, `infra:r2-budget`); `dfefc16` (Fase 0 EN).
  - **Ondas 0–15 (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#119`, `#123`, `#132`, `#134`, `#135`, `#140`, `#141`, `#149`):** Ondas 0–14 (`7a5ad18`..`13bdcf4`); Onda 15 (`72c9973` `+20` pares nazismo/fascismo/guerras, `c80af1a` `capitalismo` + `primeira-guerra-mundial`, `b5d52ba` itinerário PT+EN); Ondas 3–4 locais (`4014d73` `primeira-guerra-mundial-e-o-fim-dos-imperios`, `a5bbff7` EN `marxismo` + `liberalismo`).
  - **SemVer locais / `master`:** `v0.10.0`..`v0.17.0` publicadas em `master`; próxima série em preparação em `develop`.
  - **UX `/mapa` e `/grafos`:** `AtlasSectionSwitcherComponent` (`Seções`, `app-icon`, `aria-expanded`); picking em `/mapa` com filtro `Só do foco`/`Todas`, _debounce_ (`55ms`), timeline em duas trilhas sem colisão e cabeçalhos fixos.
  - **i18n EN Fase 1–2 (pós-`v0.16.0`):** Zod, `entityShards` sob demanda (`0` bytes EN em `pt-BR`), overlay EN (`[conferência de IA]`), Lotes 2A/2B, glossário e Ondas 1–3 (`173` entidades em `18` shards — `+25` em `atlas-marxismo` `13/13` e `atlas-liberalismo` `12/12` — + `30/30` itinerários + `15` leituras = `218/218` aprovadas, `0` `stale`, `0` erros, `1` aviso DAP/NSDAP; Vitest `550/550` e `build` verdes).
  - **Limpeza da raiz:** governança GitHub em `.github/`, `docs/README.pt-BR.md`, `content/metrics/`, skills em `.agents/skills/`, remoção de `.opencode/`, `opencode.jsonc`, `.codex/` e Biome, `.vscode/settings.json` com File Nesting.
  - **Agentes, visual e enriquecimento (25/11):** `mesa-aprovada.png` -> `telas-aprovadas/` (5 capturas) + gate visual; enxugamento de `AGENTS.md`, `PROMPT-SYSTEM.md`, `REGRAS-DETALHADAS.md` e `atlas-pipeline-tradicao`; `enrich-dates-llm` (`109/155` datas); `firecrawl` (`182/182`, `8.262` chunks); `expand-claims` + `enrich:apply` (`+23` afirmações em 2 ondas; `zeroClaims` `38 -> 24`, `12.253` afirmações); `content:build`, `test:content` `263/263`, `pytest` `7/7` e `format:check` verdes.
- **Automação:** `atlas-enrich-daily.ps1` (`09:30`); Ollama local (`gemma2`, `qwen3`, BGE-M3, Hy-MT2).

## Pendências abertas (`17` + `18` contínuas `#132`–`#149`)

1. **Infra & aprovação humana (`#117`, `#83`):** redeploy Workers (`infra:content-worker` + `infra:raw-worker`) com `[observability]` e `1a83e0e`; revisão `#83` e liberação de release/publish após limpar WIP paralelo.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
