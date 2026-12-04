Status: atual
Última verificação: 02/12/2026

# Produção: roteiro de infraestrutura

Site: `https://atlas.bellussi.dev` (domínio customizado no projeto `atlas-bellussi` do Cloudflare Pages, Direct Upload). O CI publica o build verificado na `master`; o R2 continua sendo a origem do conteúdo. O Vercel não é mais usado como origem.

**O repositório é público.** Nada sensível entra nele: tokens, chaves, IDs de conta e e-mails ficam em segredos do GitHub, em `~/.atlas/*.env` ou no painel do provedor. O CI roda o gitleaks sobre todo o histórico, o hook de pré-commit roda `gitleaks protect --staged` quando o gitleaks está instalado, e `.gitignore` bloqueia `.env*`, `*.pem`, `*.key` e `.vercel`.

## Como o deploy funciona

1. O CI (`.github/workflows/ci.yml`) roda em jobs paralelos: `quality` (lint, tipos, testes unitários, `test:ingestion`, `test:content`, `itinerary:check`), `ingestion` (condicional às mudanças em `scripts/ingestion/` ou `verify-ingestion.mjs`), `build` (compila e gera o site em `dist/atlas/browser` + `check:links`), `e2e` (em 3 shards paralelos com cache do Playwright) e `secrets` (gitleaks).
2. O build produz `_headers` (com a CSP e os hashes dos scripts inline), `_redirects` e `404.html`, que são o contrato nativo do Pages.
3. Em push para a `master`, o job `deploy-pages` aguarda `build` e `secrets`, confere a configuração de cache e publica o artefato `site` com `wrangler pages deploy`. Pull requests não publicam.
4. Após o upload, o job solicita à Cloudflare a invalidação por hostname de `atlas.bellussi.dev`. Em seguida, verifica o HTTP 200 e a versão do `package.json` no rodapé de `/` e `/itinerarios/`, sem parâmetros ou bypass de cache. Se a invalidação falhar ou o rodapé ainda mostrar outra versão após as tentativas, o job falha.

`public/404.html` é servido pelo Pages com status 404 para endereços desconhecidos; `/verbete/*` continua na SPA para slugs não prerenderizados. O `uptime.yml` exige 404 no caminho inexistente.

## Roteiro de uma publicação (um comando)

`npm run release` orquestra o roteiro. Sem `--apply` ele só verifica e imprime o plano; nunca faz push nem deploy.

```powershell
npm run infra:doctor                 # credenciais, Worker, ponteiro, segredos do GitHub e rodapé do site
npm run release                      # no develop: lint, typecheck, testes, test:content, test:ingestion, build, check:links e plano
npm run release -- --apply          # no develop: content:publish (só se o hash mudou), sobe a versão e commita
```

1. No `develop` o comando confere a árvore, roda as verificações e compara o hash que `content:build` calcula com `content/content-pointer.json`. Só chama `content:publish` se mudou (com `--apply`), sugere `minor` (há `feat`, `perf` ou mudança incompatível) ou `patch` (`--bump` força), roda `npm run changelog:sync` no bump de versão e cria dois commits: `chore(content): publica release <hash>` e `chore(release): sobe a versao do app`.
2. Depois, à mão: `git push origin develop`, PR para a `master` (`gh pr create --base master --head develop`) e merge. O CI valida e o job `deploy-pages` publica o Pages.
3. Na `master`, após o merge: `git pull` e `npm run release -- --apply` cria a tag anotada `vX.Y.Z` no commit de merge; `git push origin vX.Y.Z` a envia.
4. Confira no job `deploy-pages` o resultado de `Verify production version`. Para repetir essa checagem localmente, rode `node scripts/infra/production-cache.mjs --verify-only` a partir do checkout da versão publicada.

`--skip a,b` ignora verificações pelo nome (aparece como aviso). Os assuntos dos commits seguem o hook: `tipo(escopo): resumo`, minúsculo e sem ponto final.

### Padrão único de Changelog (Portal `/changelog` + GitHub Releases)

Toda release `vX.Y.Z` deve ser publicada de forma **espelhada e idêntica** no portal (`https://atlas.bellussi.dev/changelog`) e no GitHub Releases (`https://github.com/bellussi1/ATLAS/releases/tag/vX.Y.Z`), tendo `src/app/pages/changelog/changelog-data.ts` como **fonte única da verdade**:

