Status: atual
Última verificação: 29/11/2026

# Contexto vivo do ATLAS

Estado da frente atual, não histórico (≤ 3 KB). Histórico: [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md) · Decisões: [`DECISIONS.md`](DECISIONS.md) · Métricas: [`../generated/release-summary.json`](../generated/release-summary.json) · Toda entrega também vai para o Obsidian (`Projetos/ATLAS/Histórico, Releases e Pendências.md`).

## Estado

- **Branch:** `develop` à frente de `master` (`v0.22.0`, `c09e1f7`), enviado ao GitHub até `9c3f6fcb`; itinerários da onda 44 (`c9a33195`) e onda 45 (`95dc5cb3`) só locais. Site público ainda em `v0.21.0`.
- **GitHub:** `git push` de `develop` voltou a funcionar em 28/11 (`4ff8950b`); workflows e `gh` não reconferidos. Próximo: conferir a Verificação no CI e só então `content:publish` (atualiza `baseUrl` para `cdn.bellussi.dev`), com aprovação.
- **Acervo em `develop`:** 25 coleções, 1.469 entidades, 3.968 relações, 1.937 fontes, 186 leituras listadas (+ `stalinismo` unlisted; Ondas 30–45), 104 itinerários (onda 45 pendente na sessão do mapa). Leituras novas só em PT-BR (EN suspenso pelo Enzo).
- **Não commitado:** coleção `atlas-verbetes-citados` regenerada e raws em `scripts/ingestion/wiki-extract/raw/`.
- **Conteúdo IA:** tudo `pending` / `ok: null` com `[conferência de IA]`; publicação é decisão humana.
- **Itinerários:** ampliação de 76 dos 110 em [revisão editorial](../content/drafts/itineraries-2026-11-29/manifest.json), com 109 paradas, 31 ramos e 11 complementos em inglês. Cobertura validada: 6–7 paradas e 2–3 ramos em todos. Descolonização e Sul Global conciliado com o dossiê da ONU.
- **Conexões e roadmap (29/11, local):** `75910ba2`…`4e6d6c63`. `npm run content:links` regenera conexões derivadas de leituras, ficha→leituras e leitura→itinerários; rode após mudar grafo, leituras ou itinerários. Itinerário marca paradas lidas (`sessionStorage`); paginador duplo e grade 2x2 em altura de tela. `ng` exige Node ≥ 24.15: use o nvm (24.21), config `atlas-node24` em `.claude/launch.json`.

- **Frentes 29/11 (local, sem push):** cache sha256 do `content:build` (`c7e9f989`; 35 s → 1,3 s sem mudança, frio ~24 s; [perf-baseline](archive/2026-11/perf-baseline.md)); invariantes (`936e1202`…`7e996175`, 15 provados em `test:content`, [invariantes](archive/2026-11/invariantes.md)); regressões dos fixes (`4761e58b`…`921fa0a8`: 80/184 com teste que falha no pai ou por mutação, 0 sem teste, 85 não testáveis/obsoletos, 8 só e2e; `enrich-wikidata-verbetes.spec.mjs` órfão desde `5b90fd5e` quebra `test:content`; [fix-regressions](archive/2026-11/fix-regressions.md)); subtração (`2b143fcb`…`61d32f2e`: -4,2% de código, piso documentado em [subtracao](archive/2026-11/subtracao.md)). `npm test` exige `NODE_OPTIONS=--max-old-space-size=8192`; `generated/content/` acumula 15 GB sem poda. Ao remover worktree com junção de `node_modules`, apague a junção antes (o `git worktree remove` a segue).

## Pendências

1. Infra (`#83`): deploy de `v0.22.0`, `content:publish`, revisar `#83`.
2. Revisão humana (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#94`, `#95`, `#119`, `#123`): rascunhos, Android real (`#93`), filas RAG e promoção de `conservadorismo`. Rascunhos de socialismo e ONU aguardam decisão.
3. Produto e a11y: leitor de tela (`#13`), INP/zoom 200% (`#31`), crop/lightbox mobile (`#33`).

## Próxima ação

Seguir com ondas de temas novos em PT-BR (sessão principal), lacunas do grafo e itinerários (sessões paralelas); rodar `npm run lint`, `typecheck` e `test`; push e publicação só com aprovação.

## Mapa rápido

[`../AGENTS.md`](../AGENTS.md) · [`agents/PROMPT-SYSTEM.md`](agents/PROMPT-SYSTEM.md) · [`operations/PRODUCAO.md`](operations/PRODUCAO.md) · [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md)
