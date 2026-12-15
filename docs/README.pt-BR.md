<p align="center">
  <img src="../public/brand/atlas-logo.svg" alt="ATLAS" width="360" />
</p>

<h3 align="center">Uma enciclopédia visual para explorar ideias e compreender suas conexões.</h3>

<p align="center">
  História, política, economia e sociedade como uma rede navegável de pessoas, obras, conceitos e acontecimentos, sempre com a fonte por perto.
</p>

<p align="center">
  <img alt="Angular 21" src="https://img.shields.io/badge/Angular-21-b81d16?style=flat-square&logo=angular&logoColor=white" />
  <img alt="TypeScript strict" src="https://img.shields.io/badge/TypeScript-strict-141211?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Static first" src="https://img.shields.io/badge/static--first-prerender-eec35a?style=flat-square" />
  <img alt="Zod" src="https://img.shields.io/badge/conte%C3%BAdo-validado%20com%20Zod-363a5f?style=flat-square" />
  <img alt="Wikimedia" src="https://img.shields.io/badge/dados-Wikipedia%20%C2%B7%20Wikidata%20%C2%B7%20Commons-7fbdb5?style=flat-square" />
  <img alt="Playwright + axe" src="https://img.shields.io/badge/testes-Vitest%20%C2%B7%20Playwright%20%C2%B7%20axe-eab0c2?style=flat-square" />
  <img alt="Código MIT" src="https://img.shields.io/badge/c%C3%B3digo-MIT-363a5f?style=flat-square" />
  <img alt="Conteúdo CC BY-SA 4.0" src="https://img.shields.io/badge/conte%C3%BAdo-CC%20BY--SA%204.0-7fbdb5?style=flat-square" />
</p>

<p align="center">
  <a href="https://atlas.bellussi.dev">atlas.bellussi.dev</a> ·
  <a href="../README.md">English</a>
</p>

<p align="center">
  <a href="https://atlas.bellussi.dev"><img src="readme/atlas-banner.webp?v=1" alt="ATLAS — Tudo se liga: História, política, economia e sociedade como rede navegável, com fontes em cada afirmação." width="100%" /></a>
</p>

<p align="center">
  <a href="https://atlas.bellussi.dev"><img src="readme/atlas-demo-mobile.webp" alt="Demonstração animada do ATLAS: Início, Mapa-múndi, Grafo do acervo e Leitura" width="50%" /></a>
  <br />
  <sub>Navegação em produção: Início → Mapa-múndi → Grafo → Leitura.</sub>
</p>

---

## Estado do projeto

ATLAS está em construção. Nem todo o acervo foi revisado:

- Parte do conteúdo tem **revisão de IA**, ainda sem revisão humana. Essa condição aparece no próprio site.
- Lacunas e pendências são marcadas como tais, não preenchidas com texto genérico.
- A cobertura varia entre as tradições e as entidades.