1. **Antes da tag (`develop`):** adicionar a entrada no topo de `CHANGELOG_RELEASES` em `src/app/pages/changelog/changelog-data.ts` com `curated: true`, `version: 'vX.Y.Z'`, `date` (`DD/MM/AAAA`), `isoDate` (`AAAA-MM-DD`), `title`, `summary`, `githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/vX.Y.Z'` e `sections[]` (`title` + `items[]` com `scope`, `text` e `route` opcional).
2. **Portal (`https://atlas.bellussi.dev/changelog`):** entra no ar automaticamente após o merge `develop → master` e a conclusão do job `deploy-pages`.
3. **GitHub Release:** ao receber a tag, o [workflow de release](../../.github/workflows/release.yml) exporta título e corpo da entrada e publica as notas. Se o exportador falhar ao obter o título, o workflow usa notas automáticas do GitHub. Confira o Markdown antes de enviar a tag:
   ```powershell
   node scripts/release/export-release-notes.mjs --tag vX.Y.Z --field body
   ```
4. **Checklist de paridade:** confirmar que `https://atlas.bellussi.dev/changelog` exibe a entrada nova com link funcional para o GitHub Release e que o GitHub Release exibe o mesmo resumo e seções em UTF-8 sem mojibake.

Toda publicação em produção sobe a versão em `package.json` e `package-lock.json` (semver) e tem a tag `vX.Y.Z`; o rodapé mostra `v{{ version }}`. **A tag `v0.2.0` nunca foi criada**: o repositório tem `v0.1.0` e `v0.3.0`. Não crie `v0.2.0` retroativamente; o histórico só tem esse salto.

Sem o comando, o equivalente manual é `npm version X.Y.Z --no-git-tag-version`, commit, PR, `git tag -a vX.Y.Z -m vX.Y.Z` na `master` e `git push origin vX.Y.Z`.

## O que fica a cargo de uma pessoa

1. No painel da Cloudflare, crie um token com **Account → Cloudflare Pages → Edit** no escopo da conta e um token de conta dedicado com **Specified Domains → bellussi.dev → Cache → Purge**. Use o ID dessa zona na variável abaixo.
2. **Segredos do GitHub** (o valor do token é lido da entrada padrão, nunca vai para arquivo nem para o chat):

```bash
gh secret set CLOUDFLARE_API_TOKEN
gh secret set CLOUDFLARE_ACCOUNT_ID
gh secret set CLOUDFLARE_CACHE_PURGE_TOKEN
gh variable set CLOUDFLARE_CACHE_ZONE_ID
gh variable set ATLAS_SITE_URL --body https://atlas.bellussi.dev
```

3. **Vercel:** se o projeto antigo ainda existir, desconectar a integração Git e excluir o projeto no painel para não manter uma segunda origem.
4. **Alerta de disponibilidade:** definir a variável `ATLAS_CDN_URL` com o endereço público do conteúdo para ativar o `uptime.yml`.

## O que cada peça faz

| Peça            | Onde                           | Efeito                                                                                                  |
| --------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| SEO             | `scripts/seo.mjs`              | canonical absoluto por página, `sitemap.xml`, `Sitemap:` no `robots.txt`, links absolutos no `llms.txt` |
| Disponibilidade | `uptime.yml`                   | a cada 15 minutos testa o site, o 404 real e o `pointer.json`; falha avisa por e-mail                   |
| Dependências    | `dependabot.yml`, `codeql.yml` | atualizações semanais e análise estática                                                                |
| Segredos        | job `secrets` do CI            | gitleaks sobre todo o histórico                                                                         |

## Domínio próprio do conteúdo (quando houver domínio)

O `r2.dev` é endereço de desenvolvimento do R2 e tem limite de taxa. Com um domínio na Cloudflare, ligar um subdomínio ao bucket e trocar o endereço em um passo:

```bash
npm run infra:switch-cdn -- https://cdn.exemplo.org          # plano
npm run infra:switch-cdn -- https://cdn.exemplo.org --apply  # constante do app, ponteiro local e CSP
npm run content:publish                                      # republica o pointer.json
```

## Pendências

