Status: atual
Última verificação: 26/11/2026

# Contexto vivo do ATLAS

Handoff enxuto (≤ 5 KB). Histórico (18–22/11): [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Divulgação: [`../generated/release-summary.json`](../generated/release-summary.json).

## Estado atual

- **Branch / deploy:** `develop` pós-`v0.20.0` (`master` em `v0.20.0`, R2 `3648ec3c`, `1,252 GB` / `12,5%` de `10 GB`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`) · Obsidian em `Obsidian Vault/Projetos/ATLAS`.
- **Cloudflare & Workers Paid (26/11):** zona `bellussi.dev` endurecida (Smart Tiered Cache, Speed Brain, Cache Rule HTML `5m`, WAF sondas `.php`/`.env`/`.git`/`wp-*`, `security_level: medium`, `email_obfuscation: off`, SPF `-all` / DMARC `reject`); redeploy de `atlas-content-delivery` (`caches.default` + `observability 0.25` + domínio customizado `cdn.bellussi.dev` ativo `200 OK`) e `atlas-raw-delivery` (`observability 0.1`); `#117` fechada; `infra:backup-drafts` (`177` queues + `2` runs) e `infra:mirror-media` (`1.083/1.083`, `0` falhas após corrigir 5 logos Wikimedia 404).
- **Acervo em `develop` (`content:build`, `test:content`, `test:ingestion` `99/99`, Vitest `93/93` / `616`):** `24` coleções, `1.337` entidades (`928` verbetes), `3.621` relações, `1.668` fontes (`0` `deg0`), `153/153` coords, `14` países, `12` regimes, `22` leituras listadas (`264` caps., + `stalinismo` unlisted = `23`; todas `23/23` `com-fontes`, `0` em versão preliminar; pacotes `1,7%`–`7,2%` fatiando `atlas-verbetes-citados`) + `13` rascunhos (`205/205` `brazilianEdition`: `189` disp., `16` indisp.) e `37` itinerários (`0/37` `wikiOnly`, `0` links Wikipédia).
- **Fila em `develop`:**
  - **Infra & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`), `dfefc16`, `aba376d2` (CodeQL `ladder.mjs` `#17`/`#18`: entidades em passo único e remoção iterativa de tags) e `323f7629` (LinkedIn multi-imagens / perfil Acervo USP).
  - **Ondas 0–25 (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#119`, `#123`, `#132`–`#149`):** Ondas 0–21 (`7a5ad18`..`5a5a30c`); Onda 5 itinerários (`8b80534`, `85be3ab`, `614bf60`); Onda 22 (`1af8474`, `a75efff`, `eaaf8e7`); Onda 23 (`f0fee3c`, `9fbe693`); Onda 24 (`a727bac3`, `37` itins.); Onda 25 (`estado` `518→1.217` e `revolucao` `551→1.178` palavras + EN, zerando leituras <1.000 palavras).
  - **UX `/mapa` e `/grafos`:** `AtlasSectionSwitcherComponent`; picking em `/mapa` (`Só do foco`/`Todas`, _debounce_ `55ms`, timeline sem colisão); `106d3421` (`ThemeService` `atlas.theme`, toggle claro/escuro no header/`/grafos`/`/mapa` com `atlas-logo-inverse.svg`, `ui-contrast.spec.ts` light+dark e quebra mobile sem corte horizontal).
  - **i18n EN (`5d19078`, `58273fc`, `85c2ffa7`):** Zod, `entityShards` (`0` bytes EN em `pt-BR`), Lotes 2A/2B + Ondas 1–5 EN (`242` entidades em `23` shards — `atlas-segunda-guerra-mundial` `7/7`, `atlas-karl-marx` `11/11`, `atlas-adam-smith` `14/14`, `atlas-estado` `17/17`, `atlas-revolucao` `20/20` — + `37` itinerários + `15` leituras, `0` erros, `1` aviso DAP/NSDAP).
  - **Limpeza, visual e enriquecimento (25/11):** `.github/`, `content/metrics/`, skills em `.agents/skills/`, `telas-aprovadas/` (5 capturas), `enrich-dates-llm` (`109/155`), `firecrawl` (`182/182`), `expand-claims` + `enrich:apply` (`12.253` afirmações).
- **Automação:** `atlas-enrich-daily.ps1` (`09:30`); Ollama (`gemma2`, `qwen3`, BGE-M3, Hy-MT2).

## Pendências abertas (`17` + `18` contínuas `#132`–`#149`)

1. **Infra & aprovação humana (`#83`, `#116`):** `#116` sob cota (`1,252 GB` / `12,5%`); `cdn.bellussi.dev` já responde `200 OK` — ao aprovar release, rodar `infra:switch-cdn -- https://cdn.bellussi.dev --apply` + `content:publish`, revisar `#83`, `release --apply` e `git push`.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
