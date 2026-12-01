# Baseline e ganho do `content:build` (29/11/2026)

Medido em Windows 11, Node 24.13/24.21, árvore de `develop` em `b8b27e53` com o conteúdo local.

| Medida | Antes | Depois |
| --- | --- | --- |
| `npm run content:build`, entradas inalteradas (5 execuções) | 35,1 s mediana (28,2 · 28,5 · 35,1 · 39,1 · 66,4) | 1,31 s mediana (1,26 · 1,30 · 1,31 · 1,45 · 1,52) |
| Só o processo Node (`build-content-cli.mjs`), sem o overhead do npm | 35 s | 0,46 s mediana (0,45 · 0,45 · 0,46 · 0,47 · 0,47) |
| Build a frio (entrada alterada) | 35 s | 31 s (sem mudança de algoritmo) |

Ganho com entradas inalteradas: **~27x via npm, ~76x no processo**. `content:build` roda antes de `start`, `test`, `lint`, `typecheck`, `watch` e `build`.

## Trava

`manifest.json`, `home-stats.json`, `translation-stale-queue.json` e `testing/content-fixture.json` saem com sha256 idêntico antes e depois (a compilação forçada com `ATLAS_CONTENT_FORCE=1` reproduz o mesmo release `5dbc6d85…`). O cache só pula a compilação quando o sha256 de todas as entradas e de todas as saídas bate, e quando todo artefato do manifesto existe com o tamanho declarado.

## Onde está o piso

- **Caminho quente (0,46 s):** é hashear `content/` (35 MB), `src/` e o código de `scripts/`. O overhead fixo do `npm run` (~0,85 s) fica fora do script.
- **Caminho frio (26 s de CPU, perfil `--cpu-prof`):** layout de rede com d3-force e similaridade O(n²) (~8 s), `buildReadingPackage` (~5,7 s, sendo ~3,2 s em `toLocaleLowerCase` repetido por leitura × entidade), validação Zod (~1,5 s), escrita e hash (~3 s). Para baixar o frio é preciso mexer nesses algoritmos, e o resultado em ponto flutuante precisa ficar byte a byte igual. Isso não foi feito.

## Achados

- `generated/content/` acumula 15 GB de artefatos endereçados por hash, de releases antigos: nada poda esse diretório (o `prune-cache.mjs` só cuida de `generated/content-cache`).
- `scripts/` tem 2,7 GB, quase tudo raws de ingestão. Por isso o cache considera só o código dentro de `scripts/`.
- `npm test` estoura o heap padrão de 4 GB no bundle do Vitest (`FATAL ERROR … heap out of memory`, ~94 s). Com `NODE_OPTIONS=--max-old-space-size=8192` passa: 98 arquivos de teste, 188 s.
