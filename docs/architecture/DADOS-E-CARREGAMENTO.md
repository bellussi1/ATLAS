Status: atual
Última verificação: 02/12/2026

# Dados particionados e carregamento

O compilador transforma as coleções canônicas em índices e pacotes de rota. O build usa o release fixado no repositório. O navegador carrega os artefatos imutáveis por hash.

## Fontes canônicas e derivados

```text
content/knowledge/manifest.json
  → collections/<atlas-id>.<sha256>.json (uma coleção por arquivo)
  → leitura e validação global, preservando ordem e referências entre coleções
  → scripts/content/build-content.mjs (offline)
  → generated/content/manifest.json
      + snapshots de coleção, com hash
      + search.<hash>.json, adjacency.<hash>.json, layouts.<hash>.json
      + pacotes por profundidade do grafo e por leitura
  → objetos imutáveis no R2 + cache local do prerender
  → ContentRepository + resolvers de rota
  → apresentação dos índices e layouts já prontos
```

- O grafo é composto em memória a partir das coleções.
- Baselines globais antigos da ingestão ficam imutáveis em `scripts/ingestion/wikimedia/raw` como registro de reprodução, não como base ativa.
- O manifesto canônico traz ID, versão, data do grafo e a lista ordenada de coleções com arquivo e hash. Snapshots seguem o mesmo contrato Zod. IDs, slugs, prosa, fontes, evidências, estados, datas, licenças e ordem editorial foram preservados e comparados com o baseline completo.
- `scripts/content/source-graph.mjs` concentra leitura, serialização e escrita. `readSourceGraph()` valida hashes, o grafo global e a unicidade dos QIDs, reutilizando a reconciliação da ingestão. `writeSourceGraph()` valida antes de gravar, cria arquivos imutáveis por hash e troca o manifesto por rename. Versões anteriores não são apagadas automaticamente.
- O Git mantém LF nesta árvore; o formatador ignora coleções com checksum. Alterações passam pelo escritor, que atualiza o manifesto; não editar um arquivo com hash no nome sem atualizá-lo.

## O que o build calcula

- **Busca:** reaproveita `buildDiscoveryIndex` (texto normalizado, aliases, tipos, estados e backlinks de fontes e relações).
- **Adjacência:** para cada entidade, relações de entrada e saída com ID do atlas, ID da relação, destino, natureza, rótulo orientado, contexto, incerteza, período e referências de evidência. O runtime só filtra por tipo, direção, coleção e período.
- **Atlas:** pontos da espiral, centro e ordem dos registros pré-calculados. O componente mapeia a raiz e a seleção para esses pontos, sem trigonometria nem simulação no navegador. Qualquer entidade pode ser raiz; não há duplicação quadrática de coordenadas.
- **Rede enxuta:** `network.<hash>.json` projeta só o que `/grafos` lê: identidade, tipo, resumo, período, estado editorial, até três claims por entidade, licenças e relações. Seções, revisões, evidências, citações e fontes longas ficam fora.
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

O build normal chama `content:fetch` e lê o release pinado no R2. Com as dependências instaladas, `preview:local` compila a base local, gera o cache e serve o resultado sem consultar o R2.

```bash
npm run preview:local
```

`content:local` grava `generated/content-cache/pointer.json` com `baseUrl` local e os artefatos por hash. O `preview:local` define `window.__ATLAS_CONTENT_BASE__` apenas na porta 4305; a produção continua lendo o R2. `content:prune` remove releases antigos do cache e artefatos órfãos do build, preservando o ponteiro pinado e o release local. `npm run clean -- --deep --yes` remove o cache bruto da Wikipédia e outros diretórios regeneráveis.

Para testar no celular conectado à mesma rede, compile com `npm run build:local` e inicie `npm run preview` com `ATLAS_PREVIEW_HOST` definido para o IPv4 local do computador. Abra `http://<ip-do-computador>:4305/grafos`. O preview escuta em loopback por padrão. Em HTTP na rede local, a verificação SHA-256 usa um módulo carregado sob demanda quando Web Crypto está indisponível.

## Carregamento, cache e hidratação

A compilação separa os quatro links em destaque da home (`generated/home-stats.json`) dos cartões completos do catálogo de leituras (`generated/reading-cards.json`). A seleção usa as mesmas métricas de popularidade e mantém a vaga editorial. As rotas de conteúdo pedem ao repositório a menor projeção que atende à página.

| Consumo                         | Entrada no ponteiro     | Dados                                                                                               |
| ------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------- |
| `/leitura/:slug`                | `readingPackages[slug]` | Dossiê, suplemento, coleção focal, entidades, evidências, fontes e termos de contexto referenciados |
| Verbetes e consultas de leitura | `readingBundle`         | Grafo, adjacência, índice por ID e metadados editoriais                                             |
| `/acervo/*`                     | `bundle`                | Grafo, busca textual e backlinks                                                                    |
| `/grafos` e `/mapa`             | `networkBundle`         | Projeção da rede e layout global                                                                    |

Releases antigos podem cair no `bundle` ou na combinação de manifesto e coleções. O repositório reaproveita uma projeção que já cubra a profundidade solicitada (`network` < `reading` < `full`). Pacotes por leitura são identificados pelo slug. O mapa também resolve o contorno Natural Earth sob demanda.

O navegador verifica o tamanho e o SHA-256 dos artefatos antes de interpretar o JSON. O cache por hash reaproveita requisições concorrentes e objetos imutáveis. Traduções seguem o mesmo princípio, com pacotes por leitura e shards de entidades em inglês quando disponíveis. O prerender lê os artefatos verificados em `generated/content-cache`. O repositório usa `TransferState` para textos de até 16 mil caracteres. Essa limitação evita repetir pacotes grandes no HTML.

