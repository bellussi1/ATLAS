Status: atual
Última verificação: 02/12/2026

# Arquitetura do ATLAS

O portal usa Angular 21, componentes standalone, Signals, TypeScript strict e SCSS. O build pré-renderiza as páginas públicas e o Cloudflare Pages serve o resultado. O conteúdo versionado é servido pelo R2. A [operação em produção](../operations/PRODUCAO.md) documenta CI, Worker e publicação.

## Responsabilidades

| Local                                 | Responsabilidade                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| `src/app/app.routes*.ts`              | Composição das rotas públicas e parâmetros do prerender                        |
| `src/app/core/content/`               | Contratos Zod, repositório de conteúdo, consultas puras e metadados editoriais |
| `src/app/core/routing/`               | Resolvers e carregamento por rota                                              |
| `src/app/shared/`                     | Primitivas de UI, diretivas, diálogos e comportamento compartilhado            |
| `src/app/features/ideologies/`        | Leituras, capítulos, hipertexto e atlas das tradições                          |
| `src/app/features/exploration/`       | Acervo, busca, verbetes e grafo                                                |
| `src/app/features/itineraries/`       | Catálogo de itinerários, paradas e mesa de estudo                              |
| `src/app/features/world-map/`         | Mapa-múndi histórico e seus controles                                          |
| `src/app/layouts/` e `src/app/pages/` | Shell, home, guia, histórico de versões e páginas institucionais               |
| `content/`                            | Coleções versionadas, leituras, itinerários, traduções e ponteiro do release   |
| `scripts/`                            | Ingestão, compilação, publicação e validação                                   |
| `public/`                             | Marca, fontes, recursos públicos e redirecionamentos                           |
| `e2e/`                                | Jornadas no navegador                                                          |

`core` concentra contratos e serviços sem dependência de apresentação. `shared` pode consumir contratos de `core`. Features consomem `core` e `shared`, enquanto páginas e layouts compõem as features. Se duas features precisam dividir uma API, mova a responsabilidade de dados para `core` ou a de apresentação para `shared`.

Imports seguem os aliases do [tsconfig](../../tsconfig.json). A regra ESLint `architecture/boundaries` confere dependências entre camadas e ciclos, incluindo imports dinâmicos. Rode `npm run lint:architecture` para verificar a própria regra.

## Conteúdo e carregamento

1. [`content/knowledge/manifest.json`](../../content/knowledge/manifest.json) referencia os snapshots canônicos das coleções. O compilador valida referências e produz os índices, as projeções e os layouts.
2. A publicação grava objetos imutáveis no R2 e atualiza o ponteiro do release. O repositório fixa a versão para o build em [`content/content-pointer.json`](../../content/content-pointer.json).
3. O `prebuild` baixa o release fixado e valida hashes e tamanhos em `generated/content-cache`. O leitor de arquivos injetado em `app.config.server.ts` atende o prerender.
4. No navegador, cada rota pede ao `ContentRepository` a projeção de que precisa. Pacotes e dados compilados ficam fora do JavaScript da aplicação. `TransferState` pode levar artefatos pequenos ao cliente. Objetos grandes permanecem no R2.

Veja [Dados e carregamento](DADOS-E-CARREGAMENTO.md) para a divisão por rota, fallbacks e comandos locais. [Ingestão reproduzível](INGESTAO-REPRODUZIVEL.md) descreve a proveniência, o replay e a atualização de coleções. [Produção](../operations/PRODUCAO.md) descreve infraestrutura e rollback.

## Rotas públicas

O [escopo do produto](../product/ESCOPO-ATUAL.md) lista as jornadas e os endereços públicos. [`app.routes.ts`](../../src/app/app.routes.ts) compõe os módulos de rotas carregados sob demanda. [`app.routes.server.ts`](../../src/app/app.routes.server.ts) enumera verbetes e itinerários para o prerender e define o modo padrão das outras páginas. As rotas de leitura são geradas a partir dos metadados em `public-readings.ts`.

Mantenha URLs públicas, canônicas e fragmentos ao reorganizar código. Redirecionamentos de URLs antigas ficam em [`public/_redirects`](../../public/_redirects). Caminhos desconhecidos exibem a página de erro no próprio endereço. Filtros da exploração vivem nos parâmetros da URL e ficam fora da URL canônica.

A ficha de verbete preserva direção, evidências, fontes e estado editorial de cada vínculo. O grafo usa dados do acervo e layout compilado. Consulte [Tipos do grafo](../design/GRAFO-TIPOS.md) para o vocabulário visual e [Rótulos do grafo](../design/GRAFO-ROTULOS.md) para a disposição dos nomes.

## Como alterar o projeto

- **Feature:** mantenha páginas, componentes, contratos e dados perto da jornada. Componha as rotas no roteador central e preserve o carregamento sob demanda.
- **Leitura:** siga o [padrão V4](../design/PAGE_STANDARD.md) e use o [pipeline editorial](FLUXO-DE-POPULACAO.md). `IdeologyPageComponent` orquestra a leitura, `IdeologyBlockComponent` renderiza seus blocos e `IdeologyAtlasComponent` oferece exploração da coleção. Novas leituras reutilizam essas peças.
- **Bloco interativo:** acrescente o discriminante e as referências ao schema da leitura, integre ao renderer e mantenha as consultas puras fora do template. Preserve teclado, foco, movimento reduzido e âncoras.
- **Grafo:** mantenha IDs, direção, natureza, evidências e incerteza nas fontes canônicas. Use o escritor de coleções em `scripts/content/source-graph.mjs` para atualizar o manifesto com os hashes resultantes.
- **Verificação:** rode lint, typecheck e os testes pertinentes. Mudanças de conteúdo passam por `npm run test:content`. Para navegação ou renderização, confira também build, `npm run check:links` e as jornadas E2E afetadas.
