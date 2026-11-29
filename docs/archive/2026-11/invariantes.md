# Invariantes do pipeline de conteúdo e do acervo

Data: 29/11/2026 · base: `f943541a` · guarda automatizada: [`scripts/content/invariants.spec.mjs`](../../../scripts/content/invariants.spec.mjs) (roda em `npm run test:content`, logo no CI).

Cada invariante tem enunciado, método e resultado. "Exaustivo" significa que todos os registros do acervo real foram checados; "propriedade" significa gerador semeado (`ATLAS_INVARIANT_SEED`, padrão `20261129`) com dezenas a centenas de casos. Nenhum ficou assumido: ou foi provado e ganhou teste, ou tem contraexemplo com arquivo e linha.

## Tabela

| #   | Invariante                                                                                                                                                                                                                                                      | Método                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Resultado                                                                                                                                                        | Teste          |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| I1  | `content/content-pointer.json` valida em `contentPointerSchema`; todo digest é hex minúsculo de 64 caracteres                                                                                                                                                   | exaustivo (ponteiro real) + propriedade (60 corrupções de digest: caractere fora de hex, 63 e 65 caracteres)                                                                                                                                                                                                                                                                                                                                                     | provado                                                                                                                                                          | `I1`           |
| I2  | Todo recurso que o ponteiro nomeia (`bundle`, `networkBundle`, `readingBundle`, `mirror`, 187 `readingPackages`, 72 recursos de `locales.en`) está em `artifacts` com o mesmo tamanho; logo `content:fetch`, que só baixa `manifest` + `artifacts`, baixa todos | exaustivo: 263 sub-recursos, 590 artefatos, 0 ausentes, 0 sha repetido                                                                                                                                                                                                                                                                                                                                                                                           | provado                                                                                                                                                          | `I2`           |
| I3  | O nome de cada artefato embute o próprio sha256 (`<nome>.<sha256>.json`); cada mídia tem chave `m/<sha256>.<ext>` e `contentType` coerente com a extensão                                                                                                       | exaustivo: 590 artefatos, 3 mídias                                                                                                                                                                                                                                                                                                                                                                                                                               | provado                                                                                                                                                          | `I3`           |
| I4  | `verifyBytes` aceita exatamente os bytes registrados: byte trocado, truncado ou acrescido é recusado                                                                                                                                                            | propriedade (300 buffers × 3 mutações)                                                                                                                                                                                                                                                                                                                                                                                                                           | provado                                                                                                                                                          | `I4`           |
| I5  | `content:fetch` nunca deixa no cache objeto cujos bytes divergem do digest, nem `.pending-*`, mesmo com download adulterado                                                                                                                                     | propriedade (25 ponteiros sintéticos, adulteração aleatória, diretório temporário, `fetch` falso)                                                                                                                                                                                                                                                                                                                                                                | provado                                                                                                                                                          | `I5`           |
| I6  | `putImmutable` só aceita chave cujo último segmento é o sha256 do próprio corpo (extensão opcional), antes de qualquer requisição                                                                                                                               | **contraexemplo** em `scripts/content/r2-content.mjs:243` (antes desta frente): aceitava qualquer chave, e o próprio spec publicava `c/x.json` (`scripts/content/r2-content.spec.mjs:202`). Com chave arbitrária, o atalho "já publicado" (HEAD com mesmo tamanho, ou já gzip) reaproveitaria bytes diferentes sob o mesmo nome. Corrigido com `assertContentAddressed`; depois, propriedade (200 corpos × 4 chaves válidas e 7 inválidas, com `fetch` proibido) | corrigido e provado                                                                                                                                              | `I6`           |
| I7  | No caminho de `content:publish`, `pointer.json` é a única chave gravada fora de `putImmutable`                                                                                                                                                                  | análise estática de todo `scripts/**/*.mjs`: 6 sítios `r2(config, 'PUT'`, revisados (nota 1)                                                                                                                                                                                                                                                                                                                                                                     | provado; a lista de sítios fica congelada no teste                                                                                                               | `I7`           |
| I8  | Todo objeto em `generated/content-cache/c/` tem sha256 igual ao nome                                                                                                                                                                                            | exaustivo no checkout principal: 1.274 objetos, 2,13 GB, 0 divergências. Sem cache (worktree, CI sem `content:fetch`) o teste pula                                                                                                                                                                                                                                                                                                                               | provado (local)                                                                                                                                                  | `I8`           |
| I9  | Toda referência do grafo resolve: relação → entidades e evidências; afirmação → entidade; citação → evidência; evidência → fonte; revisão → afirmação                                                                                                           | exaustivo (`knowledgeGraphSchema` sobre 25 coleções, 1.510 entidades, 4.339 relações) + mutação: 9 referências pendentes plantadas no grafo real, todas recusadas                                                                                                                                                                                                                                                                                                | provado                                                                                                                                                          | `I9`           |
| I10 | Nenhuma entidade é órfã (sem relação)                                                                                                                                                                                                                           | exaustivo: 0 de 1.510                                                                                                                                                                                                                                                                                                                                                                                                                                            | provado                                                                                                                                                          | `I10`          |
| I11 | `developed_into` é acíclico                                                                                                                                                                                                                                     | exaustivo (69 arestas, 0 ciclos) + propriedade do detector (200 DAGs aleatórios sem falso positivo; ciclo plantado sempre achado)                                                                                                                                                                                                                                                                                                                                | provado                                                                                                                                                          | `I11`          |
| I12 | Todo itinerário valida contra o grafo e as leituras publicadas                                                                                                                                                                                                  | exaustivo: 111 itinerários                                                                                                                                                                                                                                                                                                                                                                                                                                       | provado                                                                                                                                                          | `I12`          |
| I13 | Toda tradução EN aponta para fonte pt-BR existente (entidade, leitura, itinerário, com id coerente) e todo campo traduzido de entidade existe em pt-BR                                                                                                          | exaustivo: 242 entidades, 47 leituras, 43 itinerários                                                                                                                                                                                                                                                                                                                                                                                                            | provado                                                                                                                                                          | `I13`          |
| I14 | Fallback de entidade: sem tradução aprovada e atual no idioma pedido, `localizedEntity` devolve o próprio registro pt-BR; com tradução, nenhum campo pt-BR some                                                                                                 | propriedade sobre traduções reais (400 casos: pendente, revisão desatualizada, outra entidade; idiomas `en`, `pt-BR`, `fr`, nulo)                                                                                                                                                                                                                                                                                                                                | provado                                                                                                                                                          | `I14`          |
| I15 | Fallback de leitura e itinerário: com tradução inteira ou parcial, nenhum caminho de campo pt-BR some                                                                                                                                                           | exaustivo sobre 47 leituras e 43 itinerários traduzidos + propriedade (capítulos, blocos, paradas, ramos e conexões removidos ao acaso)                                                                                                                                                                                                                                                                                                                          | provado                                                                                                                                                          | `I15`          |
| C1  | Duas relações não repetem `(from, to, tipo)`                                                                                                                                                                                                                    | exaustivo                                                                                                                                                                                                                                                                                                                                                                                                                                                        | **contraexemplo**: 107 arestas duplicadas (apêndice)                                                                                                             | `C1` (catraca) |
| C2  | Influência (`influenced`, `influence`, `influenced_by` invertido, `developed_into`, `event_influenced_ideology`) é acíclica                                                                                                                                     | exaustivo                                                                                                                                                                                                                                                                                                                                                                                                                                                        | **contraexemplo**: 2 ciclos, 6 arestas, todas `rel-ai-exp-*`. Ex.: trabalhismo → PDT → PTB (1945) → trabalhismo                                                  | `C2` (catraca) |
| C3  | Uma influência não começa depois do fim do alvo (`início(origem) ≤ fim(alvo)`)                                                                                                                                                                                  | exaustivo                                                                                                                                                                                                                                                                                                                                                                                                                                                        | **contraexemplo**: 9 arestas anacrônicas. Ex.: `rel-ai-exp-wiki-topic-partido-d-wiki-topic-partido-t-755c07` diz que o PDT (1980–) influenciou o PTB (1945–1965) | `C3` (catraca) |
| C4  | `wrote`/`authored` ligam pessoa a obra                                                                                                                                                                                                                          | exaustivo                                                                                                                                                                                                                                                                                                                                                                                                                                                        | **contraexemplo**: 20 arestas (pessoa → lugar, conceito, instituição etc.)                                                                                       | `C4` (catraca) |