- Rodar `npm run infra:mirror-media` (sem `--dry-run`) e `npm run content:publish` para efetivar o espelho das imagens da Wikimedia (hoje o código está pronto e o app cai no hotlink até o ponteiro ter `mirror`).
- Rodar `npm run infra:backup-drafts` e guardar o resultado (o bucket privado ainda não tem cópia de `experiments/rag/eval`).
- O deploy do Pages depende dos segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`; sem eles o job `deploy-pages` falha na `master`. O `infra:doctor` confere a presença.
- As credenciais do R2 existem só em `~/.atlas/r2.env` desta máquina. Guarde uma cópia no gerenciador de senhas; sem ela, perder a máquina impede publicar conteúdo (a produção continua no ar).

## Espelho das imagens da Wikimedia

As ~1.080 imagens licenciadas eram servidas direto do `thumb.wikimedia.org`. `npm run infra:mirror-media` copia para o `atlas-public` as que a licença permite reproduzir (`reproducibleAsset`: licença conhecida, reprodução permitida; ND e uso justo ficam de fora) como objetos imutáveis `m/<sha256>.<ext>`, sem reencodar os bytes. O registro com criador, licença, URL de origem, página do arquivo e dimensões fica em `content/media-mirror.json` (versionado). É incremental: o que já está no arquivo não é baixado de novo.

```powershell
npm run content:build
npm run infra:mirror-media -- --dry-run     # candidatos e exclusões, sem rede
npm run infra:mirror-media -- --limit 25    # teste pequeno
npm run infra:mirror-media                  # todas as novas
npm run content:publish                     # fixa o índice do espelho no ponteiro (mirror) e verifica cada objeto no R2
```

O `content:publish` publica o índice compacto como artefato `media-mirror.<sha>.json` e o fixa no ponteiro; ele recusa o release se algum objeto espelhado faltar no bucket. O app lê o índice junto do bundle e `ContentMediaPipe` troca o endereço da Wikimedia pelo do espelho (`mirrorUrl`); sem espelho, mantém o hotlink. O `infra:prune-releases` nunca apaga chave citada em `content/media-mirror.json` (nem em versões antigas dele).

## Backup dos rascunhos

`experiments/rag/eval/queues/` e `runs/` (saída de modelos ainda não aprovada, fora do git) são espelhados no bucket **privado** `atlas-drafts`, por hash, em `backup/objects/<sha256>` (comprimidos em gzip quando menor) com um índice `backup/<conjunto>/index.json`. Nunca toca o `atlas-public`.

```powershell
npm run infra:backup-drafts -- --dry-run
npm run infra:backup-drafts
npm run infra:backup-drafts -- --prune           # simula remoção de backup/objects/ órfãos
npm run infra:backup-drafts -- --prune --apply   # remove órfãos em atlas-drafts
npm run infra:backup-drafts -- --restore queues --to experiments/rag/eval/queues
```

A restauração baixa o índice do conjunto, descomprime se necessário, confere o SHA-256 de cada arquivo e recusa caminhos fora do destino. Em outra máquina, restaure para um diretório vazio e depois mova; ela sobrescreve arquivos de mesmo nome. `wiki-extract.mjs publish-drafts` também envia objetos de `wiki/` com `Content-Encoding: gzip`. Objetos antigos sem gzip podem ser recompactados com `node scripts/ingestion/compress-raw.mjs --bucket drafts --prefix wiki/ --apply` e `--prefix backup/objects/ --apply`.

## Diagnóstico

`npm run infra:doctor` não imprime segredos: confere as chaves de `~/.atlas/r2.env`, o `pointer.json` do Worker, se o ponteiro do repositório bate com o do R2, os segredos do GitHub (`gh secret list`) e se o rodapé do site mostra a versão do `package.json`. Cada falha traz a ação sugerida.

## Desempenho

Compare os commits com o mesmo ponteiro de conteúdo, a mesma versão de Node e a mesma configuração de build. Gere o build com `npm run build` e guarde o relatório de cada commit.

```powershell
npm run perf -- --static --out perf-bundle.json
npm run perf -- --out perf-browser.json
```

O relatório estático mede JS e CSS do HTML inicial da home, chunks e artefatos do conteúdo. O relatório com Playwright acrescenta a mediana de três medições de LCP e CLS em `/`, `/leitura/marxismo`, `/mapa` e `/grafos`. Use o recorte por rota ao avaliar interações ou dados do grafo.

## CDN de conteúdo (Worker)

O endereço público do conteúdo ainda é o `r2.dev`, que tem limite de taxa. O Worker
`atlas-content-delivery` serve o mesmo contrato sem expor o endpoint S3: `pointer.json`,
`c/<sha256>.json` e `m/<sha256>.<ext>`, com CORS, `ETag`, cache imutável para os artefatos e
`no-cache` para o ponteiro. O binding é somente leitura no bucket `atlas-public`; `atlas-drafts`
não entra no Worker.

O ponteiro também publica `bundle` e `networkBundle`. O primeiro reúne grafo, busca, adjacência,
layouts e leituras; o segundo reúne a projeção do grafo e os layouts. Com isso, uma navegação de
leitura ou catálogo baixa o ponteiro e **um** artefato, em vez de percorrer as 13 coleções e os
índices. Releases antigos sem esses campos continuam funcionando pelo manifesto.

Deploy (exige `CLOUDFLARE_API_TOKEN` com Workers Scripts:Edit e `CLOUDFLARE_ACCOUNT_ID`, ou
`npx wrangler login`):

```bash
npm run infra:content-worker
```

O endereço padrão fica em `https://atlas-content-delivery.atlas-bellussi.workers.dev`. Para um
domínio próprio, adicione o domínio ao Worker no painel da Cloudflare e use essa origem no passo
seguinte.

