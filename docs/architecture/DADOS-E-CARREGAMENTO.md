Status: atual
Última verificação: 20/11/2026

# Dados particionados e carregamento

Fase 2 implementada em 01/11/2026. Angular 21 standalone, Router, TypeScript strict, Zod e static-first preservados. Rotas: `/`, `/marxismo` e `/liberalismo`; esta fase não publica catálogos nem verbetes.

## Fontes canônicas e derivados

```text
src/content/knowledge/manifest.json
  → collections/<atlas-id>.<sha256>.json (uma coleção por arquivo)
  → leitura e validação global, preservando ordem e referências entre coleções
  → scripts/content/build-content.mjs (offline)
  → generated/content/manifest.json
      + 13 snapshots de coleção, com hash
      + search.<hash>.json, adjacency.<hash>.json, layouts.<hash>.json
      + bundle.<hash>.json e network-bundle.<hash>.json (pacotes de rota)
  → assets Angular /content/* + leitor SSR
  → ContentRepository + resolver das leituras
  → apresentação dos índices e layouts já prontos
```

- O antigo `src/content/atlas.json` foi removido. O grafo é composto em memória a partir das coleções; não há segunda fonte global mantida à mão.
- Baselines globais antigos da ingestão ficam imutáveis em `scripts/ingestion/wikimedia/raw` como registro de reprodução, não como base ativa.
- O manifesto canônico traz ID, versão, data do grafo e a lista ordenada de coleções com arquivo e hash. Snapshots seguem o mesmo contrato Zod. IDs, slugs, prosa, fontes, evidências, estados, datas, licenças e ordem editorial foram preservados e comparados com o baseline completo.
- `scripts/content/source-graph.mjs` concentra leitura, serialização e escrita. `readSourceGraph()` valida hashes, o grafo global e a unicidade dos QIDs, reutilizando a reconciliação da ingestão. `writeSourceGraph()` valida antes de gravar, cria arquivos imutáveis por hash e troca o manifesto por rename. Versões anteriores não são apagadas automaticamente.
- O Git mantém LF nesta árvore; o formatador ignora coleções com checksum. Alterações passam pelo escritor, que atualiza o manifesto; não editar um arquivo com hash no nome sem atualizá-lo.

## O que o build calcula

- **Busca:** reaproveita `buildDiscoveryIndex` (texto normalizado, aliases, tipos, estados e backlinks de fontes e relações). A busca da Home segue limitada às duas leituras; o índice global não cria sozinho uma experiência pública.
- **Adjacência:** para cada entidade, relações de entrada e saída com ID do atlas, ID da relação, destino, natureza, rótulo orientado, contexto, incerteza, período e referências de evidência. O runtime só filtra por tipo, direção, coleção e período.
- **Atlas:** pontos da espiral, centro e ordem dos registros pré-calculados. O componente mapeia a raiz e a seleção para esses pontos, sem trigonometria nem simulação no navegador. Qualquer entidade pode ser raiz; não há duplicação quadrática de coordenadas.
- **Rede enxuta:** `network.<hash>.json` projeta só o que `/grafos` lê: identidade, tipo, resumo, período, estado editorial, até três claims por entidade, licenças e relações. Seções, revisões, evidências, citações e fontes longas ficam fora. A projeção caiu de **12,6 MB** (coleções completas) para **3,1 MB** no release local.
- **Dossiê editorial:** valida os snapshots publicados pelo registro `publishedIdeologies`; gera nós, curvas e altura dos grafos e posições e marcas dos eixos temporais de cada bloco. Filtros não recalculam geometria. Exemplos não publicados não entram no registro de layouts.

Os algoritmos seguem nas funções puras existentes (`knowledge-graph.ts`, `discovery-index.ts`, `visualization-geometry.ts`), mas os consumidores públicos recebem resultados materializados. D3 não entra no chunk do grafo: `network-layout.ts` concentra a simulação e é importado dinamicamente só quando `layouts.network` falta. A posição visual é arranjo editorial, não medida de influência histórica nem de similaridade ideológica.

O compilador Node 24 usa `module.registerHooks` só para resolver aliases e extensões dos módulos TS puros. Não executa Angular nem duplica contratos. Sem dependências novas. O manifesto público é escrito por último, após validar entradas e gerar recursos. JSON publicado compacto; fontes canônicas legíveis. Sem timestamps nos derivados: conteúdo igual gera os mesmos bytes e hashes no ambiente testado.

## Comandos

```powershell
npm run content:build
npm run test:content
npm run build
```

Os scripts `start`, `watch`, `test`, `typecheck`, `lint` e `build` têm hooks que geram os artefatos. `generated/` fica fora do Git; um clone novo não depende de arquivos gerados no computador do autor. Comandos Angular executados diretamente precisam de `npm run content:build` antes. Após alterar conteúdo durante a sessão, regenerar e recarregar a página; não há watcher adicional de conteúdo.

