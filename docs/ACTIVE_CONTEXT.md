Status: atual
Última verificação: 01/12/2026

# Contexto vivo do ATLAS

Estado atual (≤ 3 KB). [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md) · [Métricas](../generated/release-summary.json). Entregas também registradas no Obsidian em Projetos/ATLAS.

## Estado

- **Branch:** `develop` local em `16f808ea` (12 commits à frente de `origin/develop` `3bc2e761`), incluindo commits de contexto (`6f1b78dd`), a11y/INP (`4d13b107`), crop mobile (`0b4c146d`) e 7 itinerários da onda 49 (`16f808ea`; 125 itinerários com leituras, 211 leituras).
- **CI e PRs:** `develop` verde nos últimos 5 runs. PRs `#165` e `#156` bloqueados apenas por `e2e/quality.spec.ts` (INP < 250ms em `/leitura/liberalismo/` e `/leitura/marxismo/`).
- **Firecrawl (30/11):** 115 fontes, 90 pendentes, zero problemas de metadados; 18 rascunhos na fila (71 afirmações e 55 relações propostas).
- **Editorial:** manter rascunhos com `ok: null` e `[conferência de IA]`. `test:content` passou 304/304. `#92` sem referências quebradas; `#95` com 17 `human_ok: null` restantes; `#9` com 211/214 `com-fontes`.
- **Verificações locais:** `typecheck`, `lint:architecture`, `format:check`, `content:links` e `test:content` passaram. `ng lint` / `ng test` exigem Node ≥ 24.15 (ambiente atual em v24.13.0). Para `npm test`, usar `NODE_OPTIONS=--max-old-space-size=8192`.

## Pendências

- Infra (#83): decisão humana sobre `ingest:publish-raw` (estágio 12) ou descarte formal do raw; `git push` e `content:publish` aguardam aprovação.
- Revisão humana: dossiês (#6, #8, #9, #10, #32), filas e promoções (#92, #94, #95, #119, #123), socialismo e ONU.
- Produto e acessibilidade: validação manual com leitor de tela (#13), re-medição de INP e zoom 200% (#31), inspeção visual de crop (#33). Android real (#93) dispensado.

## Próxima ação

Aguardar aprovação para `git push` de `develop` (e eventual `content:publish`), além da revisão humana das filas/issues abertas.
