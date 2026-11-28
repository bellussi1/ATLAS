Status: atual
Última verificação: 28/11/2026

# Contexto vivo do ATLAS

Handoff enxuto (≤ 5 KB). **Toda entrega também vai para o Obsidian** (`Obsidian Vault/Projetos/ATLAS`, nota `Histórico, Releases e Pendências`). Histórico (18–22/11): [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Divulgação: [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **28/11 — Performance & Core Web Vitals (`a37c90c4`, `9d8aafa4`, `b3f7d01e`):** `edge_ttl` de `atlas.bellussi.dev` elevado para `1800s` (30m) no Cloudflare; INP de `/grafos` otimizado (`settleDragEnd` + `ptBrCollator`); CLS estabilizado (`app-shell`, `world-map-page`, `cookie-banner`) e `preconnect` para `cdn.bellussi.dev` em `src/index.html` (`typecheck`, `lint:architecture` e `format:check` verdes).

- **28/11 — tour (`e274e23a`):** auto-start modal virou convite no canto; tour só abre a pedido e devolve a posição de rolagem ao fechar. Passos reordenados (`src/app/shared/ui/tour/`); specs `15/15`, ESLint, `ngc`/`tsc` ok, conferido no navegador.
- **28/11 — v0.22.0 em `master` (`c09e1f7`, PR `#158` + Dependabot `#159`–`#162`), deploy bloqueado:** `57` leituras listadas, todas ≥ `1.300` palavras de `narrative` (Onda 29 +11, 42 antigas ampliadas com EN); `1.449` registros (+15 da Onda 29 com 30 arestas `rel-onda29-*`); conteúdo R2 `0a58164d` publicado; tag e GitHub Release `v0.22.0` criados pela web (tag leve). **O GitHub marcou a conta como spam ("owner marked spammy"): todos os workflows foram cancelados, inclusive `deploy-pages`, e `gh`/`git push` por token falham.** Site segue em `v0.21.0`. Saídas: chamado no suporte do GitHub ou deploy local com `wrangler pages deploy dist/atlas/browser --project-name=atlas-bellussi --branch=master` (decisão do Enzo). Faltam EN das 11 leituras da Onda 29 e entidades dos `gap` (Pelloutier, Hicks, Minsky, Maomé, Makhno, Leopold).

- **27/11 — publicação de conteúdo:** `content:publish` do release `417b0000` (R2 `12,7%`): **`1.434` registros** no Acervo (`+97`: nazismo, ONU, Constituinte, Onda 8 Era Vargas/ditadura/revoluções/stalinismo/pós-guerra; commit `41204fae`), **`47/47` leituras com pacote** (antes `23`, as outras mostravam "não disponível") e **`47/47` leituras EN** (Lote 4 EN `724ed56c`; Lote 5 EN `7f4466de` via `Hy-MT2` trecho a trecho). Release atual `2951ad29` (inclui links da Wikipédia de 18 registros da ONU/Constituinte, `f7ca3ba8`). Todas as leituras ≥ `2.100` palavras PT. Conferido no navegador.
- **Pendências de conteúdo:** o merge `wiki-drafts-to-collections.mjs` grava reviews sem o marcador `[conferência de IA]` (corrigido só nos pacotes da Onda 8) e não gera arestas: as 97 fichas novas não têm relações no grafo.

- **Branch / deploy:** `develop` = `master` em `v0.22.0` (site ainda em `v0.21.0`, deploy bloqueado; antes: PR `#157`, `deploy-pages` e `infra:doctor` 100% verdes, R2 `0056c697`, `1,252 GB` / `12,5%` de `10 GB`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`) · Obsidian em `Obsidian Vault/Projetos/ATLAS`.
- **Cloudflare (26/11):** zona endurecida, Workers `atlas-content-delivery`/`atlas-raw-delivery` redeployados, `#116`/`#117` fechadas (detalhes no histórico arquivado).
- **Acervo em `develop`:** `25` coleções, `1.434` entidades (`928` verbetes), `3.622` relações, `1.668+` fontes, `57` leituras listadas (+ `stalinismo` unlisted) e `37` itinerários (`0/37` `wikiOnly`).
- **Fila em `develop`:** Ondas 0–28, i18n EN, UX `/mapa`/`/grafos` e infra listadas em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md).
- **Automação:** `atlas-enrich-daily.ps1` (`09:30`); Ollama (`gemma2`, `qwen3`, BGE-M3, Hy-MT2).

## Pendências abertas (`17` + `18` contínuas `#132`–`#149`)

1. **Infra & aprovação humana (`#83`):** `#116` e `#117` fechadas (`1,252 GB` / `12,5%`); `cdn.bellussi.dev` aplicado em `develop` com CSP de transição (após deploy em `master`, rodar `content:publish` para atualizar `baseUrl` no R2 sem janela de bloqueio CSP); revisar `#83`.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
