Status: atual
Última verificação: 01/12/2026

# Contexto vivo do ATLAS

Estado atual (≤ 3 KB). [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md) · [Métricas](../generated/release-summary.json). Entregas também registradas no Obsidian em Projetos/ATLAS.

## Estado

- **Branch:** `develop` sincronizada com `origin/develop` em `d70f24d7` (após Ondas 50, 51 e 52 + correções de `#10`, `#31` e `#33`).
- **Acervo atual em `develop`:** 235 leituras (234 listadas; +24 leituras novas nas Ondas 50–52, 12 capítulos cada, PT-BR, `[conferência de IA]`) e 143 itinerários com leituras (+18 itinerários novos nas Ondas 50–52).
- **Issues tratadas:** `#10` (coordenadas verificadas para `place-palau`), `#31` (`content-visibility: auto` em `ideology-block`), `#33` (`object-position` no `record-card`).
- **CI e Release:** não foi gerado run de CI para os pushes diretos em `develop` (último run registrado é `release v0.24.0` de 29/11); por segurança, `content:publish` e release em `master` não foram executados.
- **Verificações locais:** `typecheck`, `lint:architecture` (6/6), `format:check`, `content:links` e `test:content` (304/304) passaram. `ng lint` / `ng test` exigem Node ≥ 24.15 (ambiente atual em v24.13.0).

## Pendências

- **Release / CI:** abrir PR `develop` → `master` (ou disparar CI) para validar os novos commits antes de rodar `content:publish` e taggear release.
- **Fora de escopo desta sessão:** `#83` (raw no R2), PRs `#165`/`#156` (README/INP) e `#93` (Android real).
- **Revisão humana:** dossiês (`#6`, `#8`, `#9`, `#10`, `#32`), filas e promoções (`#92`, `#94`, `#95`, `#119`, `#123`), leitura com leitor de tela (`#13`) e Ondas 50–52 (`ok: null`).

## Próxima ação

Abrir PR/rodar CI para validar `develop` e então executar `content:publish` e release em `master`.