Catraca: `scripts/content/invariants-known-violations.json` congela os contraexemplos C1–C4. O teste falha se surgir violação nova e também se uma conhecida for corrigida sem sair da lista. Corrigir os dados é decisão editorial; esta frente não alterou o acervo.

## Notas

1. **Escritas diretas no R2.** `scripts/publish-r2.mjs` (`pointer.json`, `no-cache`) e `putImmutable` formam o caminho de `content:publish`. Os outros quatro sítios não participam dele: `infra/backup-drafts.mjs` e o índice de `wiki-extract.mjs` gravam no bucket privado `atlas-drafts`; `infra/raw-lifecycle.mjs` grava a configuração de ciclo de vida (chave vazia); `ingestion/compress-raw.mjs` regrava objetos `raw/` com `Content-Encoding: gzip`, preservando os bytes decodificados. `putImmutable` também troca no lugar uma cópia não comprimida pela comprimida. Em sentido estrito, portanto, o objeto armazenado muda em chaves além de `pointer.json`; o invariante que vale é "os bytes decodificados de toda chave diferente de `pointer.json` nunca mudam", e ele depende de I6.
2. **Os 15 GB de `generated/content/`.** Scan exaustivo no checkout principal: 4.235 arquivos endereçados por conteúdo, 15,64 GB, 0 divergências de hash, nenhum `.pending-*`. O `manifest.json` atual referencia 589 arquivos (0,34 GB), todos presentes; os outros ~15,3 GB são saídas de builds antigos. Nenhum invariante quebra: `content:publish` lê só o que o manifest referencia e confere cada artefato com `verifyBytes`, e um órfão nunca é lido. É custo de disco, não de correção. `npm run content:prune` já remove esses órfãos, mas nada o chama; sugestão: rodá-lo ao fim de `content:build`.
3. **Fora do schema.** Órfãos, duplicatas, ciclos, ordem temporal e tipos de autoria não cabem no Zod; ficam em `scripts/content/graph-invariants.mjs`, funções puras.
4. **Linhas.** As linhas do apêndice valem para `f943541a`; o nome das coleções muda com o sha (`<sha>`).

