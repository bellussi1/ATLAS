Status: atual
Última verificação: 23/11/2026

# Contexto vivo do ATLAS

Handoff enxuto entre sessões (regra: manter ≤ 5 KB). Histórico completo de 18/11 a 22/11 arquivado em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md). Para métricas de divulgação, ler [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` (fila local à frente de `origin/develop`, sem `git push`) · origem canônica `https://atlas.bellussi.dev` (Cloudflare Pages `atlas-bellussi`, Direct Upload via `master`; analytics em Cloudflare Web Analytics, sem GoatCounter).
- **Versão publicada (`v0.9.0`):** PR #122 mergeado em `master` (`90bcbaf`), tag `v0.9.0`, `deploy-pages` verde e `infra:doctor` (`5/5 ok`). Release R2 `b8d6d420080f31a2fde8f1bb42068690a9d62e8101ba57d8dd711564fa2f2030`: `24` coleções, `15` `readingPackages`, `1.078` imagens espelhadas; `1.318` entidades (`927` verbetes), `12.146` afirmações, `1.482` fontes, `3.138` relações, `14` leituras publicadas (`168` capítulos), `21` itinerários, `1.413` rotas prerenderizadas (`1.385` no sitemap), `140` territórios / `271` conexões em `/mapa/`.
- **Fila local em `develop` (pós-`v0.9.0`, sem push/release):**
  - `d96d86a`..`a7610ed`, `9f94139`, `abb6801`, `a5ad7ff`: changelog/Releases (`v0.8.0`/`v0.9.0`), `#120` (CLS `0` em `/grafos`), `#3` (receitas `/verbete/:slug`), `#117` (`raw-delivery.wrangler.toml`, `[observability]`, cache HTML medido; 404 stale aberto) e Biome `0` warnings.
  - `3a8427c` / `ed460e1` / `16fe952` / `dfcb457` (`#116`): podas R2 (`4.687 MB`), gzip em `atlas-drafts`, `infra:r2-budget` (`1,077 GB / 10,8%` de 10 GB) e hook pre-commit *staged*.
  - `7a5ad18` (`#10`): coordenadas verificadas com fonte/data obrigatórias.
  - `12fbafb` / `c9fd7b9` (Onda 0 + Onda 1 Lote 1 / `#119`): predicados `authored`/`influence` zerados, `+6` pares deduplicados (`ok: null`), `+38` + `40` relações e fontes primárias (`23 -> 67`), `3.229` relações, `12.189` claims, `111` nós grau 0 (`editorial-auditor` `APROVADO`).
  - `8998c60` / `acc2888`: dropdown idioma (`PT`/`EN`) no cabeçalho; fotos sem filtro halftone e cartões editoriais em `/verbete/:slug`.
  - **Fase 0 EN sob demanda (`develop`):** `content/translations/` particionado (`manifest.json` v2 + `en/entities/`), `glossary.en.json` (`65` termos), degradação graciosa para `stale` + `generated/translation-stale-queue.json`, `translations:check`, pacotes `locales.en` sob demanda (`5,1 KB`, `0` bytes em PT-BR, compatível com `v0.9.0`); benchmark v2 (`90/90`) concluído aguardando aprovação do modelo antes da Fase 1.
- **Controle de releases por feature (prontas em `develop`, sem `git push`/`content:publish`):**
  - `v0.10.0` (`#10`): coordenadas com fonte/data (`7a5ad18`) · `v0.10.1`: saneamento Onda 0 + hook (`12fbafb`, `ed460e1`).
  - `v0.11.0`: dropdown `PT`/`EN` + UI Verbetes (`8998c60`, `acc2888`) · `v0.12.0`: Onda 1 Lote 1 (`c9fd7b9`) · `v0.13.0` (candidata): Fase 0 traduções EN sob demanda.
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
