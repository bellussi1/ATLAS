# ATLAS — Regras para agentes

## Missão e produto

Construir uma plataforma educacional pública, gratuita, interativa e rigorosa sobre história, política, economia e sociedade, com perspectiva mundial e brasileira. O conteúdo deve ajudar o público a compreender relações e contextos, sem apresentar opinião como fato.

## Contexto vivo e sistema de prompt

- Leia `docs/ACTIVE_CONTEXT.md` no início de cada sessão e atualize-o no fim (ou use `/handoff`). Ele registra branch, verificações, pendências e próxima ação; o relato detalhado vai para `docs/archive/<ano-mês>/` e o mapa está em `docs/README.md`.
- O mapa das camadas de instrução, skills, comandos e agentes está em `docs/agents/PROMPT-SYSTEM.md`.
- Não duplique regras deste arquivo nos documentos de camada; referencie.

## Stack e arquitetura

- Angular 21, standalone components, Angular Router e TypeScript strict.
- Usar Signals para estado local e os blocos de template `@if` e `@for`.
- SCSS é o estilo padrão dos componentes; Tailwind está configurado. Angular CDK pode ser adicionado quando resolver uma necessidade concreta de interação ou acessibilidade.
- Preservar a arquitetura e os componentes existentes. Não introduzir React, Next.js ou Fastify como framework base.
- Manter a aplicação static-first. O build Angular atual gera saída estática e faz prerender das rotas públicas; manter SSR/prerender apenas onde compatível com a natureza pública do conteúdo.
- Rotas atuais: `/`, `/leitura/:slug`, `/acervo`, `/acervo/entidades`, `/acervo/ideologias`, `/acervo/pessoas`, `/acervo/obras`, `/acervo/fontes`, `/acervo/paises`, `/acervo/estados`, `/acervo/cidades`, `/acervo/locais`, `/acervo/regimes`, `/acervo/partidos`, `/acervo/instituicoes`, `/acervo/acontecimentos`, `/acervo/conceitos`, `/acervo/lugares`, `/verbete/:slug` e `/grafos`. As antigas leituras top-level (`/marxismo`, `/liberalismo`, `/social-democracia`, `/anarquismo`) redirecionam para `/leitura/:slug`; as antigas rotas de catálogo (`/pessoas`, `/obras` etc.) redirecionam para `/acervo/<catálogo>`, com 301 no Cloudflare Pages (`public/_redirects`). Os pedidos de exploração e ampliação editorial ampliaram o escopo temporário em 01/11/2026. Parâmetros publicados são prerenderizados; `/conhecimento` e `/comparar` redirecionam para `/acervo`, e `/grafo` e `/rede` para `/grafos`; caminhos desconhecidos mostram "Página não encontrada" sem redirecionar. O grafo e os contratos globais permanecem em `content` e `src/app/core/content`; os contratos de dossiês pertencem a `features/ideologies/models`.
- `country` e `regime` têm perfis próprios com evidências; regime referencia países tipados e classifica com atribuição, edição e limites. Traduções de narrativas pt-BR/en são versionadas em `content/translations`, validadas por revisão/digest e incorporadas ao índice no build. Identificar revisão `assistant` como IA, sem alegar revisão humana; preservar fontes/afirmações e fallback de idioma. Interface e dossiês não foram integralmente traduzidos.
- O conteúdo compilado é publicado no Cloudflare R2 (bucket `atlas-public`, acesso público) por `npm run content:publish`, que envia objetos imutáveis `c/<sha256>.json` e `m/<sha256>.<ext>` e atualiza `content/content-pointer.json` (hashes, bytes, licenças; sem credenciais). `pointer.json` no bucket é o único objeto mutável. O build (`prebuild`) executa `content:fetch`, que baixa o release fixado no ponteiro para `generated/content-cache`, verificando tamanho e SHA-256. `ContentRepository` consome somente a URL base `DEFAULT_CONTENT_BASE_URL`, lendo `pointer.json` e depois os objetos por hash; o SSR lê o cache. Manifesto, hashes e TransferState preservam integridade e evitam downloads duplicados na hidratação. Credenciais ficam em `~/.atlas/r2.env` ou variáveis de ambiente, nunca no repositório, no bundle ou no log. `atlas-drafts` é privado e nunca é publicado. Schemas Zod em `src/app/core/content/models/content-schema.ts` validam IDs, slugs e referências.

## Desenvolvimento e verificações

Use Node.js 24 e npm 11, como documentado no `README.md`. Instale dependências com `npm install` quando necessário. Os comandos abaixo foram executados no Prompt 01; repita as verificações pertinentes após cada mudança:

