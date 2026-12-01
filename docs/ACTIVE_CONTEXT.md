Status: atual
Última verificação: 01/12/2026

# Contexto vivo do ATLAS

Estado atual (≤ 3 KB). [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md) · [Métricas](../generated/release-summary.json). Entregas também registradas no Obsidian em Projetos/ATLAS.

## Estado

- **Branch:** `develop` sincronizada com `origin/develop` em `5a035425` (após Ondas 50–52, enriquecimento profundo do grafo com grau mínimo 6 em todos os 1.510 nós, e fechamento de `#10`, `#31`, `#33`).
- **Acervo e grafo em `develop`:** 235 leituras (234 listadas; 202 com conexões derivadas), 143 itinerários com leituras, e todos os 1.510 nós do grafo com ≥ 6 conexões (média 8,46).
- **CI e Release (`v0.25.0`):** `content:publish` concluído (`content/content-pointer.json` em `92c2c256...`); PR `#166` (`develop` → `master`) aberto com `quality`, `build`, `unit-tests`, `e2e (2/6, 3/6, 5/6, 6/6)` passando e `e2e (4/6)` falho (não mergeado).
- **Verificações locais:** `content:build`, `content:links`, `typecheck`, `lint:architecture` (6/6), `format:check` e `test:content` (304/304) passaram. `ng lint` / `ng test` exigem Node ≥ 24.15 (24.21.0 está no nvm, sombreado por `C:\Program Files\nodejs\node.exe` v24.13.0).

## Pendências

- **Release / CI:** abrir PR `develop` → `master` (ou disparar CI) para validar os novos commits antes de rodar `content:publish` e taggear release.
- **Fora de escopo desta sessão:** `#83` (raw no R2), PRs `#165`/`#156` (README/INP) e `#93` (Android real).
- **Revisão humana:** dossiês (`#6`, `#8`, `#9`, `#10`, `#32`), filas e promoções (`#92`, `#94`, `#95`, `#119`, `#123`), leitura com leitor de tela (`#13`) e Ondas 50–52 (`ok: null`).

## Próxima ação

Abrir PR/rodar CI para validar `develop` e então executar `content:publish` e release em `master`.
