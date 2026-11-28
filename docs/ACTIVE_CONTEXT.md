Status: atual
Última verificação: 28/11/2026

# Contexto vivo do ATLAS

Estado da frente atual, não histórico (≤ 3 KB). Histórico: [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Decisões: [`DECISIONS.md`](DECISIONS.md) · Métricas: [`../generated/release-summary.json`](../generated/release-summary.json) · Toda entrega também vai para o Obsidian (`Projetos/ATLAS/Histórico, Releases e Pendências.md`).

## Estado

- **Branch:** `develop` à frente de `master` (`v0.22.0`, `c09e1f7`), sem push. Site público ainda em `v0.21.0`.
- **Bloqueio:** GitHub marcou a conta como spam; workflows cancelados e `git push`/`gh` por token falham. Ao liberar: rodar de novo a Verificação #513, depois `content:publish` (atualiza `baseUrl` para `cdn.bellussi.dev`).
- **Acervo em `develop`:** 25 coleções, 1.469 entidades, 3.968 relações, 1.937 fontes, 114 leituras listadas (+ `stalinismo` unlisted; Ondas 30–36 até `431e4b24`), 59+ itinerários. Leituras novas só em PT-BR (EN suspenso pelo Enzo).
- **Não commitado:** lote 2 de performance (`public/_headers`, `_redirects`, scss de home e mapa), coleção `atlas-verbetes-citados` regenerada e raws em `scripts/ingestion/wiki-extract/raw/`.
- **Conteúdo IA:** tudo `pending` / `ok: null` com `[conferência de IA]`; publicação é decisão humana.

## Pendências

1. Infra (`#83`): deploy de `v0.22.0`, `content:publish`, revisar `#83`.
2. Revisão humana (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#94`, `#95`, `#119`, `#123`): rascunhos, Android real (`#93`), filas RAG e promoção de `conservadorismo`. Rascunhos de socialismo e ONU aguardam decisão.
3. Produto e a11y: leitor de tela (`#13`), INP/zoom 200% (`#31`), crop/lightbox mobile (`#33`).

## Próxima ação

Seguir com ondas de temas novos em PT-BR (sessão principal), lacunas do grafo e itinerários (sessões paralelas); commitar o lote de performance, rodar `npm run lint`, `typecheck` e `test`; push e publicação só com aprovação.

## Mapa rápido

[`../AGENTS.md`](../AGENTS.md) · [`agents/PROMPT-SYSTEM.md`](agents/PROMPT-SYSTEM.md) · [`operations/PRODUCAO.md`](operations/PRODUCAO.md) · [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md)
