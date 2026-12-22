# ATLAS — Regras para agentes

## Missão e contexto vivo

Construir plataforma educacional pública, gratuita, interativa e rigorosa sobre história, política, economia e sociedade (mundial e brasileira), distinguindo fato, interpretação, hipótese e controvérsia, sem opinião apresentada como fato.

- Para métricas do release publicado, ler [`generated/release-summary.json`](generated/release-summary.json) antes de abrir arquivos grandes.
- Em tarefas de desenvolvimento, ler [`docs/ACTIVE_CONTEXT.md`](docs/ACTIVE_CONTEXT.md) (≤ 3 KB, estado e não histórico) no início e atualizar no fim; relatos extensos vão para `docs/archive/<ano-mês>/`.
- **Obsidian:** toda entrega (código, conteúdo, infra, release ou decisão) também é registrada em `~/Documents/Obsidian Vault/Projetos/ATLAS/` (`Histórico, Releases e Pendências.md` e, conforme o assunto, `00 - ATLAS (Index).md`, `Acervo, Grafo e Pipeline Editorial.md` ou `Arquitetura e Infraestrutura.md`), com data e hashes dos commits.
- **Handoff por fase:** em tarefas longas com troca de fase (ex.: pesquisa/extração → redação → UI/QA), gravar handoff curto (objetivo, decisões verificadas e caminhos exatos) e abrir nova sessão em vez de compactar no meio do trabalho.
- Mapa de camadas: [`docs/agents/PROMPT-SYSTEM.md`](docs/agents/PROMPT-SYSTEM.md) · Detalhes completos: [`docs/agents/REGRAS-DETALHADAS.md`](docs/agents/REGRAS-DETALHADAS.md).

## Stack, dados e segredos

- **Angular 21**, standalone components, Signals, `@if`/`@for`, SCSS (Tailwind configurado) e saída static-first com prerender público. Nunca introduzir React, Next.js ou Fastify.
- **Conteúdo e R2:** Zod em `src/app/core/content/models/content-schema.ts`; `content:publish` publica objetos imutáveis `c/<sha256>.json` e `m/<sha256>.<ext>` no bucket público `atlas-public` (`pointer.json` único mutável); `prebuild` (`content:fetch`) baixa para `generated/content-cache` validando SHA-256; `atlas-drafts` é privado. Credenciais ficam só em `~/.atlas/r2.env` ou env vars, nunca no repositório, bundle ou logs.
- **Conteúdo sempre do R2:** imagens, dados, JSONs, textos e conexões que o app consome vêm do release público; não importar JSON editorial no bundle nem pôr conteúdo em `public/`.
- **Chamadas pagas de IA:** só com aprovação humana e teto de gasto, com `--dry-run` antes. Downloads da Wikimedia: um processo por vez, com `WIKIMEDIA_CONTACT` (o gargalo é o 429).
- **Traducao e Wikimedia:** traduções PT-BR/EN em `content/translations` (fallback `pt-BR`); scripts Wikimedia compartilham `scripts/ingestion/wikimedia` e a UI lê apenas metadados do release R2.

## Desenvolvimento e verificações

Use Node.js 24 e npm 11; rode as checagens pertinentes após mudanças e reporte resultados reais:

| Comando                                                          | Finalidade                                                                        |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `npm start`                                                      | `ng serve`                                                                        |
| `npm run build`                                                  | Build de produção, prerender e `scripts/security-headers.mjs`                     |
| `npm test`                                                       | Vitest; um spec: `npm test -- --include src/caminho/arquivo.spec.ts`              |
| `npm run test:e2e`                                               | Playwright (`e2e/`); um arquivo: `-- e2e/pages.spec.ts`                           |
| `npm run test:content` / `test:ingestion`                        | `node --test` do build de conteúdo / ingestão Wikimedia                           |
| `npm run lint`                                                   | ESLint + `architecture/boundaries` + Prettier check (rode `npm run format` antes) |
| `npm run typecheck`                                              | `ngc` do app e `tsc` dos specs                                                    |
| `npm run check:links` / `preview`                                | Links / servir o build                                                            |
| `npm run ingest:marxism` / `ingest:liberalism` / `ingest:verify` | Snapshots Wikimedia                                                               |
| `npm run editorial:apply`                                        | Aplicar edição editorial ao conteúdo                                              |

