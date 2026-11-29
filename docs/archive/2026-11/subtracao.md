# Subtração de código e dependências (29/11/2026)

Meta pedida: -50% de linhas em `src` + `scripts` e -30% de dependências, com `dist/` idêntico depois de cada lote. **Resultado: -4,2% de linhas e -4,7% de dependências.** A meta não foi atingida; abaixo, o porquê de cada parte que sobrou.

## Baseline corrigido

O número de partida (`git ls-files src scripts | xargs wc -l` = 43.685) não mede o repositório: o `xargs` divide a lista em lotes e cada lote imprime seu próprio `total`; 43.685 é só o do último lote. A soma real das linhas rastreadas é 2,09 milhões, quase tudo JSON de ingestão (`scripts/ingestion/**/candidates`, `raw/`, `discovery/`).

Métrica usada aqui, só código (`.ts .mjs .cjs .js .html .scss` em `src` e `scripts`):

|                   |             linhas | arquivos rastreados em `src`+`scripts` |
| ----------------- | -----------------: | -------------------------------------: |
| `f943541a` (base) |            126.437 |                                    939 |
| `ad0504c7` (fim)  |            121.078 |                                    906 |
| diferença         | **-5.359 (-4,2%)** |                                    -33 |

Dependências: 16 + 27 = 43 → 16 + 25 = 41 (-2, -4,7%).

## Trava de `dist/`

Dois builds seguidos do mesmo commit (`f943541a`) não saem idênticos: 1.816 HTML prerenderizados mudam os ids de hidratação do Angular (`"t47"` vira `"t15"` em `__nghData__`, pela ordem dos workers de prerender) e `health.json` grava a hora. JS e CSS saem byte a byte iguais. A trava aplicada foi, portanto: **todo `.js`/`.css` com o mesmo nome (o nome é hash do conteúdo) e todos os demais arquivos da raiz iguais**; HTML e `health.json` ficam fora por não serem determinísticos.

Com esse critério, o build final (`ad0504c7`) bate com o baseline. O lote 1 também foi conferido isolado (`536c0609`); os lotes 2 e 3 não tocam código que entra no build.

## Commits

| commit     | escopo                                                                                                                                                                    | diff stat                                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `536c0609` | `refactor(ui)`: remove `ideology-atlas`, `card-carousel`, `halftone-figure`, `select-menu` e a diretiva `editorial-link`, que nenhuma rota, template ou serviço importava | 18 files changed, 2114 deletions(-)                |
| `7ae2d563` | `chore(scripts)`: remove 12 scripts pontuais de `scripts/content` (auditorias, classificações, enriquecimentos) sem entrada no `package.json` nem import                  | 12 files changed, 2915 deletions(-)                |
| `493c1193` | `chore(deps)`: remove `build-world-map-base.mjs`, `topojson-client` e `world-atlas`                                                                                       | 3 files changed, 2 insertions(+), 309 deletions(-) |
| `ad0504c7` | `refactor(core)`: remove tipos sem consumidor e `analytics-paths.ts` (só o próprio teste o importava)                                                                     | 6 files changed, 56 deletions(-)                   |

Checagens no estado final: `npm run lint` (ESLint, `architecture/boundaries`, Prettier), `npm run typecheck`, `npm run test:content`, `npm run test:ingestion` e `npm test` (93 arquivos, 611 testes) passaram. E2E: 221 de 224 passaram. Os 3 que falharam dependem de tempo (INP abaixo de 250 ms em `/leitura/marxismo/` e `/leitura/liberalismo/`, e sincronia dos controles de leitura): numa segunda rodada, 2 passaram e o INP de marxismo falhou de novo. O JS servido é byte a byte o do baseline.

## Tentado e desfeito

- **Remover `autoprefixer`**: o CSS perde `-webkit-text-decoration` e ganha/perde `-moz-tab-size`, então o `dist` muda. Fica.
- **Remover 13 exports sem consumidor** (`filterDiscoveryIndex`, `placeMapLabels`, `linksOf`, `explorerRecordGroups`, `explorerSorts`, `chronologyGroups`, `chronologyGroupOf`, `resolveOpeningFigures` e 4 helpers privados, `largestPairDifference`, `readingOf`, `SUPPORTED_LOCALES`), com os testes que só cobriam esse código (-500 linhas): o comportamento não muda, mas o esbuild renomeia aliases de import em 4 chunks, e isso quebra a trava. Desfeito.
- **Enxugar `desk-graph.ts`** (deixar só `kindLabel`, -210 linhas): tirar o import de `kind-icon` muda `main` e 2 chunks. Desfeito.

