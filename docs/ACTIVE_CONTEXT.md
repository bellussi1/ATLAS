Status: atual
Última verificação: 26/11/2026

# Contexto vivo do ATLAS

Handoff enxuto (≤ 5 KB). Histórico (18–22/11): [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Divulgação: [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` sincronizada com `origin/develop` após `v0.19.0` (`master` `e1ad3d5`, R2 `22666338`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`) · base no Obsidian em `Obsidian Vault/Projetos/ATLAS`.
- **Versão publicada (`v0.19.0`):** PR #152 em `master` (`e1ad3d5`), tag e GitHub Release `v0.19.0` (notas curadas UTF-8), R2 `22666338` (`1,242 GB`, `12,4%` de `10 GB`), `deploy-pages` verde (`run 45888370270`).
- **Acervo em `develop` (`content:build` + `test:content` `263/263` + Vitest `92/92`):** `24` coleções, `1.337` entidades (`928` verbetes), `3.621` relações, `1.668` fontes (`0` nós `deg0`), `153/153` coords, `14` países, `12` regimes, `22` leituras listadas (`264` caps., + `stalinismo` unlisted = `23` compiladas; pacotes `1,7%`–`7,2%` com fatiamento de `atlas-verbetes-citados`) + `13` rascunhos (`205/205` `brazilianEdition`: `189` disp., `16` indisp.) e `37` itinerários (`0/37` `wikiOnly`, `0` links Wikipédia).
- **Fila em `develop`:**
  - **Infra & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`, `infra:r2-budget`); `dfefc16` (Fase 0 EN).
  - **Ondas 0–24 (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#119`, `#123`, `#132`–`#149`):** Ondas 0–21 (`7a5ad18`..`5a5a30c`); Onda 5 itinerários (`8b80534`, `85be3ab`, `614bf60`); Onda 22 (`1af8474`, `a75efff`, `eaaf8e7` +4 leituras); Onda 23 (`f0fee3c` `era-vargas` + `golpe-de-1964` PT/EN e publicação de `fascismo`, `guerra-fria`, `iluminismo` e `escravidao-e-abolicao`); Onda 24 (`a727bac3` +2 itinerários PT/EN, `37` total). Leituras via qwen3 8B reprovadas 2x (invenção) (em `Shared/`, fora do repo). Onda 5 EN: +37 entidades (`atlas-estado` 17/17, `atlas-revolucao` 20/20), corrigidas pelo atlas-dev após 2 rodadas e reauditadas.
  - **SemVer locais / `master`:** `v0.10.0`..`v0.19.0` publicadas em `master`; próximas entregas contínuas em `develop` (Onda 5 EN em `Shared/` com `atlas-revolucao` + `atlas-estado` pronta para auditoria).
  - **UX `/mapa` e `/grafos`:** `AtlasSectionSwitcherComponent` (`Seções`, `app-icon`, `aria-expanded`); picking em `/mapa` com filtro `Só do foco`/`Todas`, _debounce_ (`55ms`), timeline em duas trilhas sem colisão e cabeçalhos fixos.
  - **i18n EN Fase 1–2 (pós-`v0.16.0`):** Zod, `entityShards` sob demanda (`0` bytes EN em `pt-BR`), overlay EN (`[conferência de IA]`), Lotes 2A/2B, glossário e Ondas 1–4 EN + 16–21 (`242` entidades em `23` shards — `atlas-segunda-guerra-mundial` `7/7`, `atlas-karl-marx` `11/11`, `atlas-adam-smith` `14/14` — + `35/35` itinerários + `15` leituras = `294/294` aprovadas, `0` `stale`, `0` erros, `1` aviso DAP/NSDAP; `5d19078`, `58273fc`).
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