`start`, `build`, `test`, `lint`, `typecheck` e `watch` rodam `content:build` antes (hooks `pre*`); fora deles, rode-o após editar `content`.

- **Aceite e a11y:** testes acessíveis e sem execução contínua; funcionamento por teclado, foco visível, semântica HTML, contraste e estados vazios/erro (sem declarar WCAG integral sem auditoria completa).

## Design, conteúdo e revisão por IA

- **Critério de aceite UI (v2):** seguir integralmente `.agents/skills/atlas-editorial-geometrico/SKILL.md` (três registros leitura/mesa/cartaz, selos perfurados, carimbos, linguagem de jornal/editorial, geometria, brasilidade e referência afro-brasileira, retícula e cores vivas de pigmentos); rejeitar dashboards genéricos, tema escuro uniforme e cards repetitivos. Referências visuais ficam em `.agents/skills/atlas-editorial-geometrico/references/` (`telas-aprovadas/` e `feira-afro/`, que não são ativos publicáveis).
- **Verificação visual:** após alterar UI, inspecionar a captura renderizada comparada a `telas-aprovadas/` antes de declarar pronto.
- **Motion:** todo elemento interativo ou seção, novo ou revisado, responde a hover, clique, mudança de estado e scroll (tokens `--motion-*`/`--ease-out`, `atlas-press`, `appReveal`), dentro dos limites do §10 do `PAGE_STANDARD.md`, inclusive `prefers-reduced-motion`.
- **Rolagem horizontal:** nunca scroll nu; usar `app-card-carousel` (setas, progresso, arraste, teclado e detalhes expansíveis).
- **Voz e fontes:** seguir [`docs/design/GUIA-DE-VOZ.md`](docs/design/GUIA-DE-VOZ.md) (prosa não fala do projeto; atribuição, licença e fontes confiáveis no selo/área de fontes; jamais inventar fonte, data ou citação).
- **Revisão por IA:** autorizada quando a humana não for viável (`review: { by: 'ai', model, stage, verdict, reviewedAt }` + `[conferência de IA]`); nunca alegar revisão/`ok` humano; publicação é decisão humana.

## Padrão V4, skills e arquitetura

- Consultar [`docs/design/PAGE_STANDARD.md`](docs/design/PAGE_STANDARD.md) e [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md) antes de criar/mover código; reutilizar `IdeologyPageComponent` / `IdeologyBlockComponent` / `IdeologyAtlasComponent`.
- **Skills sob demanda:** carregar somente as pertinentes pelo índice em [`docs/agents/PROMPT-SYSTEM.md`](docs/agents/PROMPT-SYSTEM.md).
- **Limites arquiteturais (`architecture/boundaries`):** `core` não depende de `shared`/features/pages/layouts; `shared` não depende de features/pages/layouts; features não importam entre si; sem ciclos ou barrels indiscriminados; componente com diretório próprio (`*.component.{ts,html,scss}`), testes `*.spec.ts` ao lado e sem arquivos vazios.

## Commits, releases e travas

- Commits atômicos por escopo no formato Conventional Commits (`tipo(escopo): resumo minúsculo sem ponto final`, validado por `.husky/commit-msg`).
- Nunca rodar `content:publish`, `npm run release --apply` ou `git push` sem aprovação humana explícita.
- **Changelog e GitHub Releases:** toda release `vX.Y.Z` exige entrada `curated: true` em `src/app/pages/changelog/changelog-data.ts` antes da tag e notas no padrão exportado por `scripts/release/export-release-notes.mjs` (detalhes em [`docs/operations/PRODUCAO.md`](docs/operations/PRODUCAO.md)).