Depois de o Worker responder `GET /pointer.json`:

```bash
node scripts/infra/switch-content-domain.mjs https://atlas-content-delivery.atlas-bellussi.workers.dev --apply
npm run content:publish
npm run content:fetch
npm run build
gh variable set ATLAS_CDN_URL --body https://atlas-content-delivery.atlas-bellussi.workers.dev
```

O `switch-content-domain` troca a constante do app, o ponteiro local e a CSP; o
`content:publish` grava o `pointer.json` com a origem nova. O `publish-r2` usa
`DEFAULT_CONTENT_BASE_URL` como origem pública, então o `R2_PUBLIC_URL` do ambiente pode continuar
apontando para o endpoint S3; ele não é mais a URL pública do app.

Conferir:

```bash
curl -sI https://atlas-content-delivery.atlas-bellussi.workers.dev/pointer.json
curl -sI https://atlas-content-delivery.atlas-bellussi.workers.dev/c/<sha256>.json
```

O primeiro deve responder `Cache-Control: public, max-age=0, must-revalidate`; o segundo,
`public, max-age=31536000, immutable`. Ambos precisam de `Access-Control-Allow-Origin: *`.

## Retenção e orçamento no R2 (≤ 10 GB gratuitos)

Para auditar o uso de armazenamento nos dois buckets contra a cota gratuita de **10 GB** (aviso em `7,5 GB`, trava padrão em `9,0 GB`):

```powershell
npm run infra:r2-budget
node scripts/infra/r2-budget.mjs --strict --max-gb 9
```

Tanto `npm run ingest:publish-raw` quanto `npm run content:publish` listam o `atlas-public` uma única vez antes de enviar, aplicam a trava de cota (`--max-gb N` / `ATLAS_R2_MAX_GB`, contornável com `--force`), evitam `HEAD` redundante em objetos novos (`skipHead` em `publish-raw` e mapa de `m/` em `publish-r2`) e sinalizam órfãos em `raw/`.

Em 23/11/2026, a limpeza e compactação (`raw-prune --orphans --apply`: `25.604` objetos / `4.434,9 MiB`; `prune-releases --keep 4 --apply`: `353` objetos / `252,5 MiB`; recompressão gzip em `atlas-drafts`: `13,3 MiB -> 3,04 MiB`) reduziu o uso total de R2 para **1,077 GB (10,8% dos 10 GB)** (`atlas-public`: `1,074 GB` em `7.804` objetos; `atlas-drafts`: `3,04 MiB` em `1.099` objetos).

Cada `content:publish` grava objetos imutáveis novos e pode deixar releases antigos no bucket.
`npm run infra:prune-releases` mantém o ponteiro atual e os três releases anteriores distintos,
lendo o histórico de `content/content-pointer.json` no git. O padrão é simulação:

```bash
npm run infra:prune-releases
npm run infra:prune-releases -- --keep 4 --apply
```

O `--apply` apaga somente objetos de `c/` e `m/` que nenhum dos ponteiros retidos referencia;
`pointer.json`, `raw/` e `atlas-drafts` não entram. Reduzir para menos de quatro releases remove
a possibilidade de rollback para um release mais antigo, então a decisão é editorial. Em
06/11/2026 a primeira execução removeu **92 objetos / 19,9 MB** e deixou **30 objetos em `c/` e 3
em `m/`**; em 23/11/2026 removeu **353 objetos / 252,5 MB** e deixou **147 objetos em `c/` (60,1 MiB)**.

