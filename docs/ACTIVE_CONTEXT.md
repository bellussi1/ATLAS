Status: atual
Última verificação: 01/12/2026

# Contexto vivo do ATLAS

Estado atual (≤ 3 KB). [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md) · [Métricas](../generated/release-summary.json). Entregas também registradas no Obsidian em Projetos/ATLAS.

## Estado

- **Branch:** `develop` sincronizada com `origin/develop` em `e1bd48de` (após Ondas 50–52, enriquecimento de 24 arquivos `content/graph/` e fechamento de `#10`, `#31`, `#33`).
- **Acervo atual em `develop`:** 235 leituras (234 listadas; 32 das Ondas 49–52 auditadas com 0 desvios) e 143 itinerários com leituras (25 novos auditados com 0 desvios).
- **Issues fechadas:** `#10`, `#31` e `#33`.
- **CI e Release:** não foi gerado run de CI para os pushes diretos em `develop`; `content:publish` e release em `master` não foram executados.
- **Verificações locais:** `content:build`, `content:links`, `lint:architecture` (6/6), `format:check` e `test:content` (304/304) passaram. `typecheck` reportou valores de `relation` fora de `ReadingRelation` em `ideology-readings.ts` (linhas 6131–6786). `ng lint` / `ng test` exigem Node ≥ 24.15 (24.21.0 está no nvm, sombreado por `C:\Program Files\nodejs\node.exe` v24.13.0).

## Pendências

- **Release / CI:** abrir PR `develop` → `master` (ou disparar CI) para validar os novos commits antes de rodar `content:publish` e taggear release.
- **Fora de escopo desta sessão:** `#83` (raw no R2), PRs `#165`/`#156` (README/INP) e `#93` (Android real).
- **Revisão humana:** dossiês (`#6`, `#8`, `#9`, `#10`, `#32`), filas e promoções (`#92`, `#94`, `#95`, `#119`, `#123`), leitura com leitor de tela (`#13`) e Ondas 50–52 (`ok: null`).

## Próxima ação

Abrir PR/rodar CI para validar `develop` e então executar `content:publish` e release em `master`.