Com um critério de `dist` semântico (mesmos bytes depois de normalizar nomes curtos do minificador), esses três itens entrariam sem risco. Decisão do Enzo.

## O que sobrou e por que é necessário

**`src` (≈88 mil linhas).** Quase tudo entra no bundle. Remover duplicação entre componentes de ideologia, ou qualquer refatoração de código vivo, muda o JS gerado; com a trava de `dist` idêntico, só sai daqui código que o bundler já descartava. Depois dos lotes acima, todo arquivo de `src` tem consumidor fora do próprio teste. Os maiores (`ideology-readings.ts`, 5,5 mil; `reading-links.generated.ts`, 3,9 mil; `reading-connections.generated.ts`, 3,3 mil) são dados do acervo em TypeScript; os dois `.generated.ts` são regenerados por `npm run content:links` e versionados pelas sessões de conteúdo. Tirá-los do git exigiria gerar no `pre*` e mudar o fluxo dessas sessões.

**`scripts/tradicao` (10,9 mil).** Pipeline ativo de leituras e imagens, alterado até 28/11, ligado a 10 comandos `tradicao:*`. Usa `@anthropic-ai/sdk`.

**`scripts/content` (≈7 mil depois do corte).** `build-content` e `fetch-content` rodam em todo `pre*`/`prebuild`; os demais estão no `package.json` (`content:*`, `editorial:apply`, `itinerary:check`, `translations:check`, `release:verify`, `enrich:apply`). Mantidos de propósito, sem entrada no `package.json`: `generate-itinerary-llm.mjs` (e as filas `itineraries-*.json`) e `expand-graph-llm.mjs`, porque as sessões paralelas de itinerários e de lacunas do grafo trabalham com eles agora.

**`scripts/ingestion/firecrawl` (3,2 mil) e `wiki-extract` (1,8 mil).** Em uso (commits de 27 e 28/11), comandos `firecrawl:*` e `wiki:extract`, cobertos por `test:ingestion`.

**`scripts/ingestion/wikimedia` + `ingest-*`, `discover-*`, `select-*`, `verify-ingestion` (≈3 mil).** Sem commit desde 07/11, mas listados no `AGENTS.md`, chamados pelo `npm run verify` (`ingest:fetch-raw`, `ingest:verify`) e com o cliente compartilhado pelo `wiki-extract`. Candidato a aposentadoria, mas é decisão de produto, não limpeza.

**`scripts/infra`, `release`, `metrics` (≈3,2 mil).** Deploy, R2, retenção, release e changelog. Cada um tem comando no `package.json`; vários são exigidos pelo `PRODUCAO.md`.

**`scripts/brand/render-og.mjs` (300).** Sem comando, mas é o único jeito de regenerar as imagens OG versionadas.

**Dependências que ficam (41).**

- Runtime (16): Angular (`common`, `compiler`, `core`, `platform-browser`, `platform-server`, `router`, `ssr`, `cdk`), `rxjs`, `tslib`, `zod`, `d3-force`, `d3-scale`, `d3-shape`, `driver.js` (tour) e `@lucide/angular`. Todas importadas pelo app ou pelo prerender.
- Build e qualidade: `@angular/build`, `@angular/cli`, `@angular/compiler-cli`, `typescript`, `tailwindcss` + `postcss` + `autoprefixer` (mudam o CSS), `eslint` + `@eslint/js` + `angular-eslint` + `typescript-eslint` + `eslint-plugin-simple-import-sort` (tirar algum desliga regra), `prettier` e `husky` (`commit-msg`).
- Testes: `vitest`, `jsdom`, `@playwright/test` e `@axe-core/playwright`.
- Tipos: `@types/d3-*` e `@types/node`.
- `@emnapi/core` e `@emnapi/runtime`: sem import, mas registrados de propósito em `14c83c77` para o `npm ci` do Linux no CI.
- `@anthropic-ai/sdk`: pipeline `tradicao`.