## Cloudflare Pages (host estático)

O build em `dist/atlas/browser` já contém `_headers`, `_redirects` e `404.html`, que são o
contrato nativo do Pages: cache dos assets, cabeçalhos de segurança, redirecionamentos e a
página de rota desconhecida. O conteúdo continua vindo do R2; o Pages serve o app e as mídias
locais.

O plano gratuito do Pages não cobra requisições nem banda e aceita até 20.000 arquivos e 25 MiB
por arquivo. Em 06/11/2026 o build tinha **1.242 arquivos, 133,7 MB** e o maior arquivo era
`marxismo/index.html` com **0,86 MB**, dentro dos limites.

O caminho normal é o CI: o job `deploy-pages` publica o artefato verificado quando a `master`
avança. Para publicar manualmente em uma emergência, disponibilize
`CLOUDFLARE_CACHE_ZONE_ID` e `CLOUDFLARE_CACHE_PURGE_TOKEN` no ambiente da sessão.
O script local também invalida o cache e verifica o rodapé ao publicar no projeto
`atlas-bellussi` na branch `master`.

```bash
npm run build
npm run infra:pages:check   # valida limites e mostra o comando
npm run infra:pages         # publica no projeto atlas-bellussi (atlas.bellussi.dev)
```

O projeto é Direct Upload, criado com:

```bash
npx wrangler pages project create atlas-bellussi --production-branch master
```

O Pages usa barra final nas rotas de diretório (`/fontes/`). O `scripts/seo.mjs` gera canonical
e sitemap nessa mesma forma para não duplicar a URL, usando
`https://atlas.bellussi.dev` como origem padrão. Para usar outro domínio, adicione o
domínio ao projeto no painel e defina `ATLAS_SITE_URL`; o `ATLAS_CDN_URL` continua apontando
para o Worker de conteúdo.

### Cache de HTML e bundles (#117)

Medido em 23/11/2026 com `curl -sI` no edge de produção (somente leitura):

- `/`, `/leitura/marxismo/`, `/mapa/` e `/grafos/` respondem `Cache-Control: public, max-age=0, must-revalidate`.
- `/styles-*.css` e `/chunk-*.js` respondem `Cache-Control: public, max-age=31536000, immutable`.
- `/leitura/marxismo` (sem barra) responde `308` para `/leitura/marxismo/`. É o comportamento do Pages para rotas de diretório; `_headers` não o altera.

Limitação das regras estáticas: o Pages aplica **todas** as regras que casam com o caminho e
une valores repetidos do mesmo header por vírgula. Um `/*` com `Cache-Control` de revalidação
somaria `max-age=0, must-revalidate` ao `immutable` dos bundles hasheados. Além disso, o
`_headers` aceita até 100 regras, um único `*` por caminho e não tem exclusão por padrão.

Alternativa não aplicada: `/*` com revalidação e, em cada regra de asset, `! Cache-Control`
(desanexa o header herdado) antes do próprio `Cache-Control`. Não foi aplicada porque o
comportamento de `!` na mesma ordem de regras não está documentado e não é modelado por
`scripts/preview.mjs`; validá-lo exige um deploy de preview. Se um dia for feita, a conferência
mínima é `curl -sI` em um bundle hasheado (deve manter só `immutable`) e em `/` (deve manter
`max-age=0`).

Como o edge já revalida o HTML, a causa dos chunks 404 em HTML antigo não está, pelo que foi
medido, no header de HTML do edge. Não há service worker no repositório. Próximo passo sugerido:
identificar o cliente ou cache intermediário que serve o HTML antigo nos casos da issue (com a
URL, a data e os headers da resposta) antes de mudar `_headers`. Caso seja necessário forçar
revalidação, a opção mais simples é uma regra de Cache Rule ou Transform Rule no painel da
Cloudflare que exclua assets por extensão, fora do repositório e com aprovação humana.

## Armazenamento dos deployments

Os HTMLs estáticos incluíam cópias dos objetos do grafo via TransferState.
O repositório agora limita cada objeto embutido a 16.000 caracteres em todas
as rotas. Objetos maiores são baixados do release fixado no R2, conferidos por
SHA-256 e reutilizados pelo cache do navegador e pela instância do repositório.
O conteúdo HTML e o prerender continuam disponíveis para indexação.