Erros, fontes faltando e sugestões são bem-vindos (veja [Contribuir](#contribuir)).

## O que é

O ATLAS é uma enciclopédia visual, gratuita e de código aberto para estudantes, professores e leitores independentes que querem explorar história, política, economia e sociedade em português. Leituras guiadas, mapas históricos e um grafo interativo ajudam a investigar como pessoas, ideias, obras e acontecimentos se conectam. As referências aparecem junto das afirmações, com distinção entre fatos documentados, teses de autores, interpretações e controvérsias. Assim, o leitor pode comparar perspectivas e verificar as evidências por conta própria.

O ATLAS não organiza o conhecimento em artigos isolados. Cada grande tema é uma leitura contínua, e as palavras, retratos, linhas do tempo e grafos abrem novos caminhos sem tirar você do contexto.

|                                     |                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Leituras contínuas**              | Textos longos por tradição, em capítulos, com índice e fontes ao lado de cada afirmação.                                     |
| **Acervo de verbetes**              | Pessoas, obras, conceitos, acontecimentos, países, regimes, partidos, instituições e lugares, cada um com página permanente. |
| **Rede de conhecimento**            | Entidades com IDs estáveis e relações tipadas, reaproveitadas em todas as telas.                                             |
| **Contexto por demanda**            | Termos e nós abrem fichas com fontes por hover, foco, toque ou clique.                                                       |
| **Tipo de afirmação à vista**       | Fato documentado, interpretação, controvérsia ou lacuna, sempre marcados.                                                    |
| **Interface bilíngue (PT-BR / EN)** | Seletor de idioma no cabeçalho preservando a rota; conteúdo editorial em português.                                          |

<p align="center">
  <a href="https://atlas.bellussi.dev"><img src="readme/atlas-demo.webp?v=2" alt="Demonstração animada do ATLAS v0.9.0: Início, Mapa-múndi, Grafo do acervo e Leitura" width="50%" /></a>
  <br />
  <sub>Navegação em produção: Início → Mapa-múndi → Grafo → Leitura.</sub>
</p>

## O conteúdo, em números

Medição do release `v0.24.0` em 01/12/2026 ([changelog](https://atlas.bellussi.dev/changelog)):

|                                                |                                                                                        |
| ---------------------------------------------- | -------------------------------------------------------------------------------------- |
| **1.510** entidades                            | pessoas, obras, conceitos, acontecimentos, instituições, partidos, lugares, ideologias |
| **13.350** afirmações                          | todas com citação                                                                      |
| **2.016** fontes                               |                                                                                        |
| **4.339** relações tipadas                     | `4.196` com evidência                                                                  |
| **186** leituras listadas, **110** itinerários | em `26` coleções                                                                       |

## Rotas

| Rota                                 | Conteúdo                                                                                                                                                                                                                      |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                  | Página inicial: busca universal, entrada para as leituras, mapa, grafo e itinerários                                                                                                                                          |
| `/leituras`                          | Catálogo de leituras contínuas por tradição e tema                                                                                                                                                                            |
| `/leitura/:slug`                     | Leituras contínuas em capítulos (`/marxismo`, `/liberalismo`, `/social-democracia`, `/anarquismo`, `/nazismo`, `/stalinismo` e `/trabalhismo` redirecionam)                                                                   |
| `/itinerarios` e `/itinerario/:slug` | Percursos guiados ligando leituras, verbetes e nós do grafo                                                                                                                                                                   |
| `/acervo`                            | Busca no acervo, com filtros que ficam na URL                                                                                                                                                                                 |
| `/acervo/<catálogo>`                 | Catálogos por tipo: entidades, ideologias, pessoas, obras, conceitos, países, estados, cidades, locais, regimes, partidos, instituições, acontecimentos, lugares e fontes. As antigas rotas de catálogo respondem 301 para cá |
| `/grafos`                            | Rede de ligações em tela cheia (`/grafo` e `/rede` redirecionam para cá)                                                                                                                                                      |
| `/mapa`                              | Mapa-múndi histórico com linha do tempo de 1750 a 2026 (`/mapa-mundi` redireciona para cá)                                                                                                                                    |
| `/verbete/:slug`                     | Página permanente de uma entidade, com contexto, fontes e conexões                                                                                                                                                            |
| `/changelog`                         | Histórico público de versões e novidades do ATLAS                                                                                                                                                                             |

`/conhecimento` e `/comparar` redirecionam para `/acervo`. Caminhos desconhecidos mostram "Página não encontrada", sem redirecionar.

As rotas publicadas são prerenderizadas no build. Leituras e verbetes não publicados não entram no prerender.

## Começar

Requer **Node.js 24.15.0 ou superior na linha 24.x** e **npm 11** (e opcionalmente `uv`, **Ollama** e GPU CUDA para o pipeline local de fontes públicas e RAG).

**1 comando para preparar tudo (dependências, cache/build de conteúdo, ambiente Python/GPU e diagnóstico de modelos locais e credenciais):**

```bash
npm run setup
npm start
```

Abra `http://localhost:4200`. Para apenas inspecionar o ambiente sem alterar arquivos, use `npm run setup:check`.

| Comando                                     | Uso                                                                                                                                                |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run setup`                             | Prepara o ambiente completo em 1 comando (`node_modules`, cache R2, `content:build`, `experiments/rag/.venv` e diagnóstico de modelos/credenciais) |
| `npm run setup:check`                       | Diagnostica Node, conteúdo, GPU, modelos Ollama/HuggingFace e credenciais R2 sem alterar nada                                                      |
| `npm start` (ou `npm run dev`)              | Compila o conteúdo e sobe o servidor local (`ng serve`)                                                                                            |
| `npm run build`                             | Build de produção, prerender e cabeçalhos de segurança                                                                                             |
| `npm run preview`                           | Serve a saída estática em `127.0.0.1:4305`                                                                                                         |
| `npm run publish:check`                     | Compila e simula a publicação no R2 e no Cloudflare Pages (`--dry-run`, sem alterar produção)                                                      |
| `npm run content:publish`                   | Compila e publica o conteúdo no Cloudflare R2 em 1 comando                                                                                         |
| `npm test`                                  | Testes unitários (Vitest)                                                                                                                          |
| `npm run test:e2e`                          | Jornadas no navegador, acessibilidade (axe) e estabilidade de layout (Playwright)                                                                  |
| `npm run test:content`                      | Testes dos scripts de conteúdo e setup                                                                                                             |
| `npm run test:ingestion`                    | Testes da ingestão Wikimedia                                                                                                                       |
| `npm run lint`                              | ESLint, limites arquiteturais e Prettier                                                                                                           |
| `npm run typecheck`                         | TypeScript da aplicação e dos testes                                                                                                               |
| `npm run check:links`                       | Verifica links da saída estática                                                                                                                   |
| `npm run verify`                            | Pipeline completo: auditoria, lint, testes, ingestão, build, links e E2E                                                                           |
| `npm run content:build`                     | Compila `content` nos artefatos que o app carrega                                                                                                  |
| `npm run rag:models`                        | Lista modelos locais configurados (Ollama + HuggingFace GPU)                                                                                       |
| `npm run rag:ingest -- --topic trabalhismo` | Limpa, extrai afirmações com citação literal verificada e embebeda fontes públicas localmente                                                      |
| `npm run rag:mine`                          | Minera filas humanas do acervo localmente (`bge-m3` + `bge-reranker-v2-m3`)                                                                        |
| `npm run rag:eval`                          | Verifica os gates de regressão da suíte experimental RAG                                                                                           |

`start`, `build`, `test`, `lint` e `typecheck` executam `content:build` antes. Depois de editar `content` com o servidor aberto, reinicie `npm start`.

## Como funciona

```mermaid
flowchart TB
  subgraph ingest["1 · Ingestão (reproduzível, nunca publica)"]
    direction LR
    WM["Wikipedia · Wikidata · Commons"] -->|"ingest:* · wiki:extract"| SN["Snapshots versionados<br/>raw/ no R2"]
    FC["Firecrawl<br/>sites permitidos"] -->|"firecrawl:extract"| SN
    SN --> TP["Pipeline de tradições<br/>npm run tradicao · estágios com portas"]
    SN --> RAG["RAG local · Ollama<br/>bge-m3 + reranker"]
  end

  subgraph review["2 · Rascunhos e Revisão"]
    direction LR
    TP --> DR[("atlas-drafts<br/>bucket privado")]
    RAG -->|"relações · afirmações · lacunas"| DR
    DR --> HR{"Revisão<br/>humana ou IA rotulada"}
    HR -->|"aprovado"| CT["content/<br/>JSON + traduções"]
    ED["Curadoria editorial"] --> CT
  end

  subgraph build["3 · Validação e Compilação"]
    direction LR
    CT --> ZV{"Zod + invariantes<br/>IDs, refs, licenças"}
    ZV -->|"content:build · cache SHA-256"| GA["Artefatos compilados<br/>manifesto, busca, grafo, pacotes de leitura"]
    GA -.->|"content:links"| CT
  end

  subgraph publish["4 · Publicação (decisão humana)"]
    direction LR
    GA -->|"content:publish"| R2[("atlas-public R2<br/>c/&lt;sha256&gt; · m/&lt;sha256&gt;")]
    R2 --- PT["pointer.json<br/>único objeto mutável"]
    R2 --> WK["Worker de conteúdo<br/>CDN à frente do R2"]
  end

  subgraph deliver["5 · Build Estático e Entrega"]
    direction LR
    WK -->|"prebuild: content:fetch"| CC["Cache local<br/>tamanho + SHA-256 conferidos"]
    CC --> NG["Build Angular 21<br/>prerender + cabeçalhos + SEO"]
    NG -->|"CI na master · deploy-pages"| CP["Cloudflare Pages<br/>atlas.bellussi.dev"]
  end
```

- O conteúdo compilado é publicado no R2 como objetos imutáveis (`c/<sha256>.json`, `m/<sha256>.<ext>`), incluindo pacotes autocontidos por leitura (`readingPackages`) e as imagens Wikimedia espelhadas. Só `pointer.json` é mutável.
- `content/content-pointer.json` fixa a versão publicada. O build (`content:fetch`) a baixa, verificando tamanho e SHA-256.
- O app lê o ponteiro e os objetos por hash, com integridade preservada na hidratação. Não há API em tempo de leitura.
- Publicar (`npm run content:publish`) exige credenciais do R2 fora do repositório. Quem só lê ou contribui com código não precisa delas.

## Estrutura

```
src/app/
  app.routes.ts       composição central das rotas
  core/
    content/          modelos Zod, repositório, consultas puras, editorial, mídia
    routing/          resolvers de conteúdo
  shared/
    ui/               componentes de apresentação reutilizáveis
    directives/       comportamento compartilhado (revelação, contexto, links editoriais)
    motion/           movimento compartilhado
  features/
    ideologies/       leituras de tradições: páginas, blocos, modelos, dados, serviço
    exploration/      catálogos, busca, rede, verbetes e visualizações históricas
    itineraries/      percursos e mesa de estudo
    world-map/        mapa-múndi e navegação por período
  layouts/            app-shell, cabeçalho e rodapé
  pages/              home, guia, histórico de versões e páginas institucionais
content/              grafo, ideologias, conhecimento, tradições e traduções (fonte versionada)
public/               marca, fontes, mídia, cabeçalhos e redirecionamentos
scripts/              build e publicação de conteúdo, ingestão Wikimedia, pipeline de tradições
e2e/                  jornadas no navegador
docs/                 arquitetura, design, editorial, pesquisa e qualidade
```

### Mapa da raiz

| Entrada                                                                             | Papel                                                            | Versionada?                                                       |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| `src/`, `content/`, `public/`, `scripts/`, `e2e/`                                   | Código, conteúdo-fonte, marca e pipeline                         | sim                                                               |
| `docs/`                                                                             | Arquitetura, design, operação, pesquisas e histórico             | sim                                                               |
| `AGENTS.md`, `README.md`, `LICENSE*`, `CITATION.cff`                                | Contrato, apresentação, licenças e citação                       | sim                                                               |
| `.github/`                                                                          | Governança (`CONTRIBUTING`, `CODE_OF_CONDUCT`, `SECURITY`), CI   | sim                                                               |
| `angular.json`, `package*.json`, `tsconfig*.json`, `eslint.config.js`, `*.config.*` | Configuração de build, tipos e qualidade                         | sim                                                               |
| `generated/`                                                                        | Cache de conteúdo, respostas pagas, avaliações e capturas locais | não; recriável                                                    |
| `dist/`, `.angular/`, `node_modules/`                                               | Saída de build, cache do Angular e dependências                  | não; recriável                                                    |
| `tmp/`, `output/`                                                                   | Rascunhos de sessão e mídia de lançamento                        | não; local                                                        |
| `.claude/worktrees/`                                                                | Worktrees de sessões paralelas                                   | não; podem ser removidos após o merge                             |
| `prompts/`, `templates/`, `animation-plans/`                                        | Antigos artefatos de trabalho                                    | agora em `docs/archive/2026-11/` |

Limpeza segura de build e testes: `npm run clean` mostra o que sairia; `npm run clean -- --yes` remove. O comando não toca em `content/`, `docs/` nem em `output/`.

Regras de dependência: `core` não importa apresentação; `shared` não importa features; features não acessam a implementação interna umas das outras. Imports entre responsabilidades usam os aliases de `tsconfig.json`. A regra `architecture/boundaries` do ESLint verifica os limites e a ausência de ciclos.

Leia antes de contribuir: [arquitetura](architecture/ARCHITECTURE.md), [padrão de páginas](design/PAGE_STANDARD.md) e [índice da documentação](README.md).

## Princípios editoriais

- Fato, interpretação, hipótese e controvérsia são marcados como tais.
- Nenhuma fonte, data, citação ou revisão humana é inventada. Lacunas aparecem como lacunas.
- Linhas de crítica não são linhas de descendência. Proximidade em uma visualização não sugere causalidade.
- Imagens só são publicadas com autoria e licença registradas junto a elas.

## Pipeline de conteúdo

Novas tradições e verbetes entram por uma pipeline com portas de verificação em cada estágio, e não por edição manual:

| Comando                                              | Uso                                                                                                                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run tradicao -- <slug> --stage N --dry-run`     | Roda um estágio da pipeline de uma tradição (estado retomável, sem gastar nada no `--dry-run`)                                                        |
| `npm run tradicao:coverage -- <slug>`                | Mede o quanto falta para a tradição chegar ao piso de /marxismo e /liberalismo                                                                        |
| `npm run ideology:new`                               | Cria o esqueleto de uma leitura                                                                                                                       |
| `npm run wiki:extract`                               | Extração de rascunhos a partir da Wikipedia (exige `ANTHROPIC_API_KEY`; os rascunhos ficam em um bucket privado)                                      |
| `npm run ingest:fetch-raw` e `npm run ingest:verify` | Baixam as respostas brutas do R2 e reproduzem as capturas Wikimedia offline                                                                           |
| `npm run publish:check` e `npm run content:publish`  | Simula (`--dry-run`) ou compila e publica o conteúdo no R2 em 1 comando (exige credenciais em `~/.atlas/r2.env`)                                      |
| `npm run rag:ingest` e `npm run rag:mine`            | Extração e mineração local de fontes públicas com modelos Ollama e `bge-m3` na GPU (sem gastar API paga; itens entram com revisão de IA e `ok: null`) |

A pipeline não publica sozinha: publicar é decisão humana. Conteúdo extraído com IA é marcado como revisão de IA até que uma pessoa o revise. Os estágios estão em `.agents/skills/atlas-pipeline-tradicao/SKILL.md`.

## Contribuir

Há duas portas de entrada, e uma delas não exige código:

- **Conteúdo e fontes (sem código):** encontrou uma afirmação errada ou uma fonte melhor? Abra uma [issue de conteúdo](https://github.com/bellussi1/ATLAS/issues/new/choose) ou veja as issues com as labels `conteúdo`, `imagens` e `novo atlas`.
- **Código, design e acessibilidade:** escolha uma [`good first issue`](https://github.com/bellussi1/ATLAS/labels/good%20first%20issue) ou [`help wanted`](https://github.com/bellussi1/ATLAS/labels/help%20wanted) e comente antes de começar. Pull requests devem passar `lint`, `typecheck`, `test`, `test:e2e` e `build`.

Guia completo em [CONTRIBUTING.md](../.github/CONTRIBUTING.md). Este projeto segue um [código de conduta](../.github/CODE_OF_CONDUCT.md). Vulnerabilidades: veja a [política de segurança](../.github/SECURITY.md).

## Licença

- **Código:** [MIT](../LICENSE).
- **Conteúdo editorial, grafo e relações:** [CC BY-SA 4.0](../LICENSE-CONTEUDO.md). Textos derivados da Wikipedia mantêm a licença de origem.
- **Imagens:** licença de cada arquivo do Wikimedia Commons, registrada junto a ela. Não são cobertas por este repositório.
- **Tipografia:** SIL Open Font License 1.1.

Detalhes, regras de reutilização e o aviso sobre conteúdo assistido por IA em [LICENSE-CONTEUDO.md](../LICENSE-CONTEUDO.md). Para citar o projeto, use [CITATION.cff](../CITATION.cff).

## Créditos

Imagens do [Wikimedia Commons](https://commons.wikimedia.org), com autoria e licença registradas em cada uma. Textos e dados de descoberta da Wikipedia (CC BY-SA 4.0) e do Wikidata (CC0), lidos de capturas reproduzíveis versionadas. Tipografia Zilla Slab, Archivo, Source Serif 4 e IBM Plex Mono sob a SIL Open Font License.