O detalhe de itinerário transfere até três recomendações na chave de hidratação do slug atual. A página de catálogo mantém o índice completo para busca, filtros e paginação.

O compilador indexa as relações em uma passagem e guarda a direção, o rótulo e as evidências de cada vínculo na adjacência. A interface do grafo mantém os caminhos alternativos calculados enquanto o recorte e os nós de origem e destino forem os mesmos. Nos recortes densos, a colocação tenta nomes curtos de reserva quando os rótulos prioritários esbarram em outros elementos.

A interface mantém as duas traduções de cada chave no mesmo catálogo, com escolha síncrona da língua. O tour e suas etapas carregam quando o visitante chega a uma rota que oferece a visita guiada. Cada etapa de um caminho no grafo usa o predicado na direção percorrida e pode exibir a procedência já presente na projeção.

Falhas de rede, tamanho, hash ou formato descartam a requisição em andamento. O shell oferece nova tentativa quando a navegação falha.

## Medição histórica de 20/11/2026

Ambiente: `build:local` com preview sem compressão. Os valores a seguir registram a transição anterior aos pacotes por leitura.

Antes: ponteiro de 5974a46a… (`bundle` 35 960 562 B, `networkBundle` 7 471 490 B). Depois: release 86f8e85f… . Bytes de conteúdo vêm do preview local (sem Brotli); em produção o Worker/Cloudflare comprime, então valem a proporção e a ordem de grandeza.

| Rota                | Conteúdo antes                                               | Conteúdo depois                                              | JS depois (bruto) |
| ------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ | ----------------- |
| `/`                 | 0                                                            | 0                                                            | 156 KiB           |
| `/leitura/marxismo` | 35,96 MB (`bundle`)                                          | 21,90 MB (`readingBundle`)                                   | 342 KiB           |
| `/mapa`             | 7,47 MB (`networkBundle`) + 35,96 MB aquecidos em ociosidade | 4,90 MB (`networkBundle`) + 21,90 MB aquecidos em ociosidade | 313 KiB           |
| `/grafos`           | 7,47 MB                                                      | 4,90 MB                                                      | 253 KiB           |

"Antes" são os bytes dos artefatos do release anterior (o código antigo baixava exatamente esses objetos); "depois" foi medido com Chromium (CDP, `encodedDataLength`) sobre o preview local. JS inicial e hashes do build: **448,81 kB** bruto / 113 kB transferido antes e depois (sem mudança); maior chunk lazy: `world-map-page` **341,74 kB** → `ideology-page` **236,01 kB** (o mapa ficou em 141,87 kB, mais 200,08 kB de contornos em chunk próprio, carregado só em `/mapa`). Redução do pacote de leitura: −39% bruto; `networkBundle`: −34%. `ideology-page` (236 kB) não tem divisão natural sem hidratação incremental (`@defer (hydrate on …)`), que o projeto não usa: um `@defer` comum tiraria atlas e debate do HTML prerenderizado.

O roteiro para medir um build atual está em [Produção](../operations/PRODUCAO.md#desempenho).

## Integração com a ingestão

Sem `--output`, `runIngestion` publica o manifesto canônico de coleções, com as mesmas proteções contra sobrescrever curadoria posterior. Sem `--input`, a base vem de `readSourceGraphBytes()`. Saídas isoladas seguem como JSON completo em caminhos escolhidos. Data, configuração e respostas de capturas antigas permanecem congeladas; os dois replays existentes mantiveram os hashes da fase 1.

A publicação prepara as novas mídias, grava os novos shards e troca o manifesto por último. Falhas tratadas removem temporários; interrupção abrupta pode deixar órfãos, sem tornar um conjunto parcial a base ativa. Escrita concorrente por outro editor ainda exige coordenação; não há banco nem serviço de locks.

## Limites e rollback

- A arquitetura separa fontes de derivados e tira o grafo do JS, mas não promete redução de todo o tráfego inicial. Índices e TransferState também têm custo, registrado no relatório de qualidade.
- O índice interno preserva destinos de registro (`/verbete/*`) e de fontes (`/acervo/fontes`). Os redirecionamentos preservam destinos antigos.
- Layouts compilados cobrem as visualizações das páginas públicas atuais.
- O cache descrito é de sessão e TransferState. Cache HTTP, CDN e publicação são responsabilidade da hospedagem. Em `public/_headers`, só `main-*.js`, `chunk-*.js`, `polyfills-*.js` e `styles-*.css` (nomes com hash) recebem `immutable`: o Pages concatena os cabeçalhos de todas as regras que casam, e o antigo `/*.js` somava `immutable` ao `no-cache` de `/analytics-config.js`.
- Artefatos com hash antigos podem permanecer em `generated` entre builds locais. Build em checkout limpo começa sem eles; o manifesto identifica os recursos da versão ativa.
- **Rollback:** siga o [roteiro de produção](../operations/PRODUCAO.md) para repontar para um release anterior. Alterações na fonte canônica restauram o manifesto e os shards correspondentes em conjunto.

Validação e medidas: [Dados e carregamento](../archive/2026-11/quality/DADOS-E-CARREGAMENTO.md).

Referências técnicas: [resolvers Angular](https://angular.dev/guide/routing/data-resolvers), [TransferState](https://angular.dev/api/core/TransferState) e [hooks de módulos Node](https://nodejs.org/api/module.html#moduleregisterhooksoptions). Implementação executada com Node 24.13 e Angular 21 do projeto.
