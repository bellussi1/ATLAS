# Métricas e popularidade

Status: ativo em produção
Última verificação: 18/11/2026

O site mede audiência sem backend e sem cookies. A ordem de leituras e itinerários vem de um snapshot de 30 dias versionado em `content/metrics/popularity.json`.

## Peças

| Peça                     | Papel                                           | Custo                           |
| ------------------------ | ----------------------------------------------- | ------------------------------- |
| Cloudflare Web Analytics | page views, referrers, Core Web Vitals          | gratuito                        |
| GitHub Actions           | coleta diária e PR semanal                      | gratuito em repositório público |
| `uptime.yml`             | site, 404 real, `health.json` e `pointer.json`  | gratuito                        |

## Configuração

Credenciais configuradas no código, na Cloudflare e no GitHub (`bellussi1/ATLAS`):

- **Cloudflare Web Analytics:** site `atlas.bellussi.dev` (migrado de `atlas-bellussi.pages.dev`, `site_tag` `94fa753bc9574661ac5d72a80e654732`), vinculado ao projeto Pages `atlas-bellussi`, com `CLOUDFLARE_ANALYTICS_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` cadastrados como variáveis no GitHub e em `~/.atlas/r2.env`.
- **Cloudflare GraphQL Analytics:** token de conta `atlas-analytics-read` (`Account Analytics Read`) criado e cadastrado no segredo `CLOUDFLARE_ANALYTICS_API_TOKEN` do GitHub e em `~/.atlas/r2.env`.

Não há pendências manuais de credenciais. No build do CI (`ci.yml`), `CLOUDFLARE_ANALYTICS_TOKEN` entra em `analytics-config.js`; a coleta já está ativa em produção em `https://atlas.bellussi.dev` (validada em `/analytics-config.js` e `/health.json`). Em desenvolvimento local sem essas variáveis, nada é carregado.

## Como funciona

1. A navegação é medida via Cloudflare Web Analytics (cookieless).
2. `scripts/metrics/sync.mjs` consulta a API GraphQL da Cloudflare (aceitando `~/.atlas/r2.env` localmente) e grava `content/metrics/popularity.json` e `content/metrics/history/AAAA-MM.json`.
3. O workflow diário (`.github/workflows/metrics.yml`) salva um artefato. Toda segunda-feira (`0 6 * * 1`), abre um PR com o snapshot para `develop`.
4. O build lê o JSON e ordena antes do prerender. Sem dados, mantém a ordem editorial.
5. O ranking usa 30 dias, mínimo de 20 visitantes, prior editorial e uma vaga de curadoria na home.

## Privacidade e testes próprios

- sem cookies, sem perfil entre sites e sem texto de página nos eventos;
- a Cloudflare processa o IP para contar; o ATLAS não guarda IP;
- retenção agregada de até 12 meses;
- a página `/privacidade` explica a medição e como bloquear.

## Limites conhecidos

- O dashboard da Cloudflare mostra 30 dias; o histórico depende do snapshot.
- GitHub Actions agenda em melhor esforço; atraso não é falha do site.
- Ad blockers reduzem os números; trate como direção, não censo.