A medição local em 06/11/2026 passou de aproximadamente 460 MB para 86 MB no diretório público, cerca de 81% de redução. A página de pessoas passou de cerca de 15 MB para 176 KB. Os valores dependem do release de conteúdo.

A redução vale para novos builds. No Pages, cada deploy guarda o conjunto de arquivos enviado;
revisar a lista em **Deployments** e excluir versões antigas quando o uso crescer, preservando o
deploy atual e pelo menos um alvo de rollback. Conferir o total dos arquivos em
`dist/atlas/browser`, as rotas principais, a hidratação e os links antes de publicar.

## Capturas cruas no R2

As respostas JSON usadas para replay ficam em `raw/<sha256>.bin`. Em 06/11/2026 o bucket tinha
**16.058 objetos e 9,6 GB** (a maior parte em JSON sem compressão), perto do limite gratuito de
10 GB do R2. Após a migração gzip, o prefixo ficou em **1,58 GB**. Três medidas mantêm isso sob
controle:

1. **gzip**: `publish-raw` grava novos objetos com `Content-Encoding: gzip`; as capturas antigas
   podem ser recompactadas com `npm run ingest:compress-raw -- --apply`. A chave continua sendo o
   SHA-256 do JSON descomprimido; `fetch-raw` e o Worker continuam recebendo o corpo original.
2. **ciclo de vida de 90 dias**: a regra está em `scripts/infra/raw-lifecycle.json` e vale só para
   o prefixo `raw/`. Com um token de **Workers R2 Storage:Write**:

```bash
npx wrangler r2 bucket lifecycle set atlas-public --file scripts/infra/raw-lifecycle.json
```

O comando da API S3 (`npm run infra:raw-lifecycle -- --days 90 --apply`) só funciona se a chave
S3 também tiver permissão de lifecycle; hoje ela responde 403. A regra não apaga imediatamente
objetos recém-enviados: eles expiram 90 dias depois do upload.

3. **aposentadoria de capturas intermediárias (`retired.json`)**: capturas intermediárias de
   `scripts/ingestion/wiki-extract/raw/` substituídas por coleta mais recente da mesma tradição
   recebem um marcador `retired.json` e mantêm o `manifest.json` no Git para proveniência, deixando
   ativa apenas a captura mais recente de cada tradição. Tanto `listJsonResponses` quanto
   `verifyCaptures` ignoram capturas aposentadas.
4. **poda segura de órfãos (`--orphans`)**: `npm run infra:raw-prune -- --orphans` executa em
   dry-run por padrão e seleciona somente objetos `raw/<sha256>.bin` sem referência em manifestos
   ativos, preservando integralmente `npm run ingest:fetch-raw` e `npm run ingest:verify`. A
   operação destrutiva com `--apply` exige aprovação humana explícita. Para retenção manual por
   recorte temporal, `--keep N` e `--days N` continuam disponíveis com aviso quando houver objetos
   ativos fora do recorte.

O ciclo de vida não toca `pointer.json`, `c/` nem `m/`. O `atlas-drafts` nunca entra nesse bucket.

## Capturas do CI

No CI, a variável pública `ATLAS_RAW_BASE_URL` do GitHub aponta para o domínio público nativo do
bucket `atlas-public` (`https://pub-8c938ef778c64292a6ac1a79b25a9233.r2.dev`). Como o download dos
16 mil objetos `raw/<sha256>.bin` usa operações Classe B do R2 (10 milhões grátis/mês) com
concorrência limitada a `4` em `scripts/ingestion/fetch-raw.mjs`, as execuções de CI não consomem
a cota diária de 100 mil invocações/dia do plano gratuito de Workers, preservada exclusivamente para
o tráfego de leitores em `atlas-content-delivery`.

O Worker `atlas-raw-delivery` (`scripts/infra/raw-delivery*`,
`https://atlas-raw-delivery.atlas-bellussi.workers.dev`) permanece como espelho opcional caso seja
necessário rotear via Worker. O script `fetch-raw.mjs` segue conferindo o SHA-256 por objeto e
gravando o cache de forma atômica, e a aplicação continua usando a URL de conteúdo definida no
ponteiro `content/content-pointer.json`.

Os downloads parciais verificados ficam no cache do Actions (`actions/cache`) condicionados às
mudanças em `scripts/ingestion/`, `scripts/verify-ingestion.mjs` ou `.github/workflows/ci.yml`.