`generated/testing/content-fixture.json` é projeção para testes, não asset público. `src/testing/content-fixture.ts` fornece dados e providers aos testes. A regra arquitetural impede imports de `@testing/*` no código de produção. Snapshots canônicos e fixtures geradas não entram no bundle cliente.

## Modo local

O build normal chama `content:fetch` e lê o release pinado no R2. Para trabalhar sem rede e ver o release local antes de publicar:

```bash
npm run content:build
npm run content:local   # monta pointer e cache a partir de generated/content
npm run build:local     # prerender com o cache local
npm run preview:local   # serve dist + /content na porta 4305
```

`content:local` grava `generated/content-cache/pointer.json` com `baseUrl` local e os artefatos por hash. O `preview:local` define `window.__ATLAS_CONTENT_BASE__` apenas na porta 4305; a produção continua lendo o R2. `content:prune` remove releases antigos do cache e artefatos órfãos do build, preservando o ponteiro pinado e o release local. `npm run clean -- --deep --yes` remove o cache bruto da Wikipédia e outros diretórios regeneráveis.

## Carregamento, cache e hidratação

- `knowledgeContentResolver` prepara o conteúdo antes de ativar cada leitura; o componente mantém acesso síncrono ao grafo validado. Home não solicita o acervo. `loadCollection(id)` busca uma coleção; `loadKnowledgeGraph()` lê o `bundle.<hash>.json` (grafo, busca, adjacência, layouts e leituras). `loadNetworkGraph()` lê o `network-bundle.<hash>.json`; releases sem os pacotes caem no manifesto e nas coleções.
- **Política atual:** o ponteiro publicado traz pacotes por profundidade e por leitura, e cada rota baixa **um** pacote, além do `pointer.json`:
  - `readingPackages[slug]` (`/leitura/:slug`, via `dossierContentResolver`): pacote autocontido da leitura (`page`, `supplement`, coleção focal completa, entidades/evidências/fontes referenciadas e entradas de hover sem seções completas), variando de `591 KB` (`adam-smith`) a `2,11 MB` (`social-democracia`) crus (`1,32 MB` em `marxismo`).
  - `readingBundle` (`/verbete/*` e `/itinerario/*`): grafo completo, relações (adjacência), índice por id (título, caminho, tipo, traduções), leituras e itinerários. Sai de dentro dele o que só o explorador usa: `searchText` e `backlinks` do índice (cerca de 10 dos 12,6 MB) vêm vazios.
  - `bundle` (explorador `/acervo/*`): o mesmo conteúdo com busca de texto e backlinks completos (`33,78 MB` crus).
  - `networkBundle` (`/grafos` e `/mapa`): projeção enxuta do grafo e o layout da rede (`5,12 MB` crus).
  Os três carregam só `layouts.network`, o único layout lido em runtime; `layouts.exploration`, `atlases` e `editorial` (2,3 MB) ficam no `layouts.<hash>.json` avulso. Releases sem `readingBundle` caem em `bundle`; sem pacotes, no manifesto e nas coleções. O repositório guarda a profundidade do estado (`network` < `reading` < `full`): quem pede menos reaproveita o que há, quem pede mais troca o estado no lugar, e uma carga `reading` não baixa nada se a `full` já está em curso. O pacote preserva consumidores síncronos e todas as conexões globais, inclusive fontes e relações de outros atlas. Fatiar mais (por atlas, sem as coleções de `atlas-verbetes-citados`, 12 MB) pede carregamento assíncrono de fichas e do vocabulário de hover; fica para uma mudança deliberada dos contratos.
- **Mapa:** os contornos Natural Earth (`natural-earth-globe.json`, ~200 KB) são um chunk próprio, buscado em paralelo ao `networkBundle` por um resolver da rota `/mapa` (`globeBaseMapResolver`); a página lê `route.snapshot.data['globe']`, então SSR e hidratação seguem síncronos. O `warmReading` do mapa e o hover em "Leituras" aquecem o `readingBundle`, não mais o `bundle`.
- **Navegador:** HttpClient busca o texto dos assets locais; o repositório valida tamanho, SHA-256, JSON, Zod e referências globais. Requisições simultâneas compartilham a mesma promessa; cada URL com hash fica em cache de memória durante a sessão e no cache HTTP imutável. A página nunca vê estado parcial. A sessão mantém sua versão coerente e não troca de manifesto entre seleções.
- **Prerender:** `app.config.server.ts` fornece um leitor de arquivos para `generated/content`, que não entra no browser. Os textos passam por TransferState; na hidratação são consumidos e removidos, evitando nova requisição. As três páginas seguem prerenderizadas e os controles operáveis após a hidratação.
- **Falhas:** HTTP com erro, hash divergente ou dado inválido impedem a ativação da leitura. Promessas com erro são descartadas, e a falha invalida o manifesto em cache para que o retry encontre uma versão corrigida. O shell mantém a página anterior, mostra aviso acessível e permite tentar de novo. Após recuperação, o foco vai ao conteúdo. Não substitui auditoria WCAG integral.

