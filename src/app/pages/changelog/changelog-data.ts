// Generated/updated by scripts/release/sync-changelog.mjs (curated entries preserved).
export interface ChangelogItem {
  readonly scope: string | null;
  readonly text: string;
  readonly route?: string;
}

export interface ChangelogSection {
  readonly title: string;
  readonly items: readonly ChangelogItem[];
}

export interface ChangelogRelease {
  readonly version: string;
  readonly date: string;
  readonly isoDate: string;
  readonly title: string;
  readonly summary: string;
  readonly curated?: boolean;
  readonly githubUrl?: string;
  readonly sections: readonly ChangelogSection[];
}

export const CHANGELOG_RELEASES: readonly ChangelogRelease[] = [
  {
    version: 'v0.28.0',
    date: '15/12/2026',
    isoDate: '2026-12-15',
    title: 'Busca no acervo, fichas de leitura e fontes dos itinerários',
    summary:
      'A busca distingue nomes de menções no texto. As fichas de leitura fecham mais rápido e dois itinerários sobre o Brasil ganharam referências em cada etapa revisada.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.28.0',
    sections: [
      {
        title: 'Exploração do acervo',
        items: [
          {
            scope: 'Busca',
            text: 'A busca prioriza nomes e nomes alternativos. Cada camada conta seus resultados e procura menções no texto quando não encontra um nome correspondente.',
            route: '/acervo',
          },
          {
            scope: 'Mapa',
            text: 'O mapa abre sem baixar antecipadamente o pacote de leituras.',
            route: '/mapa',
          },
          {
            scope: 'Grafo',
            text: 'O grafo corrige conexões sobre o AI-5, Ivete Vargas e Raúl Prebisch e documenta a análise que Friedrich Hayek publicou em 1931 sobre a teoria monetária de John Maynard Keynes.',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Leituras e itinerários',
        items: [
          {
            scope: 'Fichas',
            text: 'O menu se ajusta ao espaço ao lado da ficha aberta. Ao fechar a ficha, a leitura volta ao ponto anterior e respeita uma nova rolagem do leitor.',
            route: '/leitura/marxismo',
          },
          {
            scope: 'Recomendações',
            text: 'As sugestões de leitura preservam a direção das relações históricas entre os temas.',
            route: '/leituras',
          },
          {
            scope: 'Fontes',
            text: 'Os itinerários sobre Celso Furtado e a passagem da ditadura à Constituição de 1988 agora indicam fontes para as etapas revisadas.',
            route: '/itinerarios',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.27.1',
    date: '04/12/2026',
    isoDate: '2026-12-04',
    title: 'Grafo em 2D e atualização da versão publicada',
    summary:
      'A ficha do grafo reúne as ações e as conexões em 2D. A publicação atualiza o cache do ATLAS e confere a versão na home e no catálogo de itinerários.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.27.1',
    sections: [
      {
        title: 'Grafo do acervo',
        items: [
          {
            scope: 'Exploração',
            text: 'A vista 3D foi removida. As ações Abrir o verbete e Ver conexões seguem disponíveis na ficha do grafo.',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Publicação',
        items: [
          {
            scope: 'Versão',
            text: 'Após cada publicação, o ATLAS invalida o cache do próprio domínio e confere a versão no rodapé da home e do catálogo.',
            route: '/itinerarios',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.27.0',
    date: '04/12/2026',
    isoDate: '2026-12-04',
    title: 'Itinerários mais claros e navegação no grafo',
    summary:
      'Os itinerários destacam onde começar e como seguir para a próxima parada. O grafo preserva a abertura do verbete após uma busca, e os sumários das leituras indicam capítulos com cobertura editorial parcial.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.27.0',
    sections: [
      {
        title: 'Itinerários e leituras',
        items: [
          {
            scope: 'Percursos',
            text: 'Cada parada tem um endereço próprio. No celular, a lista de paradas abre sob demanda. Contexto, fontes e desvios ficam disponíveis em controles próprios.',
            route: '/itinerarios',
          },
          {
            scope: 'Sumário',
            text: 'O sumário informa quais capítulos têm cobertura parcial ou pendente.',
            route: '/leituras',
          },
          {
            scope: 'Conteúdo',
            text: 'Os links dos itinerários passam a ser conferidos contra os capítulos de destino. O itinerário sobre a redemocratização indica o período de 1987 a 1988 para a Constituinte em português e inglês.',
            route: '/itinerario/ditadura-militar-e-redemocratizacao',
          },
        ],
      },
      {
        title: 'Grafo do acervo',
        items: [
          {
            scope: 'Exploração',
            text: 'O grafo 2D usa Sigma.js e diferencia tipos de verbete pela forma dos nós.',
            route: '/grafos',
          },
          {
            scope: 'Navegação',
            text: 'Abrir o verbete depois de uma busca leva à página selecionada. No celular, os controles da ficha ganharam áreas de toque maiores.',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.26.0',
    date: '03/12/2026',
    isoDate: '2026-12-03',
    title: 'Exploração do grafo em 2D e 3D',
    summary:
      'O painel do verbete ganha uma vista 3D das ligações próximas. A navegação em 2D acompanha a roda, a pinça e o arrasto, e os detalhes do verbete são carregados ao abrir o painel.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.26.0',
    sections: [
      {
        title: 'Grafo do acervo',
        items: [
          {
            scope: 'Navegação',
            text: 'O zoom segue o cursor. Os rótulos acompanham o movimento e o arrasto pode continuar ao aplicar zoom.',
            route: '/grafos',
          },
          {
            scope: 'Exploração em 3D',
            text: 'Explore a vizinhança pelo painel do verbete. A volta ao 2D preserva a câmera, os filtros e a seleção.',
            route: '/grafos',
          },
          {
            scope: 'Carregamento',
            text: 'A tela abre com o grafo e busca as afirmações quando um verbete é selecionado.',
            route: '/grafos',
          },
          {
            scope: 'Relações',
            text: 'O grafo reúne 5.676 relações. A conferência local da evidência e as regras do grafo determinaram quais ligações novas entraram e quais foram retiradas.',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.25.5',
    date: '01/12/2026',
    isoDate: '2026-12-01',
    title: 'Classificação das relações contextuais no grafo do acervo',
    summary:
      'As relações contextuais adicionadas no enriquecimento do grafo passam a ser classificadas na família de afiliação, garantindo a exibição das novas ligações na página de grafos.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.25.5',
    sections: [
      {
        title: 'Grafo do acervo',
        items: [
          {
            scope: 'Grafos',
            text: 'Classificação das relações contextuais (articula-se com) em classifyRelation para exibição na rede do acervo.',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.25.4',
    date: '01/12/2026',
    isoDate: '2026-12-01',
    title: 'Exibição integral das 9.100 relações no recorte padrão do grafo',
    summary:
      'O recorte padrão da página de grafos passa a incluir as relações contextuais adicionadas no enriquecimento do acervo, refletindo todas as 9.100 ligações e a conectividade mínima de 6 conexões por nó.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.25.4',
    sections: [
      {
        title: 'Grafo do acervo',
        items: [
          {
            scope: 'Grafos',
            text: 'Inclusão das relações contextuais (articula-se com) no peso action para exibição imediata no recorte padrão de /grafos.',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.25.3',
    date: '01/12/2026',
    isoDate: '2026-12-01',
    title: 'Grafo com 9.100 relações, banners padronizados e ajustes de navegação mobile',
    summary:
      'Todos os 1.510 nós do grafo passam a contar com pelo menos 6 conexões (total de 9.100 relações e média de 12,05 por nó). As páginas de leitura, acervo e guia de uso recebem padronização visual de banners e breadcrumb, além de barra de progresso e retomada no mobile e cartões de recomendação de livros com capa.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.25.3',
    sections: [
      {
        title: 'Grafo e conteúdo',
        items: [
          {
            scope: 'Grafo',
            text: 'Enriquecimento para 9.100 relações documentadas com 100% dos 1.510 nós tendo no mínimo 6 conexões.',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Interface, mobile e livros',
        items: [
          {
            scope: 'UI e Mobile',
            text: 'Padronização de banners em leituras e acervo, breadcrumb em como-usar e dock mobile com progresso e retomada de leitura.',
            route: '/leituras',
          },
          {
            scope: 'Livros',
            text: 'Cartão de recomendação de livros com capa e tag de afiliado configurada no build.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.25.2',
    date: '01/12/2026',
    isoDate: '2026-12-01',
    title: 'Padronização de banners em leituras e acervo e breadcrumb em como usar',
    summary:
      'As páginas de leituras e acervo passam a compartilhar o mesmo banner editorial de como usar e itinerários, com tipografia, bordas, sombra e mosaico unificados. A página como usar também ganha breadcrumb para navegação direta.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.25.2',
    sections: [
      {
        title: 'Navegação e identidade visual',
        items: [
          {
            scope: 'Leituras e Acervo',
            text: 'Padronização do banner de abertura com a mesma família tipográfica, tamanho de título, bordas, sombra e mosaico geométrico de como usar e itinerários.',
            route: '/leituras',
          },
          {
            scope: 'Como usar',
            text: 'Inclusão de breadcrumb na rota para manter a navegação consistente com o restante do aplicativo.',
            route: '/como-usar',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.25.1',
    date: '01/12/2026',
    isoDate: '2026-12-01',
    title: 'Navegação mobile, retomada de leitura, cartões de livros e build mais rápido',
    summary:
      'A experiência em telas menores ganha barra inferior acessível ao polegar, barra de progresso durante a leitura e retomada rápida da última leitura na página inicial e no menu mobile. As fichas de livros passam a exibir cartão editorial com capa e tag de afiliado configurada no build, enquanto o pipeline de build e os componentes de leitura recebem otimizações de desempenho.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.25.1',
    sections: [
      {
        title: 'Experiência mobile e continuidade de leitura',
        items: [
          {
            scope: 'Mobile',
            text: 'Barra inferior acessível ao polegar em telas menores com alvos de toque amplos e atalhos para leituras, acervo, itinerários e retomada.',
          },
          {
            scope: 'Leituras',
            text: 'Indicador de progresso durante a leitura e retomada rápida da última leitura salva na página inicial e na navegação mobile.',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Indicação de livros e acervo',
        items: [
          {
            scope: 'Acervo',
            text: 'Cartão editorial com capa nas fichas de obras e link direto para busca do livro na Amazon com tag configurada no build.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Desempenho e pipeline de build',
        items: [
          {
            scope: 'Desempenho',
            text: 'Adoção de OnPush nos componentes de leitura, carregamento sob demanda no encerramento de capítulos e consolidação de estilos.',
          },
          {
            scope: 'Build',
            text: 'Paralelização em lotes na escrita de artefatos e nos scripts de pós-build, reduzindo o tempo total de compilação.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.25.0',
    date: '01/12/2026',
    isoDate: '2026-12-01',
    title: 'Ondas 49 a 52 de leituras e itinerários, grafo enriquecido e melhorias de INP e mídia',
    summary:
      'O acervo ganha 32 novas leituras de 12 capítulos em português e 25 novos itinerários nas ondas 49 a 52, com relações enriquecidas no grafo e coordenadas verificadas no mapa. Nas páginas de leitura e cartões, melhorias de isolamento de layout, content-visibility e enquadramento de retratos reduzem o custo de interação e aprimoram a exibição em telas menores.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.25.0',
    sections: [
      {
        title: 'Leituras, itinerários e grafo',
        items: [
          {
            scope: 'Leituras',
            text: 'Inclusão das ondas 49, 50, 51 e 52 com 32 novas leituras temáticas em português (12 capítulos cada, com fontes e conferência de IA).',
            route: '/leituras',
          },
          {
            scope: 'Itinerários',
            text: 'Adição de 25 novos itinerários temáticos conectando as leituras das ondas 49 a 52, totalizando 143 itinerários com leituras.',
            route: '/itinerarios',
          },
          {
            scope: 'Grafo e mapa',
            text: 'Enriquecimento profundo do grafo (todos os 1.510 nós com pelo menos 6 conexões, média 8,46) e inclusão das coordenadas verificadas para Palau.',
            route: '/rede',
          },
        ],
      },
      {
        title: 'Desempenho, mídia e acessibilidade',
        items: [
          {
            scope: 'Leituras',
            text: 'Aplicação de content-visibility, contain: layout style e touch-action: manipulation nos blocos de capítulo para reduzir latência de interação (INP).',
          },
          {
            scope: 'Mídia e a11y',
            text: 'Preservação do enquadramento de retratos nos cartões (object-position), ajuste de altura no mobile e ocultação de numeração decorativa para leitores de tela.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.24.0',
    date: '29/11/2026',
    isoDate: '2026-11-29',
    title: 'Guia de uso, progresso nos itinerários, acervo reorganizado e páginas mais leves',
    summary:
      'Fichas e itinerários passam a apontar para as leituras que os citam, e leituras com poucas conexões ganham conexões derivadas do próprio conteúdo; o acervo ganha 275 relações ancoradas em afirmações com fonte; os itinerários guardam as paradas lidas durante a sessão e ganham cartões compactos; o acervo tem grade fixa e ordenações; um guia de uso passa a ter página própria; a paginação aparece no topo e no fim das listas; e as páginas de itinerários ficam até três vezes mais leves.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.24.0',
    sections: [
      {
        title: 'Conexões e acervo',
        items: [
          {
            scope: 'Leituras',
            text: 'Ligação de 813 fichas às leituras que as citam e de 107 itinerários às suas leituras; leituras com menos de três conexões curadas são completadas por conexões derivadas de relações documentadas.',
            route: '/leituras',
          },
          {
            scope: 'Acervo',
            text: 'Inclusão de 275 relações entre fichas, cada uma ancorada em afirmação com fonte e marcada para conferência.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Itinerários e navegação',
        items: [
          {
            scope: 'Revisão',
            text: 'Ampliação de 76 itinerários com novas paradas, ramos e complementos em inglês, após revisão editorial com conferência de IA.',
            route: '/itinerarios',
          },
          {
            scope: 'Progresso',
            text: 'As paradas visitadas ficam marcadas como lidas durante a sessão, no itinerário e no cartão da listagem.',
            route: '/itinerarios',
          },
          {
            scope: 'Paginação',
            text: 'Paginador repetido no topo das listas, com transições e rolagem suave, grade de duas por duas ajustada à altura da tela e cartões de itinerário com trilha de paradas e rodapé de bilhete.',
            route: '/itinerarios',
          },
        ],
      },
      {
        title: 'Guia e acervo',
        items: [
          {
            scope: 'Como usar',
            text: 'Guia detalhado em página própria, ligado no menu, e chamada curta na página inicial no lugar da antiga seção de ligações.',
            route: '/como-usar',
          },
          {
            scope: 'Acervo',
            text: 'Grade fixa, paginador no topo e no fim, ordenações úteis e posição de rolagem preservada na troca de página.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Desempenho e qualidade',
        items: [
          {
            scope: 'Desempenho',
            text: 'As páginas de itinerários deixam de embutir os 110 percursos completos: a listagem cai de 978 KB para 309 KB e a maior página de itinerário de 1,24 MB para 391 KB.',
            route: '/itinerarios',
          },
          {
            scope: 'Testes',
            text: 'Testes de ponta a ponta ajustados ao catálogo maior e testes unitários do CI com número de processos limitado à memória disponível.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.23.0',
    date: '29/11/2026',
    isoDate: '2026-11-29',
    title: '186 leituras, 110 itinerários e mais registros situados no mapa',
    summary:
      'Expansão do catálogo de 57 para 186 leituras listadas com as Ondas 30 a 45, todas com pelo menos 1.300 palavras narrativas e temas mistos do mundo e do Brasil; itinerários públicos passam de 37 para 110 e cobrem todas as leituras listadas; o acervo ganha 47 pessoas, eventos e documentos citados pelas leituras e o mapa ancora mais de 150 registros a países e cidades.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.23.0',
    sections: [
      {
        title: 'Catálogo de leituras (57 → 186 listadas)',
        items: [
          {
            scope: 'Ondas 30 a 34',
            text: 'Promoção de 41 leituras com fontes e pelo menos 1.300 palavras narrativas, a partir dos temas preparados no acervo.',
            route: '/leituras',
          },
          {
            scope: 'Ondas 35 a 45',
            text: 'Criação de 88 leituras de temas novos, como Lula, João Goulart, Fernando Collor, Juscelino Kubitschek, Dilma Rousseff, Deodoro da Fonseca, Chico Mendes, Abdias do Nascimento, Perón, José Martí, Evo Morales, Jean Jaurès, Saint-Simon, Hindenburg, greve e tortura, com conferência de IA indicada em cada leitura.',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Itinerários (37 → 110)',
        items: [
          {
            scope: 'Percursos',
            text: 'Criação de 73 itinerários e reorganização de paradas existentes para que cada leitura listada apareça em pelo menos um percurso, combinando leituras e registros do grafo.',
            route: '/itinerarios',
          },
          {
            scope: 'i18n',
            text: 'Tradução para o inglês de seis itinerários novos e correção do autor de uma referência da Stanford Encyclopedia of Philosophy.',
            route: '/itinerarios',
          },
        ],
      },
      {
        title: 'Acervo, grafo e mapa',
        items: [
          {
            scope: 'Acervo',
            text: 'Inclusão de 31 pessoas e 16 eventos e documentos citados pelas leituras, com 100 relações de citação literal, e ligação das 97 fichas da Onda 8 ao grafo com 115 relações.',
            route: '/acervo',
          },
          {
            scope: 'Mapa',
            text: 'Ancoragem de mais de 150 registros a países e cidades com declarações do Wikidata, remoção de cinco âncoras sem apoio na evidência e datação de 25 acontecimentos que estavam sem ano.',
            route: '/mapa',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Desempenho',
            text: 'Reserva da altura do conteúdo principal, preconexão com a origem do conteúdo, carregamento antecipado das fontes e redirecionamentos normalizados.',
          },
          {
            scope: 'Correções',
            text: 'Tour guiado passa a ser um convite e preserva a rolagem, arrasto mais estável no grafo e linha do tempo do mapa mantida na coluna central com a legenda fechada.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.22.0',
    date: '28/11/2026',
    isoDate: '2026-11-28',
    title: '57 leituras com pelo menos 1.300 palavras, 1.449 registros e 47 leituras em inglês',
    summary:
      'Expansão do catálogo de 46 para 57 leituras listadas com a Onda 29, aprofundamento de todas as leituras anteriores para no mínimo 1.300 palavras narrativas, 112 registros novos no acervo (97 da Onda 8 e 15 pessoas e eventos citados pelas novas leituras), tradução para o inglês das 47 leituras anteriores e cards de /leituras em inglês a partir do pacote sob demanda.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.22.0',
    sections: [
      {
        title: 'Catálogo de leituras (46 → 57 listadas)',
        items: [
          {
            scope: 'Onda 29',
            text: 'Promoção de 11 leituras com fontes: Descolonização, Republicanismo, Anarcossindicalismo, Tecnocracia, Escola keynesiana, Quilombismo, Socialismo libertário, Ambientalismo, Ecossocialismo, Ecologia profunda e Islamismo, que passam a ligar paradas de 12 itinerários.',
            route: '/leituras',
          },
          {
            scope: 'Aprofundamento',
            text: 'Ampliação de 42 leituras anteriores para no mínimo 1.300 palavras narrativas, com fatos ancorados em fontes do grafo e traduções em inglês regeneradas.',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Acervo e grafo',
        items: [
          {
            scope: 'Onda 8',
            text: 'Integração de 97 registros sobre nazismo, ONU, Constituinte, Era Vargas, ditadura militar, revoluções, stalinismo e Guerra Fria, com artigos de referência preenchidos em 18 registros.',
            route: '/acervo',
          },
          {
            scope: 'Grafo',
            text: 'Inclusão de 15 pessoas e eventos citados pelas novas leituras, como Frantz Fanon, Aimé Césaire, Kwame Nkrumah, Abdias Nascimento, Zumbi dos Palmares, Rachel Carson, Chico Mendes e a Revolução Iraniana, com 30 relações de citação literal.',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Inglês e qualidade',
        items: [
          {
            scope: 'i18n',
            text: 'Tradução para o inglês das 47 leituras anteriores à Onda 29 e exibição dos cards de /leituras em inglês a partir do pacote sob demanda.',
            route: '/leituras',
          },
          {
            scope: 'Testes',
            text: 'Checagens de ponta a ponta para zoom de 200%, INP e mídia, e ampliação da memória dos testes unitários no CI.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.21.0',
    date: '27/11/2026',
    isoDate: '2026-11-27',
    title: '46 leituras listadas, 54 paradas de leitura nos itinerários e CDN próprio',
    summary:
      'Expansão do catálogo de 22 para 46 leituras listadas (552 capítulos, todas com fontes acima de 1.000 palavras narrativas nas Ondas 26–28), superando os 37 itinerários; promoção de 34 paradas nos itinerários de verbete para leitura completa (20 para 54); migração para o domínio próprio cdn.bellussi.dev com cache de borda na Cloudflare; trava bilíngue PT/EN no enriquecimento local; e melhoria de rótulos SVG no grafo em navegadores móveis.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.21.0',
    sections: [
      {
        title: 'Catálogo de leituras (22 → 46 listadas)',
        items: [
          {
            scope: 'Onda 26',
            text: 'Promoção de 9 leituras com fontes: Revolução Francesa, Direitos humanos, Nacionalismo, Colonialismo e imperialismo, Populismos, Primeira República, Getúlio Vargas, Meio ambiente e justiça climática e Tecnologia e poder.',
            route: '/leituras',
          },
          {
            scope: 'Onda 27',
            text: 'Aprofundamento para 1.210–1.296 palavras narrativas e promoção de 8 leituras: Revolução Russa, Revolução Cubana, Guerra do Paraguai, Independência do Brasil, Revolução Industrial, Primeira Guerra Mundial, União Soviética e União Europeia.',
            route: '/leituras',
          },
          {
            scope: 'Onda 28',
            text: 'Aprofundamento para 1.191–1.277 palavras narrativas e promoção de 7 leituras: Império do Brasil, Redemocratização do Brasil, Democracia cristã, Sindicalismo, Neoliberalismo, Globalização e Federalismo.',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Itinerários e enriquecimento do acervo',
        items: [
          {
            scope: 'Itinerários',
            text: 'Promoção de 34 paradas distribuídas nos 37 itinerários guiados de verbete para leitura completa (de 20 para 54 paradas de leitura), preservando integridade de traduções EN (294/294).',
            route: '/itinerarios',
          },
          {
            scope: 'Enriquecimento',
            text: 'Expansão do corpus local para 200 fontes (2,03 milhões de palavras), trava bilíngue PT/EN com aliases no grounding literal e incorporação de 5 afirmações constitucionais brasileiras e 1 relação verificadas por dupla conferência.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Infraestrutura, cache e interface',
        items: [
          {
            scope: 'CDN',
            text: 'Migração zero-downtime da entrega de conteúdo R2 para cdn.bellussi.dev com cache de borda de 1 ano para artefatos imutáveis e bypass para pointer.json, além de espelhamento completo das 1.083 mídias reproduzíveis.',
          },
          {
            scope: 'Grafo',
            text: 'Uso de etiqueta SVG rect nos rótulos do grafo e detecção dedicada para manter contraste legível no Samsung Internet Browser.',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.20.1',
    date: '26/11/2026',
    isoDate: '2026-11-26',
    title: 'Contraste no modo escuro, rótulos no Samsung Internet e HUD compacto no mobile',
    summary:
      'Revisão de contraste no modo escuro em selos de leitura, cartões e botões de ação; substituição do contorno SVG por halo suave para manter rótulos legíveis sob modo escuro forçado; barra inferior do grafo com contador e zoom compacto lado a lado no mobile; e ajuste de espaçamento e alinhamento editorial no histórico.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.20.1',
    sections: [
      {
        title: 'Correções de modo escuro e contraste',
        items: [
          {
            scope: 'Leituras',
            text: 'Correção do contraste de textos e bordas nos selos perfurados e cartões de leitura no modo escuro.',
            route: '/leituras',
          },
          {
            scope: 'Grafo',
            text: 'Substituição do contorno SVG por halo suave nos rótulos do grafo para evitar blocos brancos no modo escuro forçado de navegadores móveis.',
            route: '/grafos',
          },
          {
            scope: 'Mapa',
            text: 'Correção do fundo dos rótulos e do gradiente oceânico do globo 3D no modo escuro para manter contraste e leitura dos territórios.',
            route: '/mapa',
          },
        ],
      },
      {
        title: 'Melhorias no mobile e histórico',
        items: [
          {
            scope: 'Mobile',
            text: 'Redução do controle de zoom no grafo para caber lado a lado com o contador de registros e ligações na barra inferior.',
            route: '/grafos',
          },
          {
            scope: 'Changelog',
            text: 'Ajuste de espaçamento entre o selo de versão e o link do GitHub e suporte ao formato resumido de notas para redes sociais.',
            route: '/changelog',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.20.0',
    date: '26/11/2026',
    isoDate: '2026-11-26',
    title: 'Modo escuro nativo, melhorias mobile, 37 itinerários PT/EN e Onda 5 em inglês',
    summary:
      'Suporte nativo a modo claro e escuro com alternador no cabeçalho, no grafo e no mapa, correção de contraste dos rótulos no grafo em navegadores móveis e reorganização da barra de ações sem corte horizontal; paginação de 8 versões por página e restauração dos links Abrir no histórico; criação de 2 novos itinerários em português e inglês (37 percursos, 0 links da Wikipédia) e adição de 37 entidades em inglês na Onda 5 (Estado e Revolução).',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.20.0',
    sections: [
      {
        title: 'Interface e acessibilidade',
        items: [
          {
            scope: 'Tema',
            text: 'Suporte nativo a modo claro e escuro na paleta de pigmentos com alternador no cabeçalho, no grafo e no mapa, troca automática da marca e verificação de pares de contraste claro e escuro em testes.',
            route: '/grafos',
          },
          {
            scope: 'Grafo',
            text: 'Correção da legibilidade dos rótulos do grafo sob modo escuro automático em navegadores móveis e quebra em linha da barra de ações em telas estreitas sem corte horizontal.',
            route: '/grafos',
          },
          {
            scope: 'Mapa',
            text: 'Atualização reativa da paleta do globo 3D ao alternar o tema e ajuste dos botões de ação no mobile.',
            route: '/mapa',
          },
          {
            scope: 'Changelog',
            text: 'Paginação de 8 atualizações por página via URL, preservação dos links Abrir ao sincronizar releases do GitHub e ajuste de espaçamento do cabeçalho.',
            route: '/changelog',
          },
        ],
      },
      {
        title: 'Itinerários e tradução em inglês',
        items: [
          {
            scope: 'Itinerários',
            text: 'Criação de 2 novos itinerários em português e inglês com conferência de IA (Iluminismo, contratualismo e revoluções atlânticas; Organizações internacionais, ONU e ordem pós-1945), alcançando 37 percursos.',
            route: '/itinerarios',
          },
          {
            scope: 'i18n',
            text: 'Adição da Onda 5 em inglês com 37 entidades nas coleções Estado (17/17) e Revolução (20/20).',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Qualidade e ingestão',
        items: [
          {
            scope: 'Qualidade',
            text: 'Correção da sanitização e decodificação de entidades no pipeline de extração de fontes e suporte a multi-imagens na automação de publicação.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.19.0',
    date: '26/11/2026',
    isoDate: '2026-11-26',
    title: '8 novas leituras, 6 itinerários em PT e EN e 3.621 relações no grafo',
    summary:
      'Publicação de 8 leituras contínuas em 12 capítulos com conferência de IA (22 no catálogo público, 264 capítulos), aprofundamento de Era Vargas e Golpe de 1964 em português e inglês, ampliação de 12 leituras em preparo (205/205 edições brasileiras conferidas), +120 pares históricos no grafo (3.621 relações, 1.337 entidades, 0 nós isolados), 6 novos itinerários em PT e EN (35 percursos, 0 links da Wikipédia) e expansão das traduções em inglês com conferência de IA (255/255 traduções cadastradas aprovadas: 205 entidades em 21 coleções, 35/35 itinerários e 15 leituras; 0 desatualizadas).',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.19.0',
    sections: [
      {
        title: 'Leituras',
        items: [
          {
            scope: 'Leituras',
            text: 'Publicação de 8 leituras contínuas em 12 capítulos com conferência de IA (Capitalismo, Feminismo, Constituição brasileira de 1988, Democracia, Fascismo, Guerra Fria, Iluminismo e Escravidão e abolição), levando o catálogo público de 14 para 22 leituras (264 capítulos).',
            route: '/leituras',
          },
          {
            scope: 'Leituras',
            text: 'Aprofundamento de Era Vargas e Golpe de 1964 em português com sincronização da tradução em inglês e ampliação de 12 leituras em preparo (conferência de IA), elevando as edições brasileiras conferidas para 205/205 (189 disponíveis, 16 indisponíveis).',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Grafo',
        items: [
          {
            scope: 'Grafo',
            text: 'Adição de +120 pares históricos em seis ondas, alcançando 3.621 relações, 1.337 entidades e 0 nós isolados.',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Itinerários e fontes',
        items: [
          {
            scope: 'Itinerários',
            text: 'Criação de 6 novos itinerários em PT e EN com conferência de IA (Independência, Constituição de 1824 e Império do Brasil; União Soviética: do stalinismo à dissolução de 1991; De Bretton Woods à globalização contemporânea; Sindicalismo, trabalho e direitos sociais; Integração europeia e blocos regionais; e Federalismo, república e descentralização), alcançando 35 percursos (35/35 PT/EN).',
            route: '/itinerarios',
          },
          {
            scope: 'Fontes',
            text: 'Substituição dos últimos 11 links da Wikipédia em 4 itinerários por 27 referências primárias e acadêmicas distintas (30 entradas no total, links conferidos em HTTP 200, conferência de IA), zerando ligações para a Wikipédia nos 35 percursos.',
            route: '/itinerarios',
          },
        ],
      },
      {
        title: 'Tradução em inglês',
        items: [
          {
            scope: 'i18n',
            text: 'Adição de +32 entidades em inglês nas coleções Segunda Guerra Mundial, Karl Marx e Adam Smith, sincronização dos 6 novos itinerários e de Era Vargas e Golpe de 1964, atingindo 255/255 traduções cadastradas aprovadas com conferência de IA (205 entidades em 21 coleções, 35/35 itinerários e 15 leituras; 0 desatualizadas, 0 erros).',
            route: '/itinerarios',
          },
        ],
      },
      {
        title: 'Qualidade e testes',
        items: [
          {
            scope: 'Qualidade',
            text: 'Alinhamento dos testes da linha do tempo cronológica nos verbetes de pessoas à ordenação histórica por ano.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.18.0',
    date: '25/11/2026',
    isoDate: '2026-11-25',
    title:
      'Nazismo, Fascismo e Guerras Mundiais no grafo, rascunhos de Capitalismo e 1ª Guerra e traduções EN de Marxismo e Liberalismo',
    summary:
      'Expansão do grafo com +20 relações históricas sobre nazismo, fascismo e guerras mundiais (3.501 relações, 0 nós isolados), enriquecimento completo dos rascunhos de Capitalismo e Primeira Guerra Mundial (163/163 obras com edição brasileira verificada), novo itinerário Primeira Guerra Mundial e o fim dos impérios em PT e EN (29 itinerários, 0/29 wikiOnly), tradução EN integral das coleções Marxismo e Liberalismo (217/217 traduções aprovadas) e preservação de entradas curadas ainda sem tag no changelog.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.18.0',
    sections: [
      {
        title: 'Grafo e leituras',
        items: [
          {
            scope: 'Grafo',
            text: 'Adição de 20 pares históricos entre nazismo, fascismo, austrofascismo, República de Weimar, Primeira e Segunda Guerra Mundial e colapsos imperiais (3.501 relações, 0 nós deg0).',
            route: '/grafos',
          },
          {
            scope: 'Leituras',
            text: 'Enriquecimento dos rascunhos de Capitalismo e Primeira Guerra Mundial para 7 capítulos completos e 5 parciais cada, elevando a cobertura para 163/163 obras com edição brasileira verificada (147 disponíveis, 16 indisponíveis).',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Itinerários e tradução',
        items: [
          {
            scope: 'Itinerários',
            text: 'Criação do itinerário Primeira Guerra Mundial e o fim dos impérios em PT e EN e remoção de rascunho duplicado, consolidando 29 percursos sem fontes exclusivas da Wikipédia (0/29 wikiOnly).',
            route: '/itinerarios',
          },
          {
            scope: 'i18n',
            text: 'Tradução EN integral das coleções atlas-marxismo e atlas-liberalismo, atingindo 173 entidades em 18 shards, 29/29 itinerários e 15 leituras (217/217 traduções aprovadas, 0 stale, 0 erros).',
            route: '/itinerarios',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Release',
            text: 'Atualização do sync-changelog.mjs para preservar entradas curadas ainda sem tag Git e restauração da entrada curada v0.17.0 na página de histórico.',
            route: '/changelog',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.17.0',
    date: '25/11/2026',
    isoDate: '2026-11-25',
    title:
      'Tradução EN sob demanda, cobertura de edições brasileiras e expansão do grafo, das leituras e dos itinerários',
    summary:
      'Carregamento sob demanda de traduções em inglês via entityShards (191/191 traduções aprovadas: 148 entidades em 16 shards, 28/28 itinerários e 15 leituras, 0 stale), ampliação de edições brasileiras (157/157 obras) e novos rascunhos de leitura, conexão dos últimos nós isolados e de novos pares históricos (3.481 relações), enriquecimento de datas (109/155) e +23 afirmações verificadas (zeroClaims 38 → 24, 12.253 afirmações), 5 novos itinerários e remoção total de fontes exclusivas da Wikipédia (0/28 wikiOnly), além de melhorias no mapa e no pipeline de extração.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.17.0',
    sections: [
      {
        title: 'Conteúdo e tradução',
        items: [
          {
            scope: 'i18n',
            text: 'Carregamento sob demanda de traduções de itinerários, leituras e entidades por shard de coleção (entityShards), com overlay em inglês, selo de IA e zero bytes extras em pt-BR.',
            route: '/itinerarios',
          },
          {
            scope: 'Conteúdo',
            text: 'Cobertura ampliada para 191/191 traduções em inglês aprovadas (148 entidades em 16 shards, 28/28 itinerários e 15 leituras, com 0 stale e 0 erros) após importação das Fases 1–2, Lotes 2A/2B, núcleo de outras ideologias e social-democracia e correção de 7 avisos de glossário.',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Grafo e mapa',
        items: [
          {
            scope: 'Grafo',
            text: 'Conexão dos 26 últimos nós isolados (zerando nós com grau zero), ondas 6, 7 e 8 de enriquecimento (24, 27 e 20 nós) e novos pares históricos nas ondas 13 e 14 (3.481 relações), somados ao enriquecimento de datas (109/155) e +23 afirmações verificadas em duas ondas (zeroClaims 38 → 24; 12.253 afirmações).',
            route: '/grafos',
          },
          {
            scope: 'Mapa',
            text: 'Melhorias de hover, seleção com filtro por foco, timeline em duas trilhas sem colisão, menus laterais e botão de seções no mapa-múndi.',
            route: '/mapa',
          },
        ],
      },
      {
        title: 'Leituras e itinerários',
        items: [
          {
            scope: 'Leituras',
            text: 'Cobertura ampliada de edições brasileiras verificadas (157/157 obras), enriquecimento de Constituição brasileira de 1988 e Feminismo e criação dos rascunhos Redemocratização do Brasil e Revolução Russa.',
            route: '/leituras',
          },
          {
            scope: 'Itinerários',
            text: 'Upgrade de fontes primárias e acadêmicas (HTTP 200) em Críticas aos autoritarismos, Guerra Fria e ordem internacional, Primeira República e Capitalismo (zerando itinerários exclusivamente enciclopédicos: 0/28 wikiOnly) e criação de 5 novos itinerários, chegando a 28 percursos.',
            route: '/itinerarios',
          },
        ],
      },
      {
        title: 'Infraestrutura de conteúdo',
        items: [
          {
            scope: 'Firecrawl & RAG',
            text: 'Adoção de escada de extração leve antes do navegador local, camada bronze, robots, limite por host e retry 429, expansão do corpus até 182/182 (8.262 chunks) e opções de expansão de afirmações aceitando citações de artigo canônico.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.16.0',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title:
      'Fontes primárias em itinerários, conexões no grafo e edições brasileiras em social-democracia e anarquismo',
    summary:
      'Substituição de referências genéricas por documentação primária e acadêmica em seis itinerários, conexão de 14 nós isolados históricos e geográficos no grafo e cobertura de edições brasileiras e fontes abertas em Social-democracia e Anarquismo.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.16.0',
    sections: [
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Itinerários',
            text: 'Substituição de fontes enciclopédicas genéricas por atos oficiais, clássicos em domínio público e artigos acadêmicos em seis itinerários temáticos (#9, #119).',
            route: '/itinerarios',
          },
          {
            scope: 'Grafo',
            text: 'Conexão de 14 nós isolados históricos e geográficos com fontes verificadas e conferência assistida por IA, reduzindo o total de nós sem ligações (#119).',
            route: '/grafos',
          },
          {
            scope: 'Leituras',
            text: 'Mapeamento de edições brasileiras em 12 obras e adição de 10 fontes primárias e acadêmicas abertas em Social-democracia e Anarquismo (#32, #119).',
            route: '/leituras',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.15.0',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title: 'Edições brasileiras nas leituras, dossiê do conservadorismo e novos itinerários',
    summary:
      'Suporte estruturado a edições brasileiras verificadas no roteiro de leitura, levantamento de 24 obras em marxismo e liberalismo, dossiê completo em rascunho de conservadorismo, revisão de fontes de trabalhismo e 2 novos itinerários.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.15.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Leituras',
            text: 'Exibição de edições brasileiras verificadas (editora, tradução, ano e ligação de catálogo) nos cartões do roteiro de leitura (#32).',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Leituras',
            text: '24 obras mapeadas com edição brasileira e aprofundamento Brasil/América Latina em Marxismo e Liberalismo (#8, #32); dossiê em rascunho de Conservadorismo em 12 capítulos (#6).',
            route: '/leituras',
          },
          {
            scope: 'Itinerários',
            text: 'Revisão documental do itinerário sobre trabalhismo e Estado social (#92) e publicação de dois novos percursos sobre constituições e regimes históricos (#119).',
            route: '/itinerarios',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.14.0',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title: 'Cobertura completa de coordenadas no mapa, perfis de regimes e nova linha do tempo',
    summary:
      'Alcance de 100% dos lugares com coordenadas verificadas, adição de 12 perfis de países e 10 regimes históricos no mapa e nas leituras, e redesenho das visualizações de espectro, linha do tempo e roteiros em trilhos.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.14.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Leituras',
            text: 'Reformulação do espectro de posições, linha do tempo, galerias unificadas e integração de estratégias de estudo.',
            route: '/leituras',
          },
          {
            scope: 'Itinerários',
            text: 'Ampliação do mapa de percurso com fio visual contínuo e codificação cromática por pigmentos.',
            route: '/itinerarios',
          },
        ],
      },
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Mapa-múndi',
            text: 'Cobertura de 100% das coordenadas geográficas, ampliação de datas históricas, 12 novos perfis de países e 10 regimes históricos com evidências verificadas (#10, #119).',
            route: '/mapa',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Leituras e verbetes',
            text: 'Inclusão automática de evidências e países de regimeProfile nos pacotes de leitura e ajuste na rolagem de âncoras abaixo do cabeçalho.',
            route: '/leituras',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.13.0',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title: 'Desempenho de renderização, zoom fluido e navegação refinada no grafo',
    summary:
      'Reestruturação interativa da visualização de redes em /grafos com índice espacial para clique e hover, histerese contra oscilações, zoom centrado no cursor e movimentação fluida.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.13.0',
    sections: [
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Grafo',
            text: 'Otimização da renderização, zoom centrado no cursor, arraste fluido, índice espacial e áreas clicáveis com histerese em /grafos (#123).',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.12.0',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title: 'Densificação do grafo com fontes primárias e traduções EN sob demanda',
    summary:
      'Conexão de 15 nós isolados via modelos locais, adição de 19 nós de documentos primários, obras clássicas e recepção latino-americana (CEPAL), além de traduções em inglês particionadas sob demanda com glossário.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.12.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Internacionalização (i18n)',
            text: 'Traduções em inglês particionadas por pacotes sob demanda, com glossário e tratamento gracioso de revisões desatualizadas.',
            route: '/',
          },
        ],
      },
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Grafo',
            text: 'Conexão de 15 nós isolados via Ollama local e inclusão de 19 nós de fontes primárias, clássicos políticos, CEPAL e recepção no Brasil e na América Latina (#119, #8).',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.11.0',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title: 'Seletor de idioma com bandeira e renovação visual dos verbetes',
    summary:
      'Novo menu suspenso com bandeiras no seletor de idioma PT-BR/EN, cartões interativos para participantes, lugares associados e linha do tempo nos verbetes, remoção de filtros nas fotografias e compactação de rascunhos no armazenamento.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.11.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Cabeçalho',
            text: 'Seletor de idioma transformado em dropdown com bandeira para alternância direta entre português e inglês.',
            route: '/',
          },
          {
            scope: 'Verbetes',
            text: 'Reformulação visual das seções de participantes, lugares associados e antes e depois, além da remoção de filtros sobre as fotografias históricas.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Armazenamento',
            text: 'Compactação gzip e poda automática de órfãos para rascunhos e arquivos antigos no R2 (#116).',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.10.1',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title: 'Saneamento de predicados do grafo e fontes primárias piloto',
    summary:
      'Padronização de predicados relacionais no grafo canônico e incorporação do lote piloto de documentos primários e atos normativos verificados.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.10.1',
    sections: [
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Grafo',
            text: 'Normalização de predicados relacionais e inclusão de fontes primárias piloto com evidências rastreáveis (#119).',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Fluxo de desenvolvimento',
            text: 'Verificação de formatação no gancho pré-commit restrita aos arquivos preparados em stage.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.10.0',
    date: '24/11/2026',
    isoDate: '2026-11-24',
    title: 'Coordenadas verificadas com fonte e data, receitas de verbetes e estabilidade SSR',
    summary:
      'Exigência de fonte e data para coordenadas geográficas verificadas no mapa, receitas declarativas por tipo de entidade nos verbetes, correção de caminhos relativos em subrotas e zero CLS na legenda do grafo em SSR.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.10.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Mapa-múndi',
            text: 'Coordenadas geográficas verificadas passaram a exigir fonte e data de registro (#10).',
            route: '/mapa',
          },
          {
            scope: 'Verbetes',
            text: 'Receitas declarativas adaptam a organização e os blocos de cada verbete conforme o tipo de entidade.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Grafo',
            text: 'Expansão de datas históricas e relações verificadas via conferência assistida por IA.',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Grafo',
            text: 'Legenda em desktop inicializada no SSR para eliminar deslocamento cumulativo de layout (CLS).',
            route: '/grafos',
          },
          {
            scope: 'SEO e roteamento',
            text: 'Normalização de chunks e estilos na raiz para renderização íntegra em subrotas.',
            route: '/',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.9.0',
    date: '22/11/2026',
    isoDate: '2026-11-22',
    title: 'Internacionalização (i18n) completa com seletor de bandeira no cabeçalho',
    summary:
      'Entrega consolidada da experiência bilíngue PT-BR/EN no ATLAS, com botão único de bandeira arredondada no cabeçalho, documentação bilíngue atualizada e melhorias contínuas na qualidade do acervo.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.9.0',
    sections: [
      {
        title: 'Internacionalização (i18n)',
        items: [
          {
            scope: 'Cabeçalho',
            text: 'Seletor de idioma simplificado para um único botão amigável com bandeira SVG arredondada (Brasil/EUA), preservando a rota atual, acessibilidade por teclado e contraste.',
            route: '/',
          },
          {
            scope: 'Interface e documentação',
            text: 'Experiência bilíngue PT-BR/EN consolidada em todas as seções do aplicativo e README atualizado com métricas e cobertura bilíngue.',
            route: '/',
          },
        ],
      },
      {
        title: 'Acervo e manutenção',
        items: [
          {
            scope: 'Grafo',
            text: 'Novas relações verificadas adicionadas ao acervo (Brasil e Europa) com conferência assistida por IA e poda automática de arquivos antigos ao regravar coleções.',
            route: '/grafos',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.8.0',
    date: '22/11/2026',
    isoDate: '2026-11-22',
    title: 'Seletor de idioma PT/EN, enriquecimento do acervo e carregamento por leitura',
    summary:
      'Suporte bilíngue na interface com seletor PT/EN no cabeçalho, enriquecimento de datas, coordenadas e relações verificadas no grafo e no mapa-múndi, além de carregamento mais leve nas leituras contínuas.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.8.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Idioma',
            text: 'Seletor de idioma PT/EN no cabeçalho e catálogo de interface cobrindo navegação, página inicial, acervo, itinerários, mapa-múndi, leituras e páginas institucionais.',
            route: '/',
          },
          {
            scope: 'Mapa-múndi',
            text: 'Coordenadas geográficas e códigos ISO atualizados via Wikidata, com cores do globo alinhadas à paleta de pigmentos da identidade visual.',
            route: '/mapa',
          },
          {
            scope: 'Grafo',
            text: 'Legenda recolhe tipos de nó por padrão para abrir mais espaço de navegação e exibe novas relações verificadas com fonte.',
            route: '/grafos',
          },
        ],
      },
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Acervo',
            text: 'Datas históricas, coordenadas e relações enriquecidas via Wikidata e conferência assistida por IA, 38 entidades reclassificadas na origem sem overrides manuais e obras vinculadas nos itinerários.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Leituras',
            text: 'Pacotes autocontidos por leitura no carregamento inicial, reduzindo drasticamente o volume transferido em /leitura/:slug.',
            route: '/leituras',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.7.0',
    date: '22/11/2026',
    isoDate: '2026-11-22',
    title: 'Nova página inicial, dados estruturados (SEO/GEO) e composição das leituras',
    summary:
      'Renovação completa da página inicial no registro Cartaz, novo banner Open Graph otimizado, dados estruturados JSON-LD e arquivos llms.txt por rota, além de ajustes visuais nos pôsteres das leituras.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.7.0',
    sections: [
      {
        title: 'Interface e identidade visual',
        items: [
          {
            scope: 'Home',
            text: 'Hero e seções iniciais renovados no registro Cartaz, com banner Open Graph (og-atlas.png) otimizado para compartilhamento.',
            route: '/',
          },
          {
            scope: 'Leituras',
            text: 'Composição geométrica decorativa reposicionada à direita do pôster de abertura.',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'SEO, GEO e descoberta',
        items: [
          {
            scope: 'Metadados',
            text: 'Dados estruturados JSON-LD, metadados por rota, sitemap com lastmod e arquivos llms.txt e llms-full.txt atualizados.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.6.1',
    date: '21/11/2026',
    isoDate: '2026-11-21',
    title: 'Domínio próprio atlas.bellussi.dev, banner social e medição simplificada',
    summary:
      'Migração da origem canônica para atlas.bellussi.dev com HTTPS estrito, DNSSEC e security.txt, novo banner Open Graph 1200×630 e medição concentrada 100% no Cloudflare Web Analytics.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.6.1',
    sections: [
      {
        title: 'Infraestrutura e compartilhamento',
        items: [
          {
            scope: 'Domínio',
            text: 'Origem canônica, sitemap, tags Open Graph e testes atualizados para https://atlas.bellussi.dev, com SSL Full Strict, TLS 1.2+, HSTS preload, DNSSEC e /.well-known/security.txt.',
          },
          {
            scope: 'Social',
            text: 'Novo banner 1200 × 630 (og-atlas.png) no registro Cartaz para pré-visualização de links no LinkedIn, X e mensageiros.',
          },
        ],
      },
      {
        title: 'Privacidade',
        items: [
          {
            scope: 'Métricas',
            text: 'Remoção do GoatCounter; a medição agregada e sem cookies passa a rodar exclusivamente via Cloudflare Web Analytics.',
            route: '/privacidade',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.6.0',
    date: '21/11/2026',
    isoDate: '2026-11-21',
    title: 'Changelog dinâmico, itinerários enriquecidos e descrições padronizadas',
    summary:
      'Cinco itinerários enriquecidos e ligados às leituras recentes, padronização das descrições das tradições principais, correção de identificadores Wikidata e página de changelog dinâmica.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.6.0',
    sections: [
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Itinerários',
            text: 'Cinco percursos enriquecidos e conectados às leituras contínuas da Onda 2.',
            route: '/itinerarios',
          },
          {
            scope: 'Leituras',
            text: 'Descrições padronizadas em Marxismo, Liberalismo, Social-democracia e Anarquismo, ajuste de busca e correção dos identificadores Wikidata das tradições da Onda 3.',
            route: '/leituras',
          },
        ],
      },
      {
        title: 'Interface e confiabilidade',
        items: [
          {
            scope: 'Changelog',
            text: 'Página de novidades passa a carregar releases diretamente do GitHub com fallback estático.',
            route: '/changelog',
          },
          {
            scope: 'Qualidade',
            text: 'Estabilização da medição de scroll nos testes contextuais e retentativas nos testes E2E do CI.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.5.0',
    date: '21/11/2026',
    isoDate: '2026-11-21',
    title: 'Novas leituras contínuas, itinerário da abolição e espelho próprio de mídia',
    summary:
      'Dezoito novas leituras contínuas nas tradições, conceitos, processos e personagens históricos, novo itinerário sobre escravidão e abolição, espelho próprio de imagens no R2 e melhorias de navegação, privacidade e changelog.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.5.0',
    sections: [
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Leituras',
            text: 'Dezoito novas leituras contínuas publicadas — incluindo Estado, Revolução, Karl Marx, Adam Smith, Iluminismo, Revolução Francesa, Nacionalismo, Colonialismo e Imperialismo, Democracia, Fascismo, Guerra Fria, Primeira República, Getúlio Vargas, Ditadura Militar, Escravidão e Abolição, Populismos, Meio Ambiente e Justiça Climática, Direitos Humanos e Tecnologia e Poder.',
            route: '/leituras',
          },
          {
            scope: 'Itinerários',
            text: 'Novo itinerário temático Escravidão, abolicionismo e cidadania conectando leituras, fontes e registros históricos.',
            route: '/itinerarios',
          },
          {
            scope: 'Mídia',
            text: 'Imagens da Wikimedia espelhadas no armazenamento próprio do projeto para carregamento mais estável e independente.',
          },
        ],
      },
      {
        title: 'Melhorias e correções',
        items: [
          {
            scope: 'Privacidade',
            text: 'Páginas de Cookies e Privacidade padronizadas no mesmo registro editorial e largura de leitura do Changelog.',
            route: '/cookies',
          },
          {
            scope: 'Legal',
            text: 'Política de privacidade atualizada com explicação clara de uso local, armazenamento e ausência de rastreamento comercial.',
            route: '/privacidade',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.4.0',
    date: '21/11/2026',
    isoDate: '2026-11-21',
    title: 'Nova identidade visual, leitura móvel e pacote enxuto',
    summary:
      'Nova identidade editorial com pigmentos brasileiros, índice de capítulos redesenhado no celular, tour guiado por página e carregamento mais leve nas leituras e no mapa.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.4.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Design',
            text: 'Identidade visual renovada com paleta de pigmentos brasileiros, selos perfurados, carimbos editoriais e ícones unificados.',
          },
          {
            scope: 'Início',
            text: 'Seção "Por onde começar" reorganizada com exemplos reais e caminhos diretos para leituras, grafo, mapa, itinerários e acervo.',
            route: '/',
          },
          {
            scope: 'Leituras',
            text: 'Índice de capítulos redesenhado no celular em barra compacta com progresso, setas de navegação e folha acessível.',
            route: '/leituras',
          },
          {
            scope: 'Tour',
            text: 'Tour guiado automático na primeira visita a cada rota, com retorno suave ao topo ao iniciar e ao concluir.',
          },
          {
            scope: 'Privacidade',
            text: 'Nova página de Cookies e armazenamento explicando o que fica salvo no navegador e permitindo rever os tours.',
            route: '/cookies',
          },
        ],
      },
      {
        title: 'Conteúdo e exploração',
        items: [
          {
            scope: 'Leituras',
            text: 'Leituras de Estado e Revolução ampliadas com linha do tempo, rede de relações e novas fontes documentadas.',
            route: '/leituras',
          },
          {
            scope: 'Grafo e Mapa',
            text: 'Semântica e paleta das famílias de conexão ajustadas para melhorar a distinção visual e unificar registros do Brasil e de Portugal.',
            route: '/mapa',
          },
        ],
      },
      {
        title: 'Desempenho e correções',
        items: [
          {
            scope: 'Carregamento',
            text: 'Leituras e verbetes passam a usar um pacote enxuto, e os contornos do globo carregam apenas ao abrir o mapa.',
          },
          {
            scope: 'Navegação',
            text: 'Eliminado o salto do cabeçalho nas rotas de tela cheia (grafo e mapa) e corrigido o carregamento de estilos em prévias locais.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.3.0',
    date: '20/11/2026',
    isoDate: '2026-11-20',
    title: 'Mapa-múndi histórico, itinerários lineares e novas leituras',
    summary:
      'Estreia do mapa-múndi interativo no tempo, leitura passo a passo nos itinerários e ampliação do acervo com cinco leituras completas.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.3.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Mapa',
            text: 'Mapa-múndi histórico e geopolítico com globo 3D, linha do tempo por décadas, marcos, mesa de estudo e versão acessível em tabela.',
            route: '/mapa',
          },
          {
            scope: 'Itinerários',
            text: 'Percursos guiados por perguntas com leitura linear de parada em parada, desvios opcionais e sugestões para ir além.',
            route: '/itinerarios',
          },
          {
            scope: 'Grafo',
            text: 'Links compartilháveis de caminho entre dois verbetes, cartão inicial "Por onde começar" e sugestão dos próximos vizinhos.',
            route: '/grafos',
          },
          {
            scope: 'Acervo',
            text: 'Busca centralizada, paginação por URL nos catálogos e botão "Surpreenda-me" em leituras, itinerários, acervo, grafo e mapa.',
            route: '/acervo',
          },
        ],
      },
      {
        title: 'Conteúdo',
        items: [
          {
            scope: 'Leituras',
            text: 'Publicação das leituras Era Vargas, Golpe de 1964, Nazismo, Stalinismo e Trabalhismo, somando 20 itinerários no catálogo.',
            route: '/leituras',
          },
          {
            scope: 'Relações',
            text: 'Mais de 260 novas relações históricas com fonte documentada ligando acontecimentos, instituições, pessoas e obras.',
          },
        ],
      },
    ],
  },
  {
    version: 'v0.1.0',
    date: '06/11/2026',
    isoDate: '2026-11-06',
    title: 'Primeira publicação pública do ATLAS',
    summary:
      'Lançamento inicial do acervo educacional com leituras contínuas, catálogo de verbetes, grafo de relações e transparência de fontes.',
    curated: true,
    githubUrl: 'https://github.com/bellussi1/ATLAS/releases/tag/v0.1.0',
    sections: [
      {
        title: 'Novidades',
        items: [
          {
            scope: 'Leituras',
            text: 'Primeiras leituras contínuas em 12 capítulos (Marxismo, Liberalismo, Social-democracia e Anarquismo) com termos clicáveis e fontes por capítulo.',
            route: '/leituras',
          },
          {
            scope: 'Acervo',
            text: 'Catálogos navegáveis por tipo de registro: pessoas, obras, fontes, países, regimes, partidos, instituições, acontecimentos, conceitos e lugares.',
            route: '/acervo',
          },
          {
            scope: 'Grafo',
            text: 'Visualização interativa da rede de relações com filtros por família, busca rápida e navegação completa por teclado.',
            route: '/grafos',
          },
          {
            scope: 'Transparência',
            text: 'Página de Privacidade detalhando a medição agregada sem rastreamento individual e atribuição pública de licenças.',
            route: '/privacidade',
          },
        ],
      },
    ],
  },
];
