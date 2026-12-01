Status: atual
Última verificação: 01/12/2026

# Contexto vivo do ATLAS

Estado atual (≤ 3 KB). [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md) · [Métricas](../generated/release-summary.json). Entregas também registradas no Obsidian em Projetos/ATLAS.

## Estado

- **Branch:** `develop` em `f8cad909` (grafo com 9.100 relações e 100% dos 1.510 nós com ≥ 6 conexões); `master` em `41e3a728` (`v0.25.0`).
- **Release `v0.25.0`:** publicada no R2 (`98f2a907...`), tag `v0.25.0` e GitHub Release em `https://github.com/bellussi1/ATLAS/releases/tag/v0.25.0` (espelhada com `/changelog`).
- **Acervo e grafo:** 235 leituras (234 listadas; 207 com conexões derivadas), 143 itinerários com leituras, **9.100 relações** no grafo e **1.510/1.510 nós** com ≥ 6 conexões (mínimo 6, média 12,05).
- **Issues fechadas:** `#10`, `#31` e `#33` (além dos PRs de README `#156` e `#165`).
- **Verificações:** `content:build`, `content:links`, `typecheck`, `lint:architecture` (6/6), `format:check` e `test:content` (304/304) passaram.

## Pendências

- **Release / CI:** abrir PR `develop` → `master` (ou disparar CI) para validar os novos commits antes de rodar `content:publish` e taggear release.
- **Fora de escopo desta sessão:** `#83` (raw no R2), PRs `#165`/`#156` (README/INP) e `#93` (Android real).
- **Revisão humana:** dossiês (`#6`, `#8`, `#9`, `#10`, `#32`), filas e promoções (`#92`, `#94`, `#95`, `#119`, `#123`), leitura com leitor de tela (`#13`) e Ondas 50–52 (`ok: null`).

## Próxima ação

Abrir PR/rodar CI para validar `develop` e então executar `content:publish` e release em `master`.