## Medição (20/11/2026, `build:local`, preview local sem compressão)

Antes: ponteiro de 5974a46a… (`bundle` 35 960 562 B, `networkBundle` 7 471 490 B). Depois: release 86f8e85f… . Bytes de conteúdo vêm do preview local (sem Brotli); em produção o Worker/Cloudflare comprime, então valem a proporção e a ordem de grandeza.

| Rota | Conteúdo antes | Conteúdo depois | JS depois (bruto) |
| --- | --- | --- | --- |
| `/` | 0 | 0 | 156 KiB |
| `/leitura/marxismo` | 35,96 MB (`bundle`) | 21,90 MB (`readingBundle`) | 342 KiB |
| `/mapa` | 7,47 MB (`networkBundle`) + 35,96 MB aquecidos em ociosidade | 4,90 MB (`networkBundle`) + 21,90 MB aquecidos em ociosidade | 313 KiB |
| `/grafos` | 7,47 MB | 4,90 MB | 253 KiB |

"Antes" são os bytes dos artefatos do release anterior (o código antigo baixava exatamente esses objetos); "depois" foi medido com Chromium (CDP, `encodedDataLength`) sobre o preview local. JS inicial e hashes do build: **448,81 kB** bruto / 113 kB transferido antes e depois (sem mudança); maior chunk lazy: `world-map-page` **341,74 kB** → `ideology-page` **236,01 kB** (o mapa ficou em 141,87 kB, mais 200,08 kB de contornos em chunk próprio, carregado só em `/mapa`). Redução do pacote de leitura: −39% bruto; `networkBundle`: −34%. `ideology-page` (236 kB) não tem divisão natural sem hidratação incremental (`@defer (hydrate on …)`), que o projeto não usa: um `@defer` comum tiraria atlas e debate do HTML prerenderizado.

Para rodar os E2E de carregamento sobre o release local, depois de `npm run build:local` execute `node scripts/security-headers.mjs` (sem os hashes de CSP o preview bloqueia o script inline que aponta para `/content`) e use a porta 4305 (o apontamento só vale nela).

## Integração com a ingestão

Sem `--output`, `runIngestion` publica o manifesto canônico de coleções, com as mesmas proteções contra sobrescrever curadoria posterior. Sem `--input`, a base vem de `readSourceGraphBytes()`. Saídas isoladas seguem como JSON completo em caminhos escolhidos. Data, configuração e respostas de capturas antigas permanecem congeladas; os dois replays existentes mantiveram os hashes da fase 1.

A publicação prepara as novas mídias, grava os novos shards e troca o manifesto por último. Falhas tratadas removem temporários; interrupção abrupta pode deixar órfãos, sem tornar um conjunto parcial a base ativa. Escrita concorrente por outro editor ainda exige coordenação; não há banco nem serviço de locks.

## Limites e rollback

- A arquitetura separa fontes de derivados e tira o grafo do JS, mas não promete redução de todo o tráfego inicial. Índices e TransferState também têm custo, registrado no relatório de qualidade.
- O índice interno preserva destinos de registro (`/verbete/*`) e de fontes (`/acervo/fontes`). As três páginas não expõem links novos fora do Router real; catálogos e permalinks reconciliam os destinos antigos com os redirecionamentos.
- Layouts compilados cobrem as visualizações das páginas públicas atuais. Componentes antigos não publicados continuam no repositório; não se declara eliminação de todo cálculo visual.
- O cache descrito é de sessão e TransferState. Cache HTTP, CDN e publicação são responsabilidade da hospedagem; não houve deploy. Em `public/_headers`, só `main-*.js`, `chunk-*.js`, `polyfills-*.js` e `styles-*.css` (nomes com hash) recebem `immutable`: o Pages concatena os cabeçalhos de todas as regras que casam, e o antigo `/*.js` somava `immutable` ao `no-cache` de `/analytics-config.js`.
- Artefatos com hash antigos podem permanecer em `generated` entre builds locais. Build em checkout limpo começa sem eles; o manifesto identifica os recursos da versão ativa.
- **Rollback:** reverter o commit da fase restaura o modelo anterior. Para rollback de conteúdo após a migração, restaurar o manifesto canônico e os shards versionados correspondentes; não editar hashes nem apagar capturas brutas.

Validação e medidas: [Dados e carregamento(../archive/2026-11/quality/DADOS-E-CARREGAMENTO.md).

Referências técnicas: [resolvers Angular](https://angular.dev/guide/routing/data-resolvers), [TransferState](https://angular.dev/api/core/TransferState) e [hooks de módulos Node](https://nodejs.org/api/module.html#moduleregisterhooksoptions). Implementação executada com Node 24.13 e Angular 21 do projeto.
