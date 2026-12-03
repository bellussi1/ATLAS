# Histórico do contexto vivo — até 08/11/2026

Snapshot preservado do antigo `docs/ACTIVE_CONTEXT.md`. **Não é o estado atual.** Consulte [`docs/ACTIVE_CONTEXT.md`(active-context-history.md) e [`docs/README.md`](../../README.md). As 58 entradas abaixo mantêm as decisões e verificações como foram registradas.

---

# Contexto vivo do ATLAS

Atualizado em 07/11/2026. Este é o handoff entre sessões: leia no início, atualize no fim com `/handoff`. Não substitui `AGENTS.md` nem os documentos de arquitetura; registra o estado observado e o que está pendente.

## Estado observado

- Repositório: `C:\Users\Bellussi\Documents\Workspace\ATLAS`.
- Gitflow: `develop` é a integração. O PR **#50** (`develop` → `master`) está aberto; `master` está em `69eaed4` e recebeu #41, #45 e #39. #38/#37 foram atualizados e aguardam checks; #44 está em conflito e #40 bloqueado.
- Deploy: a origem única é `https://atlas-bellussi.pages.dev` (Cloudflare Pages, Direct Upload). O job `deploy-pages` publica o artefato verificado em push para a `master`; `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` estão cadastrados. O Vercel foi removido do repositório; falta desligar o projeto antigo no painel.
- Dependências: #45 (d3-shape), #41 (actions/cache) e #39 (gitleaks-action) mesclados. Um 429 intermitente do R2 no build agora é repetido com backoff em `scripts/content/fetch-content.mjs` (5 tentativas, respeita `retry-after`), coberto por teste.
- Conteúdo: 13 coleções; release local `06a3de…` (inclui o artefato `network`); o ponteiro público continua em `a54eee…` e nada foi publicado.
- Build local: **1.186 rotas prerenderizadas**; sitemap e canonical gerados para `https://atlas-bellussi.pages.dev`.
- CI: a verificação abaixo é local; o deploy do Pages ainda não rodou.

## Verificações executadas

- `npm test`: **351/351**.
- `npm run test:content`: **184/184** (dois testes do gerador Vercel removidos).
- `npm run build`: passou, **1.189 rotas**; sitemap com **1.190 páginas**, canonical e robots apontando para `https://atlas-bellussi.pages.dev`; `dist/atlas/vercel.json` não é mais gerado.
- `node node_modules/@playwright/test/cli.js test e2e/pages.spec.ts e2e/graph.spec.ts`: **56/56**, incluindo a falha de navegação, a ausência do minimapa, a roda no grafo embutido, o encerramento em cards e as auditorias Axe.
- `npm run lint` e `npm run typecheck`: exit 0.

## O que mudou nesta rodada

1. **Relações e dados**
   - Removidas 15 arestas `P1142` de pessoas; o rótulo continua no Wikidata, mas não vira afiliação.
   - `membro fundador` deixou de ser classificado como `fundou`; 8 relações corrigidas, incluindo Dilma → PDT como "foi membro fundadora de".
   - Relações curadas com fonte literal e `editorialStatus: pending`: Che Guevara → Revolução Cubana, Fidel Castro e Marxismo; Leon Trótski → Revolução Russa, Comunismo, Stalin, Marx e Lenin; Fernando Haddad → Lula (candidatura após o indeferimento).
2. **Pipeline de extração**
   - `scripts/ingestion/wiki-extract/refresh.mjs`: `fetch --refresh` reabre todo artigo gravado sem `targets`, inclusive fora da seleção; antes só reabria o que estava na lista declarada.
   - `scripts/tradicao/extract.mjs`: `reguard` preserva os vereditos de texto já pagos em vez de zerar a métrica.
   - Artigos de `marxismo` e `liberalismo` refeitos com links e capturas registradas em `scripts/ingestion/wiki-extract/raw/`.
3. **Vercel**
   - `vercel.json` versionado na raiz com `framework: null`, `routes` de 404, redirecionamentos novos e headers de segurança; a CSP com hashes continua só no arquivo gerado pelo build.
   - `scripts/infra/vercel-config.spec.mjs` falha se as regras determinísticas dos dois arquivos divergirem.
4. **Leitura e e2e**
   - O capítulo escolhido no seletor mobile não é mais desfeito por uma medição de rolagem anterior à rolagem do roteador.
   - O fixture de e2e espera o fim do event replay (`jsaction`) e serve o conteúdo fixado também nos contextos criados pelos testes; as auditorias pesadas ganharam 60 s de teto.
5. **Zoom inicial do grafo**
   - `/grafos` abre no enquadramento do **grafo inteiro**, e esse enquadramento é o **100%** do HUD.
   - Home, a tecla `0` e o botão "Reenquadrar o grafo inteiro" voltam ao mesmo 100%.
   - Testes: unidade em `graph.component.spec.ts` e asserção de `100%` em `e2e/graph.spec.ts`.
6. **Publicação das capturas**
   - `publish-raw` confere o R2 por HEAD quando o corpo local sumiu e avisa em vez de abortar um recorte antigo; os blobs novos seguem sendo publicados.
   - O script repete HEAD/PUT com backoff quando o R2 responde 429 e faz uma pausa curta entre objetos.
7. **Desempenho do grafo**
   - `graph-batching.ts` junta arestas e pontos do minimapa em poucos `<path>`; cada nó virou um único path, com halos e pulsos em grupos próprios.
   - O cartão de hover só escreve sinal sob um nó e no máximo uma vez por frame; os rótulos usam grade espacial em vez de varrer 1.156 nós por candidato.
   - `knowledgeGraphSchema` indexa revisões por `claimId`; a validação do grafo caiu de **~748 ms para ~80 ms**.
   - Medido em 1440×900: primeiro nó de **~1,7 s para ~1,1 s**, maior tarefa de **~900 ms para ~300 ms**, DOM de **~5.800 para ~2.700** elementos; pan e zoom seguem perto de 60 fps (p95 ~27 ms).
8. **Revisão das leituras de ideologias**
   - As quatro páginas deixaram de narrar a fonte ou a interface ("Segundo o verbete...", "Selecione...") e passaram a explicar o assunto; a auditoria de voz só encontra termos técnicos e o estado `rascunho` das duas leituras em revisão.
   - Palavras por página: **marxismo 1.130**, **liberalismo 933**, **social-democracia 908**, **anarquismo 900**; minutos recalculados por palavra e bloco (19/19/14/14), em vez de 2–8 min por capítulo.
   - `leituras` de social-democracia e anarquismo saiu de `pending` e ganhou roteiro com obras primárias e estudos; `fontes` recebeu título e prosa próprios, sem falar do processo editorial.
   - Conteúdo e ponteiro publicados no release `7fb37afa…`; capturas e páginas conferidas por `content:build`, 171 testes de conteúdo e e2e de páginas/ideologia.
9. **Verbetes: auditoria e bloqueio**
   - 1.158 entidades e 825 relações; **554 sem nenhuma relação**; mediana de **131 palavras** em `sections`; 217 abaixo de 100. Não há campos de ideologia, vertente ou lado político.
   - Piloto de John Locke: US$ 0,006, resumo de 583 caracteres, 2 seções e 3 relações confirmadas. O tradutor não foi usado para publicar: ele (a) reconstrói a coleção inteira a partir de um subconjunto de rascunhos e (b) remove fontes/evidências que outros verbetes ainda usam, deixando `sourceId` pendente.
   - Estado restaurado no release `7fb37afa…`; nenhum conteúdo corrompido foi publicado.
   - Próximo: modo `--partial` no tradutor (preserva registros e funde só o QID do rascunho), desempate que prefere rascunho com seções e, só então, lote de verbetes prioritários. O perfil político (partido, ideologia, vertente, lado) deve ser derivado das relações e exibido com atribuição, sem rótulo inventado.
10. **`/fontes` paginado**

- A lista passou de um artigo por fonte, todos na mesma página, para **linhas compactas** com título, resumo curto, link para a fonte e citações recolhidas.
- **24 fontes por página**, com o pager existente; o HTML prerenderizado de `/fontes` caiu de **4,8 MB para ~195 KB**.
- Links `#source-…` continuam funcionando: o componente descobre a página da fonte, navega para `?pagina=N` e rola até o item, sem restaurar o scroll antigo.
- Teste: `pages.spec.ts` cobre paginação, “Próxima” e deep link para uma fonte da página 2; `public-routes` confirma `/fontes` em 390 e 1440 sem achados sérios.

11. **Grafo compartilhado no capítulo de conexões**
    - O componente do `/grafos` foi promovido para `shared/ui/knowledge-network` (`app-knowledge-network`) e ganhou `embedded`, `scope`, `focus` e `picked`; a rota `/grafos` consome o mesmo componente.
    - Em `/marxismo#conexoes` (e nas demais tradições), o capítulo usa o motor real do grafo limitado ao atlas da tradição — **42 entidades** em `atlas-marx-valor` —, com o conceito raiz selecionado e o enquadramento do atlas como **100%**.
    - O painel de detalhe do grafo fica desligado no capítulo: a seleção no mapa abre a ficha no painel de leitura abaixo, e índice e linha do tempo continuam funcionando. O canvas radial de 920×572 foi removido.
    - No modo embutido o grafo não captura atalhos de teclado fora do próprio componente; a barra fica compacta e o status vira texto acessível.

12. **Regime, país e lugar unificados**
    - O tipo de entidade `place` passou a ser único; `placeType` (`country` ou `regime`) marca apenas os recortes que têm perfil próprio. O grafo agora tem **127 lugares** e nenhum nó `country` ou `regime`.
    - `country` e `regime` continuam aceitos na entrada por um `preprocess` do `entitySchema`, que os converte em `place` com o `placeType` correspondente; capturas e snapshots antigos seguem válidos.
    - O índice de descoberta continua derivando `País` e `Regime` do `placeType`, então `/paises`, `/regimes` e os filtros do acervo preservam os recortes; `/lugares` lista apenas os 123 lugares sem perfil.
    - `/verbete/brasil` e `/verbete/portugal-recorte-constitucional-1976` mantêm os perfis de país e regime; a rede, o card e a linha do tempo usam o mesmo nó de lugar, com rótulo de catálogo quando aplicável.
    - Conteúdo republicado no release `d6ac0ed…`; ponteiro atualizado.

13. **Eventos que eram conceitos**
    - Reclassificados **69 verbetes** de `event` para `concept` em `atlas-verbetes-citados`: os sete exemplos apontados (Aborto, Casamento, Casamento entre pessoas do mesmo sexo, Desigualdade econômica, Estado de direito, Irreligião e Violência) e outros tópicos gerais sem data, como Agnosticismo, Alienação, Coerção, Corrupção, Crime, Crise, Divórcio, Eleição, Globalização, Golpe militar, Guerra civil, Privatização, Salário mínimo, Tortura e Verão.
    - Regra aplicada: só virou conceito o verbete sem data e sem relação que nomeia prática, instituição, processo ou ideia; guerras, revoluções, invasões, eleições datadas, operações, tratados, pandemias e períodos nomeados continuam `event`.
    - O override `conceptualEventIds` do grafo foi removido; a classificação agora vem do dado.
    - `/conceitos` passou a listar esses verbetes e `/acontecimentos` ficou com os acontecimentos históricos nomeados; o release `63fac66…` foi publicado e o ponteiro atualizado.

14. **Posicionamento do grafo por contexto**
    - O layout deixou de agrupar por coleção. Os nós agora são agrupados por **similaridade de texto** (título, resumo e afirmações), com k-means determinístico sobre vetores TF-IDF; as regiões passaram a ser `ctx-…`, não ids de atlas.
    - Links de contexto invisíveis ligam cada verbete aos três textos mais próximos; as relações documentadas continuam com peso maior. Assim, um verbete sem relação ainda fica perto do vocabulário que compartilha com outros.
    - Efeito observado: o antigo grupo `atlas-verbetes-citados` com **896 nós** virou **14 grupos semânticos**, o maior com **167**. Dos **554 nós sem relação**, a mediana de distância até um nó conectado ficou em **51 px** (p90 **75 px**).
    - O painel de legenda passa a explicar que a posição aproxima por vocabulário e ligações, não por distância histórica. Release `45300c5…` publicado; ponteiro atualizado.

15. **CDN de conteúdo e `/fontes` em produção**
    - O Worker `atlas-content-delivery` foi preparado em `scripts/infra/content-delivery.worker.mjs` com binding somente leitura em `atlas-public`; serve `pointer.json`, `c/<sha256>.json` e `m/<sha256>.<ext>` com CORS, `ETag` e cache imutável, sem expor o endpoint S3.
    - O deploy está pendente de credencial Cloudflare Workers (`CLOUDFLARE_API_TOKEN` com Workers Scripts:Edit + `CLOUDFLARE_ACCOUNT_ID`, ou `npx wrangler login`). O endereço padrão será `https://atlas-content-delivery.atlas-bellussi.workers.dev`.
    - Produção ainda serve o `master` antigo: `/fontes` responde **4.847.763 bytes** crus (**634.979 bytes** comprimidos); o build local tem **194.726 bytes**. O `master` mantém `paginated = path !== 'fontes'`; a paginação está no `develop`.
    - Armazenamento do release atual: **24,25 MB brutos** em artefatos, **~3,71 MB gzip + 0,28 MB de mídia ≈ 4 MB** no R2; `dist` do Vercel com **140 MB**. O gargalo é a banda/deploy, não o espaço.
    - Depois do Worker: `switch-content-domain --apply`, `content:publish`, `content:fetch`, build e deploy. O `publish-r2` passou a usar `DEFAULT_CONTENT_BASE_URL`, então o `R2_PUBLIC_URL` local pode continuar no endpoint S3.

16. **Capturas cruas: gzip e ciclo de vida**
    - O bucket não tinha 438 MB: a listagem do prefixo `raw/` em 06/11/2026 mostrou **16.058 objetos e 9,6 GB**, perto do limite gratuito de 10 GB do R2. A maior parte é JSON sem compressão.
    - `publish-raw` passou a gravar novos objetos com `Content-Encoding: gzip`; `npm run ingest:compress-raw -- --apply` recompacta os antigos sem mudar a chave SHA-256 do JSON descomprimido. A migração terminou: **13.171 objetos** recompactados; o prefixo `raw/` caiu de **9,6 GB para 1,58 GB** (16.058 objetos) e o hash descomprimido continua batendo.
    - A regra de ciclo de vida de **90 dias** para `raw/` está em `scripts/infra/raw-lifecycle.json`. A chave S3 atual responde **403** ao lifecycle; é preciso um token **Workers R2 Storage:Write** e `npx wrangler r2 bucket lifecycle set atlas-public --file scripts/infra/raw-lifecycle.json`, ou `wrangler login`.
    - `npm run infra:raw-prune -- --keep 20` mostra o plano de manter as 20 capturas mais recentes; `--apply` apaga o resto. Em 06/11 o plano de `--keep 20` removia **3.361 objetos / 3,16 GB** antes do gzip, mas capturas antigas deixariam de ser reexecutáveis; não foi aplicado.
    - Próximo: aplicar o lifecycle com o token e decidir se a poda por contagem será usada; o gzip já reduziu o bucket para 1,58 GB.

## Piloto de modelo (Anthropic)

Amostra de 20 artigos de `marxismo` e `liberalismo`, com os artigos já contendo `targets` (`amostra-20v2`):

| Braço              | Custo     | Relações aceitas | Com QID | Rejeição | Citações rejeitadas |
| ------------------ | --------- | ---------------- | ------- | -------- | ------------------- |
| Haiku 5.5 `low`    | US$ 0,021 | 6                | 5       | 80,0%    | 3,7%                |
| Haiku 5.5 `medium` | US$ 0,038 | 23               | 18      | 62,9%    | 2,4%                |

- Custo por relação útil: **US$ 0,0042** em `low` e **US$ 0,0021** em `medium`.
- `medium` rende cerca de duas vezes mais relações com QID por dólar; `model-choice.json` já fixa Haiku `medium` para extração e Sonnet `low` para relações.
- `score` respondeu "insuficiente": faltam 40 itens conferidos por pessoa em cada braço. Nenhum modelo foi alterado.
- DeepSeek não foi medido: não há chave `DEEPSEEK_API_KEY` no ambiente. Não usar a assinatura Go para lote de dados.

17. **Carregamento do grafo e retenção de releases**
    - `/grafos` passou a usar `loadNetworkGraph()`/`networkContentResolver`: baixa as coleções e `layouts` e não baixa `search` (9,5 MB) nem `adjacency` (744 KB). Se uma rota de catálogo abrir depois, o mesmo repositório completa o pacote sem repetir as coleções.
    - Medição no release `45300c5…`: o pacote do grafo caiu de **24,1 MB brutos / 3,66 MB gzip** para **13,8 MB / 1,92 MB**; o HTML prerenderizado de `/grafos` ficou em **92 KB**.
    - Testes: unidade em `content-repository.service.spec.ts` e `e2e/content-loading.spec.ts` verificam que `search` e `adjacency` não são pedidos em `/grafos`; `e2e/graph.spec.ts` **18/18**.
    - `npm run infra:prune-releases` mantém o ponteiro atual e os três releases anteriores distintos, a partir do histórico de `content/content-pointer.json`; o padrão é dry-run e `--apply` apaga só objetos de `c/` e `m/`. Executado em 06/11: **92 objetos / 19,9 MB** removidos; restaram **30 objetos em `c/` e 3 em `m/`**, com o release atual conferido por HEAD.
    - O Worker `atlas-content-delivery` e o lifecycle de `raw/` continuam aguardando o token Cloudflare; o `r2.dev` segue como origem pública.

18. **Cloudflare Pages publicado**
    - `npm run infra:pages:check` valida o build contra os limites do plano gratuito (20.000 arquivos, 25 MiB por arquivo) e `npm run infra:pages` publica `dist/atlas/browser` em `atlas-bellussi.pages.dev`.
    - O build de 07/11/2026 tem **1.248 arquivos, 135,8 MB** e o maior arquivo em **0,84 MB** (`leitura/marxismo/index.html`); `_headers`, `_redirects` e `404.html` são o contrato nativo do Pages.
    - Deploy concluído em 07/11/2026 (`https://a732d526.atlas-bellussi.pages.dev`, alias de produção `https://atlas-bellussi.pages.dev`): `/leitura/marxismo` responde **200**, `/marxismo` e `/marxismo/mesa` chegam ao mesmo destino via 301, `/fontes` serve **193 KB** e `/acervo?q=lula` responde 200.
    - O Pages normaliza diretórios com **308** para a barra final; o canonical do app continua sem barra. É um salto a mais, não um erro de rota.
    - `pages-deploy.mjs` passou a montar o comando com quoting no Windows, porque `spawnSync('npx.cmd')` sem shell falhava com `EINVAL`.

19. **Leituras contínuas: skill, conexões e verbete**
    - Nova skill `atlas-create-reading` decide entre leitura e verbete, adapta os 12 capítulos a pessoa, acontecimento, instituição, período ou conceito, exige fontes acadêmicas e caso brasileiro e limita as conexões a cinco. `atlas-create-ideology` e `atlas-pipeline-tradicao` apontam para ela.
    - `docs/research/readings-map.md` planeja o cluster Governo Vargas, Trabalhismo, Golpe de 1964, Ditadura militar e Brizola/PDT, com entidades existentes, fontes a verificar e ordem sugerida. Nada foi publicado.
    - As quatro leituras ganharam casos brasileiros em "Situar" e "Avaliar": marxismo **1.471 palavras**, liberalismo **1.216**, social-democracia **1.163**, anarquismo **1.169**. Foram adicionadas fontes acadêmicas (História do Marxismo no Brasil, Caio Prado, Florestan Fernandes, Angela de Castro Gomes, Edilene Toledo, José Murilo de Carvalho, CPDOC, Constituição de 1988) e 3 conexões curadas por leitura.
    - Os rascunhos de social-democracia e anarquismo continuam `rascunho`; a promoção exige revisão humana registrada. A revisão de IA permanece `assistant`.
    - Existem **51 esqueletos automáticos** de ideologias com narrativa de reserva (por exemplo, `trabalhismo`, 131 palavras); eles não contam como leitura publicada e não entram em rotas, prerender ou `ideologyReadings` antes de pesquisa.
    - O verbete ganhou tempo de leitura e contagem de seções, um bloco "Este verbete tem contexto maior" com link para a leitura contínua e "Voltar ao topo"; o mapa de entidades para leitura foi ampliado.
    - A página de leitura termina com "Conexões desta leitura" (3 a 5, com razão) e o teste de dados garante que nenhum rascunho ou auto-link apareça.
    - Verificações: `content:build` gerou o release local `869446f…` (não publicado; o ponteiro continua em `45300c5…`); `test:content` **179/179**; `npm test` **306/307** (o timeout de `knowledge-network.spec.ts` passou **17/17** isolado); `typecheck` e `lint` exit 0; unidade de leituras **6/6**; `build` **1.185 rotas**; `e2e/pages.spec.ts` **20/20** e os dois testes focados de conexões/verbete **2/2**.

20. **Consolidação parcial e piloto de 20**
    - `wiki-drafts-to-collections.mjs` ganhou `--partial --only <id>`: lê todas as coleções, **não remove** registros, funde pelo QID, anexa QID por título quando falta, deduplica por ID e grava só as coleções alteradas. `--dry-run` mostra o plano.
    - Desempate de rascunhos agora usa **seções, datas, relações e resumo**; claims não decidem mais qual rascunho fica.
    - Piloto: **20 artigos de liberalismo** extraídos com Haiku médio + Sonnet baixo; **18 ficaram com seções**; custo real **US$ 0,078** (estimativa era US$ 0,29 no pior caso). Restam cerca de **US$ 6,02** do teto de US$ 6,10.
    - A consolidação parcial dos 20 anexou **684 registros** a 3 coleções (`atlas-liberalism`, `atlas-liberalismo`, `atlas-marx-valor`), sem perder entidades nem registros antigos: entidades 27→27, 12→12 e 42→42; os claims subiram de 40→159, 8→39 e 100→112.
    - Os 20 rascunhos ricos foram publicados no bucket privado `atlas-drafts` (`wiki/liberalismo/`), que passou a ter **41 objetos** incluindo o índice.
    - A Onda 2 continua ausente: `wiki/verbetes-citados/index.json` responde **404** e não há prefixo `wiki/verbetes-citados` no `atlas-drafts`; os 92 objetos existentes são de anarquismo, liberalismo, marxismo e social-democracia.
    - Verificações após a consolidação: `content:build` release local `26998099…`; `test:content` **182/182**; `npm test` **308/308**; `typecheck` e `lint` exit 0; `build` **1.185 rotas**. O ponteiro público continua em `45300c5…`; nada foi publicado no `atlas-public`.

21. **Termos clicáveis dentro da ficha de contexto**
    - O texto do painel (`summary`, parágrafos e seções) agora transforma termos do grafo em botões: clicar em "meios de produção", "classe" ou "Bakunin" abre outra ficha no mesmo painel, com o mesmo percurso e o botão Voltar.
    - A lista usa títulos e aliases do grafo, mas descarta rótulos ambíguos; `classe`, `Bakunin`, `Kropotkin`, `Marx`, `Engels` e `Weber` têm formas curtas curadas. Se um alias aparecer em dois registros, o título único resolve; sem título único, o rótulo não vira link.
    - O painel limita a **6 termos por parágrafo**, ignora a própria entidade e mantém o foco no título da nova ficha quando não há conexão correspondente. O componente compartilhado é `app-context-text`.
    - O botão **“Fixar para comparar”** foi removido, junto com a coluna fixada e o estado de comparação. O painel mantém Anterior/Próximo, percurso e Voltar.
    - Testes: unidade de vocabulário, do componente e do painel **13/13**; e2e de enciclopédia **7/7**, incluindo Proletariado → “meios de produção” → Voltar; e2e de fichas **8/8**.

22. **Linha do tempo vertical em `#epocas`**
    - `app-era-chart` deixou de ser um gráfico horizontal com faixas, barras de vida, marcadores absolutos e carrossel. Agora é uma lista vertical ordenada: cada época tem anos, título, contexto, registros datados e pessoas vivas no intervalo.
    - A linha vertical usa trilho e marcadores; a época selecionada expande no lugar. Não há zoom, pan, régua, sobreposição de rótulos nem rolagem horizontal.
    - O bloco `timeline` duplicado foi removido de `content/ideologies/marxismo/page.json`; `A riqueza das nações` passou para `markerIds` da cronologia, para não perder o registro.
    - `docs/design/PAGE_STANDARD.md` registra a decisão: timeline de época é vertical; eixo horizontal fica restrito ao atlas quando o recorte temporal for o objeto.
    - Verificações: unidade de `era-chart` **5/5**; `e2e/pages.spec` teste de épocas **1/1**; `e2e/encyclopedia` timeline e régua **3/3**; screenshots locais em 1440 e 390 confirmaram o trilho vertical e a ausência de overflow horizontal.

23. **Revisão de capítulo redesenhada**
    - O bloco deixou de ser um `details` solto com a pergunta como resumo e cartões grandes de verbete. Agora tem cabeçalho “Revisão do capítulo”, explicação curta e duas partes: **Pergunta** e **Dois capítulos atrás**.
    - A resposta fica oculta até “Mostrar resposta”; “Ocultar resposta” a recolhe. Os registros antigos viraram links compactos com “Abrir ficha”.
    - Componente próprio `app-chapter-review`, com IDs únicos por instância e foco visível; a página de ideologia não carrega mais os estilos e imports antigos.
    - Verificações: componente e util **3/3**; `npm test` **315/315**; `e2e/pages.spec` **22/22**, incluindo o novo teste de revisão; `build` **1.185 rotas**; `lint` e `typecheck` exit 0.

24. **Galeria “Ver todos” corrigida**
    - O `[hidden]` dos cards era anulado por `:host { display: flex }` no `appRecordCard`; os cards além dos seis continuavam visíveis e o botão parecia não funcionar.
    - `record-card.component.scss` agora tem `:host([hidden]) { display: none }`. O conserto vale para todas as galerias, inclusive `vertentes-2-gallery`.
    - Teste e2e novo em `#pensadores`: 6 cards visíveis, “Ver todos” mostra o total e “Mostrar menos” volta a 6. `e2e/pages.spec` **23/23**; `lint` exit 0.

25. **Seleção no grafo e ficha sincronizada**
    - Selecionar um nó deixou de ser um filtro: o mapa inteiro continua visível e só o hover ilumina a vizinhança. O nó selecionado ganha anel permanente (com raio medido em tela) e rótulo em vermelho; a seleção não apaga mais o contexto.
    - Clicar num nó não aproxima mais para 450%: a vista fica parada. A busca ainda revela o resultado (pan no capítulo, enquadramento em `/grafos`) e fecha a lista. `filterNetwork` passou a puxar para o recorte os endpoints das relações do atlas, então a raiz e as suas ligações aparecem: social-democracia **96 nós/77 ligações**, marxismo **52**, liberalismo **38**.
    - O painel flutuante do capítulo mostra “Ver ficha” e “Verbete”; “Ver ficha” rola até a ficha e foca o título. A ficha ganhou “Abrir verbete” no topo.
    - No mobile o HUD não é mais escondido quando há seleção; o pill e o zoom cabem em duas linhas e o enquadramento reserva espaço para eles, então nenhum rótulo fica atrás do pill.
    - O cartão de hover diz “Aproxime para ler N ligações” quando as frases ainda não estão visíveis, em vez de afirmar que não há ligações; o dimming do hover ficou em **0.4** para nós e **0.18** para arestas.
    - Hover e clique passaram a resolver o **nó mais próximo pelo centro**, com alcance de 16 px na tela, em vez de depender da ordem do DOM entre a forma e o círculo de clique. A forma não recebe mais o ponteiro; o crescimento de 1.22 no hover não devolve o evento e não pisca. O círculo continua dando o alvo acessível, e o cartão, o dimming e o clique apontam para o mesmo nó.
    - Verificações: `npm test` **317/317** (56 arquivos); `typecheck` e `lint` exit 0; `build` passou com o aviso de orçamento do SCSS do grafo (18 kB; 19,43 kB); `e2e/pages.spec.ts` + `e2e/graph.spec.ts` **41/41**; a rodada anterior dos seis specs (pages, graph, encyclopedia, ideology-sheets, carousel, liberalism-atlas) tinha **65/65**. Diagnóstico de hover em `/marxismo#conexoes` e `/grafos` manteve **1 estado** estável em 25 amostras e o cartão do nó correto. Nada foi publicado; o ponteiro segue em `45300c5…`.
    - O aviso de orçamento do SCSS é anterior a esta rodada e não falha o build (`maximumError` 20 kB); se o componente crescer, dividir estilos ou rever o limite.

26. **Code scanning do GitHub**
    - Em 07/11/2026 a página tinha **6 alertas abertos** no `master` (`b50675e`): 4 de `js/incomplete-url-substring-sanitization` nos scripts de ingestão, 1 de `js/bad-tag-filter` em `security-headers.mjs` e 1 de `js/identity-replacement` em `e2e/pages.spec.ts`.
    - `scripts/ingestion/wikimedia/hosts.mjs` passou a ler o `hostname` com `new URL`, com `isWikidataHost` e `isCommonsHost`; `archive.mjs`, `wiki-extract/http.mjs` e `pipeline.spec.mjs` usam o helper em vez de `url.includes(...)`.
    - O extrator de hashes CSP em `security-headers.mjs` passou a aceitar o fim de tag que os navegadores aceitam, como `</script >` e `</script foo="bar">`; o build continua gerando **8 hashes**.
    - O `identity-replacement` já não existia no `develop` (o teste foi reescrito); o `master` tinha a versão antiga. A correção foi integrada ao `master` em `8779f92` (merge de `develop`) e enviada para `origin/master`; o run CodeQL `42336831876` concluiu com sucesso e a API mostra **0 alertas abertos / 6 corrigidos**.
    - Verificações: `npm run test:ingestion` **68/68** (inclui `hosts.spec.mjs`), `npm run test:content` **182/182**, `npm run lint` exit 0 e `npm run build` exit 0 com **8 hashes** de CSP. O push também disparou a Verificação `42336831871`, que ainda estava em andamento na última consulta.

27. **Capturas gzip no `ingest:fetch-raw`**
    - A Verificação `42336831871` do merge falhou em `npm run ingest:fetch-raw` com `Falha de integridade` na resposta `acbba493…` da captura de liberalismo.
    - O Worker entrega o objeto do R2 com `Content-Encoding: gzip`; o cliente recebia os bytes comprimidos e comparava com o SHA-256 do JSON original. O blob local está descomprimido e confere.
    - `decodeRawBody` em `scripts/ingestion/wikimedia/raw-store.mjs` descompacta pelo magic gzip; `fetch-raw.mjs` usa o helper antes do hash. Teste novo em `raw-store.spec.mjs`.
    - Verificado contra o Worker: **1.215 bytes comprimidos → 4.599 bytes**, SHA-256 igual ao manifesto. `test:ingestion` **69/69**; `lint` exit 0.

28. **Triagem de issues (07/11)**
    - Fechadas com evidência: **#5** (Anarquismo publicado, 12 capítulos/45 fontes), **#7** (Social-democracia, 12 capítulos/70 fontes), **#29** (paleta e leituras por dados em `ideology-readings.ts`), **#30** (precisão de datas no `EraChartComponent`) e **#11** (previews Vercel por PR).
    - **#35** ficou aberta com comentário: falha do R2, catálogo vazio e rota desconhecida já têm E2E; falta o caso explícito de `/verbete/<inexistente>`.
    - Novas: **#46** (o `ingest:verify` falha na captura `liberalism/2026-11-01-remoto`, bloqueando a Verificação do master e os PRs) e **#47** (Dependabot agrupa majors incompatíveis de Angular/TypeScript/Tailwind/Vitest/jsdom).
    - **#42** e **#43** foram fechadas sem merge: Angular 22 exige TypeScript `>=6.0 <6.1` e o grupo dev-tools sobe TypeScript para 7, incompatível com Angular 21. Ver #47.

29. **Branchs e proteção do master**
    - Remotas excluídas por já estarem totalmente contidas no `master` (`ahead=0`): `chore/gitflow-ci`, `claude/loving-khayyam-d2ccc9`, `claude/padrao-texto-contexto-6caf9d`, `codex/atlas-editorial-marxismo`, `codex/atlas-v4`, `docs/compactar-documentacao` e `feat/ideologia-leve-e-gerador`.
    - Ficaram no remoto `master`, `develop` e as 9 branches do Dependabot, incluindo as dos PRs #42/#43 já fechados. As branches locais e dos worktrees não foram apagadas; o link de branches do GitHub lista só as remotas.
    - `master` agora exige PR, checks `verify`, `secrets` e `CodeQL`, branch atualizada, conversa resolvida, sem force push e sem deleção; `enforce_admins` ativo. Aprovações obrigatórias ficam em **0** porque há um mantenedor; elevar para 1 quando houver um segundo revisor.
    - `delete_branch_on_merge` e `allow_update_branch` ativados. O perfil comunitário segue em **100%** (README, LICENSE, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, PR template e issue templates).
    - Segurança: **private vulnerability reporting** e **Dependabot security updates** ativados (vulnerability alerts habilitados antes); secret scanning e push protection já estavam ligados.

30. **Origem do conteúdo no Worker**
    - `atlas-content-delivery` publicado (`Version ID c49f1d30-3e94-4a3a-a47e-681d6d12d2f9`) em `https://atlas-content-delivery.atlas-bellussi.workers.dev`, com binding somente leitura em `atlas-public`.
    - `switch-content-domain --apply` trocou a constante do app, o ponteiro local e a CSP para essa origem.
    - `content:publish` publicou o release **a54eee7274…** e gravou o `pointer.json` com `baseUrl` novo; `content:fetch` reaproveitou o cache (0 de 21 baixados) e o `build` passou.
    - `ATLAS_CDN_URL` atualizado para o Worker.
    - Verificado: `pointer.json` com `Cache-Control: public, max-age=0, must-revalidate`; artefato `c/<sha>.json` com `max-age=31536000, immutable`; CORS `*`; `OPTIONS` 204; `Content-Encoding: gzip` quando `Accept-Encoding: gzip`. `e2e/content-loading.spec.ts` **4/4**.
    - A produção do site continua no build antigo até um PR/deploy; a `master` protegida exige `verify`, `secrets` e `CodeQL`, e a Verificação ainda falha na captura remota da issue #46.

31. **Busca por nome**
    - A busca do acervo deixou de varrer o texto inteiro: `explorerEntries` e `filterDiscoveryIndex` comparam o termo com título, aliases e títulos traduzidos aprovados.
    - Registros que apenas citam o termo entram só quando nenhum nome corresponde, com o aviso “Nenhum nome corresponde a …” e ordem por relevância (título exato, prefixo, alias exato, prefixo, contém).
    - “Lula” passou de **40** resultados para **4** (pessoa, prisão e duas fontes homônimas); “Federative” continua encontrando Brasil pela tradução aprovada, via fallback de texto.
    - Verificações: `npm test` **318/318**; `lint` e `typecheck` exit 0; `build` passou; e2e de `knowledge-explorer`, `editorial-i18n` e `route-focus` **21/21**; `test:content` sem falhas.

32. **Rotas de leitura, Worker `raw/` e capturas aposentadas**
    - A migração para `/leitura/:slug` foi commitada (`0086631`), com `vercel.json` alinhado em `25eebd1`; a entrega do Worker descompactado foi commitada em `ed25192`.
    - O Worker agora serve `raw/<sha256>.bin` (deploy `e1be72c7`), necessário para `ingest:fetch-raw` reidratar as capturas a partir do Worker em vez do `r2.dev`.
    - A issue **#46** foi tratada aposentando as capturas cujo replay diverge do `snapshotHash`: `liberalism/{2026-11-01-remoto,2026-11-01-retratos,2026-11-03-descoberta}` e `marxism/{2026-11-01-retratos,2026-11-02-remoto,2026-11-03-descoberta}`. Cada uma tem `retired.json` com issue, data, motivo e hash; `ingest:verify` registra e segue; `ingest:fetch-raw` não baixa blobs delas. As duas capturas `preserve` seguem verificadas.

- A divergência também ocorre com o código de 03/11 (`aef543c`), o que indica snapshot gerado fora do estado commitado; a cobertura `refresh`/`remote` só volta com nova captura.
  - `fetch-raw` passou a copiar para `generated/raw-cache` o corpo local que existia só nos blobs de uma captura; antes ele pulava o download e as outras capturas ficavam sem blob. Depois disso, `ingest:fetch-raw` baixou **15.135 de 15.979** respostas e `ingest:verify` passou: 2 capturas Wikimedia reproduzidas duas vezes sem rede e 26 capturas Wikipedia conferidas.

33. **Hierarquia de rótulos do grafo**
    - `/grafos` deixou de ordenar nomes por `degree` bruto. `labelRelevance()` pondera arestas `stated`, `editorial`, `catalogue` e `navigation`, vizinhos distintos por natureza, presença em coleções e estado editorial; navegação não vale ponto.
    - Zoom semântico: 12 nomes no global (< 175%), 24 no intermediário e 36 no local, com histerese (145/175 e 300/350), bônus para nomes já visíveis, filtro da área visível, distribuição em grade 4×3 e oito posições de colocação.
    - Nós pequenos (grau < 8 e raio < 10 px) podem passar sob um nome; nós grandes continuam bloqueando. Rótulos visuais seguem `aria-hidden`; cada nó mantém nome acessível.
    - Medição: 1440 px passou de 13 para 12 nomes no global, máximo por célula de 6 para 4, sem sobreposição; os nomes agora incluem ONU, Otan, Maquiavel, Karl Marx e Max Weber. Em 390 px, 2 → 3. No intermediário, 21 nomes em 1440 e 11 em 390 (antes 14 e 1).
    - Plano, alternativas, pesos e limites em `docs/design/GRAFO-ROTULOS.md`. Testes: `knowledge-network.spec.ts`, `network-labels.spec.ts`, componente e `e2e/graph.spec.ts` **19/19**; `npm test` **326/326**; lint e typecheck exit 0; build passou.

34. **Anarquismo no pipeline**
    - `content/traditions/anarquismo.json` registra QID Q6199, recorte, 8 sementes e `Category:Anarchism`; o estágio 1 derivou as sementes e gravou `identity.palette: "anarquismo"` na leitura.
    - A cobertura continua com 10 relações no escopo da leitura (o atlas tem 59, mas 49 ligam entidades de outros atlas). Fechar o piso exige ampliar o escopo editorial ou rodar captura + extração rica; a extração é paga e não foi executada.

35. **Ficha lateral do nó no grafo**
    - Ao selecionar um nó, a ficha mostra a imagem licenciada do registro (`entityMedia` + `contentMedia`) com atribuição, licença e página do arquivo. Sem imagem, entra a ilustração geométrica da mesma entidade e paleta usadas no verbete.
    - A seção “Caminho entre verbetes” foi removida, junto com o estado, os atalhos `C`, o cálculo `shortestPath` e os testes correspondentes.
    - “Ligações” virou uma lista de cartões compactos: ícone do tipo, verbo em caixa alta, título, seta, razão em até três linhas, natureza e fonte com link externo.
    - “Ler resumo completo” agora é um botão de largura total, com borda, contraste invertido quando aberto e ícone que vira “×”.
    - O orçamento de estilo por componente subiu de 18/20 kB para 20/22 kB (`angular.json`) porque a ficha somou cerca de 1 kB e o build passou a exceder 20 kB.
    - Verificações: `npm test` **325/325**, `e2e/graph.spec.ts` **18/18**, `lint` e `typecheck` exit 0, `build` passou.

36. **Tipos de nó e de ligação no grafo**
    - Dez famílias de nó, agrupadas em Pessoas e ideias, Obras e acontecimentos e Instituições e territórios. Países e formações políticas deixaram de se misturar com Lugares e Organizações.
    - `networkKindOfEntity` passou a ler `placeType` e a descrição (“País…”, “Capital…”); overrides revisados corrigem 50 registros que a captura classificou como instituição/conceito.
    - As 11 famílias de ligação viraram 7: Influência, Ruptura, Atuação, Criação, Continuidade, Relação documentada e Conexão. O verbo exato continua na ficha.
    - A legenda ganhou grupos, tiles com moldura, forma colorida e índice `01`–`10`; o estado desligado não depende só da cor.
    - Contagens após a revisão: Países 69, Lugares 79, Organizações 153, Conceitos 251, Formações políticas 3; ligações Influência 132, Ruptura 77, Atuação 47, Criação 53, Continuidade 7, Relação documentada 308, Conexão 212.
    - A classificação de origem continua ampla; os overrides são dívida declarada em `docs/design/GRAFO-TIPOS.md` e pedem uma onda de dados.
    - Verificações: `npm test` **325/325**, `e2e/graph.spec.ts` **18/18**, `lint` e `typecheck` exit 0, `build` passou.

37. **Desempenho do zoom em `/grafos`**
    - O perfil do Chrome mostrou que o custo não estava no JavaScript: `ScriptDuration` ~0,3 s contra `TaskOtherDuration` ~7,6 s por sequência de zoom. Repintar e testar o ponteiro sobre 1.156 nós e seus alvos invisíveis dominava o frame.
    - Mudanças no componente compartilhado: culling de nós e arestas fora da viewport (com margem de 96 px), minimapa separado do `view()` para não recalcular os pontos a cada frame, eventos de wheel coalescidos em um `requestAnimationFrame`, `--node-scale` no grupo `.nodes` e cartões opacos sem `backdrop-filter`.
    - Os círculos `.node-hits` foram removidos: o clique, o hover e o duplo clique resolvem o nó por `nodeAt()` com alcance mínimo de 16 px na tela. As formas continuam acessíveis por teclado e o teste e2e de clique ao lado do ícone segue passando.
    - Benchmark local em 1440×900, 45 passos de wheel (`generated/bench-zoom.mjs`, não versionado): de **31.474 ms** de long tasks, máximo **628 ms** e **71** intervalos acima de 100 ms para **865–937 ms**, máximo **102 ms** e **1** intervalo. O culling reduziu os nós desenhados de 1.156 para 541 em 286% e 66 em 817%.
    - `selectedVisible` deixou de depender de `drawnNodes()` para não criar ciclo de computação com `insets()`; antes da medição do palco, nenhum nó é descartado.
    - Verificações: `npm test` **325/325**, `e2e/graph.spec.ts` **18/18**, `lint` e `typecheck` exit 0, `build` passou.

38. **Flash ao paginar e filtrar o acervo**
    - Com `/acervo` rolado, paginar ou trocar o tipo devolvia a página ao topo por um frame antes de restaurar a posição; o cabeçalho aparecia e sumia.
    - O roteador zera o scroll da nova entrada dentro do evento `Scroll`; o componente restaurava a posição em `setTimeout`, depois da pintura. A restauração passou a usar `queueMicrotask`, que roda depois de todos os listeners do mesmo evento e antes da pintura.
    - Teste e2e novo em `e2e/pages.spec.ts` grava `scrollY` a cada `requestAnimationFrame` ao paginar e ao trocar de tipo; falha se algum frame cair abaixo de 200 e foi confirmado falhando com o `setTimeout` anterior.
    - Verificações: `npm test` **325/325**, `e2e/pages.spec.ts` **26/26**, `lint`, `typecheck` e `build` exit 0.

39. **Ficha de contexto: ações compactas e fontes separadas**
    - O “Fechar” virou um X de 44×44 com `aria-label` e tooltip; a leitura em ordem passou de uma linha fixa de 55 px para um grupo `‹ 1 de 6 ›` na linha existente de atalhos “Conexões/Fontes”. No cabeçalho o grupo empurrava o título e subia a altura para 188 px; na linha de atalhos ele não acrescenta altura fixa.
    - No telefone, o contador “1 de 6” fica oculto e os rótulos acessíveis dos botões (“Anterior, registro 1 de 6”) mantêm a posição; o grupo cabe na mesma linha de atalhos.
    - O fim da ficha passou a ter dois blocos explícitos: **Fontes** (título, URL e edição) e **Licenças e créditos** (texto e imagem), com tipografia de leitura em vez do bloco compacto em mono. A citação “Fonte:” de cada relação continua junto da evidência.
    - Verificações: `npm test` **325/325**, `e2e/encyclopedia`, `e2e/ideology-sheets` e `e2e/contextual-exploration` **22/22**, `lint`, `typecheck` e `build` exit 0.

40. **Curadoria das imagens de abertura**
    - As imagens do topo de `/leitura/:slug` deixaram de ser as quatro primeiras pessoas com retrato. Cada dossiê declara `poster.figures` com `entityId`, `assetId`, `label`, `note`, `frame`; o componente só resolve os IDs e mantém a composição compartilhada.
    - Marxismo abre com Marx, Engels, Manifesto Comunista e Comuna de Paris; Liberalismo com Locke, Montesquieu, Adam Smith e a Declaração de 1789; Anarquismo com Proudhon, Bakunin, Kropotkin e Goldman; Social-democracia com Bebel, Bernstein, Jaurès e Palme.
    - `validateIdeologyDossier` recusa imagem sem vínculo com a leitura, asset de outro registro, licença/reprodução/crédito/link ausentes e imagem repetida. `planPageMedia` reserva os assets da abertura para não repeti-los num cartão de capítulo.
    - Sem curadoria, o fallback usa os registros mais citados na página, no máximo duas pessoas e um registro de cada outro tipo; o bloco de créditos se chama “Imagens: créditos” e declara a seleção automática. A grade aceita 1 a 4 imagens, com molduras e dimensões estáveis.
    - Créditos, licença, link do arquivo e a razão editorial ficam em “Imagens: créditos e critério”, recolhido sob as imagens; a atribuição também continua no registro do atlas e na ficha do verbete. Regras e escolhas em `docs/design/IMAGENS-DE-ABERTURA.md`.
    - Verificações: `npm test` **334/334**, `npm run test:content` **184/184**, `e2e/pages.spec.ts` + `e2e/ideology-sheets.spec.ts` **34/34**, `lint`, `typecheck` e `build` exit 0. Conferência visual em 1440 e 390 nas quatro leituras, com 1 a 4 figuras e sem overflow.
    - O release local é `e794a295…`; o ponteiro público continua no release anterior. A curadoria não foi publicada.

41. **Transições da linha do tempo em `#epocas`**
    - Diagnóstico: o `@if` removia o corpo no mesmo ciclo em que o novo período era inserido. `animate.leave` funcionava ao fechar, mas não na troca simultânea; o conteúdo antigo também passaria a ler os dados do novo período.
    - O componente mantém o período anterior em `leavingId` por 280 ms, com `inert` e `aria-hidden`, enquanto a altura e a opacidade recolhem. O corpo que sai usa um retrato do período e do estado de expansão, então o conteúdo não troca nem salta durante a animação.
    - O novo corpo entra com transição de `grid-template-rows` (`0fr → 1fr`) e opacidade em 240 ms, com atraso de 40 ms; o recolhimento usa a mesma duração sem atraso. A abertura inicial da página é imediata; só depois da primeira interação o movimento aparece. `prefers-reduced-motion` zera o atraso e encurta a transição pelo token global.
    - O período aberto ganhou hierarquia além da cor: faixa lateral na cor do período, anos em chip de tinta, indicador quadrado com mais/menos animado e marcador ampliado. O corpo mantém foco, `aria-expanded` e `aria-controls`.
    - Verificações: `npm test` **337/337**, `e2e/pages.spec.ts` **27/27** (inclui o novo teste de recolhimento e posição de scroll), `lint`, `typecheck` e `build` exit 0. Medição em 1440 e 390: altura do corpo de 312→24 px ao fechar, sem overflow; clique em outra época mantém `scrollY` e fecha em 280 ms.

42. **Revisão pedagógica dos capítulos**
    - A revisão deixou de ser gerada pela primeira relação do grafo. O molde “Que relação o capítulo estabelece entre X e Y?” aparecia em 7 capítulos e repetia nomes em vez de pedir compreensão; várias fichas só listavam registros de dois capítulos antes.
    - Os **40** capítulos de argumento das quatro leituras agora têm pergunta editorial própria (10 por leitura). O contrato do capítulo ganhou `review` com `question`, `answer`, `rationale`, `sourceIds` e `revisit[{ entityId, why }]`. `leituras` e `fontes` ficam sem revisão por serem percurso e bibliografia.
    - A validação recusa pergunta repetida na mesma leitura, fonte fora do capítulo, registro revisitado inexistente ou repetido. A resposta é sustentada pelo capítulo e cita fontes que o capítulo já usa.
    - A ficha perdeu o título repetido e a introdução genérica; mostra o critério da pergunta, a resposta oculta com fontes e, quando existe, “Retome” com a nova conexão a perceber. O componente segue acessível por teclado e respeita movimento reduzido.
    - Exemplos e justificativa em `docs/design/REVISAO-DE-CAPITULOS.md`. O e2e usa o fixture local para testar a ficha ainda não publicada.
    - Verificações: `npm test` **341/341**, `e2e/pages.spec.ts` **27/27**, `lint`, `typecheck` e `build` exit 0. Conferência visual em 1440 e 390; sem overflow.
    - O release local é `2724b855…`; o ponteiro público continua no release anterior. Nenhuma revisão humana foi registrada e nada foi publicado.

43. **Índice de entidades fora da leitura**
    - O índice card-based do `IdeologyAtlasComponent` repetia nomes, imagens e resumos que o leitor já encontrara nos capítulos. A busca do grafo e o painel de contexto cobrem a mesma descoberta.
    - O índice foi removido da leitura contínua. A seção do grafo agora diz para buscar um nome na barra, arrastar, aproximar e selecionar um nó; um link curto leva ao acervo em lista. O aviso de registros sem conexão aponta para a busca e para o acervo.
    - `CardCarouselComponent` não foi alterado. O teste e2e do carrossel passou a exercitar “Posições por registro”, que continua sendo consumidor real.
    - Verificações: `npm test` **342/342**, `e2e/carousel.spec.ts` **6/6**, `e2e/pages.spec.ts` **28/28** (inclui a ausência do índice nas quatro leituras), `lint`, `typecheck` e `build` exit 0.

44. **Contexto único no grafo da leitura**
    - A área “Ficha selecionada” (`entity-reading`) duplicava título, resumo, relações e fontes do painel contextual compartilhado. A seleção do grafo abria essa área por `openEntity`, enquanto `inspect` rolava até ela; o painel compartilhado ficava desativado no modo embedded.
    - O grafo agora abre `ContextPanelService` ao selecionar um nó. O painel é lateral no desktop e ocupa a largura no celular; a página não ganha outra seção abaixo do grafo. O gatilho é o próprio nó, usado para restaurar o foco.
    - `ContextPanelService.entityId` acompanha a ficha aberta; o atlas usa esse sinal para manter a seleção do grafo em passo quando o leitor segue uma relação e volta pelo percurso. Entidades fora do recorte não alteram a seleção do grafo.
    - A lista textual de conexões continua como alternativa acessível; não há segunda ficha nem outro componente competindo pela seleção. O painel global de `/grafos` não mudou.
    - Verificações: `npm test` **342/342**, `e2e/pages.spec.ts` + `e2e/graph.spec.ts` **48/48**, `e2e/liberalism-atlas.spec.ts` **3/3**, `e2e/ideology-sheets.spec.ts` + `e2e/contextual-exploration.spec.ts` + `e2e/encyclopedia.spec.ts` **22/22**, `e2e/carousel.spec.ts` **6/6**, `lint`, `typecheck` e `build` exit 0. Conferência visual em 1440 e 390 sem `entity-reading` e sem overflow.

45. **Cronologia única em `#épocas`**
    - O eixo horizontal `app-timeline-axis` saiu de `#conexoes`. A leitura tem uma só cronologia, no capítulo de épocas; o atlas ficou restrito à rede e à lista textual. Foram removidos o componente, o layout, o serviço de foco e os testes do eixo, além do `view-switch` que apontava para uma seção inexistente.
    - `app-era-chart` ganhou filtros por tipo (pessoas, obras, acontecimentos, organizações), faixa de duração por época, faixa da vida dentro do período, marcos destacados e “Por que importa”. Os filtros não fecham a época nem escondem a posição do período.
    - O contrato `chronology` ganhou `markerNotes` (opcional para compatibilidade com o release publicado). As duas leituras com cronologia, marxismo e liberalismo, receberam nota editorial para cada marco; a validação recusa nota de registro ausente do bloco, mas aceita marco sem nota para não quebrar o release antigo.
    - Vida, atividade e participação passaram a ser linhas distintas: a vida vem de `temporalExtent`; “Obras datadas” e “Participação documentada” vêm apenas de relações `authored`/`wrote` e `participated_in` já presentes no atlas. Ausência de relação significa “não registrado”, não “não aconteceu”; a ordem e a proximidade não são apresentadas como causalidade.
    - Social-democracia e anarquismo não têm `temporalExtent` estruturado no atlas. Em vez de inventar datas ou manter um segundo eixo vazio, o capítulo de épocas mostra um estado editorial curto dizendo que faltam datas. A próxima etapa é dados, não outra visualização.
    - O zoom/pan do eixo foi removido junto com o componente. A legibilidade em períodos densos passa a depender dos filtros e de “Ver todas”; o recorte temporal não foi transformado em gráfico de exploração. Essa é uma troca deliberada: uma cronologia vertical narrativa no lugar de duas visualizações concorrentes.
    - Verificações: `npm test` **332/332**, `npm run test:content` **184/184**, `e2e/pages.spec.ts` + `e2e/graph.spec.ts` + `e2e/encyclopedia.spec.ts` + `e2e/carousel.spec.ts` + `e2e/ideology-sheets.spec.ts` + `e2e/contextual-exploration.spec.ts` + `e2e/liberalism-atlas.spec.ts` **75/75**, `e2e/public-routes.spec.ts` + `e2e/accessibility.spec.ts` **36/36**, `lint`, `typecheck` e `build` exit 0. Conferência visual em 1440 e 390: cabeçalho em uma coluna no celular, sem overflow; marcos e notas legíveis; atividade/participação separadas.
    - O release local é `eae46644…`; o ponteiro público continua em `a54eee…`. Nada foi publicado.

46. **Carrossel de posições analíticas**
    - O card de “Posições por registro” abria com o resumo da entidade, listava todos os eixos e repetia o valor numérico no texto de status. O visitante não distinguia com clareza o que era uma estimativa, um intervalo divergente ou uma pista de uma só fonte.
    - O card agora começa pelo registro e por **um eixo selecionado**; os outros eixos ficam em chips com forma e rótulo de status. O painel mostra a interpretação do intervalo em palavras, a faixa, os polos, a confiança por afirmação e as evidências sob demanda.
    - Estimada, divergente e indicativa têm formas diferentes: estimada usa marca central; divergente mostra os dois extremos e nenhuma média; indicativa usa marca tracejada e o rótulo “1 afirmação” ou “1 fonte”. Eixos sem afirmação com fonte não recebem trilho nem valor neutro e são listados em “Eixos sem evidência”.
    - As evidências trazem a afirmação, a classificação, a confiança, o valor atribuído pela fonte e o link/edição de cada fonte. A média ponderada e o intervalo são explicados dentro da evidência, não no título. O texto de método muda quando as fontes divergem ou quando há uma só fonte.
    - A comparação contextual usa o **maior contraste entre dois registros** num eixo comum, com as posições em palavras e dois trilhos; “Ver no carrossel” leva ao card correspondente. Um seletor livre de dois registros foi avaliado e descartado para não criar uma segunda interface de exploração.
    - O `CardCarouselComponent` ganhou pontos opcionais (`showDots`, usados só nas posições), anúncio de posição em região viva, alinhamento por card e transição do indicador. Arraste, snap, setas, barra, teclado e clique continuam iguais; o padrão dos outros carrosséis não muda.
    - `positionAxes` ganhou rótulos curtos; `positions.ts` ganhou frases de posição, interpretação de intervalo, rótulo de status, resumo de confiança e descrição acessível. Só marxismo tem afirmações de posição neste checkout; as outras leituras não exibem o bloco, e o componente segue reutilizável.
    - Verificações: `npm test` **343/343**, `e2e/pages.spec.ts` + `e2e/carousel.spec.ts` **34/34**, `e2e/public-routes.spec.ts` + `e2e/accessibility.spec.ts` **36/36**, `lint`, `typecheck` e `build` exit 0. Conferência visual em 1440 e 390: um card por vez, chips, polos em palavras, status por forma e texto, sem overflow. A auditoria Axe do carrossel em 1280 e 390 não encontrou achados sérios.
    - O release local continua `eae46644…`; nenhuma publicação nesta rodada.

47. **Filtros temáticos do roteiro de leitura**
    - O filtro tinha um botão por tema, sem contagem, sem ação explícita de limpar e com até 11 botões nas leituras de liberalismo e marxismo. Como quase todos os temas reúnem uma só obra, o esmaecimento deixava o percurso quase apagado e o visitante não sabia se estava filtrando ou escondendo.
    - O componente agora abre com o chip **Todos** e a contagem total. Os temas são ordenados por quantidade de obras e depois por nome; os seis primeiros viram atalhos com contagem, e a lista completa fica em um seletor nativo.
    - O seletor aparece no desktop quando há mais de seis temas e sempre abaixo de 640 px, quando os atalhos são ocultados. O tema ativo é identificado pelo chip, pelo seletor e pela linha de status (“Economia · 3 de 13 obras em destaque”).
    - A seleção pode ser limpa pelo chip Todos, pelo próprio chip ativo ou pela opção “Todos os temas” do seletor. Hover, disponível, selecionado e foco têm estados distintos; mudar de tema não altera a altura do filtro (155 px no desktop e 185 px no celular) nem fecha a obra aberta.
    - O esmaecimento passou de 0,35 para 0,45, suficiente para preservar o percurso sem apagar as obras fora do tema. O rodapé explica que o filtro não remove obras.
    - Nenhum contrato de conteúdo mudou: as contagens são derivadas de `works[].theme`; `themes` passou a devolver `{ name, count }` ordenado, e o seletor usa os mesmos nomes. O bloco continua recebendo `works`, `theme`, `open` e os níveis existentes.
    - Verificações: `npm test` **348/348**, `e2e/pages.spec.ts` + `e2e/contextual-exploration.spec.ts` **40/40**, incluindo o filtro nas quatro leituras, o seletor compacto em 390 px, os estados de chip e a auditoria Axe; `lint`, `typecheck` e `build` exit 0. Conferência visual em 1440 e 390 sem overflow e com altura estável antes/depois da seleção.
    - Limite: a taxonomia de temas continua granular; o filtro é um destaque de uma obra em muitas leituras. O seletor resolve a escala da interface, mas não substitui uma futura revisão editorial dos temas. Nada foi publicado.

48. **Referências progressivas e retorno à evidência**
    - A auditoria encontrou três problemas: o capítulo `fontes` de social-democracia e anarquismo repetia a bibliografia no bloco e no _details_ de fontes do capítulo; o capítulo `debates` de marxismo abria até 10 referências de uma vez; e a ficha contextual podia repetir a mesma fonte e não tinha retorno de um salto para “Fontes”. O “Voltar de onde veio” do índice voltava ao topo do capítulo, não ao ponto exato.
    - `EditorialSourcesComponent` agora agrupa referências com o mesmo título, URL, edição e localizador, mas mantém separadas as que têm localizador ou edição distinta. O contador do botão usa a lista única, e o botão ganhou `aria-controls` para o id da lista.
    - Fontes de capítulo mostram **5** entradas e “Ver todas”; a bibliografia integral mostra **8** e “Ver todas”. O _details_ de fontes do capítulo é omitido quando o bloco de bibliografia cobre todas as fontes daquele capítulo, evitando a repetição em `fontes`.
    - A ficha contextual mostra no máximo **5** fontes, com “Ver todas as fontes”, uma nota que separa fontes do registro das evidências de cada conexão e um botão “Voltar ao ponto anterior” após saltar para Conexões ou Fontes. A lista única também protege contra fontes repetidas em registros montados fora do grafo.
    - `entityContext` passou a deduplicar IDs de fonte; o painel e o componente de referências também agrupam repetições visíveis. Fonte sem URL continua texto, sem link; localizadores e edições distintas permanecem.
    - O rótulo da revisão virou “Fontes da resposta” para distingui-lo das fontes do capítulo e da bibliografia. O bloco de bibliografia ganhou uma nota de hierarquia.
    - O retorno do índice agora guarda o `scrollY` exato antes do salto e o restaura depois do evento `Scroll` do roteador; o painel contextual já restaurava foco e rolagem ao voltar de uma relação, e o teste passou a cobrir o foco da conexão. O salto para fontes restaura o ponto anterior e foca o título.
    - Verificações: `npm test` **353/353**, `e2e/pages.spec.ts` + `e2e/contextual-exploration.spec.ts` + `e2e/encyclopedia.spec.ts` + `e2e/ideology-sheets.spec.ts` **58/58**, `lint`, `typecheck` e `build` exit 0. Conferência visual: capítulo com 5 + “Ver todas (10)”, bibliografia com 8 + “Ver todas (13)” e sem _details_ duplicado, ficha com 3 fontes e retorno visível; sem overflow.
    - Limite: a contagem do resumo de capítulo deduplica IDs de fonte, enquanto o componente agrupa pelo conteúdo visível; registros com o mesmo conteúdo e IDs diferentes são raros e não foram unificados no resumo. Nada foi publicado.

49. **Encerramento editorial e continuidade de leitura**
    - O fim de cada capítulo repetia “A seguir” mesmo com o índice e o scroll disponíveis. A página fechava com “Uma leitura termina. As perguntas continuam.”, dois links simples e uma lista de conexões; a leitura indicada como próxima também aparecia na lista, duplicando o mesmo destino.
    - O botão “A seguir” saiu do fluxo dos capítulos. A continuidade fica com o índice lateral, o progresso e o scroll; a navegação por histórico continua coberta pelos testes.
    - `companionOf()` deixou de escolher pela posição em `ideologyReadings`: cada leitura tem uma conexão `lead` curada, e a função devolve essa conexão publicada. A leitura-líder não vira link separado.
    - Cada conexão passou a declarar `relation`, `question`, `reason` e uma `imageEntityId` opcional. As quatro leituras mostram **3** cards, com **Contraste**, **Continuidade**, **Divergência** e **Aprofundamento** quando a relação sustenta a categoria. O limite de 3 a 5 caminhos e a filtragem de destinos não publicados continuam em `connectionsOf()`.
    - O novo `IdeologyReadingEndComponent` compõe um card-líder largo e dois cards menores em pares desencontrados. Cada card traz relação, nome da leitura, pergunta, razão e link para a rota publicada; a mídia licenciada é um documento, fotografia ou cartaz ligado ao destino, não um retrato repetido. Sem mídia, entra a composição geométrica da paleta da leitura. Créditos ficam em `details`, fora do link.
    - `IdeologyReading.palette` e `readingPalette()` substituem o mapa de paletas liberadas; o encerramento não carrega o dossiê da leitura de destino para desenhar o card. O retorno à página inicial permanece como ação secundária.
    - Nenhum contrato de capítulo ou de conteúdo tipado mudou. O contrato de `connections` é dado editorial da feature.
    - Verificações: `npm test` **358/358**, `npm run test:content` **184/184**, `build` **1.189 rotas**, `e2e/pages.spec.ts` + `e2e/contextual-exploration.spec.ts` + `e2e/encyclopedia.spec.ts` + `e2e/ideology-sheets.spec.ts` **58/58**, `lint` e `typecheck` exit 0. Conferência visual em 1440 e 390 sem overflow, com o card-líder, as quatro relações e os créditos verificados nas quatro leituras.
    - Limite: as imagens dos cards vêm de registros do grafo; uma leitura futura sem mídia licenciada cai na ilustração geométrica. A composição foi verificada com três cards por leitura, não com quatro ou cinco. Um stash de outra branch (`wip-header-home-atlas-graph`) estava aplicado sobre a árvore e foi resolvido para o lado atual; o stash continua em `git stash list`. Nada foi publicado.

50. **Minimapa do grafo removido**
    - O minimapa de `/grafos` recalculava a posição de todos os nós visíveis a cada mudança de `view()` e desenhava um segundo conjunto de caminhos SVG. Ele já aparecia apenas na tela cheia, porque o grafo embutido nos capítulos usa `embedded()`.
    - Foram removidos o bloco `.minimap` do template, os sinais `minimapBase`/`minimap`, o método `minimapJump`, os estilos e o helper `batchDots` que existia só para os pontos do minimapa.
    - A orientação em `/grafos` fica com o zoom, o reenquadramento, a busca, os rótulos e a legenda. O grafo embutido não foi alterado.
    - Verificação: `/grafos` abriu localmente sem `.minimap` e sem o grupo “Visão geral do mapa”, com 1.156 nós e o zoom em 100%; `/leitura/marxismo` abriu com 12 capítulos e 3 cards de encerramento, sem erro de leitura. O servidor de desenvolvimento respondeu em `http://localhost:4306`; `http://127.0.0.1:4306` recusou a conexão, o que explica falha de acesso quando o endereço é trocado.
    - Verificações: `npm test` **357/357**, `npm run test:content` **184/184**, `build` **1.189 rotas**, `e2e/graph.spec.ts` + `e2e/pages.spec.ts` **54/54**, `lint` e `typecheck` exit 0. Conferência local: `/grafos` sem minimapa, com 1.156 nós; `/leitura/marxismo` com 12 capítulos e 3 cards, sem erro de leitura. Nada foi publicado.

51. **Auditoria integrada das leituras contínuas**
    - A revisão cobriu as quatro leituras em cinco frentes: arquitetura Angular, UI/UX e acessibilidade, narrativa e didática, história e fontes, motion e desempenho. Não há P0 de código; o bloqueio P0 é de publicação.
    - **Publicação:** o ponteiro público `a54eee…` está atrás do release local `d35b3dc4…`. Com o ponteiro público, o HTML prerenderizado das quatro páginas tem **0 revisões de capítulo** e **0 figuras curadas**; o conteúdo local tem **10 revisões** e **4 figuras** por leitura. Um build com o ponteiro local renderiza o conteúdo novo, mas a hidratação busca o ponteiro público e a navegação falha. É preciso `npm run content:publish` e atualizar `content/content-pointer.json` (decisão humana) antes de considerar as páginas publicadas.
    - **Selo editorial:** `IdeologyPageComponent.reviewSummary` lê `page.review.status`. `rascunho` aparece como “Versão preliminar”; `com-fontes` mantém “Conteúdo com fontes”; `revisado` exige revisor. Antes o selo era fixo e escondia o estado de social-democracia e anarquismo.
    - **Bibliografia:** o bloco `fontes` agora é a união de todas as fontes citadas (marxismo 23, liberalismo 27, social-democracia 18, anarquismo 10), com teste em `scripts/content/readings.spec.mjs`. Antes a lista “integral” omitia 4, 8, 5 e 3 fontes.
    - **Transições:** 19 bridges de liberalismo, social-democracia e anarquismo foram corrigidas para o capítulo seguinte; `fontes.kicker` foi padronizado em “Fontes e metodologia”.
    - **Vertentes:** as revisões foram alinhadas aos cartões existentes. Liberalismo passou a `partial` com gap sobre Rawls e a abordagem das capacidades; social-democracia e anarquismo declaram no gap as correntes que não recebem cartão próprio.
    - **Cronologia e lacunas:** `epocas` sem bloco `chronology` agora mostra uma única mensagem que reúne cobertura e ausência de linha do tempo. As notas de gap ficaram compactas, sem caixa pesada repetida em cada capítulo.
    - **Grafo embutido:** a roda não sequestra mais o scroll da leitura; Ctrl/Meta ou os botões operam o zoom. `[scope]` virou `computed`, estável entre ciclos, e o texto do atlas foi atualizado.
    - **Abertura:** a primeira figura usa `loading="eager"` e `fetchpriority="high"`; há preconnect para Wikimedia e para o Worker de conteúdo, e a primeira imagem não entra mais com animação de opacidade. O `appReveal` no cabeçalho (no-op por `display: contents`) e a referência `#reading` morta foram removidos.
    - **Verificações:** `npm test` **357/357**, `npm run test:content` **186/186**, `build` **1.189 rotas**, `e2e/pages.spec.ts` + `e2e/graph.spec.ts` **55/55**, `lint` e `typecheck` exit 0. Axe sem achados sérios com movimento reduzido em 320, 390, 768, 1280 e 1920. Screenshots antes/depois em `generated/audit-*` e `generated/audit3-*`.
    - **Limites:** (1) a publicação do release pendente bloqueia a experiência final; (2) `debates` de social-democracia e anarquismo ainda são cartões de crítica, não um quadro defesa → crítica → resposta → limites; (3) as duas leituras seguem sem cronologia estruturada; (4) a rota de leitura ainda baixa o pacote completo (~24 MB, incluindo search e adjacency) antes de hidratar; (5) em 200% de texto, header e footer compartilhados ainda causam overflow horizontal em 1280 e 390; (6) o grafo embutido ainda captura toque de um dedo no mobile; (7) algumas revisões citam uma fonte que cobre apenas parte da resposta e há afirmações que pedem verificação humana; (8) o encerramento foi testado com 3 cards por leitura. Nada foi publicado.

52. **Plano de expansão com Haiku e Sonnet**
    - Criado `docs/research/PLANO-EXPANSAO-HAIKU-SONNET-2026-11.md` com o diagnóstico das quatro leituras, papéis de Haiku/Sonnet, ondas de captura, relações, entidades, fontes e conteúdo, gold set, métricas, orçamento e cronograma.
    - Linha de base medida: Social-democracia 35 relações, 16 fontes citadas, 8/12 capítulos com blocos e 0 completos; Anarquismo 10 relações, 10 fontes citadas, 8/12 e 0 completos; Marxismo e Liberalismo já cumprem o piso.
    - Bloqueios concretos: faltam 57 artigos em Social-democracia e 51 em Anarquismo; o estágio 5, o glossário e a cobertura ficam parados até a captura. O Sonnet 5.5 foi escolhido para verificar relações, mas ainda não tem medição própria.
    - Decisão de modelo já registrada: Haiku 5.5 medium para extração e Sonnet 5.5 low para a segunda passada das relações. O plano propõe medir Sonnet em amostra antes de escalar, com gold set humano e precisão ≥ 95%.
    - Orçamento proposto: US$ 5 a 11 para as quatro leituras, com teto disponível de US$ 10; a onda 0 é gratuita e deve começar pela captura dos artigos faltantes.
    - Próxima ação: Onda 0 (captura e baseline), depois Onda 1 (calibração Sonnet). Nenhuma chamada paga foi feita e nada foi publicado.

53. **Tela de falha de navegação no app shell**
    - O `NavigationError` mostrava um aviso genérico de leitura e mantinha a página anterior sem explicar qual endereço falhou. O texto supunha que havia contexto anterior mesmo no primeiro carregamento.
    - Criado `NavigationFailureComponent` no app shell: nomeia o tipo de destino (leitura, verbete, grafo, acervo ou página), mostra o endereço tentado, distingue falha de recurso/rede de falha de rota e oferece tentar novamente, continuar na página anterior e uma saída para o índice de leituras ou o acervo.
    - O app shell agora guarda o título anterior, o tipo da falha e o estado de nova tentativa. O botão fica desabilitado durante a tentativa, o retry não empilha navegações e o foco vai para o título do alerta. O `role="alert"` e o `aria-describedby` mantêm o anúncio acessível.
    - O aviso só oferece “Continuar na página anterior” quando existe uma página anterior; no primeiro carregamento, a saída é o índice ou o acervo. A página anterior não é desmontada.
    - O número ativo do índice perdeu a transição de fundo: a animação podia deixar texto escuro sobre o vermelho por alguns quadros e foi capturada pelo Axe. O teste de falha de carregamento foi atualizado para o novo alerta.
    - Verificações: `npm test` **362/362**, `e2e/pages.spec.ts` + `e2e/graph.spec.ts` **56/56**, `e2e/content-loading.spec.ts` + `e2e/liberalism-atlas.spec.ts` **7/7**, `lint` e `typecheck` exit 0; build **1.189 rotas**. Conferência visual em 1280 e 390, sem overflow; o teste e2e bloqueia o chunk, confere o alerta, o foco e o retry. Nada foi publicado.

54. **429 do R2 no build**
    - O `verify` do PR #50 falhou ao baixar `c/46b2478….json` com HTTP 429, não por código. `fetch-content.mjs` agora repete 429/5xx e falhas de rede com até 5 tentativas e backoff exponencial, respeitando `retry-after`.
    - Novo teste `syncContentCache retries a transient 429 before failing` cobre a repetição. `node --test scripts/content/r2-content.spec.mjs` **10/10** e `npm run lint` exit 0.
    - O MCP `cloudflare-api` foi autenticado no navegador normal; `opencode-cli mcp list` mostra `connected`.

55. **Origem única no Cloudflare Pages**
    - `atlas.pages.dev` já pertence a outro projeto (Fieldmaps.io); o endereço mantido é `https://atlas-bellussi.pages.dev`. O Pages existente estava atrasado: último deploy no commit `abbb028`, 12 commits atrás da `master`, com `commit_dirty: true`. O Vercel era a única origem atualizada, mas duplicava banda, SEO e previews.
    - O CI ganhou o job `deploy-pages`, que baixa o artefato verificado e roda `wrangler pages deploy` apenas em push para a `master`. O `npm run build` deixou de gerar `dist/atlas/vercel.json`; `_headers`, `_redirects` e `404.html` são o contrato do Pages.
    - `scripts/seo.mjs` passou a gerar canonical e sitemap com a barra final do Pages (`/fontes/`), usando `ATLAS_SITE_URL=https://atlas-bellussi.pages.dev`. O sitemap tem **1.190 páginas** e o `robots.txt` aponta para ele.
    - Removidos `vercel.json`, `scripts/infra/vercel-config.mjs`, o teste correspondente e o MCP Vercel do `opencode.jsonc`. Documentação, README e SECURITY apontam para o Pages.
    - Verificações: `npm test` **362/362**, `npm run test:content` **184/184**, `build` **1.189 rotas** com sitemap/canonical do Pages, `lint` e `typecheck` exit 0. O e2e de destinos de busca passou a esperar o canonical com barra final do Pages; o teste isolado passou **1/1**.
    - Pendente de pessoa: desconectar/excluir o projeto Vercel no painel. O `CLOUDFLARE_API_TOKEN` foi cadastrado em 08/11/2026 e a API do Pages respondeu `ok`; o `CLOUDFLARE_ACCOUNT_ID` já estava cadastrado. Nada foi publicado nesta rodada.

56. **Planejamento de itinerários**
    - Criado `docs/design/ITINERARIOS.md` e indexado em `docs/README.md` e `docs/product/ESCOPO-ATUAL.md`. Nada foi implementado: não há rota, schema, fixture ou componente.
    - Decisões registradas: percurso não linear com ramos explícitos; `kind` único para histórico, comparativo, conceitual e institucional; prévia contextual reutilizando `KnowledgeContextDirective`; aviso de cobertura editorial; piloto comparativo antes de Era Vargas; publicação em índice + um artefato por itinerário no release; gate público só `verified` com revisão humana; a antiga demonstração de estudo foi removida e não será reutilizada; progresso fora da v1.
    - Correções incorporadas: o itinerário não exige leitura própria, mas exige contexto publicado em cada parada; o gate é qualitativo (mínimo de 4 paradas, razão/pergunta, dois tipos de conteúdo, sem destino repetido sem justificativa) e o máximo é editorial, não schema; o minimapa de dependências é secundário e não duplica `/grafos`; a entrada é convite na home/leituras/verbetes, não um novo hub; o vínculo é com `reading-path` e com o grafo, por links.
    - Fases 0–5 registradas no documento, com portas de saída. O piloto histórico só começa depois de Trabalhismo publicado e da leitura Era Vargas criada; enquanto isso, o aviso de cobertura impede tratar Era Vargas como lista de verbetes.
    - Próxima ação: aprovar a fase 0 (schema, fixtures e testes de validação) e a política de revisão por IA. Nenhuma chamada paga e nenhuma publicação.

57. **Foco por seleção e artefato de rede**
    - Com um nó selecionado, o grafo mantém o nó e seus vizinhos acesos, mostra os nomes dos vizinhos, rotula as relações e apaga o resto (opacidade **0,14**). Os vizinhos recebem `is-related`; as arestas do nó ativo são desenhadas acima da base apagada.
    - Desempenho: o culling congela durante pan/zoom e só recalcula no repouso; os lotes de arestas não dependem mais da seleção; o hover espera 70 ms antes de recalcular rótulos; o glide tem fallback para abas ocultas. Medição local: primeiro nó **948 ms**, seleção por clique **108 ms**, pan p95 **33,3 ms**.
    - Conteúdo: novo artefato `network` com os campos que o grafo lê, **3,13 MB** contra **12,6 MB** das coleções completas (-75%). O manifesto o traz como campo opcional; `ContentRepository` lê `network` + `layouts` e mantém fallback para releases antigos. `build-content` e `publish-r2` já o incluem.
    - Verificações: `npm test` **363/363**, `npm run test:content` **184/184**, `build` **1.189 rotas**, `e2e/graph.spec.ts` + `e2e/pages.spec.ts` **56/56**, `lint` e `typecheck` exit 0.
    - O ganho de carregamento só chega ao site depois de `content:publish`, que continua sendo decisão humana; o ponteiro público ainda é `a54eee…`.

58. **Limpeza de rotas e código sem uso**
    - Removido o alias `/mesa` (rota Angular, quatro linhas de `_redirects` e o teste e2e correspondente). Os redirecionamentos das leituras top-level e de `/grafo`, `/rede`, `/comparar` e `/conhecimento` foram mantidos como compatibilidade deliberada, com testes próprios.
    - Removidos módulos sem referência: `features/study` (trilha demonstrativa), `historical-visualizations`, `editorial-mark`, `editorial-text`, `notice` e `timeline-periods`. O alias `@study/*` e as referências em `AGENTS.md`, `ARCHITECTURE.md`, `SISTEMA-DE-DESIGN.md` e `ITINERARIOS.md` foram atualizados.
    - O que ficou: `study-exercise` e `study-schema` continuam porque são usados pelo bloco de exercício de `value-debate`; `published-ideologies`, `visualization-geometry` e `ideology-draft-from-graph` continuam porque são usados por scripts de build/editoria.
    - Verificações: `npm test` **351/351** (12 testes removidos junto com os módulos), `build` **1.186 páginas no sitemap**, `e2e/pages.spec.ts` + `e2e/ideology-sheets.spec.ts` + `e2e/public-routes.spec.ts` **80/80**, `lint` e `typecheck` exit 0.

## Pendências que bloqueiam

1. **Nova rodada** — o PR **#50** leva `develop` para a `master` protegida; #45, #41 e #39 já foram mesclados. #38/#37 tiveram a branch atualizada e aguardam `verify`; #44 está `CONFLICTING` e #40 bloqueado. O Vercel será desligado no painel; os checks de preview deixam de existir.
2. **Suíte e2e completa** — `contextual-exploration` passou **7/7** e o CI do PR #48 concluiu `verify` em 16m39s. `e2e/graph.spec.ts` passou **18/18** depois da ficha do nó.
3. **Produção** — a origem única é o Cloudflare Pages (`atlas-bellussi.pages.dev`), com `/fontes` em **193 KB**. O deploy agora vem do CI; falta cadastrar os segredos Cloudflare e desligar o projeto Vercel para não manter uma segunda origem.
4. **Probe de 404** — no Pages, `/rota-inexistente` responde **404** com `404.html` (3.078 bytes), `/grafos`, `/verbete/karl-marx` e `/acervo` respondem 200. O Pages usa barra final nas rotas de diretório; canonical e sitemap seguem a mesma forma.
5. **Verbetes** — o modo `--partial` e o desempate por conteúdo foram implementados e testados; o piloto de 20 anexou registros sem perder os antigos. Falta o lote maior (bloqueado pela Onda 2 ausente), a revisão humana dos 20 e o perfil político derivado das relações (partido, ideologia e vertente; “lado” só com classificação atribuída).
6. **Onda 2 ausente** — `wiki/verbetes-citados/index.json` responde **404** e não há prefixo `wiki/verbetes-citados` no `atlas-drafts`; os 92 objetos existentes são de anarquismo, liberalismo, marxismo e social-democracia. Sem os 414 artigos/896 extratos não há lote maior neste checkout.

## Pendências que pedem decisão

4. **Onda 2 do conteúdo** — 414 artigos e 896 extratos (~US$ 1,65) não estão neste checkout; faltam imagens, conversão, testes e relatório. Não publicar sem aprovação.
5. **Release `0.1.0`** — `release/0.1.0` contém o fluxo; falta CI verde para ativar proteções e release. Decidir se `develop` segue para `master` nesta rodada.
6. **Revisão humana** — as relações curadas e os 109 itens de `generated/eval/amostra-20v2/revisao.md` continuam pendentes.
7. **Revisão por IA em itinerários** — o plano recomenda manter `verified` apenas com revisor humano na v1; `pending` com revisão de IA fica em preview e recebe selo explícito. Decidir depois do piloto comparativo se um estado público `reviewed-ai` será permitido.
8. **Publicação do artefato `network`** — o release local `06a3de…` inclui o artefato enxuto para `/grafos`; o ponteiro público `a54eee…` ainda aponta para as coleções completas. Publicar é decisão humana e só então o ganho de carregamento chega ao site.

## Protocolo

- Toda sessão que muda estado termina com `/handoff` ou atualização manual deste arquivo.
- Registre comando executado e resultado; não registre suposição como verificação.
- Links para arquivos e commits, não para transcrições.


## Compactação 2026-11-23 (histórico de 18/11 a 22/11)

- **Limpeza Git (21/11):** removidas 6 worktrees obsoletas (`.claude/worktrees/*` e registro de `ATLAS-release`), suas 6 branches e 3 stashes superados, com backup em `.patch` fora do repositório.
- **Triagem de issues e pacote 0.7.1 em `develop` (22/11):** fechadas 5 issues concluídas (`#15`, `#47`, `#4`, `#49`, `#34`), além da entrega de `#88`/`#96`:
  - **`#12` (concluída):** implementado catálogo único `src/app/core/i18n/ui-catalogue.ts` com paridade estrita `pt-BR`/`en` e fallback `pt-BR`, `I18nService` (Signal `pt-BR`/`en`, SSR-safe, `?idioma=`/`localStorage`, `<html lang>`), `TranslatePipe`, seletor `PT`/`EN` em `site-header` preservando rota, extração completa de `layouts/`, `shared/ui/`, `pages/` (`home`, `cookies`, `privacy`, `changelog`), `exploration`, `itineraries`, `world-map` e `ideologies`, além de `e2e/editorial-i18n.spec.ts`. Verificado: `typecheck`, `lint` (`ng lint`, `lint:architecture` 6/6, `lint:biome`, `format:check`), testes unitários (`34` arquivos / `167` testes na última camada), `build:local` (`1.413` rotas) e `e2e/editorial-i18n.spec.ts` (`7/7`).
  - **`#117` (parcial, `3d89973`):** bloqueado disparo do Cloudflare Web Analytics em hosts loopback (`localhost`, `127.0.0.1`, `[::1]`) em `AnalyticsService` (`analytics.service.spec.ts` 1/1) e habilitado `[observability]` (`head_sampling_rate: 0.25` em `content-delivery.wrangler.toml`, `0.1` em `raw-delivery.metadata.json`). Pendente: redeploy dos Workers e auditoria dos `404`/`308` em `atlas.bellussi.dev`.
  - **`#88` / `#96` (`2efaf94`):** `build-content.mjs` + `scripts/content/reading-package.mjs` passaram a gerar pacotes autocontidos por leitura (`readingPackages[slug]`, `591 KB – 2,11 MB` crus vs. `23,13 MB` do `readingBundle` e `33,78 MB` do `bundle`), indexados no `manifest.json` e em `pointer.json`; `ContentRepository` (`depth: 'dossier'`) + `dossierContentResolver` carregam só o pacote da leitura aberta em `/leitura/:slug`, mantendo `networkBundle` (`5,12 MB`) em `/grafos` e `bundle` (`33,78 MB`) em `/acervo`. Verificado: `content:build`, `test:content` (`244/244`), `typecheck`, `lint` (`ng lint`, `lint:architecture` 6/6, `lint:biome`, `format:check`), `npm test` (`84/84` arquivos, `515/515` testes), `build:local` (`1.413` rotas) e medição em navegador no `preview:local`.
  - **`#49` (`e06c760`):** reclassificadas `38` entidades diretamente nas coleções de origem (`atlas-verbetes-citados`, `atlas-anarquismo`, `atlas-social-democracia`), zerando `networkKindOverrides` em `knowledge-network.ts` e atualizando `docs/design/GRAFO-TIPOS.md` (`test:content` 244/244, `npm test` 512/512).
  - **`#34` (`ddb3eb9`):** vinculadas `5` obras já existentes no grafo aos roteiros `reading-path` (`liberalismo`, `social-democracia`, `karl-marx`, `adam-smith`, `segunda-guerra-mundial`) e exibido `"Sem registro próprio no acervo."` em `ReadingPathComponent` quando `entityId` é nulo (`typecheck`, `npm test` 513/513).
  - **Enriquecimento geo, grafo e rascunhos (`052b163`, `bd545e6`, `5ac8147`, `a7cda8e`, `1556d31`, `8e02f18`, `686c37e`, `64be099`, lote 300):** `enrich-wikidata-geo.mjs` (`+2` coordenadas -> `146/151` lugares, `+4` códigos ISO -> `78` países); `enrich-wikidata-dates.mjs` (`+8` datas: `work: 4`, `institution: 3`, `event: 1`) e `enrich-wikidata-verbetes.mjs` (`+20` relações verificadas, `6` normalizadas); `firecrawl:discover` (`+12` novos seeds -> `134` no catálogo, `1.643.007` palavras), `enrich:once` (`6.508` chunks BGE-M3 em CUDA, `18` rascunhos em `enrichment-drafts`, `54` rascunhos de relações por embedding), `content:review-firecrawl` (`44` seeds, `18` rascunhos) e `expand-relations.mjs` (`+104` relações verificadas `pending` no total em `content/knowledge/` e `relation-categories.ts`, release local `d2d32a9ba48e04da774dba6bdb48197b35342c7649c881811965b6a2eaf85b0f`); criados 20 rascunhos não publicados de leituras (`conservadorismo`, `feminismo`, `neoliberalismo`, `socialismo`, `capitalismo`, `primeira-guerra-mundial`, `constituicao-brasileira-de-1988`, `independencia-do-brasil`, `revolucao-industrial`, `globalizacao`, `sindicalismo`, `direitos-civis`, `imperio-do-brasil`, `guerra-do-paraguai`, `revolucao-cubana`, `uniao-europeia`, `uniao-sovietica`, `guerra-civil-americana`, `descolonizacao`, `apartheid`; `test:content` `244/244`). Abertas issues `#119` (enriquecimento contínuo) e `#120` (UX/desempenho `/grafos` e `/mapa`, com `ecfd465` alinhando cores do globo aos tokens v2); `#6` e `#10` atualizadas.
  - **UX `/grafos` e limpeza:** painel `"Tipos de nó"` da legenda passou a iniciar recolhido por padrão (`knowledge-network`, `42/42` testes) para dar mais espaço às famílias de ligação (`GRAFO-MAPA-UX.md`); removidos diretórios vazios (`.claude/worktrees`, `.impeccable`, `blobs/`) e executado `content:prune` (`169` arquivos removidos, `1.266,7 MB` liberados).
- **SEO, GEO, LLM-Crawler e AEO (21/11):** `scripts/seo.mjs` passou a emitir JSON-LD estruturado (`WebSite` + `SearchAction` + `Organization` na home, `Article` + `BreadcrumbList` + `FAQPage` nas leituras com `chapter.review`, `Article` + `mainEntity` tipado com `sameAs` Wikidata/Wikipedia + `BreadcrumbList` nos verbetes, `LearningResource` + `ItemList` + `BreadcrumbList` nos itinerários, `CollectionPage`/`WebPage` nas demais rotas), `<lastmod>` no `sitemap.xml`, `og:locale`/`twitter:title`/`twitter:description`, `llms.txt` atualizado sem rotas antigas e `llms-full.txt` expandido (`88,3 kB`); `scripts/security-headers.mjs` exclui `application/ld+json` do hash CSP; `public/robots.txt` libera `Amazonbot`, `Meta-ExternalAgent`, `DuckAssistBot`, `MistralAI-User` e `YouBot`; títulos/meta descriptions enriquecidos em `index.html`, `app.routes.ts`, `ideology-readings.ts`, `explorer-catalogues.ts` e `itinerary-page.component.ts`; espaço preservado no `h1` da home para leitura sem CSS/JS. Verificado: `test:content`, `typecheck`, `lint`, `npm test` (`83/83` arquivos, `511/511` testes) e `build` (`1.413` rotas, `1.385` URLs no sitemap).

## Direção artística v2 (19/11, só documentação)

- **Skill `atlas-editorial-geometrico` v2:** três registros (leitura, mesa, cartaz), paleta de pigmentos brasileiros (pau-brasil, urucum, ocre, mata no lugar do teal, jenipapo no lugar do índigo, terra, cal) com contraste medido, Zilla Slab + Archivo sem fonte nova, selo perfurado, carimbo editorial, retícula, grão e fio. Sem ilustração figurativa nem símbolos culturais como ornamento; duotone só em licenças que permitem adaptação. Header e footer entram no registro cartaz; a marca não muda.
- **Referências:** análise da identidade da Feira Afro (Coletivo B / Sesc Bauru) em `references/referencias-2026-11.md`; imagens não versionadas. v1 arquivada em `archive/2026-11/skill-editorial-geometrico-v1.md`. AGENTS.md e `design/SISTEMA-DE-DESIGN.md` atualizados (corrigida a divergência de fontes).
- **Etapa 1 feita:** `src/styles/tokens/_primitives.scss` (pigmentos) e `_semantic.scss` (os 92 tokens que estavam no `:root` de `styles.scss`, paridade conferida por script); aliases legados trocados pelos semânticos em 39 arquivos, exceto `knowledge-network` (a troca estourava o orçamento de 25 kB); `--color-signal` preserva o vermelho fixo que `--signal` dava sob os acentos por tradição; hex, sombras de 3/5/8 px, z-index globais e raios 50%/999px viraram tokens; `ui-contrast.spec.ts` resolve `var()` entre camadas. Rodapé credita Zilla Slab e Archivo e `public/fonts/OFL-Zilla-Slab.txt` foi adicionado. Verificado: typecheck, lint (14 avisos Biome preexistentes), `npm test` 423/423, `build:local` 1.400 rotas; no navegador, tokens e acento de social-democracia (#a8324f) resolvidos, sem erro de console.
- **Etapa 2 feita:** `--color-teal-paper` aponta para `mata-300` (nome mantido por compatibilidade), ocre e ocre forte para `ocre-500`/`ocre-800`, acentos por tradição rosa/ocre/musgo para `rosa-700`/`ocre-800`/`mata-700`. Spec de contraste com 47 pares, incluindo os do registro cartaz. O globo do mapa (`globe-canvas.ts`) e `--color-cartographic` mantêm cores próprias até a etapa 9. Verificado: typecheck, lint (14 avisos preexistentes), `npm test` 442/442, `build:local` 1.400 rotas, home conferida no preview.
- **Etapa 3 feita:** `app-stamp` (perfuração por `mask` com quatro camadas em `intersect`, tons cal/ocre/mata/rosa/urucum, sombra no host via `drop-shadow`, `grain` como atributo; o padding mantém o anel de foco interno longe dos furos), `app-seal` (carimbo de estado editorial, texto real), `.atlas-grain` e `.atlas-halftone` em `src/styles/_materials.scss` (somem na impressão e em cores forçadas) e `app-halftone-figure` (duotone + retícula só quando `allowsAdaptation()` aceita a licença; ND e uso justo caem no `app-licensed-asset` sem tratamento; legenda registra "imagem com tratamento de cor"). Conferidos numa vitrine temporária (revertida) em `/privacidade` e no pôster de `/leitura/social-democracia`.
- **Ajuste à referência (20/11):** as 10 peças da Feira Afro estão em `.agents/skills/atlas-editorial-geometrico/references/feira-afro/` **só localmente** (pasta no `.gitignore`, repositório público); índice versionado em `references/referencias-2026-11.md`. Pigmentos alinhados à prancha (`ocre-500` #EDBB5C, `mata-500` #339A65, `pau-brasil-500` #E40114, `cal-200` #EDE0D7, `terra-900` #211E1E, novo `rosa-500`); `app-stamp` agora chapado sem sombra por padrão, tons 500 saturados e `vermelho` (texto cal), furos com vão igual ao diâmetro, papel ocupando a altura do host. Conferido numa vitrine temporária sobre fundo terra (revertida). Pendente: duotone ainda mais suave que o da ficha `08.webp`.
- **Etapas 4 a 10 (20/11):** `record-card` virou selo no tom da família (sombra de tinta mantida a pedido); carimbo em `/leituras`, `/itinerarios`, faixa editorial das leituras e verbete; retrato de pessoa no verbete em duotone rosa; "Explorar por tipo" da home e rodapé no registro cartaz (terra com grão); marcador do globo no ocre novo; aliases legados só no `:host` de `knowledge-network` (24,9 kB, limite 25). Controles (paginação, select, campos) não viraram selo: a skill reserva o selo a objetos citáveis.
- **Grafo e mapa — UX (20/11):** avaliação manter/melhorar/remover em [`design/GRAFO-MAPA-UX.md`](design/GRAFO-MAPA-UX.md). Grafo: cartão "Por onde começar" (`knowledge-network/network-start`, portas Brasil + mundo e caminho Revolução Francesa → Getúlio Vargas), um painel lateral por vez abaixo de 90rem (a seleção recolhe a legenda; caminho a reabre e rola até "Caminho"), recuo do cabeçalho medido, folha do celular com texto antes da imagem, "Dossiê:" → "Leitura:". Mapa: linha do tempo ocupa a coluna da legenda fechada, container query na régua (anos e recortes), território acima da folha da mesa no celular; mesa sem contagens zeradas, leituras/itinerários logo após as ações em selo `cal` e leituras pelo acervo do território. Pendentes: cores Influência (vermelho) + Atuação/Filiação (verde) dominantes, dois "Brasil" nos dados do mapa, globo em canvas com cores fixas.
- **Mapa — segunda rodada (20/11):** guia "Como ler o mapa" (`world-map/components/map-start`) com o que cada controle faz, territórios e períodos para começar; bloco "Marco na linha do tempo" no topo da mesa (período, verbete, primeira frase, ligação com o território); folha inferior no celular em dois estados (curta com o globo visível, erguida para ler). Caracteres-ícone trocados por `app-icon` em grafo, mapa e mesa (marcadores de `details` com `--icon-mask-chevron-down`). Pendente: restaurar o marco pela URL. Detalhes em [`design/GRAFO-MAPA-UX.md`](design/GRAFO-MAPA-UX.md).
- **Mapa — terceira rodada (20/11):** marco restaurado pela URL (`entidade` + `anoDe`/`anoAte` ou `ano`) com o bloco do marco; na folha do celular, setas anterior e próximo. Commit `e45f77c`. Pendente de decisão de design: paleta das famílias (vermelho e verdes dominantes).
- **Itinerário — leitura linear (20/11):** `/itinerario/:slug` lê de cima a baixo: abertura com "Passa pelas leituras" e "Começar pela parada 1"; índice "Percurso" (`nav`, `aria-current="step"`, marcadores com forma por tipo, desvios listados) fixo ao lado no desktop e resumo estático acima das paradas abaixo de 64rem; cada parada em selo `cal` sem sombra, com pergunta, razão, ações, "Para ir além desta parada" (leituras ligadas à entidade + vizinhos do grafo, sem repetir entre paradas) e ficha do acervo em `details`; botão "Próxima · parada N" move leitura e foco; a última leva a "Depois do percurso" (conexões com título real e até 3 outros itinerários por destinos em comum). Removidos o diagrama SVG de ramos, a mesa lateral que duplicava a parada e a barra fixa (que dessincronizava no celular). Âncoras internas são `href` simples (o `routerLink` com fragmento reescrevia o título). Verificado: typecheck, eslint/biome/prettier nos arquivos da frente, `npm test` 467/469 (2 timeouts sob carga em `discovery-index` e `ideology-page`, passam isolados), `build:local` 1.400 rotas, E2E `itineraries` 6/6, 375/768/1366 sem estouro. `npm run lint` falha só em `knowledge-network.component.ts` (alterações não commitadas de outra frente).
- **E2E das fichas de contexto (20/11, resolvido):** a causa era `build:local` não rodar `scripts/security-headers.mjs`; sem os hashes de CSP, o `onload="this.media='all'"` da folha de estilo global era bloqueado, `styles.scss` ficava em `media=print` e o painel perdia CSS. O CI usa `npm run build` e não era afetado; o app não tinha regressão. `build:local` agora termina com `security-headers.mjs`. Spec inalterado, 7/7.
- **Próxima ação:** revisar visualmente as rotas no navegador e decidir push; investigar o E2E das fichas.

## Publicação e infraestrutura (20/11, após a v0.3.0)

- **Comandos novos** (detalhes em [`operations/PRODUCAO.md`](operations/PRODUCAO.md)): `npm run release` (dry-run por padrão; `--apply` no `develop` publica conteúdo só se o hash mudou, sobe a versão e commita; na `master` cria a tag anotada; nunca faz push), `npm run infra:backup-drafts` (queues e runs de `experiments/rag/eval` no `atlas-drafts`, por hash, com `--restore`), `npm run infra:mirror-media` (imagens da Wikimedia reproduzíveis como `m/<sha256>.<ext>`, registro em `content/media-mirror.json`), `npm run infra:doctor` (credenciais, Worker, ponteiro, segredos do GitHub e rodapé) e `npm run perf`.
- **Espelho de imagens:** código, testes e leitura no app prontos (`mirror` no ponteiro, `ContentMediaPipe` → `mirrorUrl`, fallback para o hotlink). **Ainda não executado**: faltam `infra:mirror-media` (1.083 imagens candidatas, 0 excluídas; ~100 KB cada) e `content:publish`. Nada foi enviado ao R2.
- **Tag `v0.2.0` nunca foi criada** (só `v0.1.0` e `v0.3.0`); registrado no roteiro, sem criar retroativamente.
- **Achado do `infra:doctor`:** no fim desta rodada o site ainda mostrava `v0.1.0` enquanto o CI da `master` (v0.3.0) rodava; o doctor passa quando o `deploy-pages` termina.
- **Desempenho (build local, preview, sem throttling, mediana de 3):** JS inicial 512 KiB bruto / 145 gzip / 127 brotli, maior chunk `world-map-page` 334 KiB (inclui 236 KB de GeoJSON), `ideology-page` 237 KiB; release 80,5 MiB (bundle 34,3, network 7,1). `app-shell` iniciava com cabeçalho nas rotas de tela cheia (`router.url` ainda era `/`) e o removia depois: CLS de `/grafos` 0,29 → 0,14; `/mapa` 0,508 → 0,473; `/` e `/leitura/marxismo` ficaram ~0,00; LCP sempre abaixo de 0,5 s. `decoding="async"` em `licensed-asset` e `halftone-figure`. **Pendente:** o CLS restante é o próprio layout de `/mapa` (barra e HUD mudam de posição quando os dados chegam) e `/grafos` (a coluna da legenda aparece); `/leitura/*` baixa o bundle inteiro (~5 MB gzip); brotli no R2 em vez de gzip reduziria ~20%.

## Publicação v0.2.0 (19/11)

- **Header:** cartão flutuante sticky, altura fixa (3,5rem, menu compacto abaixo de 75rem), no mesmo container do conteúdo (`--grid-max` com gutter); grafo e mapa seguem sem ele. Altura publicada em `--header-offset` para `scroll-padding` e painéis sticky. Logo do header e do rodapé rolam suave ao topo na home (`layouts/home-link.directive.ts`).
- **Home `#como-usar`:** abre com o objetivo (contexto, relações, evidência) antes dos quatro gestos.
- **Paginação:** `shared/ui/pagination`; `/leituras` e `/itinerarios` com 2×2 cards por página, `/acervo` com 18 por página em `?pagina=` (substitui o "Carregar mais").

## Correções desta rodada (19/11)

- **Navegação quebrada (`O acervo não abriu`):** duas causas. (1) No preview local, `window.__ATLAS_CONTENT_BASE__ = '/content'` é relativo e `new URL(key, '/content/')` lançava `Invalid base URL`, derrubando toda rota que lê o release; `contentBaseHref()` em `core/content/repositories/content-assets.ts` resolve a base contra a origem da página. (2) Em produção, abas abertas antes do deploy pedem chunks que o Direct Upload novo devolve com 404; a casca (`app-shell`) agora faz uma carga completa uma vez por URL por minuto quando o erro é de chunk (e não se offline), e "Tentar novamente" também recarrega. Publicado na v0.2.0.
- **Ponteiro:** `baseUrl` volta a exigir `https`, com `http` só em `localhost`/`127.0.0.1`/`[::1]` (o build local tinha liberado http em qualquer host).
- **Leitura `revolucao`:** id inexistente `person-jean-jacques-rousseau` trocado por `wiki-topic-jean-jacques-rousseau` (quebrava `test:content`).
- **Rascunhos → grafo (`npm run enrich:apply`):** `scripts/content/apply-enrichment-drafts.mjs` leva rascunhos de relação (`relacoes-por-embedding-drafts/`) e de afirmação (`enrichment-claims/`) ao grafo só depois de duas conferências: determinística (citação literal no documento do corpus Firecrawl, licença `open-reuse`, as duas pontas nomeadas pelo título completo, trava de tipos de `relation-guard.mjs`, par inédito) e um segundo modelo local (`gemma2`, diferente do `qwen3` que propôs) confirmando que a citação sozinha sustenta a afirmação. Entra `pending`, com `[conferência de IA]`, fonte/evidência/citação no atlas da entidade; o rascunho recebe `applied` ou `rejected` com motivo. Funções puras em `enrichment-grounding.mjs` (testadas). Ex.: "Bolchevique criou PCUS" foi recusado (a citação fala de Lenin e Trotsky).
- **Ciclo contínuo:** o `enrich` que a sessão anterior deixou em background não estava rodando (sem `generated/firecrawl-loop/`).

## Mudanças recentes (19/11, publicado)

- **Grafo — link compartilhado:** `?no=` com `?de=`/`?para=` restaura o caminho inteiro e o enquadra, em vez de abrir só no verbete selecionado; a restauração não reescreve mais a URL sem os extremos. Coberto por teste de unidade (`RouterTestingHarness`) e pelo E2E que recarrega o link.

- **Mapa (`/mapa`):** mesa de estudo extraída para `components/map-study-desk` (imagem licenciada, registros agrupados por tipo, recorte temporal em destaque, referência geográfica recolhida), destaques do recorte, vizinhos realçados no globo, régua de séculos e barra de marco com anterior/próximo; legenda de conexões sem nota no hover (igual ao grafo); estouro horizontal no celular corrigido.
- **Grafo e mapa — relações:** "Relação documentada" e "Conexão" removidas. `core/content/queries/relation-category.ts` classifica por tipo, verbo do rótulo, P737 e decisões por relação em `core/content/editorial/relation-categories.ts` (modelo local `gemma2:9b` via `scripts/content/classify-relations.mjs`, travado por `scripts/content/relation-guard.mjs`). Novas famílias **Filiação** e **Lugar**; links de navegação e coocorrências sem peso são omitidos da rede e do mapa (registro preservado). Detalhes em [`design/GRAFO-TIPOS.md`](design/GRAFO-TIPOS.md).
- **Home — pôster interativo:** `pages/home/poster-loom` desenha a figura de cada destino (fichas, rede, globo, rota) quando a porta recebe hover ou foco, e o ponteiro puxa fios até as peças do mosaico; sem loop automático. Entrada única do título e das portas; faixas com movimento ligado ao scroll (`animation-timeline: view()`, com fallback estático e respeito a movimento reduzido).
- **Mapa:** "Ver como lista" com abas (territórios/conexões), filtro por nome, colunas ordenáveis e cor da relação. Mapa e grafo ganharam o menu **Seções** (`shared/ui/section-switcher`, popover nativo) para ir às outras áreas.
- **Interface (unslop-ui):** eyebrows redundantes e slogans removidos, travessões tirados de rótulos visíveis, pesos 800 → 700. Mantidos por precedência: letras A–E, assinatura 900 do display, `·` e títulos de documento "X — ATLAS".
- **Cards:** em `/leituras` e `/itinerarios` o card inteiro é clicável, com hover/foco que desloca o card e realça a ação. Pôster da home sorteia composição a cada visita.
- **Grafo — pares essenciais:** `expand-relations.mjs --pairs` ligou 10 pares curados com fonte (rótulos conferidos à mão); 19 pares e 28 temas sem verbete listados em `design/GRAFO-TIPOS.md`.
- **Mobile:** mapa e grafo com cabeçalho de uma linha e ferramentas em faixa deslizável; home com portas em pares, itinerários deslizantes e tipos de ficha em grade.
- **Responsividade:** 15 rotas em 375/768/1366 px sem estouro horizontal (corrigido o filtro de temas em `/leitura/trabalhismo` a 768 px).
- **Home:** leituras compactadas (formato em quatro marcas + lista), seção **B — O mundo no tempo** com entradas por recorte (`/mapa?anoDe=&anoAte=`), porta do mapa no pôster, painel de números e pílulas duplicadas removidos, gestos de uso antes do método. Recortes do mapa em `core/content/queries/world-map-eras.ts`.
- **Expansão de relações:** `scripts/content/expand-relations.mjs` gera candidatas de menções literais nas afirmações com fonte, prioriza Brasil > Europa > EUA > Ásia > mundo > África, classifica com modelo local e grava relações `pending` com `[conferência de IA]`. Cache de respostas em `generated/relation-expansion-cache.json`. Primeira rodada: **+199 relações** (3.041 no total; 2.529 visíveis em 7 famílias, 512 omitidas). Publicado no R2 em 19/11.
- **Firecrawl Local + RAG / Embeddings + Enriquecimento contínuo (`19/11`, local):** binário Rust `firecrawl-local v0.1.0` instalado localmente (`FIRECRAWL_CLOUD=off`) e registrado em `.vscode/mcp.json` (`--public-only`). Pipeline `scripts/ingestion/firecrawl/` (`npm run firecrawl:extract`) extraiu **90/90 fontes** curadas (`1.192.295` palavras em `generated/firecrawl-corpus/`): Constituições brasileiras 1824–1988, AI-1/2/5, Lei Áurea, Lei do Ventre Livre, Lei Eusébio de Queirós, Lei da Anistia, documentos primários (`Avalon`, `Marxists.org`), Wikipédia PT (`CC BY-SA 4.0`) e artigos SEP/IEP, com `license` e `usagePolicy`. Integrado ao `experiments/rag` (`firecrawl_corpus.py`, `continuous_enrichment.py`, `npm run rag:ingest-firecrawl`, `rag:search`, `rag:mine-firecrawl-gaps`, `enrich:once`, `enrich:loop`): **5.030 chunks** embeddados com `BAAI/bge-m3` FP16 na GPU (`59,61 s`), fila de **18 lacunas** (`firecrawl-lacunas-evidencias.json`, score médio `0.6847` vs. acervo `0.6367`) e primeiros **3 rascunhos** estruturados gerados localmente via Ollama (`qwen3:8b-q4_K_M`) em `experiments/rag/eval/queues/enrichment-drafts/` (`ok: null`, `[conferência de IA]`, sem publicação automática).

## Publicado em produção (19/11)

- **Release `58e0b932`** no R2 (`content:publish`) e deploy no Cloudflare Pages (`pages-deploy.mjs`, 1.405 arquivos, 14,49 s). Alias `https://atlas-bellussi.pages.dev` servindo o novo build; URL do deploy: `https://a3993ee1.atlas-bellussi.pages.dev`.
- **Em produção agora:** leituras `Era Vargas` e `Golpe de 1964` com selo `Com fontes · revisão pendente` (8 leituras listadas) e **20 itinerários** (15 anteriores + 5 novos da fila de dezembro).
- **Verificado em produção (200 OK):** `/leitura/era-vargas/`, `/leitura/golpe-de-1964/`, `/itinerario/esquerda-direita-e-populismos/`, `/itinerario/direitos-humanos-e-efetividade/` e `/leituras/` com os dois títulos novos.
- **Build da produção:** 1.400 rotas prerenderizadas, sitemap com 1.372 páginas, release `58e0b932` no health.

## Mudanças locais (19/11, sem publicação)

- **Lacunas lidas do grafo (`npm run rag:graph-gaps`):** `mining/graph_gaps.py` agrega as 24 coleções do release, conta relações editoriais, afirmações e fontes por entidade e separa a fila em `fonte`, `conteudo` e `relacao`. Primeira leitura: **358 lacunas** em 1.320 entidades (44 sem fonte, 13 com conteúdo fino e 301 com zero/uma aresta). Saída em `experiments/rag/eval/queues/lacunas-do-grafo.json`.
- **Descoberta a partir da lacuna:** `discover.mjs --graph --no-topics --graph-mode fonte,conteudo` busca o título na Wikipédia, prefere o artigo exato e marca `discoveredFrom: "graph-gap:<id>"`. O corpus passou de **106 para 115 fontes** (marxismo, socialismo, fascismo, Kemalismo, Brasil, Napoleão, Boston e outras), com **5.808 chunks**.
- **Cruzamento de relações:** `rag:relations --mode coocorrencia` encontra títulos no mesmo trecho do corpus, filtra entidades onipresentes e cruza com embeddings; `--mode padrao` exige dois títulos na mesma frase e verbo relacional entre eles; `--mode embeddings` ranqueia vizinhos semânticos. Primeira rodada: **300 pares por coocorrência** (topo: China/Taiwan, Estado de direito/Separação de poderes, Marxismo/Proletariado, Lenin/União Soviética) e 82 pares por padrão lexical. Tudo `ok: null`.
- **Rascunhos de relação (`rag:relation-drafts`):** o Ollama recebe os trechos que citam os dois lados e só aceita família, rótulo, direção, `source_url` e um `quote` literal contido na passagem que nomeie os dois lados; a família também precisa ser compatível com os tipos. Na amostra, propostas iniciais sem vínculo direto voltaram `relation: null`, e um par Lenin/União Soviética foi rejeitado pelo guard depois de tentar "Criação" entre pessoa e país. Ficaram rascunhos aceitos para PCUS → PCB e Bolchevique → Revolução de Outubro.
- **Expansão de afirmações (`rag:expand-claims`):** entidades com 1–2 afirmações recebem propostas do Ollama sobre o corpus, com URL, classificação, duplicidade e `quote` literal na passagem. `Kemalismo` gerou **2 afirmações novas** com citação literal da Wikipédia; Cambridge e entidades sem passagem relevante são puladas sem chamada de LLM.
- **Ciclo completo:** `enrich` agora executa lacunas do grafo → descoberta → extração → indexação incremental → lacunas fixas → coocorrência → padrões → rascunhos de entidade → relação → expansão, com `--max-relations`, `--max-expansions`, `--graph-limit`, `--no-relations` e `--no-expand`. `enrich:watch` mantém o processo local e grava `generated/firecrawl-loop/{state.json,history.jsonl}`.
- **Build local sem R2 (`content:local`, `build:local`, `preview:local`):** `content:local` monta `generated/content-cache/pointer.json` a partir de `generated/content` com `baseUrl` local; `build:local` prerenderiza sem `content:fetch`; `preview:local` serve `dist` e `/content` na porta 4305, com `window.__ATLAS_CONTENT_BASE__` restrito a essa porta. O `build:local` gerou **1.395 rotas** e incluiu as duas leituras novas e os 15 itinerários. Produção continua no R2.
- **Compactação:** `content:prune` removeu **1.033 arquivos** e liberou **4.677 MB** de releases antigos; `clean --deep --yes` removeu o cache bruto da Wikipédia e outros diretórios regeneráveis, liberando **30.882 MB**. `generated/content-cache` ficou em **124 MB** e `generated/content` em **80,5 MB**.
- **Revisão de filas:** `content:review-firecrawl` auditou **25 seeds descobertos** (todos pendentes, sem problema de host/licença/política/duplicidade) e **4 rascunhos** de enriquecimento. O relatório aponta relações da Constituição de 1988 para leis posteriores sem fonte que as nomeie, relações anacrônicas no Estado Novo e família "Influência" usada para verbos de instituição no AI-1. Tudo segue `ok: null`.
- **LinkedIn:** o post `09-slider` ganhou `post.txt` a partir do carrossel e agora está pronto (18/12). Os dry-runs de `09-slider`, `10-mapa` e `11-lacunas` passaram, com links/UTM e PDF válidos. A publicação real continua dependendo de token e revisão humana.
- **Scripts sociais versionados:** `.gitignore` libera apenas `docs/social/linkedin/*.mjs`; posts, imagens, calendário e métricas continuam locais.
- **Seeds aprovados:** as 25 fontes descobertas passaram de `review: "pending"` para `approved` com a aprovação registrada nesta sessão. Nenhuma entrou no release; são corpus local para extração.
- **Rascunhos corrigidos:** AI-1 com famílias reclassificadas (Atuação, Continuidade e Criação com rótulo passivo para o Comando Supremo); AI-5 "endureceu" em Continuidade; Constituição de 1988 e Estado Novo com as relações sem sustentação removidas. Todos seguem `ok: null`.
- **Onda 2 parcial:** `Estado` (6 tipos de bloco, 2.008 palavras; falta 1 tipo para o piso) e `Revolução` (6 tipos, 2.008 palavras; falta 1 tipo) ganharam blocos `timeline` e `atlas` com entidades já datadas e referenciadas. Karl Marx, Adam Smith, Segunda Guerra e Ditadura militar seguem com lacunas de prosa.
- **Itinerários:** fila de dezembro executada; `esquerda-direita-e-populismos`, `primeira-republica-e-cidadania` (corrigido para diversificar paradas), `ciencia-estado-e-tecnocracia`, `direitos-humanos-e-efetividade` e `america-latina-revolucoes-e-ditaduras` validados. `escravidao-abolicionismo-e-cidadania` não fechou: o grafo não tem verbetes de escravidão/abolição (só as fontes das leis); fica para a leitura da Wave 3.
- **Auditoria de imagens (#94):** `audit-reading-images.mjs` conferiu as 16 figuras de abertura das leituras publicadas: criador, licença, URL de licença, URL de origem e reprodução. 0 problemas estruturais; a conferência de autoria segue humana.
- **Descoberta contínua de fontes (`firecrawl:discover`):** `scripts/ingestion/firecrawl/topics.json` declara 10 temas (marxismo, liberalismo, social-democracia, anarquismo, nazismo, stalinismo, trabalhismo, Era Vargas, Golpe de 1964 e ditadura militar) com QIDs, artigos e categorias. `discover.mjs` consulta Wikipédia pt/en, Wikidata (`P1142`/`P921`/`P279`) e índices do Marxists Internet Archive pelo cliente Wikimedia compartilhado, pontua candidatos e grava `generated/firecrawl-discovery/candidates.json`. `--apply` acrescenta seeds com `origin: "discovery"`, `review: "pending"` e `discoveredFrom`, sem tocar nos curados.
- **Extração em lote parcial:** `firecrawl:extract --slug ...` permite atualizar só seeds novos, e o manifesto é mesclado com o corpus existente em vez de ser sobrescrito.
- **Indexação incremental:** `index_firecrawl_corpus(incremental=True)` reaproveita vetores por `unit_id` + `sha256` do documento. Última medição: `115` documentos, `5.808` chunks, `5.330` reaproveitados e `478` embeddados em `6,93 s` na GPU; sem mudança, o `BAAI/bge-m3` não é carregado.
- **LinkedIn:** `capture-assets.mjs` refaz capturas da produção; `schedule.mjs` lê o calendário e checa links/UTM, texto, PDF e imagens, gravando `pauta.md`/`pauta.json`; `prepare.mjs` regenera o próximo carrossel; `publish.mjs` publica pela API oficial (Posts + Documents) com `--dry-run` por padrão e credenciais fora do repositório. Posts `10-mapa` e `11-lacunas` ganharam carrossel com capturas reais e a pauta os marca como prontos (21/11 e 24/11).

## Mudanças anteriores (18/11, `develop`)

- **Mapa-múndi histórico (`/mapa`, Issue #101):** projeção estática Natural Earth `1:110m` (`176` países), enriquecimento Wikidata em `content/knowledge/` (`147/152` lugares com coordenadas, `76` países com ISO e `6` entidades históricas dissolvidas datadas sem ISO moderno), linha do tempo por década e intervalo com divulgação explícita de itens sem datação estrita, legenda esquerda interativa com `stroke-dasharray` exclusivo por família, botão **Surpreenda-me**, Mesa de Estudo (regimes, registros e conexões), tabela acessível e travessias no ecossistema (`header`, `footer`, `/acervo`, `/grafos`, `/verbete/:slug`). Documentado em [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md).
- **Pendências editoriais, SEO, fixture e UX (`#35`, `#36`, `#75`–`#82`, `#84`–`#87`):**
  - `nazismo`, `stalinismo` e `trabalhismo` atingiram o piso de cobertura (`7` tipos de bloco com `atlas` + `debate`, `2.906`–`3.092` palavras de prosa em `tradicao:coverage`); métrica `prose.palavras` incorporada a `coverage.mjs` e `coverage-floor.json`.
  - `_redirects` pareado com e sem barra final para `/marxismo/`, `/nazismo/`, `/stalinismo/`, `/trabalhismo/`, `/mapa-mundi/` e catálogos; prévia não listada com `noindex, follow`; `/index.csr` fora do `sitemap.xml`; Open Graph e Twitter Cards (`summary_large_image`); testes E2E offline de verbete inexistente e catálogo vazio.
  - Busca centralizada em `/` e `/acervo`, **Surpreenda-me** em leituras/itinerários/acervo/grafos/mapa e `+65` relações brasileiras no grafo.

## Pendências abertas

1. **RAG & revisão humana:** marcar `human_ok` em `experiments/rag/eval/questions.jsonl` (30 rótulos para calibrar o juiz, #95) e triar os 9 rascunhos em `experiments/rag/eval/queues/` (`generated/firecrawl-review/review.md`).
2. **Revisão humana de fontes e conteúdo:** auditoria humana das fontes dos dossiês (#9), itinerário `trabalhismo-e-estado-social` (#92) e 20 imagens do acervo (#94).
3. **Publicação editorial:** ingerir verbetes/fontes pendentes das Ondas 2 a 5 (via `tradicao` / Firecrawl) para promover as 18 leituras em rascunho e o itinerário `escravidao-abolicionismo-e-cidadania`.
4. **Performance / Infra / Produto:** carregamento sob demanda sem bundle completo nas leituras (#88), auditoria de cache/pacotes e Brotli no R2 (#96), proveniência raw do piloto (#83), paleta das famílias no grafo/mapa e teste real em Android/iOS (#93).

## Próxima ação

1. Ingerir verbetes/fontes pendentes das Ondas 2 a 5 e triar os 9 rascunhos de enriquecimento (`npm run enrich:apply` com Ollama local).
2. Rebase/merge dos PRs do Dependabot (`#107` e `#108`).
3. Pendências humanas: token/PDF do LinkedIn para publicar `09-slider`, `10-mapa` e `11-lacunas`, revisão de fontes (#9), 30 perguntas do benchmark (#95), Android/iOS (#93) e backup seguro de `~/.atlas/r2.env`.

## 2026-11-21 — v0.5.0 e v0.6.0 (em `master` e `develop`)

- **Tag Amazon:** `AMAZON_ASSOCIATE_TAG = 'atlasbellus0e-20'` configurada em `src/app/core/content/queries/amazon-books.ts` (5/5 testes).
- **CI paralelo (`.github/workflows/ci.yml`):** `verify` dividido em `quality`, `ingestion` (condicional por diff), `build`, `e2e` em 3 shards × 2 workers com cache do Playwright, `secrets` e `deploy-pages`.
- **Cookies + Tour por rota:** `CookieConsentService` (`atlas_consent`, `atlas_seen_routes`), `CookieBannerComponent`, `AnalyticsService` condicionado ao consentimento, `TourService` integrado e controles em `/cookies` e `/privacidade` (20/20 testes).
- **Changelog (`/changelog`):** `npm run changelog:sync` (`scripts/release/sync-changelog.mjs`), página em 2 colunas, link no rodapé e ícone discreto no canto superior direito do header (34/34 testes; `build:local` 1.400 rotas prerenderizadas).
- **Globo em canvas:** `GlobePalette` em `globe-canvas.ts` resolvida pelos tokens semânticos em `world-map-page.component.ts` (13/13 testes do mapa, `typecheck` e `lint` verdes).
- **Onda 2 fechada (21/11):** todas as 6 leituras da Onda 2 (`estado`, `revolucao`, `karl-marx`, `adam-smith`, `segunda-guerra-mundial` e `ditadura-militar-brasileira`) atingiram o piso de cobertura em `tradicao:coverage` (`published: false`, `rascunho`), com `chronology.epochs` corrigidos.
- **Onda 3 fechada no piso editorial (21/11):** `escravidao-e-abolicao` (`2.344` palavras, `8` tipos), `primeira-republica` (`2.010` palavras, `8` tipos; integra *República e cidadania*) e `getulio-vargas` (`2.008` palavras, `8` tipos) criadas/expandidas em rascunho (`published: false`, `rascunho`); criado o itinerário `escravidao-abolicionismo-e-cidadania` (6 paradas, `reviewed-ai`). Faltam no grafo verbetes/fontes específicos da Onda 3 para zerar as métricas de entidades/relações/fontes antes de publicar.
- **Onda 4 fechada no piso editorial (21/11):** 4A (`revolucao-francesa` `2.044`, `iluminismo` `2.002`, `nacionalismo` `2.003`, `colonialismo-e-imperialismo` `2.006`) e 4B (`guerra-fria` `2.078`, `democracia` `2.001` como leitura própria, `fascismo` `2.000`), todas com `8` tipos de bloco em rascunho (`published: false`, `rascunho`).
- **Onda 5 fechada no piso editorial (21/11):** `populismos` (`2.000`, leitura comparada unificada), `meio-ambiente-e-justica-climatica` (`2.037`), `direitos-humanos` (`2.000`) e `tecnologia-e-poder` (`2.001`), todas com `8` tipos de bloco em rascunho (`published: false`, `rascunho`). Todas as ondas da fila [`research/LEITURAS-E-ITINERARIOS-2026-11.md`](editorial/LEITURAS-E-ITINERARIOS-2026-11.md) estão no piso editorial.
- **Espelho Wikimedia no R2 (21/11):** `npm run infra:mirror-media` espelhou `1.078` de `1.083` imagens (`5` falhas HTTP 404 na origem Wikimedia) em `content/media-mirror.json`; `npm run content:publish` verificou os `1.078` objetos e atualizou `content/content-pointer.json` (release `4c091248905e1125177a1ca0551061d4bc8eddb57df063485f9f44ab992be641`).
- **Limpeza de disco e Git:** `27.320` blobs JSON locais (`24,25 GB`) removidos após confirmação 100% no R2 (`missing: 0`; `1.512` blobs HTML / `884,1 MB` mantidos; `test:ingestion` 85/85). Removidas `5` worktrees limpas já mescladas e `65` branches locais mescladas (backup em `docs/social/linkedin/backup-branches-2026-11-21.txt`). `docs/devlog/` adicionado ao `.gitignore` e notas copiadas para `docs/social/linkedin/devlog/`.
- **Enriquecimento Ollama (`llm.py`, 21/11):** `call_ollama_json` em `experiments/rag/src/atlas_rag/llm.py` passou a enviar `think: False` por padrão (evita timeouts de `180 s` do `qwen3:8b-q4_K_M` sob `format="json"`). Verificado: `pytest` (`test_firecrawl_corpus.py` e `test_expansion_mining.py`) `11/11`, rascunho `gap-contrato-social` gerado em `17,88 s` (`4` afirmações, `4` relações, `ok: null`, `[conferência de IA]`) e `content:review-firecrawl` (`32` seeds / `7` pendentes, `0` problemas, `9` rascunhos).

## Mapa rápido

- Regras obrigatórias: [`../AGENTS.md`](../AGENTS.md)
- Índice completo da documentação: [`README.md`](README.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)
- Produção: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)

## 2026-11-20 — README em inglês

- `README.md` agora é em inglês (hero, as quatro páginas, modelo de afirmações, arquitetura, contribuição em duas trilhas); o antigo virou `README.pt-BR.md`, com link cruzado. Capturas locais em `docs/readme/*.webp`. Nada commitado.
- Números do README vêm do release `5974a46`; o app local mostra 1.318 registros e 2.513 ligações, ou seja, o conteúdo local diverge do release publicado.
- **Índice da leitura — barra e folha (20/11):** no celular e até 900px o índice vira barra compacta sob o cabeçalho (capítulo, "N de 12", % lido, setas anterior/próximo) que abre folha `dialog` com a lista (alvos de 44px, foco preso, Esc ou o voltar do navegador fecham sem sair da página, controle de movimento e "Voltar de onde veio" no rodapé); antes ele ficava sob o cabeçalho fixo e o seletor nativo ocupava ~25% da tela. Desktop: lista com altura natural, rolagem própria que mantém o capítulo atual à vista, sem cabeçalho preto. E2E `pages.spec` ajustado (barra/folha no lugar do select). Pendente: `ideology-sheets` e `knowledge-network`/`app-shell` (specs de outra frente) seguem falhando.
- **Como usar (20/11):** a seção da home virou "Por onde começar": faixa de três termos, um caminho principal (Ler, `/leituras`) e três linhas (Seguir `/grafos`, Situar `/mapa?anoDe=1914&anoAte=1945`, Percorrer `/itinerarios`), cada uma com exemplo tirado de `home-stats.json`, das eras do mapa e de um itinerário publicado; fecha com link para `/acervo`. Sem abas nem arte inventada; 2000px para ~1270px no celular. Sem mudança em tokens.

## 2026-11-21 — Release v0.4.0

- `develop` reúne `master` (hotfix do `fetch-raw`) e as frentes de E2E das fichas, desempenho por rota, qualidade do grafo e Onda 2. Conflito único em `content-repository.service.ts`/`r2-content.mjs`/`publish-r2.mjs`/`content-pointer.ts`: mantidos espelho de mídia e pacote enxuto. `world-map.spec` passou a validar a união por ISO.
- Verificado: lint, typecheck, `npm test` 499/499, `test:content` 245/245, `test:ingestion` 85/85, build (1.401 rotas), `check:links`, E2E principais 80/81 na porta 4305. A falha restante (`pages.spec:530`, imagens repetidas) vem do `build:local` sem as 3 mídias no cache local (retratos com `src` vazio); o release publicado tem as mídias.
- E2E local precisa da porta 4305: só nela `src/index.html` aponta o conteúdo para `/content`; em outra porta o app lê o release de produção e os testes de carregamento falham.
- Pendências humanas: revisão de fontes, 30 perguntas do benchmark, Android/iOS, `AMAZON_ASSOCIATE_TAG`, token/PDF do LinkedIn, cópia segura de `~/.atlas/r2.env`. A pasta `referencias/` aparece apagada na árvore local sem commit; não foi tocada.


## Fila em develop até a Onda 28 (movido de ACTIVE_CONTEXT em 28/11)

- **Fila em `develop`:**
  - **Infra & Fase 0 EN:** `a5ad7ff`..`3a8427c`, `16fe952`, `dfcb457` (`#116`/`#117`), `dfefc16`, `aba376d2` (CodeQL `ladder.mjs` `#17`/`#18`: entidades em passo único e remoção iterativa de tags) e `323f7629` (LinkedIn multi-imagens / perfil Acervo USP).
  - **Ondas 0–25 (`#6`, `#8`, `#9`, `#10`, `#32`, `#92`, `#119`, `#123`, `#132`–`#149`):** Ondas 0–21 (`7a5ad18`..`5a5a30c`); Onda 5 itinerários (`8b80534`, `85be3ab`, `614bf60`); Onda 22 (`1af8474`, `a75efff`, `eaaf8e7`); Onda 23 (`f0fee3c`, `9fbe693`); Onda 24 (`a727bac3`, `37` itins.); Onda 25 (`estado` `518→1.217` e `revolucao` `551→1.178` palavras + EN, zerando leituras <1.000 palavras).
  - **UX `/mapa` e `/grafos`:** `AtlasSectionSwitcherComponent`; picking em `/mapa` (`Só do foco`/`Todas`, _debounce_ `55ms`, timeline sem colisão); `106d3421` (`ThemeService` `atlas.theme`, toggle claro/escuro no header/`/grafos`/`/mapa` com `atlas-logo-inverse.svg`, `ui-contrast.spec.ts` light+dark e quebra mobile sem corte horizontal).
  - **i18n EN (`5d19078`, `58273fc`, `85c2ffa7`):** Zod, `entityShards` (`0` bytes EN em `pt-BR`), Lotes 2A/2B + Ondas 1–5 EN (`242` entidades em `23` shards — `atlas-segunda-guerra-mundial` `7/7`, `atlas-karl-marx` `11/11`, `atlas-adam-smith` `14/14`, `atlas-estado` `17/17`, `atlas-revolucao` `20/20` — + `37` itinerários + `15` leituras, `0` erros, `1` aviso DAP/NSDAP).
  - **Limpeza, visual e enriquecimento (25/11):** `.github/`, `content/metrics/`, skills em `.agents/skills/`, `telas-aprovadas/` (5 capturas), `enrich-dates-llm` (`109/155`), `firecrawl` (`182/182`), `expand-claims` + `enrich:apply` (`12.253` afirmações).


## Snapshot do ACTIVE_CONTEXT em 28/11/2026 (antes da reformatação)

## Estado atual

- **28/11 — Performance/CWV (`a37c90c4`, `9d8aafa4`, `b3f7d01e` + lote 2 não commitado em `public/_headers`, `_redirects`, scss):** `edge_ttl` 30m, INP de `/grafos`, CLS/LCP e preconnect do CDN.

- **28/11 — Ondas 31–32 (PT-BR; EN suspenso pelo Enzo):** `3e4c1413` +10, `05779da9` +9, `e7116d9c` +6, `37681b70` +6 e `92fdd6db` +8 temas novos → **106 listadas**; itinerários `5f2fe28b`/`e0a32cd5` (49); mapa `7b22c817`/`2f4c28ef`; grafo `c347f9c9`. Rascunhos restantes só com decisão humana: conservadorismo (#6), socialismo e ONU.
- **28/11 — Onda 30 e grafo/mapa (local):** `b59828fa` +10 leituras; grafo `bcd2cd56` (marcador IA no merge), `ce551245`, `4b821feb` (97 fichas da Onda 8 com 115 arestas), `85e33843`; mapa `5877a1a9` (134 âncoras), `7913390f` (17 datas); itinerários `627f9575`. Falta `content:publish`.
- **28/11 — tour (`e274e23a`):** auto-start modal virou convite no canto; tour só abre a pedido e devolve a posição de rolagem ao fechar. Passos reordenados (`src/app/shared/ui/tour/`); specs `15/15`, ESLint, `ngc`/`tsc` ok, conferido no navegador.
- **28/11 — v0.22.0 em `master` (`c09e1f7`, PR `#158`), deploy bloqueado:** tag e GitHub Release criados pela web; R2 `0a58164d`. **GitHub marcou a conta como spam ("owner marked spammy"): workflows cancelados e `gh`/`git push` por token falham.** Site em `v0.21.0`; aguardar liberação e rodar de novo a Verificação #513.

- **27/11 — conteúdo:** release R2 `2951ad29` (1.434 registros, 47/47 pacotes e EN); detalhes no histórico arquivado.

- **Branch / deploy:** `develop` = `master` em `v0.22.0` (site ainda em `v0.21.0`, deploy bloqueado; antes: PR `#157`, `deploy-pages` e `infra:doctor` 100% verdes, R2 `0056c697`, `1,252 GB` / `12,5%` de `10 GB`) · origem `https://atlas.bellussi.dev` (Pages `atlas-bellussi`) · Obsidian em `Obsidian Vault/Projetos/ATLAS`.
- **Cloudflare (26/11):** zona endurecida, Workers `atlas-content-delivery`/`atlas-raw-delivery` redeployados, `#116`/`#117` fechadas (detalhes no histórico arquivado).
- **Acervo em `develop`:** `25` coleções, `1.469` entidades, `3.968` relações, `1.937` fontes, `106` leituras listadas (+ `stalinismo` unlisted) e `49` itinerários.
- **Fila em `develop`:** Ondas 0–28, i18n EN, UX `/mapa`/`/grafos` e infra listadas em [`archive/2026-11/active-context-history.md`](archive/2026-11/active-context-history.md).
- **Automação:** `atlas-enrich-daily.ps1` (`09:30`); Ollama (`gemma2`, `qwen3`, BGE-M3, Hy-MT2).

## Pendências abertas (`17` + `18` contínuas `#132`–`#149`)

1. **Infra & aprovação humana (`#83`):** `#116` e `#117` fechadas (`1,252 GB` / `12,5%`); `cdn.bellussi.dev` aplicado em `develop` com CSP de transição (após deploy em `master`, rodar `content:publish` para atualizar `baseUrl` no R2 sem janela de bloqueio CSP); revisar `#83`.
2. **Revisão humana de entregas em `develop` (`#6`, `#8`, `#10`, `#32`, `#92`, `#119`, `#123`, `#9`, `#94`, `#95`):** validar conteúdo `[conferência de IA]`, testar `#123` em Android real (`#93`), triar filas RAG (`questions.jsonl` `#95`, imagens `#94`) e decidir promoção de `conservadorismo` (`#6`).
3. **Produto & a11y (`#13`, `#31`, `#33`):** leitor de tela (`#13`), INP/zoom 200% (`#31`) e crop/lightbox mobile (`#33`).

## Mapa rápido

- Regras: [`../AGENTS.md`](../AGENTS.md) · Docs: [`README.md`](README.md) · Operações: [`operations/PRODUCAO.md`](operations/PRODUCAO.md)
- Arquitetura: [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) · Dados: [`architecture/DADOS-E-CARREGAMENTO.md`](architecture/DADOS-E-CARREGAMENTO.md)
- Design e voz: [`design/PAGE_STANDARD.md`](design/PAGE_STANDARD.md) · [`design/GUIA-DE-VOZ.md`](design/GUIA-DE-VOZ.md) · [`design/MAPA-MUNDI.md`](design/MAPA-MUNDI.md)


## Integração editorial 2026-11-28 (atlas-dev)

- Commits locais em `develop` (sem push): `c5060608` (7 obras, 7 lugares, 20 relações, 8 complementos, dossiê ONU) e `af842be4` (leituras EN ONU/Sindicalismo/Escola Keynesiana e 10 paradas bilíngues em 6 itinerários), sobre `3e4c1413`.
- Tudo `pending`/`ok: null`, [conferência de IA]. Ajuste: Resolução 1514 sem repetir data já afirmada. Coleções antigas substituídas não foram excluídas.
- Gates: `test:content` 263 ok/1 skip/0 falha (cópia isolada), `itinerary:check` e `translations:check` ok em develop, hooks de pré-commit ok, `verificar-integracao.mjs` confirmou os cinco lotes.
- Próximo: revisão humana dos rascunhos; lotes Código Eleitoral 1932, Leopold e Beveridge/NHS seguem só no Obsidian.
