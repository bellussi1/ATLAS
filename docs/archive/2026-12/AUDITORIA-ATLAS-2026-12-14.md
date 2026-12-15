# Auditoria do ATLAS em 14/12/2026

## Resultado e alcance

Na base local, quatro relações receberam correções, uma ganhou evidência primária e entrou no acervo, e quatro paradas de Celso Furtado passaram a indicar suas fontes. A busca distingue títulos, aliases e passagens. A geração de recomendações evita a varredura de todos os pares. A publicação continua pendente de decisão humana.

O diagnóstico estrutural abrange todas as coleções, entidades e relações. A revisão do sentido histórico e da adequação de fontes foi amostral. “Com evidência” significa que o identificador resolve até uma fonte. Essa verificação não assegura que o texto sustenta o rótulo. Nenhuma aprovação humana foi registrada.

A base foi o único worktree em `develop`, HEAD `d1a40701`, com edições anteriores em README.md, docs/README.pt-BR.md e docs/ACTIVE_CONTEXT.md. O pacote está em 0.27.1. O resumo gerado descreve a v0.24.0 e 4.339 relações. O ponteiro versionado e a consulta ao [CDN](https://cdn.bellussi.dev/pointer.json) indicaram `bc4a4a48…`. A home respondeu 200 com revalidação. Na consulta inicial, a [verificação de master](https://github.com/bellussi1/ATLAS/actions/runs/49317875074) e o [CodeQL](https://github.com/bellussi1/ATLAS/actions/runs/49317878129) passaram. A [falha observada](https://github.com/bellussi1/ATLAS/actions/runs/49315309292) era de uma branch do Dependabot. Nenhum desses resultados valida o diff local.

## Inventário e método

- O Angular 21 organiza 62 componentes, 11 arquivos de serviço e 96 specs em core, shared, layouts, pages e features. O CLI e angular-eslint estão na série 22. Os limites de importação são verificados pelo ESLint. Node 24.21.0 e npm 11.19.0 foram usados após a restauração autorizada das dependências. O Node 24.13.0 inicial gerou avisos de engine. O lockfile permaneceu igual.
- `src/app/app.routes.ts` compõe home, leituras, exploração, mapa, itinerários e páginas institucionais. `app.routes.server.ts` expande verbetes e roteiros. As URLs de catálogo, redirecionamentos, fragmentos, filtros e rotas de leitura permanecem vigentes. `ContentRepository` consome projeções com hashes, e os fluxos do leitor continuam independentes de serviços de IA.
- `content/knowledge/manifest.json` aponta para 26 coleções. O escritor `scripts/content/source-graph.mjs` valida Zod e reconcilia IDs. O compilador produz busca, adjacência, layouts, conteúdo por leitura e pacotes de rede. O build local usa essas fontes. O build de produção usa o cache de `content/content-pointer.json`. A publicação dos objetos em R2, a alteração do ponteiro e o deploy ficaram fora da execução.
- A revisão de infraestrutura cobriu scripts de headers, cache, hashes, CI, permissões declaradas e dependências de produção. A inspeção da interface cobriu Chromium, axe, teclado, toque e capturas. Não houve auditoria da conta Cloudflare, dos custos reais, de tecnologias assistivas físicas ou de todas as combinações de filtros.

## Retrato do grafo

| Indicador                             | Release fixado |         Local |
| ------------------------------------- | -------------: | ------------: |
| Entidades                             |          1.510 |         1.510 |
| Relações com tipo e direção           |          5.676 |         5.677 |
| Pares distintos sem direção           |          5.531 |         5.532 |
| Relações entre coleções distintas     |          2.933 |         2.934 |
| Fontes por ID                         |          2.021 |         2.024 |
| Grau médio / mediano                  |      7,326 / 5 |     7,327 / 5 |
| Densidade                             |       0,004855 |      0,004856 |
| Agrupamento médio                     |        0,11523 |       0,11519 |
| Distância média no maior componente   |        3,64882 |       3,64876 |
| Componentes / isolados / articulações |  24 / 21 / 114 | 24 / 21 / 114 |
| Comunidades Louvain, semente 42       |             38 |            38 |

A topologia usa grafo simples, sem pesos, com as ligações de navegação incluídas. As contagens editoriais preservam tipos, direção e multiplicidade. O maior componente tem 1.481 nós, dois têm quatro e 21 têm um só. Governo (166 vizinhos), Estado (157) e Brasil (97) lideram em grau e PageRank. Estado lidera em intermediação normalizada (0,138). Não há meta de densidade. A coleção de verbetes citados concentra 990 entidades e 9.523 afirmações. A rede visual local contém 1.508 nós e 4.090 arestas após os filtros de família. Os dois IDs fora da rede são `concept-methodology` e `article-constituicao-1988`.

A varredura encontrou 5.619 relações locais com evidência e 58 sem ela (57 links enciclopédicos e um editorial). Não houve ponta ausente, autorrelação, referência quebrada na cadeia examinada, slug compartilhado ou ciclo na orientação de influência de `graph-invariants.mjs`. As 99 colisões de título ou alias normalizado exigem desambiguação. Por exemplo, o AI-5 aparece como obra e conceito. Há 104 repetições adicionais em 97 triplas origem, destino e tipo. Algumas preservam evidências diferentes. Não foram fundidas automaticamente.

### Reprodução no PowerShell

A partir da raiz, com o ambiente Python 3.12 do RAG e o release em cache, execute os comandos abaixo. Os JSON locais guardam a identidade de cada entrada, a distribuição de graus, os IDs por comunidade, centralidades por nó, densidade por coleção, cobertura por tipo e pares entre coleções. NetworkX 3.7 foi usado nesta medição e passou a ser dependência explícita do experimento. Intermediação e distâncias exatas são análises offline com custo elevado em grafos muito maiores.

```powershell
$env:PYTHONPATH = 'experiments/rag/src'
$py = 'experiments/rag/.venv/Scripts/python.exe'
& $py -m atlas_rag.mining.graph_audit --out generated/g14-pinned.json
& $py -m atlas_rag.mining.graph_audit --local --out generated/g14-local.json
& $py -m pytest -q experiments/rag/tests/test_graph_audit.py experiments/rag/tests/test_expansion_mining.py
npm run content:links -- --check
npm run itinerary:check
npm run translations:check
```

A função existente `build_graph_gap_queue` gerou `generated/g14-gaps.json` sem substituir a fila de trabalho. Entre os 120 candidatos priorizados do release, há 23 para fontes, 29 para conteúdo e 68 para relações. A fila é triagem. Não houve ingestão nova por Firecrawl, execução de embeddings ou promoção automática por similaridade.

## Decisões editoriais

Todas as mudanças em arestas mantêm o estado `pending`. Registro de revisão das alterações locais em 14/12/2026, com `by=ai`, `model=GPT-6`, `stage=auditoria de relações`, `verdict=pending-human`. [conferência de IA]

| Origem → destino                                                                              | Decisão, evidência e limite                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wiki-topic-ato-institucional-n-5` → `wiki-topic-golpe-de-estado-no-brasil-em-1964`           | Associação documental com alta confiança na ordem temporal. O ato de 1968 é posterior ao golpe de 1964. Foram ligados os localizadores 001 e 004 e corrigida a afirmação 004. A seta cronológica vai do golpe ao ato. [Cronologia da Câmara](https://www2.camara.leg.br/a-camara/conheca/historia/Ex_presidentesCD_Republica/republica5.html). |
| Mesma origem → `wiki-topic-golpe-de-estado`                                                   | A classificação como influência sobre o conceito geral foi rejeitada. O ID foi preservado como ligação editorial, sem seta histórica.                                                                                                                                                                                                          |
| `wiki-topic-raul-prebisch` → `wiki-topic-comissao-economica-para-a-america-latina-e-o-caribe` | Cargo de secretário-executivo, maio de 1950 a julho de 1963, com alta confiança. Retirada a atribuição de fundação. [Perfil da CEPAL](https://www.cepal.org/es/profile/38).                                                                                                                                                                    |
| `wiki-topic-ivete-vargas` → `wiki-topic-getulio-vargas`                                       | Sobrinha-neta e tio-avô, com alta confiança. O irmão de Getúlio citado no localizador é Viriato. O parentesco fica no verbete, fora da família visual de filiação política. [Câmara](https://www2.camara.leg.br/a-camara/visiteacamara/cultura-na-camara/copy_of_museu/publicacoes/arquivos-pdf/mulheres_na_politica-PDF%20novo.pdf/view).     |
| `person-friedrich-hayek` → `wiki-topic-john-maynard-keynes`                                   | Nova associação documental `rel-hayek-keynes-economica-1931`. Confiança alta na autoria e no objeto da análise. Não se inferiu influência ou ruptura permanente. O vínculo fica no acervo, sem forçar categoria visual. [Economica, n. 33, artigo 3, pp. 270–295](https://www.jstor.org/stable/i343592).                                       |

Marx → Smith já tem uma crítica registrada em `relation-marx-criticizes-smith`. Furtado → CEPAL já consta em `rel-lote2-67`. As classificações P737 de Marx/Hegel e Gramsci/Lenin não foram promovidas a teses historiográficas. Vargas/trabalhismo pede delimitação institucional. Revolução Francesa/liberalismo, Revolução Russa/leninismo e Revolução Cubana/comunismo pedem recorte temporal e sujeitos específicos. A presença de termos juntos não sustentou novas arestas.

Das 13.350 afirmações, 9.340 são fatos documentados, 1.572 controversas, 1.246 interpretações e 1.192 teses atribuídas, conforme os rótulos do acervo. Todas as controversas têm uma única citação de apoio. Isso não informa, por si só, se a fonte expõe contrapontos.

O itinerário **Da ditadura à Constituição** separa as fontes sobre o MDB, a mobilização das Diretas Já, a convocação da Constituinte e as emendas populares. **Celso Furtado e o desenvolvimentismo brasileiro** passou de zero para seis referências em quatro paradas. Entre 146 itinerários, os sem bibliografia caíram de 18 para 17. As paradas sem referência direta passaram de 84 para 80 em 810, distribuídas por 26 roteiros. As 234 leituras listadas têm 2.808 capítulos, dos quais 738 parciais, 2.060 completos e dez sem campo de cobertura. A existência de blocos não equivale a cobertura completa.

## Engenharia, descoberta e navegação

**Recomendações.** Antes da edição, `content:links -- --check` já detectava divergência na projeção de conexões. O gerador agora considera pares com uma menção de capítulo em algum sentido ou uma aresta elegível entre raízes. Mantém raízes compartilhadas e leituras sem raiz que mencionam outra. Não promove links fracos, arestas sem evidência e casos sinalizados pelas guardas de cronologia ou autoria. Um JSON existente e inválido passa a interromper a geração.

O índice reduziu as chamadas a `evidenceFor` de 53.825 para 1.106. Em ensaios locais de 50 iterações o trecho de seleção levou em média 16,83 ms antes e 2,26 a 4,81 ms depois. Não é tempo total do compilador. Com as mesmas regras editoriais novas, uma varredura exaustiva temporária passou no `--check` contra a saída indexada. A inversão histórica foi removida da pergunta gerada quando o leitor percorre o vínculo ao contrário. O catálogo resultante tem 512 conexões derivadas em 192 leituras, 824 fichas ligadas a leituras e 143 itinerários com leituras. Há 22 leituras listadas sem entrada entre recomendações curadas e derivadas. Elas podem receber tráfego por outras rotas.

**Escala.** O ensaio sintético isolado em `generated/g14-scale.mjs` usou uma raiz por leitura e dez sucessores circulares por raiz. Foram 36 ms para 10 mil raízes e 100 mil arestas, 196 ms para 50 mil e 500 mil, e 460 ms para 100 mil e um milhão. O RSS do processo chegou a 434 MiB no último caso, incluindo alocações anteriores. Uma execução por escala. Esse ensaio mede o índice de candidatos. O custo do navegador, do prerender e das centralidades exatas continua por medir nesses volumes.

**Busca.** O índice memoriza nomes normalizados por objeto em WeakMap. Prioriza título exato, alias exato, prefixos e palavras de um mesmo nome. Preserva a busca em passagens quando nenhum nome corresponde. As contagens por camada respeitam o fallback de cada filtro, por isso não são aditivas. As fichas de região, continente e demais lugares agrupados voltam ao catálogo correto.

Em 3.535 itens do release, `CF—88` passou de zero para a Constituição Federal. `Marx, Karl` passou de 18 passagens para o nome esperado. `arte` passou de dez para três nomes, com quatro passagens disponíveis no filtro de leituras. Na amostra dirigida, os dez alvos ficaram em primeiro lugar (MRR 1,0). Consultas em `generated/g14-search.mjs` incluíram ainda Adam Smith, Lula, Guimarães Silveira, Keynes, Hayek, Celso Furtado, Gramsci e Prebisch. O ensaio do agente com 11 consultas curtas e cache aquecido mediu medianas de 5,275 e 0,440 ms por consulta, com conjuntos de resultados diferentes. A amostra não representa toda a distribuição de buscas. `Marxx` não encontrou resultados.

**Integridade operacional.** O build de produção combinava o ID publicado com as métricas locais em `health.json`. O script agora valida o manifesto e os bytes de cada coleção do release antes de calcular as contagens. O teste de corrupção também cobre ponteiro sem bundle. O release fixado voltou a informar 5.676 relações e 2.021 fontes. A alteração não publica o acervo local. O build de produção continua reunindo código do checkout e dados fixados. Antes da publicação, conferir se recomendações embutidas no código apontam para um acervo compatível.

**Experiência.** A inspeção usou a skill `atlas-editorial-geometrico`, referências aprovadas e capturas locais em `generated/audit-dec14/`. A home, o acervo, o grafo, Marxismo, os itinerários e o mapa abriram em 375, 768 e 1.366 px sem estouro horizontal detectado. O acervo também foi visto em 320 px. A busca posterior por `Marx, Karl` apresentou um resultado nas três larguras. Mantiveram-se o fundo claro, os selos de navegação e a busca em contraste. As imagens de referência do grafo mostram uma seleção ativa e as capturas iniciais mostram o auxílio de entrada, estados diferentes. No tablet os painéis inferiores do grafo e do mapa merecem conferência com rolagem interna. Não houve redesign, troca de renderer ou afirmação de conformidade WCAG. A medição de laboratório não cobre FPS, INP de campo, sessões prolongadas ou vazamentos de memória.

## Aceite e fila local

A fila local `generated/g14-pendencias.json` registra 301 itens de triagem, 154 P1 e 147 P2. O mesmo objeto pode ter mais de um alerta. O arquivo inclui IDs de origem e destino, datas disponíveis, vínculos a fontes e caminho dos roteiros. Ele pode ser recriado neste workspace com `node --import ./scripts/content/register-source-modules.mjs generated/g14-pendencias.mjs`. Os artefatos de `generated/` são locais e ignorados pelo Git. A fila exclui revisão linha a linha das controvérsias e capítulos, tratada em lotes separados.

| Prioridade e área          | Estado                  | Evidência e critério de saída                                                                                                                                                                                                                                                                    |
| -------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1 · Integridade editorial | needs-review · ok false | Seis alertas temporais e 20 de autoria em `scripts/content/graph-invariants.mjs`. Conferir recortes e tipos junto aos localizadores antes de alterar. Exemplos que exigem atenção são Guerras Napoleônicas → Revolução Francesa e PTB de 1979 → Vargas. Não basta inverter uma seta.             |
| P1 · Direção e linguagem   | needs-review · ok false | Distinguir oposição conceitual de reação histórica em luta e colaboração de classes. Conferir o sujeito de Revolução Russa → vanguardismo. Revisar as frases automáticas com sujeitos mal definidos ou rótulos fragmentários. Exigir fonte, leitura nos dois sentidos e conferência da projeção. |
| P1 · Rastreabilidade       | needs-review · ok false | Para as 1.572 controvérsias, registrar interlocutores e fontes adequadas, sem forçar simetria. Priorizar as 31 entidades sem afirmações e os 17 roteiros sem bibliografia. Validar a pertinência de cada referência nas 80 paradas restantes.                                                    |
| P2 · Desambiguação         | needs-review · ok false | Triar os 97 grupos repetidos e as 99 colisões. Fundir apenas com equivalência comprovada e preservação de referências, rotas, rótulos, traduções e proveniência.                                                                                                                                 |
| P2 · Descoberta            | needs-review · ok false | Para cada uma das 22 leituras sem entrada, documentar uma conexão justificada ou a razão da ausência. Testar erros ortográficos e consultas EN com conjunto avaliado.                                                                                                                            |
| P2 · Acessibilidade        | needs-review · ok false | Conferir a ordem de tabulação completa dos painéis em tablet, a leitura por tecnologia assistiva e a estabilidade da barra móvel em suíte. Preservar teclado, foco e movimento reduzido.                                                                                                         |
| P2 · Entrega               | needs-review · ok false | Reduzir o excesso de 784 bytes no SCSS do mapa e conferir o aviso CommonJS de Sigma. Avaliar compatibilidade entre as versões de Angular, CLI e angular-eslint em atualização própria.                                                                                                           |
| P3 · Operação              | needs-review · ok false | Reconciliar `generated/release-summary.json` com a próxima publicação aprovada. Medir cache e custos no ambiente autorizado e verificar rollback.                                                                                                                                                |
| Publicação                 | blocked · ok false      | Exige decisão humana. Nenhum push, deploy, publicação R2, release aplicada ou migração.                                                                                                                                                                                                          |

## Execução e revisão

Quatro frentes iniciais e de revisão foram agrupadas por propriedade de arquivos. Luna fez o inventário e a inspeção visual. Sol trabalhou na busca e na revisão editorial. Terra revisou o primeiro conjunto de alterações e Sol fez uma nova revisão isolada. A coordenação verificou fontes, corrigiu arestas, integrou o gerador e auditou a rede, a entrega e os testes. A concorrência ficou em até três auxiliares. Não havia medição confiável de custo ou de tokens por frente.

A revisão independente confirmou o hash da coleção e as checagens de recomendações e itinerários. Identificou uma URL da Câmara que retornava 404, a dependência Python antes transitiva e a necessidade de aceitar manifestos sem pacote completo. A URL corrigida respondeu 200. O experimento e o workflow RAG declaram NetworkX. O diagnóstico usa diretamente o manifesto. As regras de precedência de rótulos corrigidos em `relation-category.ts` têm teste próprio e precisam de revisão se o vocabulário editorial mudar.

## Performance e comparação visual

A captura de rede mostrou que `WorldMapPageComponent` antecipava o pacote de leitura assim que montava o mapa. O teste novo em `e2e/content-loading.spec.ts` falhou antes da alteração. A retirada de `warmReading(true)` preserva o pacote da rede e deixa o carregamento de leitura para a navegação. No preview local, o número de requisições de conteúdo por XHR caiu de quatro para três. O pacote dispensado tem 33.890.960 bytes antes de compressão. O total de recursos da rota caiu cerca de **83,8%**. O preview serve os objetos de conteúdo sem compressão. A economia real no CDN depende de cache e codificação.

Medianas de sete navegações Chromium, 1.280 × 800, release fixado e cache do navegador frio. A coluna inicial foi medida antes da retirada do prefetch. A rodada final ocorreu após o encerramento do Playwright. Uma rodada intermediária sob concorrência mediu 212 ms no mapa e foi separada da comparação. Os tempos não permitem atribuir ganho ou regressão à alteração. A soma de transferências vem da API Resource Timing, sem o HTML da navegação. Medições em `generated/g14-perf.json` e `generated/g14-perf-clean.json`.

| Rota     | Recursos antes → depois (KiB) | LCP antes → depois (ms) | CLS depois |
| -------- | ----------------------------: | ----------------------: | ---------: |
| Home     |                 354,4 → 354,4 |               156 → 144 |      0,005 |
| Marxismo |             2.278,9 → 2.278,9 |               196 → 256 |      0,002 |
| Mapa     |            39.490,6 → 6.393,7 |               120 → 124 |      0,002 |
| Grafo    |             6.400,4 → 6.400,5 |               156 → 180 |          0 |

O JS inicial referenciado pela home ocupou 327 KiB brutos, 92,8 KiB gzip e 81,1 KiB Brotli. O total inicial informado pelo Angular foi 499,10 kB. A projeção de rede tem 5,4 MiB. Ao abrir o mapa e escolher um território, o acesso ao verbete funcionou em 375, 768 e 1.366 px. As capturas `map-after-*.png` preservam a composição do globo, rótulos, controles e painel de apoio. Em 768 × 1.024, o foco trouxe o último comando do painel do mapa de y=1.274 para 981 e o do grafo de 1.126 para 966, medidos pela borda inferior. Ambos ficaram visíveis e alcançáveis. Essa verificação não incluiu um leitor de tela.

## Verificações e ressalvas

- **accepted · ok true** para fonte canônica, links de leitura, itinerários e traduções. As 332 traduções auditadas estavam aprovadas no catálogo, sem obsoletas, com nove avisos de glossário. Quatro ligações corrigidas, uma nova, zero referências inválidas detectadas no diagnóstico. A revisão historiográfica geral continua pendente.
- **accepted · ok true** para lint, seis testes de limites, typecheck, 632 testes Angular, 313 de conteúdo e 118 de ingestão. Foram conferidas 8.647 respostas em cache e 99 capturas da Wikipedia. O replay registra também seis capturas aposentadas. O npm audit de dependências de produção reportou zero vulnerabilidades. Há um aviso de versão do angular-eslint.
- **accepted · ok true** para 42 testes Python e `atlas_rag.cli ci-check`, executados offline. Um aviso sobre argumento obsoleto no cliente Hugging Face. Os testes regravaram cinco filas e relatórios versionados. As alterações incidentais foram isoladas em `generated/g14-pytest-side-effects.patch` e os cinco arquivos, inicialmente limpos, foram restaurados.
- **accepted · ok true** para os builds local e de produção e verificação de links em 2.173 páginas. São 2.171 rotas pré-renderizadas, 2.143 entradas no sitemap e oito hashes CSP. O teste de performance rejeitou corretamente o ponteiro local, depois passou com o release fixado. O primeiro E2E local teve 229 sucessos e uma falha de imagens. Dois retratos sem mídia resolviam para a raiz. As três mídias autorizadas pelo manifesto foram conferidas por tamanho e SHA-256 no cache. Após novo build local, os 30 cenários repetidos passaram, incluindo o que falhara.
- A primeira execução de `npm run verify` parou em `EPERM` na troca atômica do fixture de testes no Windows. A nova execução passou pela compilação. O ensaio de regressão do mapa foi acrescentado durante a verificação, antes do build de produção. O lint focalizado foi repetido nos arquivos afetados.
- **needs-review · ok false** para o agregado `npm run verify` com seis workers. Foram 230 sucessos e uma falha no INP de laboratório de Marxismo (264, 256 e 272 ms). O nome do teste menciona 200 ms, mas a asserção em `e2e/quality.spec.ts` exige menos de 250 ms. O teste e o limite foram preservados.
- **accepted · ok true** para `npm run test:e2e -- --workers=3`, com a concorrência do CI, sem shards ou retries. Os 231 cenários passaram em 5,1 minutos, inclusive o do mapa, os retratos e a navegação pelo teclado. Marxismo registrou 200 ms e Liberalismo 144 ms. Em três repetições isoladas com um worker, Marxismo registrou 152, 136 e 136 ms e Liberalismo 184, 120 e 104 ms. A diferença sugere sensibilidade à carga e não identifica por si só a causa. Monitorar a interação em máquina controlada.