| Comando             | Finalidade                                   |
| ------------------- | -------------------------------------------- |
| `npm start`         | Servidor local Angular                       |
| `npm run build`     | Build de produção e saída estática/prerender |
| `npm test`          | Testes unitários Vitest em execução única    |
| `npm run lint`      | ESLint em TypeScript e templates Angular     |
| `npm run typecheck` | Checagem TypeScript do app e dos testes      |

O Prompt 01 também executou `npm run watch`, `npm run ng -- version` e uma inicialização local de `npm start` (na porta 4300 porque a 4200 estava ocupada). O watch compilou e foi encerrado após a compilação inicial.

Execute as verificações relevantes ao escopo alterado e reporte o resultado observado; não afirme que um comando passou sem executá-lo. Para mudanças em rotas ou conteúdo, verifique também navegação, estados vazios e acessibilidade aplicável. Ao corrigir uma falha, repita a verificação que falhou.

## Padrão de testes e critérios de aceite

- Testes devem validar comportamento observável, rotas, conteúdo essencial, estados e interações; prefira testes acessíveis por nome/role e mantenha os testes em execução única no CI/local.
- Build, lint e typecheck devem passar para alterações que os afetem. Não adicione testes ou ferramentas sem necessidade; use a infraestrutura já configurada.
- Interfaces precisam funcionar com teclado, foco visível, semântica HTML, nomes acessíveis e contraste adequado. Verifique responsividade e mensagens de erro/vazio quando a interface mudar. Não declarar conformidade WCAG integral sem auditoria completa.
- Critérios de aceite devem ser verificáveis e específicos ao prompt. Revise o diff contra cada requisito obrigatório antes de concluir.

## Design e conteúdo

- Ao trabalhar no design da plataforma, inspecione as três imagens em `referencias` (modernismo suíço, atlas histórico editorial e arquivo digital experimental) e a análise das referências de gráfica popular brasileira em `.agents/skills/atlas-editorial-geometrico/references/referencias-2026-11.md`. Use-as como inspiração, sem replicar um dashboard genérico, tema escuro uniforme ou sequência repetitiva de cards.
- A direção artística aprovada em `atlas-editorial-geometrico` (v2, 19/11/2026: três registros leitura/mesa/cartaz, paleta de pigmentos, selo perfurado, retícula e geometria), com a mesa de pesquisa como referência, é **critério de aceite, não sugestão**: nenhuma tela, componente, página gerada ou conteúdo pode divergir dela. Antes de concluir uma mudança de UI, compare a composição com a referência aprovada; dashboards de números, cards iguais, símbolos genéricos e rótulos decorativos são rejeitados. Automação de dados herda o renderer e a composição aprovados; gerar mais páginas não autoriza um novo padrão visual.
- Afirmações históricas devem ter fontes confiáveis e contexto suficiente para o leitor conferir a evidência. Diferencie fato documentado, interpretação, hipótese e alegação controversa; não invente fonte, data, citação ou validação humana.
- Reproduza imagens, mapas e textos apenas quando os direitos permitirem o uso. Os arquivos em `referencias` são inspiração visual e não ativos autorizados para publicação.
- Registre fontes e licenças perto do conteúdo ou no mecanismo editorial definido pelo projeto.
- Todo texto ao leitor segue `docs/design/GUIA-DE-VOZ.md`: a prosa não fala do projeto nem de como foi produzida; atribuição, licença e estado de revisão ficam na área de fontes e no selo editorial.

## Revisão assistida por IA

- O responsável do projeto autorizou a revisão por IA quando a revisão humana não é viável. Registrar no item `review: { by: 'ai', model, stage, verdict, reviewedAt }` e na nota o marcador `[conferência de IA]`.
- Nunca declarar revisão humana, `ok` humano ou validação que não aconteceu. A publicação de conteúdo continua sendo decisão humana.
- A decisão de modelo e as metas de expansão ficam em `scripts/tradicao/model-choice.json` e nos documentos de pesquisa; a revisão de IA não muda o contrato editorial nem autoriza publicar sozinha.

## Integração e commits

