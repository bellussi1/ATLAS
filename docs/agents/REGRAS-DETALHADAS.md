# ATLAS — Referência detalhada de regras para agentes

Arquivo complementar ao [`../../AGENTS.md`](../../AGENTS.md) com detalhes de rotas, pipeline R2, direção visual e governança arquitetural, carregado sob demanda para manter o contexto inicial enxuto.

## Stack, rotas e carregamento R2

- Angular 21 (standalone components, Signals, `@if`/`@for`, SCSS/Tailwind, Angular CDK quando resolver interação ou acessibilidade concreta) e saída static-first com prerender das rotas públicas.
- Rotas atuais: `/`, `/leituras`, `/leitura/:slug`, `/itinerarios`, `/acervo`, `/acervo/entidades`, `/acervo/ideologias`, `/acervo/pessoas`, `/acervo/obras`, `/acervo/fontes`, `/acervo/paises`, `/acervo/estados`, `/acervo/cidades`, `/acervo/locais`, `/acervo/regimes`, `/acervo/partidos`, `/acervo/instituicoes`, `/acervo/acontecimentos`, `/acervo/conceitos`, `/acervo/lugares`, `/verbete/:slug`, `/grafos`, `/mapa` e páginas institucionais. Rotas legadas (`/marxismo`, `/liberalismo`, `/social-democracia`, `/anarquismo`, `/pessoas`, `/obras`, `/conhecimento`, `/comparar`, `/grafo`, `/rede`) redirecionam via 301 em `public/_redirects`; desconhecidas exibem "Página não encontrada" sem redirecionar.
- `country` e `regime` têm perfis próprios com evidências, atribuição e limites. Traduções PT-BR/EN ficam em `content/translations`, validadas por revisão/digest e incorporadas no build com fallback para `pt-BR`.
- Publicação de conteúdo: `npm run content:publish` envia objetos imutáveis `c/<sha256>.json` e `m/<sha256>.<ext>` para `atlas-public` (R2) e atualiza `pointer.json` e `content/content-pointer.json`. O `prebuild` (`content:fetch`) baixa para `generated/content-cache` validando tamanho e SHA-256. `ContentRepository` lê `DEFAULT_CONTENT_BASE_URL` e TransferState preserva hidratação sem downloads duplicados. `atlas-drafts` é privado. Schemas Zod em `src/app/core/content/models/content-schema.ts`.

## Qualidade, testes e aceite

- Testes (Vitest `--run` e E2E) devem validar comportamento observável, rotas, estados e interações com seletores acessíveis por nome/role.
- Interfaces precisam operar por teclado, foco visível, semântica HTML, contraste adequado, responsividade e estados vazios/erro. Não declarar conformidade WCAG integral sem auditoria completa.
- Revise o diff contra cada critério de aceite antes de concluir.

## Design, referências e seleção de skills

- **Direção visual aprovada:** seguir `.agents/skills/atlas-editorial-geometrico/SKILL.md` (v2: registros leitura/mesa/cartaz, selos perfurados, carimbos, jornais/editorial, geometria, brasilidade e referência afro-brasileira, retícula e cores vivas). Rejeitar dashboards genéricos, tema escuro uniforme, cards repetitivos e rótulos decorativos.
- **Referências visuais atuais:**
  - `.agents/skills/atlas-editorial-geometrico/references/telas-aprovadas/` — capturas atuais de produção por registro (Cartaz, Leitura e Mesa).
  - `.agents/skills/atlas-editorial-geometrico/references/referencias-2026-11.md` e `references/feira-afro/` (local, fora do git) — inspiração de gráfica popular brasileira, nunca ativos publicáveis.
- Antes de concluir mudanças de UI, inspecionar a captura renderizada comparada a `telas-aprovadas/` (em mudanças relevantes, em sessão limpa ou subagente separado para evitar viés de auto-revisão).
- **Seleção mínima de skills:** confira o índice em [`PROMPT-SYSTEM.md`](PROMPT-SYSTEM.md) e carregue apenas o que o escopo pedir (`atlas-editorial-geometrico` para visual, `angular-developer` para código Angular, `atlas-pipeline-tradicao` / `atlas-create-ideology` / `atlas-create-reading` para acervo e leituras, `atlas-linkedin-build-in-public` para série social, `unslop-ui` para enxugar UI/copy).

## Padrão V4 e governança arquitetural

- Contratos de dossiês em `src/app/features/ideologies/models/ideology-page.schema.ts` e snapshots em `content/ideologies` e `content/graph` (ver `docs/design/PAGE_STANDARD.md`); conteúdos não publicados ficam fora do prerender.
- Organização feature-first (`docs/architecture/ARCHITECTURE.md`): `core/content` concentra modelos Zod, repositório do grafo e licenças; `IdeologyRepository` e dossiês ficam em `features/ideologies`.
- Respeitar `architecture/boundaries` (verificado por `npm run lint`): sem dependências invertidas entre `core`/`shared`/features/pages/layouts, sem imports cruzados entre features, sem ciclos e sem barrels indiscriminados.
- Convenções de arquivo: cada componente em diretório próprio (`nome.component.{ts,html,scss}`), diretivas `nome.directive.ts`, serviços `nome.service.ts`, testes `*.spec.ts` ao lado, sem arquivos vazios. Manter diretivas de abertura de diálogos e funções puras fora dos componentes visuais.
- Novas tradições reutilizam `IdeologyPageComponent`, `IdeologyBlockComponent` e `IdeologyAtlasComponent` sem duplicar árvores de componentes por tema.
- Scripts Wikimedia compartilham cliente e normalização em `scripts/ingestion/wikimedia`; a UI consome apenas metadados do release R2 (`--media remote` para miniaturas licenciadas).
