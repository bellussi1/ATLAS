Status: atual
Última verificação: 27/11/2026

# Contexto vivo do ATLAS

Handoff enxuto (≤ 5 KB). Histórico (18–22/11): [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Divulgação: [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **27/11 — publicação de conteúdo (aprovada pelo usuário):** `content:publish` do release `417b0000` (R2 `12,7%`): **`1.434` registros** no Acervo (`+97`: nazismo, ONU, Constituinte, Onda 8 Era Vargas/ditadura/revoluções/stalinismo/pós-guerra; commit `41204fae`), **`47/47` leituras com pacote** (antes `23`, as outras mostravam "não disponível") e **`47/47` leituras EN** (Lote 4 EN `724ed56c`; Lote 5 EN `7f4466de` via `Hy-MT2` trecho a trecho). Release atual `2951ad29` (inclui links da Wikipédia de 18 registros da ONU/Constituinte, `f7ca3ba8`). Todas as leituras ≥ `2.100` palavras PT. Conferido no navegador.
- **Pendente de deploy de código (precisa de aprovação para `git push`/PR → `master`):** `13dd1567` — cards de `/leituras` em inglês via pacote sob demanda (hoje a listagem mostra título/resumo/selo em PT com UI em EN). Rótulos do Acervo em EN (tipos, "Revisão editorial pendente") ainda em PT: corrigir depois.
- **Pendências de conteúdo:** o merge `wiki-drafts-to-collections.mjs` grava reviews sem o marcador `[conferência de IA]` (corrigido só nos pacotes da Onda 8) e não gera arestas: as 97 fichas novas não têm relações no grafo.

- **Branch / deploy:** `develop` pós-`v0.21.0` (`master` em `v0.21.0` via PR `#157`, `deploy-pages` e `infra:doctor` 100% verdes, R2 `0056c697`, `1,252 GB` / `12,5%` de `10 GB`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`) · Obsidian em `Obsidian Vault/Projetos/ATLAS`.
- **Cloudflare & Workers Paid (26/11):** zona `bellussi.dev` endurecida (Smart Tiered Cache, Speed Brain, `browser_check: on`, Cache Rules HTML `5m` + `cdn.bellussi.dev` bypass `/pointer.json` e `1y` `/c/*`/`/m/*`, WAF sondas, `security_level: medium`, SPF `-all` / DMARC `reject`); redeploy de `atlas-content-delivery` (`caches.default` + `observability 0.25` + `cdn.bellussi.dev`) e `atlas-raw-delivery` (`observability 0.1`); `#116` e `#117` fechadas; `infra:backup-drafts` e `infra:mirror-media` (`1.083/1.083`, `0` falhas).
- **Acervo em `develop` (`content:build`, `test:content` `264/264`, `test:ingestion` `99/99`, Vitest `93/93` / `616`):** `25` coleções, `1.434` entidades (`928` verbetes), `3.622` relações, `1.668+` fontes (`0` `deg0`), `153/153` coords, `14` países, `12` regimes, **`46` leituras listadas** (`552` caps., + `stalinismo` unlisted = `47`; todas `47/47` `com-fontes` acima de `1.000` palavras — Ondas 26–28: `+24` leituras!) e `37` itinerários (`54` paradas ligadas a leituras completas; `0/37` `wikiOnly`, `0` links Wikipédia).
- **Fila em `develop`:**
  - **Infra & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`), `dfefc16`, `aba376d2` (CodeQL `ladder.mjs` `#17`/`#18`: entidades em passo único e remoção iterativa de tags) e `323f7629` (LinkedIn multi-imagens / perfil Acervo USP).
  - **Ondas 0–25 (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#119`, `#123`, `#132`–`#149`):** Ondas 0–21 (`7a5ad18`..`5a5a30c`); Onda 5 itinerários (`8b80534`, `85be3ab`, `614bf60`); Onda 22 (`1af8474`, `a75efff`, `eaaf8e7`); Onda 23 (`f0fee3c`, `9fbe693`); Onda 24 (`a727bac3`, `37` itins.); Onda 25 (`estado` `518→1.217` e `revolucao` `551→1.178` palavras + EN, zerando leituras <1.000 palavras).
  - **UX `/mapa` e `/grafos`:** `AtlasSectionSwitcherComponent`; picking em `/mapa` (`Só do foco`/`Todas`, _debounce_ `55ms`, timeline sem colisão); `106d3421` (`ThemeService` `atlas.theme`, toggle claro/escuro no header/`/grafos`/`/mapa` com `atlas-logo-inverse.svg`, `ui-contrast.spec.ts` light+dark e quebra mobile sem corte horizontal).
  - **i18n EN (`5d19078`, `58273fc`, `85c2ffa7`):** Zod, `entityShards` (`0` bytes EN em `pt-BR`), Lotes 2A/2B + Ondas 1–5 EN (`242` entidades em `23` shards — `atlas-segunda-guerra-mundial` `7/7`, `atlas-karl-marx` `11/11`, `atlas-adam-smith` `14/14`, `atlas-estado` `17/17`, `atlas-revolucao` `20/20` — + `37` itinerários + `15` leituras, `0` erros, `1` aviso DAP/NSDAP).
  - **Limpeza, visual e enriquecimento (25/11):** `.github/`, `content/metrics/`, skills em `.agents/skills/`, `telas-aprovadas/` (5 capturas), `enrich-dates-llm` (`109/155`), `firecrawl` (`182/182`), `expand-claims` + `enrich:apply` (`12.253` afirmações).
- **Automação:** `atlas-enrich-daily.ps1` (`09:30`); Ollama (`gemma2`, `qwen3`, BGE-M3, Hy-MT2).

## Pendências abertas (`17` + `18` contínuas `#132`–`#149`)

1. **Infra & aprovação humana (`#83`):** `#116` e `#117` fechadas (`1,252 GB` / `12,5%`); `cdn.bellussi.dev` aplicado em `develop` com CSP de transição (após deploy em `master`, rodar `content:publish` para atualizar `baseUrl` no R2 sem janela de bloqueio CSP); revisar `#83`.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