- Cada prompt numerado exige alterações reais no código ou nos arquivos que ele especificar, além das verificações pertinentes; não pare em planejamento.
- Ao concluir cada prompt numerado, revise requisitos e diff, corrija problemas encontrados e crie um único commit local, atômico e limitado ao escopo daquele prompt. Não misture prompts diferentes e não faça push sem pedido explícito.
- Mensagens de commit seguem Conventional Commits: `tipo(escopo): resumo no imperativo, minúsculo e sem ponto final`. Exemplo: `feat(acervo): corrige tipos e classifica o escopo`. O hook `.husky/commit-msg` valida; merge, revert e fixup passam sem checagem.
- **Padronização obrigatória de changelog e GitHub Releases:** a página `/changelog` consome a API de GitHub Releases via `github-releases.parser.ts` (com fallback em `src/app/pages/changelog/changelog-data.ts`). Toda release publicada (`vX.Y.Z`) deve ter entrada curada (`curated: true`) em `changelog-data.ts` antes da tag e manter a GitHub Release no formato editorial padrão: título `vX.Y.Z — <Título editorial curto em português>`, parágrafo inicial de resumo (1–2 frases), seções `## <Categoria>` com itens `- **<Escopo>:** <Descrição ao leitor>` (opcionalmente com link de rota interno `([abrir](/rota))`) e linha final `**Full Changelog**`. Nunca deixar notas brutas automáticas (`## What's Changed` em inglês) em produção; o workflow `.github/workflows/release.yml` exporta automaticamente o formato padrão via `scripts/release/export-release-notes.mjs`.
- Preserve prompts, imagens e alterações locais. Não execute o próximo prompt automaticamente.
- Evite agentes concorrentes editando o mesmo arquivo. A configuração do repositório limita a um subagente simultâneo por padrão.
- Ao terminar, informe objetivamente os arquivos alterados, comandos executados, resultados e limitações reais.

## Direção visual específica do ATLAS

### Seleção de skills por tarefa

As skills são ferramentas especializadas, não um pacote obrigatório. Antes de começar, confira o catálogo disponível nesta sessão e carregue apenas as skills pertinentes ao escopo. A presença de um `SKILL.md` no computador não garante que a skill possa ser invocada nesta sessão; se não estiver no catálogo, trate-a como referência local, não como skill ativa. Não copie instruções globais para este arquivo nem crie versões duplicadas.

- **Identidade e decisões visuais do ATLAS:** `atlas-editorial-geometrico` é a referência artística primária. Consulte-a ao criar ou revisar UI do projeto; preserve a combinação de enciclopédia hipertextual, modernismo suíço, atlas histórico editorial, museografia digital experimental e gráfica popular brasileira. Tokens-alvo, matriz de substituição e ordem de migração do design system estão em `references/tokens.md` da skill.
- **Composição ou direção visual de telas/componentes:** use `frontend-design` quando a tarefa exigir decisões de composição, hierarquia e apresentação. Combine com a identidade ATLAS; não substitua nem redesenhe o design system existente sem necessidade concreta.
- **Exploração interativa ou prototipagem:** use `interaction-design` para definir e implementar interações; use `prototype` apenas quando estiver disponível no catálogo da sessão e a tarefa pedir exploração/prova de conceito. Para componentes de produto, preserve caminhos reais de conteúdo e navegação.
- **Oportunidades e implementação de motion:** use `find-animation-opportunities` para escolher momentos que ajudam orientação, seleção ou continuidade; use `animate` ao projetar/implementar movimento funcional. Selecione uma ou ambas conforme o trabalho, sem carregá-las por padrão em tarefas estáticas.
- **Tradição de ponta a ponta:** `atlas-pipeline-tradicao` orquestra os estágios 0 a 14 (registro em `content/traditions/<slug>.json`, descoberta por expansão e pontuação, captura, calibração de modelo, extração rica, consolidação, glossário e hovers, capítulos, imagens, verificação), com porta de saída e estado retomável por estágio: `npm run tradicao -- <slug> --stage N --dry-run`. A régua de cobertura é `npm run tradicao:coverage -- <slug>`; o piso vem de /marxismo e /liberalismo. Não publica: a publicação continua sendo decisão humana.
- **Implementação Angular:** use `angular-developer` quando criar ou alterar componentes, serviços, rotas ou padrões Angular. Siga a arquitetura standalone, Signals, templates e estilos já adotados no projeto.
- **Auditoria e refinamento:** use `improve-animations` para revisar motion existente e `impeccable` para auditoria/refinamento visual quando o escopo justificar. A auditoria complementa a implementação; não encerre uma tarefa de implementação autorizada apenas com recomendações.

Ao desenvolver componentes, priorize interatividade real, continuidade entre conteúdos, motion contextual, navegação por teclado, suporte mobile e respeito a `prefers-reduced-motion`. Escolha a combinação mínima de skills que cubra a tarefa; não é necessário carregá-las simultaneamente.

