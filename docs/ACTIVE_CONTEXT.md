Status: atual
Última verificação: 24/11/2026

# Contexto vivo do ATLAS

Handoff enxuto entre sessões (regra: manter ≤ 5 KB). Histórico completo de 18/11 a 22/11 arquivado em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md). Para métricas de divulgação, ler [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` à frente de `origin/develop` (sem `git push`, `content:publish` ou `release --apply`) · origem canônica `https://atlas.bellussi.dev` (Cloudflare Pages `atlas-bellussi`; analytics em Cloudflare Web Analytics). _(Obs.: há WIP de outra frente paralela em `src/` e `e2e/` fora dos commits destas ondas; liberar antes de `release`.)_
- **Versão publicada (`v0.9.0`):** PR #122 em `master` (`90bcbaf`), tag `v0.9.0`, `deploy-pages` verde.
- **Acervo atual em `develop` (`content:build` + `test:content` `261/261`):** `24` coleções, `1.337` entidades (`928` verbetes), `3.345` relações, `1.587` fontes nas coleções (`97` nós `deg0` restantes, incluindo stubs fora de escopo), `153/153` lugares com coordenadas, `14` perfis de países, `12` de regimes históricos, `14` leituras (`168` capítulos) e `23` itinerários.
- **Fila local em `develop` (pós-`v0.9.0`, aguardando revisão/aprovação humana):**
  - **Infra/DX & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`, `infra:r2-budget`); `dfefc16` (Fase 0 EN em `content/translations/`).
  - **Coordenadas & Saneamento (Onda 0, `#10`, `#119`):** `7a5ad18` (`#10` coords); `12fbafb`/`363a5f8` (Onda 0 predicados + fontes primárias); `ed460e1` (pre-commit).
  - **UI/UX Verbetes, Idioma & `/grafos` (`#123`):** `8998c60` (dropdown `PT`/`EN`); `acc2888` (cards/fotos sem filtro em `/verbete/:slug`); `d79195a` (`#123` índice espacial, histerese, zoom/pan rAF).
  - **Grafo & Mapa (Onda 1–2, `#119`, `#10`, `#8`):** `c9fd7b9` (15 nós isolados via Ollama); `a308367` (19 nós primários/clássicos, CEPAL e recepção BR/AL); `ac2414d`/`29f44db`/`f51966c` (`100%` coords, `+12` países, `+20` datas, `+10` regimes); `c609c0b` (`reading-package.mjs` para `regimeProfile`).
  - **Leituras & Itinerários (Ondas 3–5, `#32`, `#8`, `#6`, `#92`, `#9`, `#119`):** `6bcea4b` (schema + UI `brazilianEdition`); `43d9579` (`24` obras de `marxismo`/`liberalismo` + recorte Brasil/AL); `e92b896` (rascunho `conservadorismo` com `[conferência de IA]`); `2a96e74` (`trabalhismo-e-estado-social.json` para `#92`); `ee9444b` (`+2` itinerários); `b7e4960` (`6` itinerários com fontes primárias/acadêmicas para `#9`/`#119`); `4dc9a3c` (`14` nós históricos/geográficos via Ollama local com `+27` relações/`+14` fontes); `69ed4bb` (`12` obras de `social-democracia`/`anarquismo` com `brazilianEdition` e `+10` fontes abertas).
- **Controle SemVer sugerido em `develop` (prontos p/ changelog + PR + publish quando aprovados e com working tree limpo):**
  - `v0.10.0` (`#10`: `7a5ad18`) · `v0.10.1` (`#119` Onda 0: `12fbafb`, `ed460e1`) · `v0.11.0` (UI: `8998c60`, `acc2888`) · `v0.12.0` (Onda 1: `c9fd7b9`, `a308367`) · `v0.13.0` (`#123`: `d79195a`) · `v0.14.0` (Onda 2: `ac2414d`..`f51966c`) · `v0.15.0` (Ondas 3–4: `6bcea4b`..`ee9444b`) · `v0.16.0` (Onda 5 `#9`/`#32`/`#119`: `b7e4960`, `4dc9a3c`, `69ed4bb`).
- **Automação local:** `atlas-enrich-daily.ps1` (`09:30`); Ollama local ativo (`gemma2:9b-instruct-q4_K_M`, `qwen3:8b-q4_K_M`, BGE-M3).

## Pendências abertas (`17` issues)

1. **Infra & aprovação humana (`#117`, `#83`):** redeploy Workers (`infra:content-worker` + `infra:raw-worker`) com `[observability]` e `1a83e0e`; revisão `#83` e liberação de release/publish após limpar WIP paralelo.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