## Apêndice: contraexemplos com arquivo e linha

### duplicateRelations (107)

- `rel-wd-person-leon-trotsky-p112-wiki-topic-quarta-internacional` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:368199
- `rel-wiki-ideologia-taoismo-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357481
- `rel-wiki-ideology-ordoliberalism-003` — content/knowledge/collections/atlas-liberalism.<sha>.json:11274
- `rel-wiki-obra-a-theory-of-justice-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357499
- `rel-wiki-obra-que-fazer-lenin-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357535
- `rel-wiki-obra-teoria-dos-sentimentos-morais-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357553
- `rel-wiki-obra-tratado-da-natureza-humana-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357571
- `rel-wiki-organizacao-opportunity-nyc-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357589
- `rel-wiki-pessoa-charles-fourier-004` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357229
- `rel-wiki-pessoa-chuang-tzu-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357607
- `rel-wiki-pessoa-henri-de-saint-simon-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357247
- `rel-wiki-pessoa-louis-blanc-005` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357265
- `rel-wiki-pessoa-milton-friedman-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357319
- `rel-wiki-pessoa-robert-owen-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357355
- `rel-wiki-topic-a-riqueza-das-nacoes-001` — content/knowledge/collections/atlas-marx-valor.<sha>.json:14318
- `rel-wiki-topic-acordo-geral-de-tarifas-e-comercio-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357643
- `rel-wiki-topic-adam-smith-002` — content/knowledge/collections/atlas-marx-valor.<sha>.json:13889
- `rel-wiki-topic-adolf-hitler-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:370045
- `rel-wiki-topic-aloizio-mercadante-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:349677
- `rel-wiki-topic-andres-manuel-lopez-obrador-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:349803
- `rel-wiki-topic-andres-manuel-lopez-obrador-004` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:349839
- `rel-wiki-topic-associacao-geral-dos-trabalhadores-alemaes-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:349947
- `rel-wiki-topic-auguste-comte-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:349983
- `rel-wiki-topic-bolivia-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:350235
- `rel-wiki-topic-bras-cubas-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:350253
- `rel-wiki-topic-carlos-andres-perez-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:350433
- `rel-wiki-topic-che-guevara-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:371970
- `rel-wiki-topic-cuauhtemoc-cardenas-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:350937
- `rel-wiki-topic-david-hume-001` — content/knowledge/collections/atlas-liberalismo.<sha>.json:2847
- `rel-wiki-topic-die-neue-zeit-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:351027
- `rel-wiki-topic-dietrich-eckart-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:351045
- `rel-wiki-topic-dinastia-piasta-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357823
- `rel-wiki-topic-direita-politica-001` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23586
- `rel-wiki-topic-equador-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:351407
- `rel-wiki-topic-eric-hobsbawm-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:351461
- `rel-wiki-topic-escola-austriaca-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:351551
- `rel-wiki-topic-estados-unidos-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357859
- `rel-wiki-topic-fernando-collor-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:351731
- `rel-wiki-topic-fidel-castro-003` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23604
- `rel-wiki-topic-fulgencio-batista-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:371916
- `rel-wiki-topic-fundacao-perseu-abramo-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:357949
- `rel-wiki-topic-georg-ritter-von-schonerer-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:352217
- `rel-wiki-topic-getulio-vargas-002` — content/knowledge/collections/atlas-anarquismo.<sha>.json:21388
- `rel-wiki-topic-getulio-vargas-003` — content/knowledge/collections/atlas-anarquismo.<sha>.json:21424
- `rel-wiki-topic-golpe-de-estado-no-brasil-em-1964-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:371988
- `rel-wiki-topic-henry-david-thoreau-004` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:352559
- `rel-wiki-topic-iluminismo-003` — content/knowledge/collections/atlas-anarquismo.<sha>.json:21442
- `rel-wiki-topic-inacio-de-loyola-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:352703
- `rel-wiki-topic-jawaharlal-nehru-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:352991
- `rel-wiki-topic-jawaharlal-nehru-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353009
- `rel-wiki-topic-jean-jacques-rousseau-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353117
- `rel-wiki-topic-jiang-zemin-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353189
- `rel-wiki-topic-joao-goulart-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:370081
- `rel-wiki-topic-jose-marti-003` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23514
- `rel-wiki-topic-jose-marti-004` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23532
- `rel-wiki-topic-juan-domingo-peron-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:373662
- `rel-wiki-topic-l-annee-sociologique-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353603
- `rel-wiki-topic-l-humanite-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353639
- `rel-wiki-topic-leandro-n-alem-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353657
- `rel-wiki-topic-leon-trotski-001` — content/knowledge/collections/atlas-marx-valor.<sha>.json:14010
- `rel-wiki-topic-leonel-brizola-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353693
- `rel-wiki-topic-liberalismo-003` — content/knowledge/collections/atlas-liberalism.<sha>.json:11702
- `rel-wiki-topic-libertarianismo-002` — content/knowledge/collections/atlas-liberalismo.<sha>.json:2811
- `rel-wiki-topic-ludwig-feuerbach-e-o-fim-da-filosofia-classica-alema-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353855
- `rel-wiki-topic-luiz-inacio-lula-da-silva-001` — content/knowledge/collections/atlas-social-democracia.<sha>.json:20974
- `rel-wiki-topic-luiz-inacio-lula-da-silva-005` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23550
- `rel-wiki-topic-manifesto-comunista-002` — content/knowledge/collections/atlas-marx-valor.<sha>.json:14085
- `rel-wiki-topic-mark-zuckerberg-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353999
- `rel-wiki-topic-max-weber-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354035
- `rel-wiki-topic-max-weber-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354053
- `rel-wiki-topic-michel-pablo-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354161
- `rel-wiki-topic-movimento-v-republica-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354251
- `rel-wiki-topic-nicolau-maquiavel-004` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354503
- `rel-wiki-topic-nicolau-maquiavel-005` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354521
- `rel-wiki-topic-nicolau-maquiavel-006` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354539
- `rel-wiki-topic-o-capital-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:372024
- `rel-wiki-topic-o-principe-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354737
- `rel-wiki-topic-organizacao-das-nacoes-unidas-para-a-educacao-a-ciencia-e-a-cultura-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:372096
- `rel-wiki-topic-organizacao-latino-americana-de-solidariedade-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354921
- `rel-wiki-topic-partido-revolucionario-cubano-1892-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355285
- `rel-wiki-topic-paula-livro-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355375
- `rel-wiki-topic-peter-benenson-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355393
- `rel-wiki-topic-plinio-salgado-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355429
- `rel-wiki-topic-principia-mathematica-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355591
- `rel-wiki-topic-quarta-internacional-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355699
- `rel-wiki-topic-quarta-internacional-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355717
- `rel-wiki-topic-quinta-republica-francesa-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355735
- `rel-wiki-topic-rafael-maria-de-mendive-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355771
- `rel-wiki-topic-raul-castro-003` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23568
- `rel-wiki-topic-raul-castro-006` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23811
- `rel-wiki-topic-revolucao-hungara-de-1956-004` — content/knowledge/collections/atlas-anarquismo.<sha>.json:21866
- `rel-wiki-topic-roberto-noble-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356167
- `rel-wiki-topic-social-democracy-001` — content/knowledge/collections/atlas-anarquismo.<sha>.json:18876
- `rel-wiki-topic-social-democracy-002` — content/knowledge/collections/atlas-anarquismo.<sha>.json:18894
- `rel-wiki-topic-sun-yat-sen-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356473
- `rel-wiki-topic-tage-erlander-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356509
- `rel-wiki-topic-tancredo-neves-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356527
- `rel-wiki-topic-tao-te-ching-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356563
- `rel-wiki-topic-thomas-paine-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356653
- `rel-wiki-topic-thomas-paine-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356671
- `rel-wiki-topic-tony-blair-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356725
- `rel-wiki-topic-tory-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356761
- `rel-wiki-topic-twitter-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356815
- `rel-wiki-topic-twitter-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356833
- `rel-wiki-topic-twitter-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356851
- `rel-wiki-topic-vaticano-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:358291
- `rel-wiki-topic-walden-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:356959

### influenceCycles (6)

- `rel-ai-exp-wiki-ideologia-traba-wiki-topic-partido-d-dcfe07` — content/knowledge/collections/atlas-trabalhismo.<sha>.json:8764
- `rel-ai-exp-wiki-topic-partido-d-wiki-topic-partido-t-755c07` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23701
- `rel-ai-exp-wiki-topic-partido-t-wiki-ideologia-traba-d63cc6` — content/knowledge/collections/atlas-trabalhismo.<sha>.json:8751
- `rel-ai-exp-wiki-topic-politica-do-b-wiki-topic-presidenciali-223` — content/knowledge/collections/atlas-trabalhismo.<sha>.json:7867
- `rel-ai-exp-wiki-topic-presidenc-wiki-topic-president-437fa6` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:372996
- `rel-ai-exp-wiki-topic-president-wiki-topic-politica--6a5d9e` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:373336

### temporalInfluence (9)

- `rel-ai-exp-wiki-topic-leis-antissoc-event-paris-commune-153` — content/knowledge/collections/atlas-social-democracia.<sha>.json:22032
- `rel-ai-exp-wiki-topic-partido-d-wiki-topic-partido-t-755c07` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23701
- `rel-ai-exp-wiki-topic-partido-t-wiki-topic-partido-t-380e8f` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:372197
- `rel-exp-event-american-revolution-ideology-liberalism` — content/knowledge/collections/atlas-liberalism.<sha>.json:13052
- `rel-exp-ideology-leninism-wiki-topic-revolucao-de-outubro` — content/knowledge/collections/atlas-marx-valor.<sha>.json:14546
- `rel-exp-wiki-topic-era-dos-extremos-wiki-topic-primeira-guerra-mundial` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:386094
- `rel-exp-wiki-topic-guerras-napoleonicas-event-french-revolution` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:385174
- `rel-exp-wiki-topic-pandemia-de-covid-19-wiki-topic-grande-depressao` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:386346
- `rel-exp-wiki-topic-partido-trabalhista-brasileiro-1979-wiki-topic-getulio-vargas` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:377862

### authorshipKinds (20)

- `rel-wd-wiki-topic-agencia-central-de-inteligencia-p50-wiki-topic-the-world-factbook` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:369185
- `rel-wiki-person-anton-pannekoek-003` — content/knowledge/collections/atlas-marx-valor.<sha>.json:13643
- `rel-wiki-person-john-rawls-002` — content/knowledge/collections/atlas-liberalism.<sha>.json:11292
- `rel-wiki-topic-burocracia-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:350271
- `rel-wiki-topic-daniel-ortega-004` — content/knowledge/collections/atlas-anarquismo.<sha>.json:19164
- `rel-wiki-topic-david-hume-005` — content/knowledge/collections/atlas-liberalismo.<sha>.json:2973
- `rel-wiki-topic-errico-malatesta-006` — content/knowledge/collections/atlas-anarquismo.<sha>.json:18228
- `rel-wiki-topic-fidel-castro-004` — content/knowledge/collections/atlas-social-democracia.<sha>.json:23622
- `rel-wiki-topic-gabriela-mistral-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:352163
- `rel-wiki-topic-herbert-spencer-004` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:352577
- `rel-wiki-topic-johann-gottlieb-fichte-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353297
- `rel-wiki-topic-joseph-schumpeter-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353459
- `rel-wiki-topic-joseph-schumpeter-004` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:353477
- `rel-wiki-topic-juan-domingo-peron-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:373644
- `rel-wiki-topic-juan-domingo-peron-002` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:373662
- `rel-wiki-topic-leandro-konder-005` — content/knowledge/collections/atlas-karl-marx.<sha>.json:3411
- `rel-wiki-topic-mao-tse-tung-002` — content/knowledge/collections/atlas-marx-valor.<sha>.json:13835
- `rel-wiki-topic-metafisica-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354125
- `rel-wiki-topic-murray-bookchin-003` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:354341
- `rel-wiki-topic-raoul-vaneigem-001` — content/knowledge/collections/atlas-verbetes-citados.<sha>.json:355789
