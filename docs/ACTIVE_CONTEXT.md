Status: atual
Última verificação: 30/11/2026

# Contexto vivo do ATLAS

Estado atual (≤ 3 KB). [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md) · [Métricas](../generated/release-summary.json). Entregas também registradas no Obsidian em Projetos/ATLAS.

## Estado

- **Branch:** `develop` local em `8250a009` (onda 49), oito commits à frente da referência local `origin/develop` (`3bc2e761`).
- **Itinerários:** a ampliação de 76 dos 110 percursos entrou no remoto em `c3bc3059`, com 109 paradas, 31 ramos e 11 complementos EN. A cobertura de 6–7 paradas e 2–3 ramos foi validada nesse lote, antes das ondas seguintes.
- **Firecrawl (30/11):** 115 fontes, 90 pendentes, zero problemas de metadados. Quatro capturas via MediaWiki indexadas fora do repositório em `firecrawl-2026-11-30/index/firecrawl_corpus`, na pasta do agente. 124 trechos indexados, um filtrado pelo detector de instruções embutidas. A fila tem 18 rascunhos (71 afirmações e 55 relações propostas).
- **Editorial:** manter rascunhos com `ok: null` e `[conferência de IA]`. Priorizar revisão das fontes dos dossiês (#9) e rascunhos de leituras (#140), com i18n sob demanda (#149).
- **Verificações locais:** [cache do build](archive/2026-11/perf-baseline.md), [invariantes](archive/2026-11/invariantes.md), [regressões](archive/2026-11/fix-regressions.md) e [subtração](archive/2026-11/subtracao.md). Angular exige Node ≥ 24.15. Para `npm test`, usar `NODE_OPTIONS=--max-old-space-size=8192`. Antes de remover worktree, desvincular a junção de `node_modules`.

## Pendências

- Infra (#83): conferir CI e estado do deploy antes de publicar. Observabilidade dos Workers (#117) fechada.
- Revisão humana: dossiês (#6, #8, #9, #10, #32), filas e promoções (#92, #94, #95, #119, #123), socialismo e ONU.
- Produto e acessibilidade: leitor de tela (#13), INP/zoom (#31), crop/lightbox (#33), Android real (#93).

## Próxima ação

Conferir evidência de cada proposta antes de promover. Rodar `npm run content:links` após mudar grafo, leituras ou itinerários. Push e publicação exigem aprovação.
