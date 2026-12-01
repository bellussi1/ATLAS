Status: atual
Última verificação: 01/12/2026

# Contexto vivo do ATLAS

Estado atual (≤ 3 KB). [Histórico](archive/2026-11/active-context-history.md) · [Decisões](DECISIONS.md) · [Métricas](../generated/release-summary.json). Entregas também registradas no Obsidian em Projetos/ATLAS.

## Estado

- **Branch:** `develop` em `63c8f0b9`, mergeada em `master` (`41e3a728`) via PR `#166`.
- **Release `v0.25.0`:** publicada no R2 (`content/content-pointer.json` em `98f2a907...`), tag `v0.25.0` enviada e GitHub Release criada em `https://github.com/bellussi1/ATLAS/releases/tag/v0.25.0` (espelhada com `/changelog`).
- **Acervo e grafo:** 235 leituras (234 listadas; 202 com conexões derivadas), 143 itinerários com leituras, e todos os 1.510 nós do grafo com ≥ 6 conexões (média 8,46).
- **Issues fechadas:** `#10`, `#31` e `#33` (além dos PRs de README `#156` e `#165`).
- **Verificações:** CI do PR `#166` verde (`quality`, `build`, `unit-tests`, `e2e (1/6..6/6)`, `verify`, `CodeQL`, `secrets`). `test:content` 304/304.

## Pendências

- **Release / CI:** abrir PR `develop` → `master` (ou disparar CI) para validar os novos commits antes de rodar `content:publish` e taggear release.
- **Fora de escopo desta sessão:** `#83` (raw no R2), PRs `#165`/`#156` (README/INP) e `#93` (Android real).
- **Revisão humana:** dossiês (`#6`, `#8`, `#9`, `#10`, `#32`), filas e promoções (`#92`, `#94`, `#95`, `#119`, `#123`), leitura com leitor de tela (`#13`) e Ondas 50–52 (`ok: null`).

## Próxima ação

Abrir PR/rodar CI para validar `develop` e então executar `content:publish` e release em `master`.
