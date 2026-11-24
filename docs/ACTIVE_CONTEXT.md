Status: atual
Última verificação: 24/11/2026

# Contexto vivo do ATLAS

Handoff enxuto entre sessões (regra: manter ≤ 5 KB). Histórico completo de 18/11 a 22/11 arquivado em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md). Para métricas de divulgação, ler [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` à frente de `origin/develop` (`v0.10.0`..`v0.16.0` preparados localmente; sem `git push`, `content:publish` ou `release --apply`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`).
- **Versão publicada (`v0.9.0`):** PR #122 em `master` (`90bcbaf`), tag `v0.9.0`, `deploy-pages` verde.
- **Acervo em `develop` (`content:build` + `test:content` `263/263`):** `24` coleções, `1.337` entidades (`928` verbetes), `3.416` relações, `1.658` fontes (`26` nós `deg0`), `153/153` coords, `14` países, `12` regimes, `14` leituras listadas + `conservadorismo` rascunho (`15` pacotes, `142/145` obras com `brazilianEdition`: `126` disponíveis e `16` indisponíveis; `3` residuais em `golpe-de-1964` e `karl-marx`) e `23/23` itinerários enriquecidos.
- **Fila em `develop`:**
  - **Infra & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`, `infra:r2-budget`); `dfefc16` (Fase 0 EN).
  - **Ondas 0–9 (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#119`, `#123`):** `7a5ad18` (`#10`); `12fbafb`..`ed460e1` (Onda 0); `8998c60`..`d79195a` (UI, `#123`); `c9fd7b9`..`c609c0b` (Ondas 1–2); `6bcea4b`..`ee9444b` (Ondas 3–4); `b7e4960`..`69ed4bb` (Onda 5); `ab2bed2`/`b164087`/`ffb8a96` (Onda 6); `e52dce2`/`0c2f5f6`/`d6c3f1c` (Onda 7); `955f339`/`f1a7b0d` (Onda 8); `e5c91b1`/`d83ee80`/`caa757f` (Firecrawl `ladder`, Bronze, `robots.txt`, limite/host, `429`, idioma e cursor; `98/98` `test:ingestion`); `ccd8ceb` (Onda 9A: `#32` +21 obras em 7 dossiês, `142/145`); Onda 9B (`+10` seeds `era-vargas`/`ditadura`/`trabalhismo`: corpus `146/146`, `1.676.650` palavras, `6.726` chunks `bge-m3`, `1` claim em `comando-de-libertacao-nacional`, `31` seeds pendentes e `18` rascunhos).
  - **SemVer locais / `master`:** `v0.10.0`..`v0.16.0` publicadas em `master` (PRs `#124`–`#131`, tags e GitHub Releases); `develop` aguarda `git merge origin/master` após limpar WIP.
  - **UX `/mapa` e `/grafos`:** `AtlasSectionSwitcherComponent` ancorado ao botão `Seções` (`app-icon`, `aria-expanded`); picking em `/mapa` prioriza marcadores/países com filtro de conexões `Só do foco` / `Todas`, _debounce_ de hover (`55ms`), timeline em duas trilhas sem colisão com botão de recolher, e cabeçalhos fixos na legenda/dossiê.
  - **i18n EN Fase 1–2 (pós-`v0.16.0`):** contratos Zod, `entityShards` sob demanda no `ContentRepository` (`0` bytes EN em `pt-BR`), overlay EN (`[conferência de IA]`), Lotes 2A/2B (`+111` entidades) e correções do benchmark (`133` entidades em `14` shards + `23` itinerários + `15` leituras = `171/171` aprovadas, `0` `stale`, `0` seções PT; `92/92` suítes / `550/550` Vitest e `build` `1.436` páginas verdes).
  - **Limpeza da raiz:** governança GitHub movida para `.github/` (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`), `docs/README.pt-BR.md`, `content/metrics/`, skills unificadas em `.agents/skills/`, remoção de `.opencode/`, `opencode.jsonc`, `.codex/` e `@biomejs/biome` (`biome.json`), e `.vscode/settings.json` com File Nesting.
- **Automação:** `atlas-enrich-daily.ps1` (`09:30`); Ollama local (`gemma2`, `qwen3`, BGE-M3, Hy-MT2).

## Pendências abertas (`17` issues)

1. **Infra & aprovação humana (`#117`, `#83`):** redeploy Workers (`infra:content-worker` + `infra:raw-worker`) com `[observability]` e `1a83e0e`; revisão `#83` e liberação de release/publish após limpar WIP paralelo.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