Partir do briefing deste projeto e de suas referências visuais. Não transportar composições, paletas ou padrões de outros projetos do usuário nem copiar peças de terceiros usadas como referência. Preservar funcionalidades, arquitetura, acessibilidade e integridade editorial ao reconstruir a apresentação. Não alegar remoção de memória do modelo ou de histórico de chats.

A skill própria `atlas-editorial-geometrico`, versionada em `.agents/skills/atlas-editorial-geometrico`, orienta a identidade aprovada do ATLAS. Ela complementa as skills gerais, preserva a mesa de pesquisa e define registros, paleta, tipografia, materiais, motivos geométricos e o checklist de aceite de UI. A versão anterior está em `docs/archive/2026-11/skill-editorial-geometrico-v1.md`.

## Padrão V4 de páginas

Consultar `docs/design/PAGE_STANDARD.md` para páginas de ideologias e tradições. A implementação contínua está em `/leitura/marxismo`; o hub foi removido no escopo temporário de três páginas. O contrato Zod fica em `src/app/features/ideologies/models/ideology-page.schema.ts` e os snapshots em `content/ideologies` e `content/graph`. Exemplos não publicados não devem entrar no prerender.

Novas ideologias seguem a skill `atlas-create-ideology` (`.claude/skills/atlas-create-ideology/SKILL.md`): pesquisa e dados tipados sobre o contrato de 12 capítulos, rascunho via `ideologyDraft()`, sem nova página Angular, sem copiar componentes por ideologia e sem publicar antes de aprovação.

Leituras contínuas de pessoa, acontecimento, instituição, período ou conceito — como Governo Vargas, Golpe de 1964 ou Ditadura militar — seguem `atlas-create-reading` (`.claude/skills/atlas-create-reading/SKILL.md`): decidir entre leitura e verbete, adaptar os 12 capítulos ao tipo, exigir fontes acadêmicas e caso brasileiro, e declarar até cinco conexões curadas em `ideologyReadings[].connections`. O verbete continua sendo a unidade para o que não sustenta contexto próprio.

## Governança arquitetural obrigatória

Consultar `docs/architecture/ARCHITECTURE.md` antes de criar ou mover código.

- Organização feature-first: `features/ideologies` e `features/exploration` possuem seus componentes, contratos, dados e utilitários. Só criar outros domínios/pastas quando houver responsabilidade real.
- `core/content` concentra infraestrutura global: modelos Zod, repositório do grafo, consultas puras, contratos editoriais e licenças. `IdeologyRepository`, o contrato de dossiês e o registro de snapshots publicados pertencem à feature de ideologias.
- `core` não depende de `shared`, features, páginas ou layouts. `shared` não depende de features, páginas ou layouts. Features não importam implementações de outras features; promover uma API compartilhada requer justificar a reutilização.
- Usar aliases de `tsconfig.json` para imports entre responsabilidades; imports locais podem continuar relativos. Não criar barrels indiscriminadamente. Não introduzir ciclos, inclusive por imports lazy.
- Cada componente tem diretório próprio e arquivos `nome.component.ts`, `nome.component.html` e, quando houver estilos locais, `nome.component.scss`. Não criar SCSS ou testes vazios. Diretivas usam `nome.directive.ts`; serviços usam `nome.service.ts`. Testes reais ficam ao lado do código (`*.spec.ts`).
- Separar diretivas de abertura de diálogos dos componentes visuais; modelos e serviços de conteúdo não importam componentes. Funções de consulta/licença não ficam em arquivos de componentes.
- `layouts/app-shell` contém o shell; `pages/home` contém a página global. Rotas públicas são compostas em `app.routes.ts`; as rotas de ideologias ficam na feature e mantêm `loadComponent`.
- Novas tradições reutilizam `IdeologyPageComponent`, `IdeologyBlockComponent` e/ou `IdeologyAtlasComponent`, com configurações e snapshots próprios. Não copiar árvores de componentes por ideologia. Um componente específico de um debate documentado pode permanecer específico, sem virar outro mecanismo de página.
- Scripts Wikimedia compartilham configuração, cliente e normalização em `scripts/ingestion/wikimedia`. A UI lê metadados e licenças do release publicado no R2 e não consulta APIs Wikimedia; imagens licenciadas podem ser servidas pelos servidores de imagem do Wikimedia (`--media remote`).
- `npm run lint` inclui a regra ESLint local `architecture/boundaries` e seus testes. Mudanças de arquitetura precisam manter limites e ausência de ciclos, além de typecheck, testes, build, E2E e links pertinentes.
