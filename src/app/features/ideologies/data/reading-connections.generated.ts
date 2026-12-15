// Gerado por scripts/content/build-reading-links.mjs. Não editar à mão: rode `npm run content:links`.

export interface DerivedReadingConnection {
  readonly slug: string;
  readonly relation: 'contraste' | 'continuidade' | 'divergencia' | 'aprofundamento';
  readonly question: string;
  /** Documented relation of the graph, or the chapter where one reading treats the other. */
  readonly reason: string;
}

/** Connections derived from the graph and the chapters, added after the curated ones. */
export const DERIVED_READING_CONNECTIONS: Readonly<
  Record<string, readonly DerivedReadingConnection[]>
> = {
  'abdias-do-nascimento': [
    {
      slug: 'zumbi-dos-palmares',
      relation: 'aprofundamento',
      question: 'Que contexto Zumbi dos Palmares acrescenta ao que se leu em Abdias do Nascimento?',
      reason:
        'A leitura de Abdias do Nascimento trata de Zumbi dos Palmares no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Ditadura militar brasileira acrescenta ao que se leu em Abdias do Nascimento?',
      reason:
        'A leitura de Abdias do Nascimento trata de Ditadura militar brasileira no capítulo “História e épocas”.',
    },
    {
      slug: 'apartheid',
      relation: 'aprofundamento',
      question: 'Que contexto Apartheid acrescenta ao que se leu em Abdias do Nascimento?',
      reason:
        'A leitura de Apartheid retoma Abdias do Nascimento no capítulo “Conexões com outras tradições”.',
    },
  ],
  aceleracionismo: [
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Aceleracionismo?',
      reason: 'Karl Marx é citado como precursor pelo Aceleracionismo.',
    },
    {
      slug: 'capitalismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Aceleracionismo para Capitalismo?',
      reason: 'Aceleracionismo influenciou Capitalismo.',
    },
  ],
  'adam-smith': [
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Adam Smith?',
      reason: 'Georgismo associado a Adam Smith.',
    },
    {
      slug: 'henri-de-saint-simon',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Adam Smith para Henri de Saint-Simon?',
      reason: 'Adam Smith influenciou Henri de Saint-Simon.',
    },
    {
      slug: 'revolucao-industrial',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Industrial acrescenta ao que se leu em Adam Smith?',
      reason:
        'Revolução Industrial ofereceu o cenário inicial da divisão manufatureira do trabalho analisada por Adam Smith.',
    },
  ],
  'ai-5': [
    {
      slug: 'congresso-nacional-do-brasil',
      relation: 'aprofundamento',
      question:
        'Que contexto Congresso Nacional do Brasil acrescenta ao que se leu em Ato Institucional nº 5?',
      reason:
        'Ato Institucional n.º 5 fechou por tempo indeterminado o Congresso Nacional do Brasil.',
    },
    {
      slug: 'golpe-de-1964',
      relation: 'aprofundamento',
      question: 'Que contexto Golpe de 1964 acrescenta ao que se leu em Ato Institucional nº 5?',
      reason:
        'Ato Institucional n.º 5 foi decretado quatro anos depois de Golpe de Estado no Brasil em 1964.',
    },
    {
      slug: 'tortura',
      relation: 'aprofundamento',
      question: 'Que contexto Tortura acrescenta ao que se leu em Ato Institucional nº 5?',
      reason: 'Ato Institucional n.º 5 contribuiu para Tortura.',
    },
  ],
  ambientalismo: [
    {
      slug: 'ecologia-profunda',
      relation: 'aprofundamento',
      question: 'Que contexto Ecologia profunda acrescenta ao que se leu em Ambientalismo?',
      reason: 'Ecologia profunda pertence ao Ambientalismo.',
    },
    {
      slug: 'chico-mendes',
      relation: 'aprofundamento',
      question: 'Que contexto Chico Mendes acrescenta ao que se leu em Ambientalismo?',
      reason: 'A leitura de Ambientalismo trata de Chico Mendes no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'ecossocialismo',
      relation: 'aprofundamento',
      question: 'Que contexto Ecossocialismo acrescenta ao que se leu em Ambientalismo?',
      reason:
        'A leitura de Ambientalismo trata de Ecossocialismo no capítulo “Correntes e vertentes”.',
    },
  ],
  anarcocapitalismo: [
    {
      slug: 'escola-austriaca',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Escola Austríaca para Anarcocapitalismo?',
      reason: 'Escola Austríaca influenciou Anarcocapitalismo.',
    },
    {
      slug: 'objetivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Objetivismo acrescenta ao que se leu em Anarcocapitalismo?',
      reason:
        'A leitura de Anarcocapitalismo trata de Objetivismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'paleoconservadorismo',
      relation: 'aprofundamento',
      question: 'Que contexto Paleoconservadorismo acrescenta ao que se leu em Anarcocapitalismo?',
      reason:
        'A leitura de Anarcocapitalismo trata de Paleoconservadorismo no capítulo “História e épocas”.',
    },
  ],
  anarcoprimitivismo: [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Anarcoprimitivismo para Revolução?',
      reason: 'Anarcoprimitivismo influenciou Revolução.',
    },
  ],
  anarcossindicalismo: [
    {
      slug: 'noam-chomsky',
      relation: 'aprofundamento',
      question: 'Que contexto Noam Chomsky acrescenta ao que se leu em Anarcossindicalismo?',
      reason: 'Noam Chomsky é associado ao movimento Anarcossindicalismo.',
    },
    {
      slug: 'sindicalismo-revolucionario',
      relation: 'aprofundamento',
      question:
        'Que contexto Sindicalismo revolucionário acrescenta ao que se leu em Anarcossindicalismo?',
      reason: 'Anarcossindicalismo associação documentada com Sindicalismo revolucionário.',
    },
  ],
  anarquismo: [
    {
      slug: 'socialismo-libertario',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Anarquismo para Socialismo libertário?',
      reason: 'Anarquismo influenciou Socialismo libertário.',
    },
    {
      slug: 'anarcocomunismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocomunismo acrescenta ao que se leu em Anarquismo?',
      reason:
        'A leitura de Anarquismo trata de Anarcocomunismo no capítulo “Palavras que dividem a tradição”.',
    },
    {
      slug: 'anarcossindicalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcossindicalismo acrescenta ao que se leu em Anarquismo?',
      reason:
        'A leitura de Anarquismo trata de Anarcossindicalismo no capítulo “Palavras que dividem a tradição”.',
    },
  ],
  antissemitismo: [
    {
      slug: 'estado-novo',
      relation: 'aprofundamento',
      question: 'Que contexto Estado Novo acrescenta ao que se leu em Antissemitismo?',
      reason:
        'A leitura de Antissemitismo trata de Estado Novo no capítulo “Experiências históricas”.',
    },
    {
      slug: 'jeremy-corbyn',
      relation: 'aprofundamento',
      question: 'Que contexto Jeremy Corbyn acrescenta ao que se leu em Antissemitismo?',
      reason:
        'A leitura de Jeremy Corbyn retoma Antissemitismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'reforma-protestante',
      relation: 'aprofundamento',
      question: 'Que contexto Reforma Protestante acrescenta ao que se leu em Antissemitismo?',
      reason:
        'A leitura de Antissemitismo trata de Reforma Protestante no capítulo “Origens e formação”.',
    },
  ],
  'antonio-gramsci': [
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Karl Marx para Antonio Gramsci?',
      reason: 'Antonio Gramsci é listado no Wikidata como influenciado por Karl Marx.',
    },
    {
      slug: 'norberto-bobbio',
      relation: 'aprofundamento',
      question: 'Que contexto Norberto Bobbio acrescenta ao que se leu em Antonio Gramsci?',
      reason:
        'A leitura de Norberto Bobbio retoma Antonio Gramsci no capítulo “Pensadores e obras”.',
    },
  ],
  apartheid: [
    {
      slug: 'nelson-mandela',
      relation: 'divergencia',
      question: 'Em que ponto Nelson Mandela e Apartheid se separam?',
      reason: 'Nelson Mandela lutou contra o Apartheid.',
    },
    {
      slug: 'pan-africanismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-africanismo acrescenta ao que se leu em Apartheid?',
      reason:
        'A leitura de Apartheid trata de Pan-africanismo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'abdias-do-nascimento',
      relation: 'aprofundamento',
      question: 'Que contexto Abdias do Nascimento acrescenta ao que se leu em Apartheid?',
      reason:
        'A leitura de Apartheid trata de Abdias do Nascimento no capítulo “Conexões com outras tradições”.',
    },
  ],
  'aquecimento-global': [
    {
      slug: 'ecossocialismo',
      relation: 'aprofundamento',
      question: 'Que contexto Ecossocialismo acrescenta ao que se leu em Aquecimento global?',
      reason:
        'A leitura de Aquecimento global trata de Ecossocialismo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Aquecimento global?',
      reason:
        'A leitura de Aquecimento global trata de Guerra Fria no capítulo “História e épocas”.',
    },
    {
      slug: 'papa-francisco',
      relation: 'aprofundamento',
      question: 'Que contexto Papa Francisco acrescenta ao que se leu em Aquecimento global?',
      reason:
        'A leitura de Papa Francisco retoma Aquecimento global no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  'augusto-pinochet': [
    {
      slug: 'salvador-allende',
      relation: 'aprofundamento',
      question: 'Que contexto Salvador Allende acrescenta ao que se leu em Augusto Pinochet?',
      reason:
        'A leitura de Augusto Pinochet trata de Salvador Allende no capítulo “Origens e formação”.',
    },
    {
      slug: 'direitos-humanos',
      relation: 'divergencia',
      question: 'Em que ponto Direitos humanos e Augusto Pinochet se separam?',
      reason: 'Augusto Pinochet criticou / reagiu contra Direitos humanos.',
    },
    {
      slug: 'golpe-de-1964',
      relation: 'aprofundamento',
      question: 'Que contexto Golpe de 1964 acrescenta ao que se leu em Augusto Pinochet?',
      reason:
        'A leitura de Golpe de 1964 retoma Augusto Pinochet no capítulo “Protagonistas e relatos”.',
    },
  ],
  'bernie-sanders': [
    {
      slug: 'direitos-civis',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Bernie Sanders para Direitos civis?',
      reason: 'Bernie Sanders influenciou Direitos civis.',
    },
    {
      slug: 'guerra-do-vietna',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Bernie Sanders para Guerra do Vietnã?',
      reason: 'Bernie Sanders influenciou Guerra do Vietnã.',
    },
  ],
  bonapartismo: [
    {
      slug: 'colonialismo-e-imperialismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Colonialismo e imperialismo acrescenta ao que se leu em Bonapartismo?',
      reason: 'Imperialismo associado a Bonapartismo.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Bonapartismo?',
      reason: 'A leitura de Bonapartismo trata de Karl Marx no capítulo “Pensadores e obras”.',
    },
  ],
  'bretton-woods': [
    {
      slug: 'milton-friedman',
      relation: 'aprofundamento',
      question: 'Que contexto Milton Friedman acrescenta ao que se leu em Bretton Woods?',
      reason:
        'A leitura de Bretton Woods trata de Milton Friedman no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'capitalismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Acordos de Bretton Woods para Capitalismo?',
      reason:
        'Acordos de Bretton Woods estabilizou os fluxos de comércio e investimento da expansão do pós-1945 do Capitalismo.',
    },
    {
      slug: 'tecnocracia',
      relation: 'aprofundamento',
      question: 'Que contexto Tecnocracia acrescenta ao que se leu em Bretton Woods?',
      reason:
        'A leitura de Tecnocracia retoma Bretton Woods no capítulo “Experiências históricas”.',
    },
  ],
  capitalismo: [
    {
      slug: 'joseph-schumpeter',
      relation: 'aprofundamento',
      question: 'Que contexto Joseph Schumpeter acrescenta ao que se leu em Capitalismo?',
      reason: 'Joseph Schumpeter associação documentada com Capitalismo.',
    },
    {
      slug: 'aceleracionismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Aceleracionismo para Capitalismo?',
      reason: 'Aceleracionismo influenciou Capitalismo.',
    },
    {
      slug: 'bretton-woods',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Acordos de Bretton Woods para Capitalismo?',
      reason:
        'Acordos de Bretton Woods estabilizou os fluxos de comércio e investimento da expansão do pós-1945 do Capitalismo.',
    },
  ],
  carlismo: [
    {
      slug: 'guerra-civil-espanhola',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Espanhola acrescenta ao que se leu em Carlismo?',
      reason:
        'A leitura de Carlismo trata de Guerra Civil Espanhola no capítulo “História e épocas”.',
    },
  ],
  'carlos-lacerda': [
    {
      slug: 'joao-goulart',
      relation: 'aprofundamento',
      question: 'Que contexto João Goulart acrescenta ao que se leu em Carlos Lacerda?',
      reason: 'Carlos Lacerda associado a João Goulart.',
    },
    {
      slug: 'congresso-nacional-do-brasil',
      relation: 'aprofundamento',
      question:
        'Que contexto Congresso Nacional do Brasil acrescenta ao que se leu em Carlos Lacerda?',
      reason:
        'A leitura de Congresso Nacional do Brasil retoma Carlos Lacerda no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'janio-quadros',
      relation: 'aprofundamento',
      question: 'Que contexto Jânio Quadros acrescenta ao que se leu em Carlos Lacerda?',
      reason: 'A leitura de Jânio Quadros retoma Carlos Lacerda no capítulo “História e épocas”.',
    },
  ],
  'charles-fourier': [
    {
      slug: 'robert-owen',
      relation: 'aprofundamento',
      question: 'Que contexto Robert Owen acrescenta ao que se leu em Charles Fourier?',
      reason: 'Charles Fourier associado a Robert Owen.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Charles Fourier?',
      reason: 'A leitura de Charles Fourier trata de Karl Marx no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'henri-de-saint-simon',
      relation: 'aprofundamento',
      question: 'Que contexto Henri de Saint-Simon acrescenta ao que se leu em Charles Fourier?',
      reason:
        'A leitura de Henri de Saint-Simon retoma Charles Fourier no capítulo “Pensadores e obras”.',
    },
  ],
  'che-guevara': [
    {
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Che Guevara?',
      reason: 'Che Guevara lutou ao lado de Fidel Castro.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Che Guevara?',
      reason: 'Che Guevara é classificado em associação com Karl Marx.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Che Guevara para Revolução?',
      reason: 'Che Guevara influenciou Revolução.',
    },
  ],
  'chico-mendes': [
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Chico Mendes?',
      reason: 'Chico Mendes associado a Organização das Nações Unidas.',
    },
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question: 'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Chico Mendes?',
      reason:
        'A leitura de Chico Mendes trata de Luiz Inácio Lula da Silva no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Ditadura militar brasileira acrescenta ao que se leu em Chico Mendes?',
      reason:
        'A leitura de Chico Mendes trata de Ditadura militar brasileira no capítulo “Origens e formação”.',
    },
  ],
  'colonialismo-e-imperialismo': [
    {
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Bonapartismo acrescenta ao que se leu em Colonialismo e imperialismo?',
      reason: 'Imperialismo associado a Bonapartismo.',
    },
    {
      slug: 'fidel-castro',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Fidel Castro para Imperialismo?',
      reason: 'Fidel Castro influenciou Imperialismo.',
    },
    {
      slug: 'descolonizacao',
      relation: 'aprofundamento',
      question:
        'Que contexto Descolonização acrescenta ao que se leu em Colonialismo e imperialismo?',
      reason:
        'A leitura de Colonialismo e imperialismo trata de Descolonização no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  'colonizacao-espanhola-da-america': [
    {
      slug: 'simon-bolivar',
      relation: 'aprofundamento',
      question:
        'Que contexto Simón Bolívar acrescenta ao que se leu em Colonização espanhola da América?',
      reason:
        'A leitura de Colonização espanhola da América trata de Simón Bolívar no capítulo “História e épocas”.',
    },
  ],
  'comunismo-de-conselhos': [
    {
      slug: 'revolucao-hungara-de-1956',
      relation: 'aprofundamento',
      question:
        'Que contexto Revolução Húngara de 1956 acrescenta ao que se leu em Comunismo de conselhos?',
      reason:
        'A leitura de Revolução Húngara de 1956 retoma Comunismo de conselhos no capítulo “Pilares e princípios”.',
    },
  ],
  'congresso-nacional-do-brasil': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Congresso Nacional do Brasil?',
      reason: 'Congresso Nacional do Brasil associado a Estado.',
    },
    {
      slug: 'carlos-lacerda',
      relation: 'aprofundamento',
      question:
        'Que contexto Carlos Lacerda acrescenta ao que se leu em Congresso Nacional do Brasil?',
      reason:
        'A leitura de Congresso Nacional do Brasil trata de Carlos Lacerda no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'fernando-collor',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Collor acrescenta ao que se leu em Congresso Nacional do Brasil?',
      reason:
        'A leitura de Congresso Nacional do Brasil trata de Fernando Collor no capítulo “História e épocas”.',
    },
  ],
  'constituicao-brasileira-de-1988': [
    {
      slug: 'redemocratizacao-do-brasil',
      relation: 'aprofundamento',
      question:
        'Que contexto Redemocratização do Brasil acrescenta ao que se leu em Constituição Brasileira de 1988?',
      reason:
        'A leitura de Constituição Brasileira de 1988 trata de Redemocratização do Brasil no capítulo “Experiências institucionais”.',
    },
    {
      slug: 'estado-de-direito',
      relation: 'aprofundamento',
      question:
        'Que contexto Estado de direito acrescenta ao que se leu em Constituição Brasileira de 1988?',
      reason:
        'A leitura de Constituição Brasileira de 1988 trata de Estado de direito no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'federalismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Federalismo acrescenta ao que se leu em Constituição Brasileira de 1988?',
      reason:
        'A leitura de Constituição Brasileira de 1988 trata de Federalismo no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  'constituinte-de-1987': [
    {
      slug: 'tancredo-neves',
      relation: 'aprofundamento',
      question:
        'Que contexto Tancredo Neves acrescenta ao que se leu em Assembleia Nacional Constituinte de 1987?',
      reason:
        'A leitura de Assembleia Nacional Constituinte de 1987 trata de Tancredo Neves no capítulo “Origens e formação”.',
    },
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question:
        'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Assembleia Nacional Constituinte de 1987?',
      reason:
        'A leitura de Assembleia Nacional Constituinte de 1987 trata de Luiz Inácio Lula da Silva no capítulo “Pensadores e obras”.',
    },
  ],
  corporativismo: [
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Corporativismo?',
      reason: 'Getúlio Vargas foi palco Corporativismo.',
    },
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Corporativismo para Estado?',
      reason: 'Corporativismo influenciou Estado.',
    },
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Corporativismo?',
      reason:
        'A leitura de Austrofascismo retoma Corporativismo no capítulo “Pilares e princípios”.',
    },
  ],
  'daniel-ortega': [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Daniel Ortega para Revolução?',
      reason: 'Daniel Ortega influenciou Revolução.',
    },
    {
      slug: 'uniao-europeia',
      relation: 'divergencia',
      question: 'Em que ponto União Europeia e Daniel Ortega se separam?',
      reason: 'Daniel Ortega sancionou União Europeia.',
    },
    {
      slug: 'direitos-humanos',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Daniel Ortega para Direitos humanos?',
      reason: 'Daniel Ortega influenciou Direitos humanos.',
    },
  ],
  democracia: [
    {
      slug: 'democracia-direta',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia direta acrescenta ao que se leu em Democracia?',
      reason:
        'A leitura de Democracia trata de Democracia direta no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'oea',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Organização dos Estados Americanos para Democracia representativa?',
      reason: 'Organização dos Estados Americanos influenciou Democracia representativa.',
    },
    {
      slug: 'social-democracia',
      relation: 'aprofundamento',
      question: 'Que contexto Social-democracia acrescenta ao que se leu em Democracia?',
      reason:
        'A leitura de Democracia trata de Social-democracia no capítulo “Marcos e ondas históricas”.',
    },
  ],
  'deodoro-da-fonseca': [
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Paraguai acrescenta ao que se leu em Deodoro da Fonseca?',
      reason: 'Deodoro da Fonseca participou de Guerra do Paraguai.',
    },
    {
      slug: 'escravidao-e-abolicao',
      relation: 'aprofundamento',
      question:
        'Que contexto Escravidão e abolição acrescenta ao que se leu em Deodoro da Fonseca?',
      reason:
        'A leitura de Deodoro da Fonseca trata de Escravidão e abolição no capítulo “História e épocas”.',
    },
    {
      slug: 'congresso-nacional-do-brasil',
      relation: 'aprofundamento',
      question:
        'Que contexto Congresso Nacional do Brasil acrescenta ao que se leu em Deodoro da Fonseca?',
      reason:
        'A leitura de Congresso Nacional do Brasil retoma Deodoro da Fonseca no capítulo “História e épocas”.',
    },
  ],
  descolonizacao: [
    {
      slug: 'nao-alinhados',
      relation: 'aprofundamento',
      question:
        'Que contexto Movimento dos Países Não Alinhados acrescenta ao que se leu em Descolonização?',
      reason:
        'A leitura de Descolonização trata de Movimento dos Países Não Alinhados no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'pan-africanismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-africanismo acrescenta ao que se leu em Descolonização?',
      reason:
        'A leitura de Descolonização trata de Pan-africanismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'mahatma-gandhi',
      relation: 'aprofundamento',
      question: 'Que contexto Mahatma Gandhi acrescenta ao que se leu em Descolonização?',
      reason:
        'A leitura de Descolonização trata de Mahatma Gandhi no capítulo “Pensadores e obras”.',
    },
  ],
  desenvolvimentismo: [
    {
      slug: 'juscelino-kubitschek',
      relation: 'aprofundamento',
      question: 'Que contexto Juscelino Kubitschek acrescenta ao que se leu em Desenvolvimentismo?',
      reason:
        'A leitura de Desenvolvimentismo trata de Juscelino Kubitschek no capítulo “História e épocas”.',
    },
    {
      slug: 'raul-prebisch',
      relation: 'aprofundamento',
      question: 'Que contexto Raúl Prebisch acrescenta ao que se leu em Desenvolvimentismo?',
      reason:
        'A leitura de Desenvolvimentismo trata de Raúl Prebisch no capítulo “Origens e formação”.',
    },
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Desenvolvimentismo?',
      reason:
        'A leitura de Fernando Henrique Cardoso retoma Desenvolvimentismo no capítulo “Pilares e princípios”.',
    },
  ],
  'dilma-rousseff': [
    {
      slug: 'era-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Era Vargas acrescenta ao que se leu em Dilma Rousseff?',
      reason: 'A leitura de Era Vargas retoma Dilma Rousseff no capítulo “Intérpretes e obras”.',
    },
  ],
  'direitos-civis': [
    {
      slug: 'bernie-sanders',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Bernie Sanders para Direitos civis?',
      reason: 'Bernie Sanders influenciou Direitos civis.',
    },
    {
      slug: 'guerra-civil-americana',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Americana acrescenta ao que se leu em Direitos civis?',
      reason:
        'A leitura de Direitos civis trata de Guerra Civil Americana no capítulo “História e épocas”.',
    },
    {
      slug: 'martin-luther-king-jr',
      relation: 'aprofundamento',
      question: 'Que contexto Martin Luther King Jr. acrescenta ao que se leu em Direitos civis?',
      reason: 'Martin Luther King Jr. liderou o movimento pelos Direitos civis.',
    },
  ],
  'direitos-humanos': [
    {
      slug: 'augusto-pinochet',
      relation: 'divergencia',
      question: 'Em que ponto Augusto Pinochet e Direitos humanos se separam?',
      reason: 'Augusto Pinochet criticou / reagiu contra Direitos humanos.',
    },
    {
      slug: 'daniel-ortega',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Daniel Ortega para Direitos humanos?',
      reason: 'Daniel Ortega influenciou Direitos humanos.',
    },
    {
      slug: 'malcolm-x',
      relation: 'aprofundamento',
      question: 'Que contexto Malcolm X acrescenta ao que se leu em Direitos humanos?',
      reason: 'Malcolm X associado a Direitos humanos.',
    },
  ],
  'diretas-ja': [
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question: 'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Diretas Já?',
      reason: 'Luiz Inácio Lula da Silva participou de Diretas Já.',
    },
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question: 'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Diretas Já?',
      reason: 'Fernando Henrique Cardoso participou de Diretas Já.',
    },
    {
      slug: 'tancredo-neves',
      relation: 'aprofundamento',
      question: 'Que contexto Tancredo Neves acrescenta ao que se leu em Diretas Já?',
      reason: 'A leitura de Diretas Já trata de Tancredo Neves no capítulo “História e épocas”.',
    },
  ],
  'dissolucao-da-uniao-sovietica': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Dissolução da União Soviética?',
      reason: 'Dissolução da União Soviética associação documentada com Estado.',
    },
    {
      slug: 'otan',
      relation: 'aprofundamento',
      question: 'Que contexto OTAN acrescenta ao que se leu em Dissolução da União Soviética?',
      reason:
        'A leitura de OTAN retoma Dissolução da União Soviética no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Dissolução da União Soviética?',
      reason:
        'A leitura de Partido Comunista da União Soviética retoma Dissolução da União Soviética no capítulo “História e épocas”.',
    },
  ],
  'ditadura-militar-brasileira': [
    {
      slug: 'juscelino-kubitschek',
      relation: 'divergencia',
      question: 'Em que ponto Juscelino Kubitschek e Ditadura militar brasileira se separam?',
      reason:
        'Juscelino Kubitschek sofreu perseguição e teve morte apurada sob a Ditadura militar brasileira.',
    },
    {
      slug: 'joao-goulart',
      relation: 'divergencia',
      question: 'Em que ponto João Goulart e Ditadura militar brasileira se separam?',
      reason: 'Ditadura militar brasileira depôs João Goulart.',
    },
    {
      slug: 'lei-da-anistia',
      relation: 'aprofundamento',
      question:
        'Que contexto Lei da Anistia acrescenta ao que se leu em Ditadura militar brasileira?',
      reason: 'Lei da Anistia foi sancionada ainda durante a Ditadura militar brasileira.',
    },
  ],
  ecossocialismo: [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Ecossocialismo para Revolução?',
      reason: 'Ecossocialismo influenciou Revolução.',
    },
    {
      slug: 'aquecimento-global',
      relation: 'aprofundamento',
      question: 'Que contexto Aquecimento global acrescenta ao que se leu em Ecossocialismo?',
      reason:
        'A leitura de Aquecimento global retoma Ecossocialismo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Ecossocialismo?',
      reason: 'A leitura de Ecossocialismo trata de Karl Marx no capítulo “Pensadores e obras”.',
    },
  ],
  'era-vargas': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Era Vargas para Estado?',
      reason: 'Era Vargas influenciou Estado.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Era Vargas?',
      reason: 'Era Vargas associado a Getúlio Vargas.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Era Vargas para Revolução?',
      reason: 'Era Vargas influenciou Revolução.',
    },
  ],
  'escandalo-do-mensalao': [
    {
      slug: 'partido-da-social-democracia-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido da Social Democracia Brasileira acrescenta ao que se leu em Escândalo do mensalão?',
      reason:
        'A leitura de Escândalo do mensalão trata de Partido da Social Democracia Brasileira no capítulo “Origens e formação”.',
    },
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question:
        'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Escândalo do mensalão?',
      reason:
        'A leitura de Escândalo do mensalão trata de Luiz Inácio Lula da Silva no capítulo “O que é?”.',
    },
  ],
  'escola-austriaca': [
    {
      slug: 'ronald-reagan',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Escola Austríaca para Ronald Reagan?',
      reason: 'Escola Austríaca influenciou Ronald Reagan.',
    },
    {
      slug: 'milton-friedman',
      relation: 'aprofundamento',
      question: 'Que contexto Milton Friedman acrescenta ao que se leu em Escola Austríaca?',
      reason:
        'A leitura de Escola Austríaca trata de Milton Friedman no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'neoliberalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Neoliberalismo acrescenta ao que se leu em Escola Austríaca?',
      reason:
        'A leitura de Escola Austríaca trata de Neoliberalismo no capítulo “Experiências históricas”.',
    },
  ],
  'escola-keynesiana': [
    {
      slug: 'salario-minimo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Salário mínimo para Escola keynesiana?',
      reason: 'Salário mínimo influenciou Escola keynesiana.',
    },
    {
      slug: 'bretton-woods',
      relation: 'aprofundamento',
      question: 'Que contexto Bretton Woods acrescenta ao que se leu em Escola keynesiana?',
      reason:
        'Acordos de Bretton Woods institucionalizou a coordenação monetária internacional sob influência da Escola keynesiana.',
    },
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Escola keynesiana para Estado?',
      reason: 'Escola keynesiana influenciou Estado.',
    },
  ],
  'escravidao-e-abolicao': [
    {
      slug: 'independencia-do-brasil',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Independência do Brasil para Império do Brasil?',
      reason:
        'Independência do Brasil instaurou a organização constitucional do Império do Brasil.',
    },
    {
      slug: 'primeira-republica',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Império do Brasil para Primeira República Brasileira?',
      reason:
        'Império do Brasil foi deposto pelo golpe de 15 de novembro de 1889 que inaugurou a Primeira República Brasileira.',
    },
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question:
        'Que contexto Guerra do Paraguai acrescenta ao que se leu em Escravidão e abolição?',
      reason: 'Império do Brasil participou de Guerra do Paraguai.',
    },
  ],
  estado: [
    {
      slug: 'evo-morales',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Evo Morales para Estado?',
      reason: 'Evo Morales influenciou Estado.',
    },
    {
      slug: 'olof-palme',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Olof Palme para Estado?',
      reason: 'Olof Palme influenciou Estado.',
    },
    {
      slug: 'paul-von-hindenburg',
      relation: 'aprofundamento',
      question: 'Que contexto Paul von Hindenburg acrescenta ao que se leu em Estado?',
      reason: 'Paul von Hindenburg associado a Estado.',
    },
  ],
  'estado-de-direito': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Estado de direito para Estado?',
      reason: 'Estado de direito influenciou Estado.',
    },
    {
      slug: 'sociedade-das-nacoes',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade das Nações acrescenta ao que se leu em Estado de direito?',
      reason:
        'A leitura de Sociedade das Nações retoma Estado de direito no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'constituicao-brasileira-de-1988',
      relation: 'aprofundamento',
      question:
        'Que contexto Constituição Brasileira de 1988 acrescenta ao que se leu em Estado de direito?',
      reason:
        'A leitura de Constituição Brasileira de 1988 retoma Estado de direito no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  'estado-novo': [
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Estado Novo?',
      reason: 'Getúlio Vargas instaurou o Estado Novo (Brasil).',
    },
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Estado Novo?',
      reason: 'Estado Novo (Brasil) contribuiu para Estado.',
    },
    {
      slug: 'nacionalismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Estado Novo (Brasil) para Nacionalismo?',
      reason: 'Estado Novo (Brasil) influenciou Nacionalismo.',
    },
  ],
  eurasianismo: [
    {
      slug: 'nacional-bolchevismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nacional-bolchevismo acrescenta ao que se leu em Eurasianismo?',
      reason:
        'A leitura de Eurasianismo trata de Nacional-bolchevismo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Eurasianismo para Revolução?',
      reason: 'Eurasianismo influenciou Revolução.',
    },
    {
      slug: 'tradicionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Tradicionalismo acrescenta ao que se leu em Eurasianismo?',
      reason:
        'A leitura de Eurasianismo trata de Tradicionalismo no capítulo “Pensadores e obras”.',
    },
  ],
  'eurico-gaspar-dutra': [
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Eurico Gaspar Dutra?',
      reason: 'Eurico Gaspar Dutra participou de Segunda Guerra Mundial.',
    },
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Eurico Gaspar Dutra?',
      reason: 'Eurico Gaspar Dutra participou de Estado.',
    },
    {
      slug: 'oswaldo-aranha',
      relation: 'aprofundamento',
      question: 'Que contexto Oswaldo Aranha acrescenta ao que se leu em Eurico Gaspar Dutra?',
      reason:
        'A leitura de Oswaldo Aranha retoma Eurico Gaspar Dutra no capítulo “Pensadores e obras”.',
    },
  ],
  'evo-morales': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Evo Morales para Estado?',
      reason: 'Evo Morales influenciou Estado.',
    },
    {
      slug: 'oea',
      relation: 'aprofundamento',
      question:
        'Que contexto Organização dos Estados Americanos acrescenta ao que se leu em Evo Morales?',
      reason:
        'A leitura de Organização dos Estados Americanos retoma Evo Morales no capítulo “História e épocas”.',
    },
  ],
  falangismo: [
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Falangismo?',
      reason: 'A leitura de Falangismo trata de Carlismo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'guerra-civil-espanhola',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Espanhola acrescenta ao que se leu em Falangismo?',
      reason:
        'A leitura de Falangismo trata de Guerra Civil Espanhola no capítulo “História e épocas”.',
    },
  ],
  fascismo: [
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Fascismo?',
      reason:
        'Austrofascismo adaptou o corporativismo católico e autoritário da década de 1930 ao modelo do Fascismo.',
    },
    {
      slug: 'falangismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Fascismo para Falangismo?',
      reason: 'Fascismo influenciou Falangismo.',
    },
    {
      slug: 'integralismo-brasileiro',
      relation: 'aprofundamento',
      question: 'Que contexto Integralismo brasileiro acrescenta ao que se leu em Fascismo?',
      reason:
        'A leitura de Fascismo trata de Integralismo brasileiro no capítulo “Marcos e épocas”.',
    },
  ],
  federalismo: [
    {
      slug: 'george-washington',
      relation: 'aprofundamento',
      question: 'Que contexto George Washington acrescenta ao que se leu em Federalismo?',
      reason:
        'A leitura de George Washington retoma Federalismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'revolucao-constitucionalista-de-1932',
      relation: 'aprofundamento',
      question:
        'Que contexto Revolução Constitucionalista de 1932 acrescenta ao que se leu em Federalismo?',
      reason:
        'A leitura de Revolução Constitucionalista de 1932 retoma Federalismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'imperio-do-brasil',
      relation: 'aprofundamento',
      question: 'Que contexto Império do Brasil acrescenta ao que se leu em Federalismo?',
      reason:
        'A leitura de Império do Brasil retoma Federalismo no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  feminismo: [
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Feminismo?',
      reason: 'Feminismo teve o termo cunhado por Charles Fourier.',
    },
    {
      slug: 'divorcio',
      relation: 'aprofundamento',
      question: 'Que contexto Divórcio acrescenta ao que se leu em Feminismo?',
      reason: 'A leitura de Divórcio retoma Feminismo no capítulo “Pilares e princípios”.',
    },
    {
      slug: 'direitos-humanos',
      relation: 'aprofundamento',
      question: 'Que contexto Direitos humanos acrescenta ao que se leu em Feminismo?',
      reason:
        'A leitura de Feminismo trata de Direitos humanos no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  'fernando-collor': [
    {
      slug: 'movimento-democratico-brasileiro',
      relation: 'aprofundamento',
      question:
        'Que contexto Movimento Democrático Brasileiro acrescenta ao que se leu em Fernando Collor?',
      reason: 'Fernando Collor foi filiado a Movimento Democrático Brasileiro (1980).',
    },
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Fernando Collor?',
      reason:
        'A leitura de Fernando Collor trata de Fernando Henrique Cardoso no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question:
        'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Fernando Collor?',
      reason:
        'A leitura de Fernando Collor trata de Luiz Inácio Lula da Silva no capítulo “História e épocas”.',
    },
  ],
  'fernando-henrique-cardoso': [
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Fernando Henrique Cardoso para Luiz Inácio Lula da Silva?',
      reason: 'Fernando Henrique Cardoso influenciou Luiz Inácio Lula da Silva.',
    },
    {
      slug: 'diretas-ja',
      relation: 'aprofundamento',
      question: 'Que contexto Diretas Já acrescenta ao que se leu em Fernando Henrique Cardoso?',
      reason: 'Fernando Henrique Cardoso participou de Diretas Já.',
    },
    {
      slug: 'fernando-collor',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Collor acrescenta ao que se leu em Fernando Henrique Cardoso?',
      reason:
        'A leitura de Fernando Collor retoma Fernando Henrique Cardoso no capítulo “Pensadores e obras”.',
    },
  ],
  'fidel-castro': [
    {
      slug: 'che-guevara',
      relation: 'aprofundamento',
      question: 'Que contexto Che Guevara acrescenta ao que se leu em Fidel Castro?',
      reason: 'Che Guevara lutou ao lado de Fidel Castro.',
    },
    {
      slug: 'jose-marti',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de José Martí para Fidel Castro?',
      reason: 'José Martí influenciou Fidel Castro.',
    },
    {
      slug: 'olof-palme',
      relation: 'aprofundamento',
      question: 'Que contexto Olof Palme acrescenta ao que se leu em Fidel Castro?',
      reason: 'Olof Palme associado a Fidel Castro.',
    },
  ],
  'george-washington': [
    {
      slug: 'simon-bolivar',
      relation: 'aprofundamento',
      question: 'Que contexto Simón Bolívar acrescenta ao que se leu em George Washington?',
      reason:
        'A leitura de George Washington trata de Simón Bolívar no capítulo “Experiências históricas”.',
    },
    {
      slug: 'thomas-paine',
      relation: 'aprofundamento',
      question: 'Que contexto Thomas Paine acrescenta ao que se leu em George Washington?',
      reason:
        'A leitura de George Washington trata de Thomas Paine no capítulo “Pensadores e obras”.',
    },
  ],
  georgismo: [
    {
      slug: 'adam-smith',
      relation: 'aprofundamento',
      question: 'Que contexto Adam Smith acrescenta ao que se leu em Georgismo?',
      reason: 'Georgismo associado a Adam Smith.',
    },
    {
      slug: 'milton-friedman',
      relation: 'aprofundamento',
      question: 'Que contexto Milton Friedman acrescenta ao que se leu em Georgismo?',
      reason: 'A leitura de Georgismo trata de Milton Friedman no capítulo “Pensadores e obras”.',
    },
  ],
  'getulio-vargas': [
    {
      slug: 'julio-prestes',
      relation: 'divergencia',
      question: 'Em que ponto Júlio Prestes e Getúlio Vargas se separam?',
      reason: 'Júlio Prestes foi impedido de assumir pelo movimento de Getúlio Vargas.',
    },
    {
      slug: 'eurico-gaspar-dutra',
      relation: 'aprofundamento',
      question: 'Que contexto Eurico Gaspar Dutra acrescenta ao que se leu em Getúlio Vargas?',
      reason: 'Getúlio Vargas sucedeu Eurico Gaspar Dutra.',
    },
    {
      slug: 'carlos-lacerda',
      relation: 'divergencia',
      question: 'Em que ponto Carlos Lacerda e Getúlio Vargas se separam?',
      reason: 'Carlos Lacerda opôs-se a Getúlio Vargas.',
    },
  ],
  globalizacao: [
    {
      slug: 'bretton-woods',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Acordos de Bretton Woods para Globalização?',
      reason:
        'Acordos de Bretton Woods criou o FMI, o Banco Mundial e o quadro institucional antecedente da Globalização.',
    },
    {
      slug: 'uniao-europeia',
      relation: 'aprofundamento',
      question: 'Que contexto União Europeia acrescenta ao que se leu em Globalização?',
      reason:
        'Globalização acelerou a formação de mercados comuns e blocos regionais como a União Europeia.',
    },
    {
      slug: 'milton-friedman',
      relation: 'aprofundamento',
      question: 'Que contexto Milton Friedman acrescenta ao que se leu em Globalização?',
      reason:
        'A leitura de Globalização trata de Milton Friedman no capítulo “Intérpretes econômicos e formuladores”.',
    },
  ],
  'golpe-de-1964': [
    {
      slug: 'joao-goulart',
      relation: 'divergencia',
      question: 'Em que ponto João Goulart e Golpe de 1964 se separam?',
      reason: 'Golpe de Estado no Brasil em 1964 depôs João Goulart.',
    },
    {
      slug: 'ai-5',
      relation: 'aprofundamento',
      question: 'Que contexto Ato Institucional nº 5 acrescenta ao que se leu em Golpe de 1964?',
      reason:
        'Ato Institucional n.º 5 foi decretado quatro anos depois de Golpe de Estado no Brasil em 1964.',
    },
    {
      slug: 'guerra-da-coreia',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra da Coreia acrescenta ao que se leu em Golpe de 1964?',
      reason:
        'A leitura de Golpe de 1964 trata de Guerra da Coreia no capítulo “Experiências históricas”.',
    },
  ],
  'golpe-no-chile-1973': [
    {
      slug: 'augusto-pinochet',
      relation: 'aprofundamento',
      question: 'Que contexto Augusto Pinochet acrescenta ao que se leu em Golpe no Chile de 1973?',
      reason: 'Augusto Pinochet encabeçou o Golpe de Estado no Chile em 1973.',
    },
    {
      slug: 'salvador-allende',
      relation: 'aprofundamento',
      question: 'Que contexto Salvador Allende acrescenta ao que se leu em Golpe no Chile de 1973?',
      reason: 'Golpe de Estado no Chile em 1973 derrubou Salvador Allende.',
    },
    {
      slug: 'milton-friedman',
      relation: 'aprofundamento',
      question: 'Que contexto Milton Friedman acrescenta ao que se leu em Golpe no Chile de 1973?',
      reason:
        'A leitura de Golpe no Chile de 1973 trata de Milton Friedman no capítulo “Pensadores e obras”.',
    },
  ],
  greve: [
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Greve para Karl Marx?',
      reason: 'Greve influenciou Karl Marx.',
    },
    {
      slug: 'republica-de-weimar',
      relation: 'aprofundamento',
      question: 'Que contexto República de Weimar acrescenta ao que se leu em Greve?',
      reason: 'A leitura de Greve trata de República de Weimar no capítulo “História e épocas”.',
    },
    {
      slug: 'anarquismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarquismo acrescenta ao que se leu em Greve?',
      reason: 'A leitura de Greve trata de Anarquismo no capítulo “Pilares e princípios”.',
    },
  ],
  'guerra-civil-americana': [
    {
      slug: 'paleoconservadorismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Paleoconservadorismo acrescenta ao que se leu em Guerra Civil Americana?',
      reason:
        'A leitura de Paleoconservadorismo retoma Guerra Civil Americana no capítulo “Conexões com outras tradições”.',
    },
  ],
  'guerra-civil-chinesa': [
    {
      slug: 'partido-comunista-da-china',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da China acrescenta ao que se leu em Guerra Civil Chinesa?',
      reason: 'Partido Comunista da China participou de Guerra Civil Chinesa.',
    },
    {
      slug: 'guerra-da-coreia',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra da Coreia acrescenta ao que se leu em Guerra Civil Chinesa?',
      reason:
        'A leitura de Guerra Civil Chinesa trata de Guerra da Coreia no capítulo “Conexões com outras tradições”.',
    },
  ],
  'guerra-civil-espanhola': [
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Guerra Civil Espanhola?',
      reason:
        'A leitura de Guerra Civil Espanhola trata de Carlismo no capítulo “Pilares e princípios”.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto União Soviética acrescenta ao que se leu em Guerra Civil Espanhola?',
      reason: 'União Soviética participou de Guerra Civil Espanhola.',
    },
    {
      slug: 'jose-ortega-y-gasset',
      relation: 'aprofundamento',
      question:
        'Que contexto José Ortega y Gasset acrescenta ao que se leu em Guerra Civil Espanhola?',
      reason:
        'A leitura de José Ortega y Gasset retoma Guerra Civil Espanhola no capítulo “História e épocas”.',
    },
  ],
  'guerra-da-coreia': [
    {
      slug: 'otan',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Organização do Tratado do Atlântico Norte para Guerra da Coreia?',
      reason: 'Organização do Tratado do Atlântico Norte influenciou Guerra da Coreia.',
    },
    {
      slug: 'guerra-civil-chinesa',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Chinesa acrescenta ao que se leu em Guerra da Coreia?',
      reason:
        'A leitura de Guerra Civil Chinesa retoma Guerra da Coreia no capítulo “Conexões com outras tradições”.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Ditadura militar brasileira acrescenta ao que se leu em Guerra da Coreia?',
      reason:
        'A leitura de Ditadura militar brasileira retoma Guerra da Coreia no capítulo “Experiências históricas”.',
    },
  ],
  'guerra-do-iraque': [
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Guerra do Iraque?',
      reason:
        'A leitura de Guerra do Iraque trata de Guerra Fria no capítulo “Pilares e princípios”.',
    },
    {
      slug: 'paleoconservadorismo',
      relation: 'aprofundamento',
      question: 'Que contexto Paleoconservadorismo acrescenta ao que se leu em Guerra do Iraque?',
      reason:
        'A leitura de Paleoconservadorismo retoma Guerra do Iraque no capítulo “História e épocas”.',
    },
  ],
  'guerra-do-paraguai': [
    {
      slug: 'imperio-do-brasil',
      relation: 'aprofundamento',
      question: 'Que contexto Império do Brasil acrescenta ao que se leu em Guerra do Paraguai?',
      reason: 'Império do Brasil participou de Guerra do Paraguai.',
    },
    {
      slug: 'deodoro-da-fonseca',
      relation: 'aprofundamento',
      question: 'Que contexto Deodoro da Fonseca acrescenta ao que se leu em Guerra do Paraguai?',
      reason: 'Deodoro da Fonseca participou de Guerra do Paraguai.',
    },
    {
      slug: 'independencia-do-brasil',
      relation: 'aprofundamento',
      question:
        'Que contexto Independência do Brasil acrescenta ao que se leu em Guerra do Paraguai?',
      reason:
        'A leitura de Independência do Brasil retoma Guerra do Paraguai no capítulo “Impactos sociais e herança republicana”.',
    },
  ],
  'guerra-do-vietna': [
    {
      slug: 'martin-luther-king-jr',
      relation: 'divergencia',
      question: 'Em que ponto Martin Luther King Jr. e Guerra do Vietnã se separam?',
      reason: 'Martin Luther King Jr. opôs-se à Guerra do Vietnã.',
    },
    {
      slug: 'bernie-sanders',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Bernie Sanders para Guerra do Vietnã?',
      reason: 'Bernie Sanders influenciou Guerra do Vietnã.',
    },
    {
      slug: 'nova-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Nova Esquerda acrescenta ao que se leu em Guerra do Vietnã?',
      reason:
        'A leitura de Guerra do Vietnã trata de Nova Esquerda no capítulo “Correntes e vertentes”.',
    },
  ],
  'guerra-fria': [
    {
      slug: 'chico-mendes',
      relation: 'aprofundamento',
      question: 'Que contexto Chico Mendes acrescenta ao que se leu em Guerra Fria?',
      reason: 'Chico Mendes associado a Organização das Nações Unidas.',
    },
    {
      slug: 'sociedade-das-nacoes',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade das Nações acrescenta ao que se leu em Guerra Fria?',
      reason: 'Organização das Nações Unidas sucedeu Sociedade das Nações.',
    },
    {
      slug: 'internacionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Internacionalismo acrescenta ao que se leu em Guerra Fria?',
      reason: 'Organização das Nações Unidas é classificado com a ideologia Internacionalismo.',
    },
  ],
  'henri-de-saint-simon': [
    {
      slug: 'adam-smith',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Adam Smith para Henri de Saint-Simon?',
      reason: 'Adam Smith influenciou Henri de Saint-Simon.',
    },
    {
      slug: 'robert-owen',
      relation: 'aprofundamento',
      question: 'Que contexto Robert Owen acrescenta ao que se leu em Henri de Saint-Simon?',
      reason:
        'A leitura de Henri de Saint-Simon trata de Robert Owen no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Henri de Saint-Simon?',
      reason:
        'A leitura de Henri de Saint-Simon trata de Charles Fourier no capítulo “Pensadores e obras”.',
    },
  ],
  holocausto: [
    {
      slug: 'antissemitismo',
      relation: 'aprofundamento',
      question: 'Que contexto Antissemitismo acrescenta ao que se leu em Holocausto?',
      reason: 'A leitura de Holocausto trata de Antissemitismo no capítulo “Origens e formação”.',
    },
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Holocausto para Estado?',
      reason: 'Holocausto influenciou Estado.',
    },
    {
      slug: 'sionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Sionismo acrescenta ao que se leu em Holocausto?',
      reason: 'A leitura de Sionismo retoma Holocausto no capítulo “História e épocas”.',
    },
  ],
  iluminismo: [
    {
      slug: 'imperio-otomano',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Iluminismo para Império Otomano?',
      reason: 'Iluminismo influenciou Império Otomano.',
    },
    {
      slug: 'progressismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Iluminismo para Progressismo?',
      reason: 'Iluminismo influenciou Progressismo.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Iluminismo para Revolução?',
      reason: 'Iluminismo influenciou Revolução.',
    },
  ],
  'imperio-do-brasil': [
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Paraguai acrescenta ao que se leu em Império do Brasil?',
      reason: 'Império do Brasil participou de Guerra do Paraguai.',
    },
    {
      slug: 'federalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Federalismo acrescenta ao que se leu em Império do Brasil?',
      reason:
        'A leitura de Império do Brasil trata de Federalismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'congresso-nacional-do-brasil',
      relation: 'aprofundamento',
      question:
        'Que contexto Congresso Nacional do Brasil acrescenta ao que se leu em Império do Brasil?',
      reason:
        'A leitura de Congresso Nacional do Brasil retoma Império do Brasil no capítulo “Origens e formação”.',
    },
  ],
  'imperio-otomano': [
    {
      slug: 'primeira-guerra-mundial',
      relation: 'aprofundamento',
      question: 'Que contexto Primeira Guerra Mundial acrescenta ao que se leu em Império Otomano?',
      reason:
        'Primeira Guerra Mundial culminou na partilha territorial do Oriente Médio e dissolução do Império Otomano.',
    },
    {
      slug: 'iluminismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Iluminismo para Império Otomano?',
      reason: 'Iluminismo influenciou Império Otomano.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Império Otomano para Revolução?',
      reason: 'Império Otomano influenciou Revolução.',
    },
  ],
  'independencia-do-brasil': [
    {
      slug: 'imperio-do-brasil',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Independência do Brasil para Império do Brasil?',
      reason:
        'Independência do Brasil instaurou a organização constitucional do Império do Brasil.',
    },
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question:
        'Que contexto Guerra do Paraguai acrescenta ao que se leu em Independência do Brasil?',
      reason:
        'A leitura de Independência do Brasil trata de Guerra do Paraguai no capítulo “Impactos sociais e herança republicana”.',
    },
    {
      slug: 'primeira-republica',
      relation: 'aprofundamento',
      question:
        'Que contexto Primeira República acrescenta ao que se leu em Independência do Brasil?',
      reason:
        'A leitura de Independência do Brasil trata de Primeira República no capítulo “História e épocas”.',
    },
  ],
  'integralismo-brasileiro': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Integralismo brasileiro?',
      reason: 'Integralismo brasileiro associado a Estado.',
    },
    {
      slug: 'corporativismo',
      relation: 'aprofundamento',
      question: 'Que contexto Corporativismo acrescenta ao que se leu em Integralismo brasileiro?',
      reason:
        'A leitura de Integralismo brasileiro trata de Corporativismo no capítulo “Pilares e princípios”.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Integralismo brasileiro?',
      reason:
        'A leitura de Integralismo brasileiro trata de Getúlio Vargas no capítulo “História e épocas”.',
    },
  ],
  'internacional-comunista': [
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Internacional Comunista?',
      reason: 'Internacional Comunista liderou Partido Comunista da União Soviética.',
    },
    {
      slug: 'partido-comunista-da-china',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Partido Comunista da China para Internacional Comunista?',
      reason: 'Partido Comunista da China influenciou Internacional Comunista.',
    },
    {
      slug: 'antonio-gramsci',
      relation: 'aprofundamento',
      question: 'Que contexto Antonio Gramsci acrescenta ao que se leu em Internacional Comunista?',
      reason:
        'A leitura de Internacional Comunista trata de Antonio Gramsci no capítulo “Pensadores e obras”.',
    },
  ],
  'internacional-socialista': [
    {
      slug: 'jean-jaures',
      relation: 'aprofundamento',
      question: 'Que contexto Jean Jaurès acrescenta ao que se leu em Internacional Socialista?',
      reason:
        'A leitura de Internacional Socialista trata de Jean Jaurès no capítulo “Origens e formação”.',
    },
    {
      slug: 'willy-brandt',
      relation: 'aprofundamento',
      question: 'Que contexto Willy Brandt acrescenta ao que se leu em Internacional Socialista?',
      reason:
        'A leitura de Willy Brandt retoma Internacional Socialista no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'olof-palme',
      relation: 'aprofundamento',
      question: 'Que contexto Olof Palme acrescenta ao que se leu em Internacional Socialista?',
      reason:
        'A leitura de Olof Palme retoma Internacional Socialista no capítulo “Correntes e vertentes”.',
    },
  ],
  internacionalismo: [
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Internacionalismo?',
      reason: 'Organização das Nações Unidas é classificado com a ideologia Internacionalismo.',
    },
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Internacionalismo?',
      reason:
        'Partido Comunista da União Soviética é classificado com a ideologia Internacionalismo.',
    },
    {
      slug: 'sociedade-das-nacoes',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade das Nações acrescenta ao que se leu em Internacionalismo?',
      reason: 'Sociedade das Nações é classificado com a ideologia Internacionalismo.',
    },
  ],
  islamismo: [
    {
      slug: 'pan-islamismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-islamismo acrescenta ao que se leu em Islamismo?',
      reason: 'Pan-islamismo esteve associado a Islamismo.',
    },
    {
      slug: 'revolucao-iraniana',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Iraniana acrescenta ao que se leu em Islamismo?',
      reason:
        'A leitura de Revolução Iraniana retoma Islamismo no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  'janio-quadros': [
    {
      slug: 'joao-goulart',
      relation: 'aprofundamento',
      question: 'Que contexto João Goulart acrescenta ao que se leu em Jânio Quadros?',
      reason: 'Jânio Quadros renunciou e foi sucedido por João Goulart.',
    },
    {
      slug: 'juscelino-kubitschek',
      relation: 'aprofundamento',
      question: 'Que contexto Juscelino Kubitschek acrescenta ao que se leu em Jânio Quadros?',
      reason: 'Jânio Quadros sucedeu Juscelino Kubitschek.',
    },
    {
      slug: 'carlos-lacerda',
      relation: 'aprofundamento',
      question: 'Que contexto Carlos Lacerda acrescenta ao que se leu em Jânio Quadros?',
      reason: 'A leitura de Jânio Quadros trata de Carlos Lacerda no capítulo “História e épocas”.',
    },
  ],
  'jean-jaures': [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Jean Jaurès para Revolução?',
      reason: 'Jean Jaurès influenciou Revolução.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Jean Jaurès?',
      reason: 'A leitura de Jean Jaurès trata de Karl Marx no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'internacional-socialista',
      relation: 'aprofundamento',
      question: 'Que contexto Internacional Socialista acrescenta ao que se leu em Jean Jaurès?',
      reason:
        'A leitura de Internacional Socialista retoma Jean Jaurès no capítulo “Origens e formação”.',
    },
  ],
  'joao-goulart': [
    {
      slug: 'carlos-lacerda',
      relation: 'aprofundamento',
      question: 'Que contexto Carlos Lacerda acrescenta ao que se leu em João Goulart?',
      reason: 'Carlos Lacerda associado a João Goulart.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'divergencia',
      question: 'Em que ponto Ditadura militar brasileira e João Goulart se separam?',
      reason: 'Ditadura militar brasileira depôs João Goulart.',
    },
    {
      slug: 'juscelino-kubitschek',
      relation: 'aprofundamento',
      question: 'Que contexto Juscelino Kubitschek acrescenta ao que se leu em João Goulart?',
      reason:
        'João Goulart exerceu a vice-presidência da República (1956–1961) na chapa de Juscelino Kubitschek.',
    },
  ],
  'jose-marti': [
    {
      slug: 'fidel-castro',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de José Martí para Fidel Castro?',
      reason: 'José Martí influenciou Fidel Castro.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de José Martí para Revolução?',
      reason: 'José Martí influenciou Revolução.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'aprofundamento',
      question: 'Que contexto Ditadura militar brasileira acrescenta ao que se leu em José Martí?',
      reason:
        'A leitura de Ditadura militar brasileira retoma José Martí no capítulo “Intérpretes e obras”.',
    },
  ],
  'joseph-de-maistre': [
    {
      slug: 'papado',
      relation: 'aprofundamento',
      question: 'Que contexto Papado acrescenta ao que se leu em Joseph de Maistre?',
      reason:
        'A leitura de Joseph de Maistre trata de Papado no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Joseph de Maistre para Revolução?',
      reason: 'Joseph de Maistre influenciou Revolução.',
    },
  ],
  'joseph-schumpeter': [
    {
      slug: 'escola-austriaca',
      relation: 'aprofundamento',
      question: 'Que contexto Escola Austríaca acrescenta ao que se leu em Joseph Schumpeter?',
      reason:
        'A leitura de Joseph Schumpeter trata de Escola Austríaca no capítulo “Origens e formação”.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Joseph Schumpeter?',
      reason: 'A leitura de Joseph Schumpeter trata de Karl Marx no capítulo “Pensadores e obras”.',
    },
  ],
  'juan-domingo-peron': [
    {
      slug: 'raul-prebisch',
      relation: 'aprofundamento',
      question: 'Que contexto Raúl Prebisch acrescenta ao que se leu em Juan Domingo Perón?',
      reason:
        'A leitura de Raúl Prebisch retoma Juan Domingo Perón no capítulo “Origens e formação”.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Ditadura militar brasileira acrescenta ao que se leu em Juan Domingo Perón?',
      reason:
        'A leitura de Ditadura militar brasileira retoma Juan Domingo Perón no capítulo “Intérpretes e obras”.',
    },
    {
      slug: 'era-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Era Vargas acrescenta ao que se leu em Juan Domingo Perón?',
      reason:
        'A leitura de Era Vargas retoma Juan Domingo Perón no capítulo “Intérpretes e obras”.',
    },
  ],
  juche: [
    {
      slug: 'guerra-da-coreia',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra da Coreia acrescenta ao que se leu em Juche?',
      reason: 'A leitura de Juche trata de Guerra da Coreia no capítulo “Origens e formação”.',
    },
    {
      slug: 'leninismo',
      relation: 'divergencia',
      question: 'Em que ponto Leninismo e Juche se separam?',
      reason: 'Juche substituiu Leninismo.',
    },
    {
      slug: 'marxismo',
      relation: 'divergencia',
      question: 'Em que ponto Marxismo e Juche se separam?',
      reason: 'Juche substituiu Marxismo.',
    },
  ],
  'julio-prestes': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Júlio Prestes?',
      reason: 'Júlio Prestes associado a Estado.',
    },
    {
      slug: 'oswaldo-aranha',
      relation: 'aprofundamento',
      question: 'Que contexto Oswaldo Aranha acrescenta ao que se leu em Júlio Prestes?',
      reason:
        'A leitura de Júlio Prestes trata de Oswaldo Aranha no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'era-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Era Vargas acrescenta ao que se leu em Júlio Prestes?',
      reason: 'A leitura de Era Vargas retoma Júlio Prestes no capítulo “Intérpretes e obras”.',
    },
  ],
  'juscelino-kubitschek': [
    {
      slug: 'carlos-lacerda',
      relation: 'divergencia',
      question: 'Em que ponto Carlos Lacerda e Juscelino Kubitschek se separam?',
      reason: 'Carlos Lacerda tentou impedir a posse de Juscelino Kubitschek.',
    },
    {
      slug: 'joao-goulart',
      relation: 'aprofundamento',
      question: 'Que contexto João Goulart acrescenta ao que se leu em Juscelino Kubitschek?',
      reason:
        'João Goulart exerceu a vice-presidência da República (1956–1961) na chapa de Juscelino Kubitschek.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'divergencia',
      question: 'Em que ponto Ditadura militar brasileira e Juscelino Kubitschek se separam?',
      reason:
        'Juscelino Kubitschek sofreu perseguição e teve morte apurada sob a Ditadura militar brasileira.',
    },
  ],
  'karl-marx': [
    {
      slug: 'ferdinand-lassalle',
      relation: 'aprofundamento',
      question: 'Que contexto Ferdinand Lassalle acrescenta ao que se leu em Karl Marx?',
      reason: 'Ferdinand Lassalle é classificado em associação com Karl Marx.',
    },
    {
      slug: 'luxemburguismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Karl Marx para Luxemburguismo?',
      reason: 'Karl Marx influenciou Luxemburguismo.',
    },
    {
      slug: 'antonio-gramsci',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Karl Marx para Antonio Gramsci?',
      reason: 'Antonio Gramsci é listado no Wikidata como influenciado por Karl Marx.',
    },
  ],
  kemalismo: [
    {
      slug: 'imperio-otomano',
      relation: 'aprofundamento',
      question: 'Que contexto Império Otomano acrescenta ao que se leu em Kemalismo?',
      reason: 'A leitura de Kemalismo trata de Império Otomano no capítulo “Origens e formação”.',
    },
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Kemalismo para Estado?',
      reason: 'Kemalismo influenciou Estado.',
    },
    {
      slug: 'pan-islamismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-islamismo acrescenta ao que se leu em Kemalismo?',
      reason: 'A leitura de Pan-islamismo retoma Kemalismo no capítulo “História e épocas”.',
    },
  ],
  'lei-da-anistia': [
    {
      slug: 'tortura',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Lei da Anistia para Tortura?',
      reason: 'Lei da Anistia influenciou Tortura.',
    },
    {
      slug: 'ai-5',
      relation: 'aprofundamento',
      question: 'Que contexto Ato Institucional nº 5 acrescenta ao que se leu em Lei da Anistia?',
      reason: 'A leitura de Lei da Anistia trata de Ato Institucional nº 5 no capítulo “O que é?”.',
    },
  ],
  leninismo: [
    {
      slug: 'partido-comunista-brasileiro',
      relation: 'aprofundamento',
      question: 'Que contexto Partido Comunista Brasileiro acrescenta ao que se leu em Leninismo?',
      reason: 'Partido Comunista Brasileiro baseia-se Leninismo.',
    },
    {
      slug: 'internacional-comunista',
      relation: 'aprofundamento',
      question: 'Que contexto Internacional Comunista acrescenta ao que se leu em Leninismo?',
      reason: 'Internacional Comunista é classificado com a ideologia Leninismo.',
    },
    {
      slug: 'juche',
      relation: 'divergencia',
      question: 'Em que ponto Juche e Leninismo se separam?',
      reason: 'Juche substituiu Leninismo.',
    },
  ],
  liberalismo: [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Liberalismo para Estado?',
      reason: 'Liberalismo influenciou Estado.',
    },
    {
      slug: 'karl-marx',
      relation: 'divergencia',
      question: 'Em que ponto Karl Marx e Liberalismo se separam?',
      reason: 'Karl Marx criticou Liberalismo.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Liberalismo para Revolução?',
      reason: 'Liberalismo influenciou Revolução.',
    },
  ],
  'louis-blanc': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Louis Blanc para Estado?',
      reason: 'Louis Blanc influenciou Estado.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Louis Blanc?',
      reason: 'A leitura de Louis Blanc trata de Karl Marx no capítulo “Pensadores e obras”.',
    },
  ],
  'luiz-inacio-lula-da-silva': [
    {
      slug: 'dilma-rousseff',
      relation: 'aprofundamento',
      question:
        'Que contexto Dilma Rousseff acrescenta ao que se leu em Luiz Inácio Lula da Silva?',
      reason: 'Dilma Rousseff sucedeu Luiz Inácio Lula da Silva.',
    },
    {
      slug: 'diretas-ja',
      relation: 'aprofundamento',
      question: 'Que contexto Diretas Já acrescenta ao que se leu em Luiz Inácio Lula da Silva?',
      reason: 'Luiz Inácio Lula da Silva participou de Diretas Já.',
    },
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Fernando Henrique Cardoso para Luiz Inácio Lula da Silva?',
      reason: 'Fernando Henrique Cardoso influenciou Luiz Inácio Lula da Silva.',
    },
  ],
  luxemburguismo: [
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Karl Marx para Luxemburguismo?',
      reason: 'Karl Marx influenciou Luxemburguismo.',
    },
    {
      slug: 'leninismo',
      relation: 'aprofundamento',
      question: 'Que contexto Leninismo acrescenta ao que se leu em Luxemburguismo?',
      reason: 'A leitura de Luxemburguismo trata de Leninismo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'republica-de-weimar',
      relation: 'aprofundamento',
      question: 'Que contexto República de Weimar acrescenta ao que se leu em Luxemburguismo?',
      reason:
        'A leitura de Luxemburguismo trata de República de Weimar no capítulo “História e épocas”.',
    },
  ],
  'mahatma-gandhi': [
    {
      slug: 'martin-luther-king-jr',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Mahatma Gandhi para Martin Luther King Jr.?',
      reason: 'Martin Luther King Jr. inspirou-se no ativismo não violento de Mahatma Gandhi.',
    },
    {
      slug: 'nelson-mandela',
      relation: 'aprofundamento',
      question: 'Que contexto Nelson Mandela acrescenta ao que se leu em Mahatma Gandhi?',
      reason:
        'A leitura de Mahatma Gandhi trata de Nelson Mandela no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'apartheid',
      relation: 'aprofundamento',
      question: 'Que contexto Apartheid acrescenta ao que se leu em Mahatma Gandhi?',
      reason:
        'A leitura de Mahatma Gandhi trata de Apartheid no capítulo “Experiências históricas”.',
    },
  ],
  'malcolm-x': [
    {
      slug: 'direitos-humanos',
      relation: 'aprofundamento',
      question: 'Que contexto Direitos humanos acrescenta ao que se leu em Malcolm X?',
      reason: 'Malcolm X associado a Direitos humanos.',
    },
    {
      slug: 'nacionalismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Malcolm X para Nacionalismo?',
      reason: 'Malcolm X influenciou Nacionalismo.',
    },
  ],
  maoismo: [
    {
      slug: 'guerra-civil-chinesa',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Chinesa acrescenta ao que se leu em Maoísmo?',
      reason:
        'A leitura de Guerra Civil Chinesa retoma Maoísmo no capítulo “Pilares e princípios”.',
    },
    {
      slug: 'juche',
      relation: 'aprofundamento',
      question: 'Que contexto Juche acrescenta ao que se leu em Maoísmo?',
      reason: 'A leitura de Juche retoma Maoísmo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'partido-comunista-da-china',
      relation: 'aprofundamento',
      question: 'Que contexto Partido Comunista da China acrescenta ao que se leu em Maoísmo?',
      reason:
        'A leitura de Partido Comunista da China retoma Maoísmo no capítulo “Pilares e princípios”.',
    },
  ],
  'margaret-thatcher': [
    {
      slug: 'milton-friedman',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Milton Friedman para Margaret Thatcher?',
      reason: 'Milton Friedman influenciou Margaret Thatcher.',
    },
    {
      slug: 'sindicalismo',
      relation: 'divergencia',
      question: 'Em que ponto Sindicalismo e Margaret Thatcher se separam?',
      reason:
        'Margaret Thatcher restringiu greves e reduziu o poder de barganha dos sindicatos na greve de 1984–1985 contra o Sindicalismo.',
    },
    {
      slug: 'capitalismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Capitalismo para Margaret Thatcher?',
      reason: 'Capitalismo influenciou Margaret Thatcher.',
    },
  ],
  'martin-luther-king-jr': [
    {
      slug: 'malcolm-x',
      relation: 'aprofundamento',
      question: 'Que contexto Malcolm X acrescenta ao que se leu em Martin Luther King Jr.?',
      reason:
        'A leitura de Martin Luther King Jr. trata de Malcolm X no capítulo “Pensadores e obras”.',
    },
  ],
  marxismo: [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Marxismo para Revolução?',
      reason: 'Marxismo influenciou Revolução.',
    },
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Marxismo?',
      reason: 'Marxismo é associado por Mark Fisher ao Aceleracionismo.',
    },
    {
      slug: 'che-guevara',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Marxismo para Che Guevara?',
      reason: 'Che Guevara foi influenciado por Marxismo.',
    },
  ],
  'meio-ambiente-e-justica-climatica': [
    {
      slug: 'ecologia-profunda',
      relation: 'aprofundamento',
      question:
        'Que contexto Ecologia profunda acrescenta ao que se leu em Meio ambiente e justiça climática?',
      reason: 'Ecologia profunda pertence ao Ambientalismo.',
    },
    {
      slug: 'ambientalismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Ambientalismo acrescenta ao que se leu em Meio ambiente e justiça climática?',
      reason:
        'A leitura de Meio ambiente e justiça climática trata de Ambientalismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'revolucao-industrial',
      relation: 'aprofundamento',
      question:
        'Que contexto Revolução Industrial acrescenta ao que se leu em Meio ambiente e justiça climática?',
      reason:
        'A leitura de Meio ambiente e justiça climática trata de Revolução Industrial no capítulo “Marcos e épocas”.',
    },
  ],
  militarismo: [
    {
      slug: 'golpe-de-1964',
      relation: 'aprofundamento',
      question: 'Que contexto Golpe de 1964 acrescenta ao que se leu em Militarismo?',
      reason:
        'A leitura de Militarismo trata de Golpe de 1964 no capítulo “Conexões com outras tradições”.',
    },
    {
      slug: 'tenentismo',
      relation: 'aprofundamento',
      question: 'Que contexto Tenentismo acrescenta ao que se leu em Militarismo?',
      reason: 'A leitura de Militarismo trata de Tenentismo no capítulo “Experiências históricas”.',
    },
  ],
  'milton-friedman': [
    {
      slug: 'augusto-pinochet',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Augusto Pinochet para Milton Friedman?',
      reason: 'Augusto Pinochet influenciou Milton Friedman.',
    },
    {
      slug: 'ronald-reagan',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Milton Friedman para Ronald Reagan?',
      reason:
        'Milton Friedman atuou como assessor econômico e referência intelectual do governo Ronald Reagan.',
    },
    {
      slug: 'margaret-thatcher',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Milton Friedman para Margaret Thatcher?',
      reason: 'Milton Friedman influenciou Margaret Thatcher.',
    },
  ],
  'movimento-democratico-brasileiro': [
    {
      slug: 'tancredo-neves',
      relation: 'aprofundamento',
      question:
        'Que contexto Tancredo Neves acrescenta ao que se leu em Movimento Democrático Brasileiro?',
      reason: 'Tancredo Neves foi filiado a Movimento Democrático Brasileiro (1980).',
    },
    {
      slug: 'fernando-collor',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Collor acrescenta ao que se leu em Movimento Democrático Brasileiro?',
      reason: 'Fernando Collor foi filiado a Movimento Democrático Brasileiro (1980).',
    },
  ],
  'movimento-zapatista': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Movimento zapatista?',
      reason: 'Movimento zapatista associado a Estado.',
    },
    {
      slug: 'anarquismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarquismo acrescenta ao que se leu em Movimento zapatista?',
      reason:
        'A leitura de Movimento zapatista trata de Anarquismo no capítulo “Correntes e vertentes”.',
    },
  ],
  'nacional-bolchevismo': [
    {
      slug: 'liberalismo',
      relation: 'divergencia',
      question: 'Em que ponto Liberalismo e Nacional-bolchevismo se separam?',
      reason: 'Nacional-bolchevismo opôs-se a Liberalismo.',
    },
    {
      slug: 'republica-de-weimar',
      relation: 'aprofundamento',
      question:
        'Que contexto República de Weimar acrescenta ao que se leu em Nacional-bolchevismo?',
      reason:
        'A leitura de Nacional-bolchevismo trata de República de Weimar no capítulo “Origens e formação”.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto União Soviética acrescenta ao que se leu em Nacional-bolchevismo?',
      reason:
        'A leitura de Nacional-bolchevismo trata de União Soviética no capítulo “Correntes e vertentes”.',
    },
  ],
  nacionalismo: [
    {
      slug: 'oswald-mosley',
      relation: 'aprofundamento',
      question: 'Que contexto Oswald Mosley acrescenta ao que se leu em Nacionalismo?',
      reason: 'Oswald Mosley associado a Nacionalismo.',
    },
    {
      slug: 'nazismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Nacionalismo para Nazismo?',
      reason: 'Nacionalismo influenciou Nazismo.',
    },
    {
      slug: 'imperio-otomano',
      relation: 'aprofundamento',
      question: 'Que contexto Império Otomano acrescenta ao que se leu em Nacionalismo?',
      reason: 'A leitura de Nacionalismo trata de Império Otomano no capítulo “Marcos e épocas”.',
    },
  ],
  'nao-alinhados': [
    {
      slug: 'raul-prebisch',
      relation: 'aprofundamento',
      question:
        'Que contexto Raúl Prebisch acrescenta ao que se leu em Movimento dos Países Não Alinhados?',
      reason:
        'A leitura de Movimento dos Países Não Alinhados trata de Raúl Prebisch no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'golpe-de-1964',
      relation: 'aprofundamento',
      question:
        'Que contexto Golpe de 1964 acrescenta ao que se leu em Movimento dos Países Não Alinhados?',
      reason:
        'A leitura de Golpe de 1964 retoma Movimento dos Países Não Alinhados no capítulo “Experiências históricas”.',
    },
    {
      slug: 'internacionalismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Internacionalismo acrescenta ao que se leu em Movimento dos Países Não Alinhados?',
      reason:
        'A leitura de Internacionalismo retoma Movimento dos Países Não Alinhados no capítulo “Conexões com outras tradições”.',
    },
  ],
  nazismo: [
    {
      slug: 'holocausto',
      relation: 'aprofundamento',
      question: 'Que contexto Holocausto acrescenta ao que se leu em Nazismo?',
      reason: 'Holocausto foi o genocídio sistemático perpetrado pelo regime do Nazismo.',
    },
    {
      slug: 'nacionalismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Nacionalismo para Nazismo?',
      reason: 'Nacionalismo influenciou Nazismo.',
    },
    {
      slug: 'paul-von-hindenburg',
      relation: 'aprofundamento',
      question: 'Que contexto Paul von Hindenburg acrescenta ao que se leu em Nazismo?',
      reason: 'A leitura de Nazismo trata de Paul von Hindenburg no capítulo “Pensadores e obras”.',
    },
  ],
  neoconservadorismo: [
    {
      slug: 'guerra-do-iraque',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Iraque acrescenta ao que se leu em Neoconservadorismo?',
      reason:
        'A leitura de Neoconservadorismo trata de Guerra do Iraque no capítulo “História e épocas”.',
    },
    {
      slug: 'nova-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Nova Esquerda acrescenta ao que se leu em Neoconservadorismo?',
      reason:
        'A leitura de Neoconservadorismo trata de Nova Esquerda no capítulo “Origens e formação”.',
    },
    {
      slug: 'ronald-reagan',
      relation: 'aprofundamento',
      question: 'Que contexto Ronald Reagan acrescenta ao que se leu em Neoconservadorismo?',
      reason:
        'A leitura de Neoconservadorismo trata de Ronald Reagan no capítulo “História e épocas”.',
    },
  ],
  neoliberalismo: [
    {
      slug: 'margaret-thatcher',
      relation: 'aprofundamento',
      question: 'Que contexto Margaret Thatcher acrescenta ao que se leu em Neoliberalismo?',
      reason:
        'Margaret Thatcher implementou privatizações, corte de gastos e enfraquecimento sindical inspirados no Neoliberalismo.',
    },
    {
      slug: 'milton-friedman',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Milton Friedman para Neoliberalismo?',
      reason:
        'Milton Friedman forneceu fundamentos monetaristas e defesa da livre iniciativa ao Neoliberalismo.',
    },
    {
      slug: 'ronald-reagan',
      relation: 'aprofundamento',
      question: 'Que contexto Ronald Reagan acrescenta ao que se leu em Neoliberalismo?',
      reason:
        'Ronald Reagan conduziu redução tributária e desregulamentação econômica associadas ao Neoliberalismo.',
    },
  ],
  'nikita-khrushchov': [
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Nikita Khrushchov?',
      reason: 'Nikita Khrushchov foi filiado a Partido Comunista da União Soviética.',
    },
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Nikita Khrushchov?',
      reason: 'Nikita Khrushchov participou de Segunda Guerra Mundial.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto União Soviética acrescenta ao que se leu em Nikita Khrushchov?',
      reason:
        'A leitura de Nikita Khrushchov trata de União Soviética no capítulo “Pilares e princípios”.',
    },
  ],
  'noam-chomsky': [
    {
      slug: 'anarcossindicalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcossindicalismo acrescenta ao que se leu em Noam Chomsky?',
      reason: 'Noam Chomsky é associado ao movimento Anarcossindicalismo.',
    },
    {
      slug: 'nova-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Nova Esquerda acrescenta ao que se leu em Noam Chomsky?',
      reason: 'Noam Chomsky é associado ao movimento Nova Esquerda.',
    },
  ],
  'norberto-bobbio': [
    {
      slug: 'antonio-gramsci',
      relation: 'aprofundamento',
      question: 'Que contexto Antonio Gramsci acrescenta ao que se leu em Norberto Bobbio?',
      reason:
        'A leitura de Norberto Bobbio trata de Antonio Gramsci no capítulo “Pensadores e obras”.',
    },
  ],
  'nova-esquerda': [
    {
      slug: 'primavera-de-praga',
      relation: 'aprofundamento',
      question: 'Que contexto Primavera de Praga acrescenta ao que se leu em Nova Esquerda?',
      reason:
        'A leitura de Nova Esquerda trata de Primavera de Praga no capítulo “História e épocas”.',
    },
    {
      slug: 'noam-chomsky',
      relation: 'aprofundamento',
      question: 'Que contexto Noam Chomsky acrescenta ao que se leu em Nova Esquerda?',
      reason: 'Noam Chomsky é associado ao movimento Nova Esquerda.',
    },
    {
      slug: 'revolucao-hungara-de-1956',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Húngara de 1956 acrescenta ao que se leu em Nova Esquerda?',
      reason:
        'A leitura de Nova Esquerda trata de Revolução Húngara de 1956 no capítulo “Origens e formação”.',
    },
  ],
  oea: [
    {
      slug: 'democracia',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Organização dos Estados Americanos para Democracia representativa?',
      reason: 'Organização dos Estados Americanos influenciou Democracia representativa.',
    },
    {
      slug: 'evo-morales',
      relation: 'aprofundamento',
      question:
        'Que contexto Evo Morales acrescenta ao que se leu em Organização dos Estados Americanos?',
      reason:
        'A leitura de Organização dos Estados Americanos trata de Evo Morales no capítulo “História e épocas”.',
    },
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Organização dos Estados Americanos?',
      reason:
        'A leitura de Segunda Guerra Mundial retoma Organização dos Estados Americanos no capítulo “Experiências históricas”.',
    },
  ],
  'olof-palme': [
    {
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Olof Palme?',
      reason: 'Olof Palme associado a Fidel Castro.',
    },
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Olof Palme para Estado?',
      reason: 'Olof Palme influenciou Estado.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Olof Palme para Revolução?',
      reason: 'Olof Palme influenciou Revolução.',
    },
  ],
  'oswald-mosley': [
    {
      slug: 'sociedade-fabiana',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade Fabiana acrescenta ao que se leu em Oswald Mosley?',
      reason: 'Oswald Mosley foi membro de Sociedade Fabiana.',
    },
    {
      slug: 'nacionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nacionalismo acrescenta ao que se leu em Oswald Mosley?',
      reason: 'Oswald Mosley associado a Nacionalismo.',
    },
  ],
  'oswaldo-aranha': [
    {
      slug: 'era-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Era Vargas acrescenta ao que se leu em Oswaldo Aranha?',
      reason: 'Oswaldo Aranha participou da Era Vargas.',
    },
    {
      slug: 'eurico-gaspar-dutra',
      relation: 'aprofundamento',
      question: 'Que contexto Eurico Gaspar Dutra acrescenta ao que se leu em Oswaldo Aranha?',
      reason:
        'A leitura de Oswaldo Aranha trata de Eurico Gaspar Dutra no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'julio-prestes',
      relation: 'aprofundamento',
      question: 'Que contexto Júlio Prestes acrescenta ao que se leu em Oswaldo Aranha?',
      reason: 'A leitura de Júlio Prestes retoma Oswaldo Aranha no capítulo “Pensadores e obras”.',
    },
  ],
  otan: [
    {
      slug: 'guerra-da-coreia',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Organização do Tratado do Atlântico Norte para Guerra da Coreia?',
      reason: 'Organização do Tratado do Atlântico Norte influenciou Guerra da Coreia.',
    },
    {
      slug: 'plano-marshall',
      relation: 'aprofundamento',
      question: 'Que contexto Plano Marshall acrescenta ao que se leu em OTAN?',
      reason: 'A leitura de OTAN trata de Plano Marshall no capítulo “Origens e formação”.',
    },
    {
      slug: 'revolucao-francesa',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Francesa acrescenta ao que se leu em OTAN?',
      reason: 'França fundou Organização do Tratado do Atlântico Norte.',
    },
  ],
  paleoconservadorismo: [
    {
      slug: 'guerra-do-vietna',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Vietnã acrescenta ao que se leu em Paleoconservadorismo?',
      reason: 'Guerra do Vietnã foi contexto para Paleoconservadorismo.',
    },
    {
      slug: 'guerra-civil-americana',
      relation: 'aprofundamento',
      question:
        'Que contexto Guerra Civil Americana acrescenta ao que se leu em Paleoconservadorismo?',
      reason:
        'A leitura de Paleoconservadorismo trata de Guerra Civil Americana no capítulo “Conexões com outras tradições”.',
    },
    {
      slug: 'guerra-do-iraque',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Iraque acrescenta ao que se leu em Paleoconservadorismo?',
      reason:
        'A leitura de Paleoconservadorismo trata de Guerra do Iraque no capítulo “História e épocas”.',
    },
  ],
  'pan-africanismo': [
    {
      slug: 'abdias-do-nascimento',
      relation: 'aprofundamento',
      question: 'Que contexto Abdias do Nascimento acrescenta ao que se leu em Pan-africanismo?',
      reason: 'Abdias do Nascimento atuou no Pan-africanismo.',
    },
    {
      slug: 'apartheid',
      relation: 'aprofundamento',
      question: 'Que contexto Apartheid acrescenta ao que se leu em Pan-africanismo?',
      reason:
        'A leitura de Pan-africanismo trata de Apartheid no capítulo “Experiências históricas”.',
    },
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Pan-africanismo para Estado?',
      reason: 'Pan-africanismo influenciou Estado.',
    },
  ],
  'pan-islamismo': [
    {
      slug: 'imperio-otomano',
      relation: 'aprofundamento',
      question: 'Que contexto Império Otomano acrescenta ao que se leu em Pan-islamismo?',
      reason:
        'A leitura de Pan-islamismo trata de Império Otomano no capítulo “Origens e formação”.',
    },
    {
      slug: 'mahatma-gandhi',
      relation: 'aprofundamento',
      question: 'Que contexto Mahatma Gandhi acrescenta ao que se leu em Pan-islamismo?',
      reason: 'A leitura de Pan-islamismo trata de Mahatma Gandhi no capítulo “História e épocas”.',
    },
    {
      slug: 'pan-africanismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-africanismo acrescenta ao que se leu em Pan-islamismo?',
      reason:
        'A leitura de Pan-islamismo trata de Pan-africanismo no capítulo “Conexões com outras tradições”.',
    },
  ],
  'pandemia-de-covid-19': [
    {
      slug: 'adam-smith',
      relation: 'aprofundamento',
      question: 'Que contexto Adam Smith acrescenta ao que se leu em Pandemia de covid-19?',
      reason:
        'A leitura de Adam Smith retoma Pandemia de covid-19 no capítulo “Atuação pública e legados”.',
    },
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Pandemia de covid-19?',
      reason:
        'A leitura de Segunda Guerra Mundial retoma Pandemia de covid-19 no capítulo “Experiências históricas”.',
    },
  ],
  'papa-francisco': [
    {
      slug: 'papado',
      relation: 'aprofundamento',
      question: 'Que contexto Papado acrescenta ao que se leu em Papa Francisco?',
      reason:
        'A leitura de Papa Francisco trata de Papado no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'aquecimento-global',
      relation: 'aprofundamento',
      question: 'Que contexto Aquecimento global acrescenta ao que se leu em Papa Francisco?',
      reason:
        'A leitura de Papa Francisco trata de Aquecimento global no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'revolucao',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução acrescenta ao que se leu em Papa Francisco?',
      reason: 'A leitura de Revolução retoma Papa Francisco no capítulo “Formuladores e usos”.',
    },
  ],
  papado: [
    {
      slug: 'joseph-de-maistre',
      relation: 'aprofundamento',
      question: 'Que contexto Joseph de Maistre acrescenta ao que se leu em Papado?',
      reason:
        'A leitura de Joseph de Maistre retoma Papado no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'adam-smith',
      relation: 'aprofundamento',
      question: 'Que contexto Adam Smith acrescenta ao que se leu em Papado?',
      reason: 'A leitura de Adam Smith retoma Papado no capítulo “Atuação pública e legados”.',
    },
  ],
  'partido-comunista-brasileiro': [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Partido Comunista Brasileiro para Revolução?',
      reason: 'Partido Comunista Brasileiro influenciou Revolução.',
    },
    {
      slug: 'internacional-comunista',
      relation: 'aprofundamento',
      question:
        'Que contexto Internacional Comunista acrescenta ao que se leu em Partido Comunista Brasileiro?',
      reason:
        'A leitura de Partido Comunista Brasileiro trata de Internacional Comunista no capítulo “Conexões com outras tradições”.',
    },
    {
      slug: 'eurico-gaspar-dutra',
      relation: 'aprofundamento',
      question:
        'Que contexto Eurico Gaspar Dutra acrescenta ao que se leu em Partido Comunista Brasileiro?',
      reason:
        'A leitura de Eurico Gaspar Dutra retoma Partido Comunista Brasileiro no capítulo “História e épocas”.',
    },
  ],
  'partido-comunista-da-china': [
    {
      slug: 'internacional-comunista',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Partido Comunista da China para Internacional Comunista?',
      reason: 'Partido Comunista da China influenciou Internacional Comunista.',
    },
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Partido Comunista da China para Partido Comunista da União Soviética?',
      reason: 'Partido Comunista da China influenciou Partido Comunista da União Soviética.',
    },
    {
      slug: 'marxismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Partido Comunista da China para Marxismo?',
      reason: 'Partido Comunista da China influenciou Marxismo.',
    },
  ],
  'partido-comunista-da-uniao-sovietica': [
    {
      slug: 'internacional-comunista',
      relation: 'aprofundamento',
      question:
        'Que contexto Internacional Comunista acrescenta ao que se leu em Partido Comunista da União Soviética?',
      reason: 'Internacional Comunista liderou Partido Comunista da União Soviética.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto União Soviética acrescenta ao que se leu em Partido Comunista da União Soviética?',
      reason: 'Partido Comunista da União Soviética governou União Soviética.',
    },
    {
      slug: 'revolucao-russa',
      relation: 'aprofundamento',
      question:
        'Que contexto Revolução Russa acrescenta ao que se leu em Partido Comunista da União Soviética?',
      reason: 'Partido Comunista da União Soviética participou de Revolução de Outubro.',
    },
  ],
  'partido-da-social-democracia-brasileira': [
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Partido da Social Democracia Brasileira?',
      reason: 'Fernando Henrique Cardoso foi membro de Partido da Social Democracia Brasileira.',
    },
    {
      slug: 'escandalo-do-mensalao',
      relation: 'aprofundamento',
      question:
        'Que contexto Escândalo do mensalão acrescenta ao que se leu em Partido da Social Democracia Brasileira?',
      reason:
        'A leitura de Partido da Social Democracia Brasileira trata de Escândalo do mensalão no capítulo “Experiências históricas”.',
    },
  ],
  'paul-von-hindenburg': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Paul von Hindenburg?',
      reason: 'Paul von Hindenburg associado a Estado.',
    },
    {
      slug: 'primeira-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Primeira Guerra Mundial acrescenta ao que se leu em Paul von Hindenburg?',
      reason:
        'A leitura de Paul von Hindenburg trata de Primeira Guerra Mundial no capítulo “História e épocas”.',
    },
  ],
  peronismo: [
    {
      slug: 'juan-domingo-peron',
      relation: 'aprofundamento',
      question: 'Que contexto Juan Domingo Perón acrescenta ao que se leu em Peronismo?',
      reason: 'Juan Domingo Perón fundou Peronismo.',
    },
    {
      slug: 'fascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Fascismo acrescenta ao que se leu em Peronismo?',
      reason:
        'A leitura de Peronismo trata de Fascismo no capítulo “Argumentos, críticas e respostas”.',
    },
    {
      slug: 'raul-prebisch',
      relation: 'aprofundamento',
      question: 'Que contexto Raúl Prebisch acrescenta ao que se leu em Peronismo?',
      reason: 'A leitura de Peronismo trata de Raúl Prebisch no capítulo “Pensadores e obras”.',
    },
  ],
  'plano-marshall': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Plano Marshall?',
      reason: 'Plano Marshall associado a Estado.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto União Soviética acrescenta ao que se leu em Plano Marshall?',
      reason:
        'A leitura de Plano Marshall trata de União Soviética no capítulo “História e épocas”.',
    },
    {
      slug: 'otan',
      relation: 'aprofundamento',
      question: 'Que contexto OTAN acrescenta ao que se leu em Plano Marshall?',
      reason: 'A leitura de OTAN retoma Plano Marshall no capítulo “Origens e formação”.',
    },
  ],
  'plano-real': [
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question: 'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Plano Real?',
      reason:
        'A leitura de Plano Real trata de Fernando Henrique Cardoso no capítulo “História e épocas”.',
    },
    {
      slug: 'partido-da-social-democracia-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido da Social Democracia Brasileira acrescenta ao que se leu em Plano Real?',
      reason:
        'A leitura de Partido da Social Democracia Brasileira retoma Plano Real no capítulo “História e épocas”.',
    },
  ],
  'populismo-de-esquerda': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Populismo de esquerda para Estado?',
      reason: 'Populismo de esquerda influenciou Estado.',
    },
    {
      slug: 'evo-morales',
      relation: 'aprofundamento',
      question: 'Que contexto Evo Morales acrescenta ao que se leu em Populismo de esquerda?',
      reason:
        'A leitura de Populismo de esquerda trata de Evo Morales no capítulo “História e épocas”.',
    },
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question:
        'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Populismo de esquerda?',
      reason:
        'A leitura de Populismo de esquerda trata de Luiz Inácio Lula da Silva no capítulo “Pensadores e obras”.',
    },
  ],
  populismos: [
    {
      slug: 'populismo-de-esquerda',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Populismo de esquerda para Populismo?',
      reason: 'Populismo de esquerda influenciou Populismo.',
    },
    {
      slug: 'populismo-de-direita',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Populismo para Populismo de direita?',
      reason: 'Populismo influenciou Populismo de direita.',
    },
    {
      slug: 'peronismo',
      relation: 'aprofundamento',
      question: 'Que contexto Peronismo acrescenta ao que se leu em Populismos?',
      reason: 'A leitura de Populismos trata de Peronismo no capítulo “Marcos e ondas”.',
    },
  ],
  positivismo: [
    {
      slug: 'trabalhismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Positivismo para Trabalhismo brasileiro?',
      reason: 'Positivismo influenciou Trabalhismo brasileiro.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Positivismo?',
      reason:
        'A leitura de Positivismo trata de Getúlio Vargas no capítulo “Experiências históricas”.',
    },
    {
      slug: 'henri-de-saint-simon',
      relation: 'aprofundamento',
      question: 'Que contexto Henri de Saint-Simon acrescenta ao que se leu em Positivismo?',
      reason:
        'A leitura de Henri de Saint-Simon retoma Positivismo no capítulo “Correntes e vertentes”.',
    },
  ],
  'primavera-de-praga': [
    {
      slug: 'nova-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Nova Esquerda acrescenta ao que se leu em Primavera de Praga?',
      reason:
        'A leitura de Primavera de Praga trata de Nova Esquerda no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'dissolucao-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Dissolução da União Soviética acrescenta ao que se leu em Primavera de Praga?',
      reason:
        'A leitura de Primavera de Praga trata de Dissolução da União Soviética no capítulo “Experiências históricas”.',
    },
  ],
  'primeira-guerra-mundial': [
    {
      slug: 'imperio-otomano',
      relation: 'aprofundamento',
      question: 'Que contexto Império Otomano acrescenta ao que se leu em Primeira Guerra Mundial?',
      reason:
        'Primeira Guerra Mundial culminou na partilha territorial do Oriente Médio e dissolução do Império Otomano.',
    },
    {
      slug: 'jean-jaures',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Jean Jaurès para Primeira Guerra Mundial?',
      reason: 'Jean Jaurès influenciou Primeira Guerra Mundial.',
    },
    {
      slug: 'sociedade-das-nacoes',
      relation: 'aprofundamento',
      question:
        'Que contexto Sociedade das Nações acrescenta ao que se leu em Primeira Guerra Mundial?',
      reason: 'Sociedade das Nações associado a Primeira Guerra Mundial.',
    },
  ],
  'primeira-republica': [
    {
      slug: 'julio-prestes',
      relation: 'aprofundamento',
      question: 'Que contexto Júlio Prestes acrescenta ao que se leu em Primeira República?',
      reason: 'Júlio Prestes foi o último presidente eleito na Primeira República Brasileira.',
    },
    {
      slug: 'deodoro-da-fonseca',
      relation: 'aprofundamento',
      question: 'Que contexto Deodoro da Fonseca acrescenta ao que se leu em Primeira República?',
      reason: 'Deodoro da Fonseca proclamou e presidiu o início da Primeira República Brasileira.',
    },
    {
      slug: 'republicanismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Republicanismo para Primeira República Brasileira?',
      reason:
        'Republicanismo inspirou a campanha pós-1870 e o regime inaugurado em 1889 da Primeira República Brasileira.',
    },
  ],
  progressismo: [
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question: 'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Progressismo?',
      reason:
        'A leitura de Progressismo trata de Luiz Inácio Lula da Silva no capítulo “Pensadores e obras”.',
    },
  ],
  quilombismo: [
    {
      slug: 'abdias-do-nascimento',
      relation: 'aprofundamento',
      question: 'Que contexto Abdias do Nascimento acrescenta ao que se leu em Quilombismo?',
      reason: 'Abdias do Nascimento publicou a obra que nomeia o Quilombismo.',
    },
    {
      slug: 'pan-africanismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Pan-africanismo para Quilombismo?',
      reason: 'Pan-africanismo influenciou Quilombismo.',
    },
    {
      slug: 'zumbi-dos-palmares',
      relation: 'aprofundamento',
      question: 'Que contexto Zumbi dos Palmares acrescenta ao que se leu em Quilombismo?',
      reason:
        'A leitura de Zumbi dos Palmares retoma Quilombismo no capítulo “Correntes e vertentes”.',
    },
  ],
  'raul-prebisch': [
    {
      slug: 'juan-domingo-peron',
      relation: 'aprofundamento',
      question: 'Que contexto Juan Domingo Perón acrescenta ao que se leu em Raúl Prebisch?',
      reason:
        'A leitura de Raúl Prebisch trata de Juan Domingo Perón no capítulo “Origens e formação”.',
    },
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Raúl Prebisch?',
      reason: 'A leitura de Raúl Prebisch trata de Guerra Fria no capítulo “História e épocas”.',
    },
    {
      slug: 'juscelino-kubitschek',
      relation: 'aprofundamento',
      question: 'Que contexto Juscelino Kubitschek acrescenta ao que se leu em Raúl Prebisch?',
      reason:
        'A leitura de Raúl Prebisch trata de Juscelino Kubitschek no capítulo “Experiências históricas”.',
    },
  ],
  'redemocratizacao-do-brasil': [
    {
      slug: 'tancredo-neves',
      relation: 'aprofundamento',
      question:
        'Que contexto Tancredo Neves acrescenta ao que se leu em Redemocratização do Brasil?',
      reason: 'Tancredo Neves liderou a transição civil na Redemocratização do Brasil.',
    },
    {
      slug: 'diretas-ja',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Diretas Já para Redemocratização do Brasil?',
      reason: 'Diretas Já impulsionou Redemocratização do Brasil.',
    },
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question:
        'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Redemocratização do Brasil?',
      reason:
        'A leitura de Redemocratização do Brasil trata de Luiz Inácio Lula da Silva no capítulo “Protagonistas e relatos”.',
    },
  ],
  'reforma-protestante': [
    {
      slug: 'adam-smith',
      relation: 'aprofundamento',
      question: 'Que contexto Adam Smith acrescenta ao que se leu em Reforma Protestante?',
      reason:
        'A leitura de Adam Smith retoma Reforma Protestante no capítulo “Atuação pública e legados”.',
    },
    {
      slug: 'antissemitismo',
      relation: 'aprofundamento',
      question: 'Que contexto Antissemitismo acrescenta ao que se leu em Reforma Protestante?',
      reason:
        'A leitura de Antissemitismo retoma Reforma Protestante no capítulo “Origens e formação”.',
    },
  ],
  'republica-de-weimar': [
    {
      slug: 'paul-von-hindenburg',
      relation: 'aprofundamento',
      question: 'Que contexto Paul von Hindenburg acrescenta ao que se leu em República de Weimar?',
      reason:
        'Paul von Hindenburg exerceu a presidência do Reich de 1925 a 1934 na República de Weimar.',
    },
    {
      slug: 'greve',
      relation: 'aprofundamento',
      question: 'Que contexto Greve acrescenta ao que se leu em República de Weimar?',
      reason: 'A leitura de Greve retoma República de Weimar no capítulo “História e épocas”.',
    },
    {
      slug: 'nacional-bolchevismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Nacional-bolchevismo acrescenta ao que se leu em República de Weimar?',
      reason:
        'A leitura de Nacional-bolchevismo retoma República de Weimar no capítulo “Origens e formação”.',
    },
  ],
  republicanismo: [
    {
      slug: 'george-washington',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de George Washington para Republicanismo?',
      reason: 'George Washington influenciou Republicanismo.',
    },
    {
      slug: 'simon-bolivar',
      relation: 'aprofundamento',
      question: 'Que contexto Simón Bolívar acrescenta ao que se leu em Republicanismo?',
      reason:
        'A leitura de Simón Bolívar retoma Republicanismo no capítulo “Pilares e princípios”.',
    },
    {
      slug: 'democracia',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia acrescenta ao que se leu em Republicanismo?',
      reason:
        'A leitura de Democracia retoma Republicanismo no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  revolucao: [
    {
      slug: 'era-vargas',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Era Vargas para Revolução?',
      reason: 'Era Vargas influenciou Revolução.',
    },
    {
      slug: 'che-guevara',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Che Guevara para Revolução?',
      reason: 'Che Guevara influenciou Revolução.',
    },
    {
      slug: 'daniel-ortega',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Daniel Ortega para Revolução?',
      reason: 'Daniel Ortega influenciou Revolução.',
    },
  ],
  'revolucao-constitucionalista-de-1932': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Revolução Constitucionalista de 1932 para Estado?',
      reason: 'Revolução Constitucionalista de 1932 influenciou Estado.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question:
        'Que contexto Getúlio Vargas acrescenta ao que se leu em Revolução Constitucionalista de 1932?',
      reason:
        'A leitura de Revolução Constitucionalista de 1932 trata de Getúlio Vargas no capítulo “História e épocas”.',
    },
  ],
  'revolucao-cubana': [
    {
      slug: 'che-guevara',
      relation: 'aprofundamento',
      question: 'Que contexto Che Guevara acrescenta ao que se leu em Revolução Cubana?',
      reason: 'Che Guevara participou de Revolução Cubana.',
    },
    {
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Revolução Cubana?',
      reason: 'Fidel Castro participou de Revolução Cubana.',
    },
    {
      slug: 'olof-palme',
      relation: 'aprofundamento',
      question: 'Que contexto Olof Palme acrescenta ao que se leu em Revolução Cubana?',
      reason: 'Olof Palme associado a Revolução Cubana.',
    },
  ],
  'revolucao-de-1930': [
    {
      slug: 'julio-prestes',
      relation: 'divergencia',
      question: 'Em que ponto Júlio Prestes e Revolução de 1930 se separam?',
      reason: 'Júlio Prestes reagiu contra Revolução de 1930.',
    },
    {
      slug: 'oswaldo-aranha',
      relation: 'aprofundamento',
      question: 'Que contexto Oswaldo Aranha acrescenta ao que se leu em Revolução de 1930?',
      reason: 'Oswaldo Aranha participou de Revolução de 1930.',
    },
    {
      slug: 'revolucao-constitucionalista-de-1932',
      relation: 'aprofundamento',
      question:
        'Que contexto Revolução Constitucionalista de 1932 acrescenta ao que se leu em Revolução de 1930?',
      reason:
        'A leitura de Revolução de 1930 trata de Revolução Constitucionalista de 1932 no capítulo “Correntes e vertentes”.',
    },
  ],
  'revolucao-francesa': [
    {
      slug: 'uniao-europeia',
      relation: 'aprofundamento',
      question: 'Que contexto União Europeia acrescenta ao que se leu em Revolução Francesa?',
      reason: 'França é membro de União Europeia.',
    },
    {
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question: 'Que contexto Bonapartismo acrescenta ao que se leu em Revolução Francesa?',
      reason: 'Bonapartismo associado ao país França.',
    },
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Revolução Francesa?',
      reason: 'França foi membro fundador de Organização das Nações Unidas.',
    },
  ],
  'revolucao-hungara-de-1956': [
    {
      slug: 'nova-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Nova Esquerda acrescenta ao que se leu em Revolução Húngara de 1956?',
      reason:
        'A leitura de Revolução Húngara de 1956 trata de Nova Esquerda no capítulo “Experiências históricas”.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'divergencia',
      question: 'Em que ponto União Soviética e Revolução Húngara de 1956 se separam?',
      reason: 'Revolução Húngara de 1956 reagiu contra União Soviética.',
    },
    {
      slug: 'nikita-khrushchov',
      relation: 'aprofundamento',
      question:
        'Que contexto Nikita Khrushchov acrescenta ao que se leu em Revolução Húngara de 1956?',
      reason:
        'A leitura de Nikita Khrushchov retoma Revolução Húngara de 1956 no capítulo “História e épocas”.',
    },
  ],
  'revolucao-industrial': [
    {
      slug: 'adam-smith',
      relation: 'aprofundamento',
      question: 'Que contexto Adam Smith acrescenta ao que se leu em Revolução Industrial?',
      reason:
        'Revolução Industrial ofereceu o cenário inicial da divisão manufatureira do trabalho analisada por Adam Smith.',
    },
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Revolução Industrial para Karl Marx?',
      reason:
        'Revolução Industrial forneceu o caso empírico central da crítica à grande indústria formulada por Karl Marx.',
    },
    {
      slug: 'sindicalismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Revolução Industrial para Sindicalismo?',
      reason:
        'Revolução Industrial gerou conflitos sobre salários, jornada e segurança que impulsionaram o Sindicalismo.',
    },
  ],
  'revolucao-russa': [
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Revolução Russa?',
      reason: 'Partido Comunista da União Soviética participou de Revolução de Outubro.',
    },
    {
      slug: 'internacional-comunista',
      relation: 'aprofundamento',
      question: 'Que contexto Internacional Comunista acrescenta ao que se leu em Revolução Russa?',
      reason:
        'A leitura de Revolução Russa trata de Internacional Comunista no capítulo “Experiências e impacto global”.',
    },
    {
      slug: 'leninismo',
      relation: 'aprofundamento',
      question: 'Que contexto Leninismo acrescenta ao que se leu em Revolução Russa?',
      reason: 'A leitura de Leninismo retoma Revolução Russa no capítulo “História e épocas”.',
    },
  ],
  'robert-owen': [
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Robert Owen?',
      reason: 'Charles Fourier associado a Robert Owen.',
    },
    {
      slug: 'henri-de-saint-simon',
      relation: 'aprofundamento',
      question: 'Que contexto Henri de Saint-Simon acrescenta ao que se leu em Robert Owen?',
      reason:
        'A leitura de Robert Owen trata de Henri de Saint-Simon no capítulo “Pensadores e obras”.',
    },
  ],
  'ronald-reagan': [
    {
      slug: 'milton-friedman',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Milton Friedman para Ronald Reagan?',
      reason:
        'Milton Friedman atuou como assessor econômico e referência intelectual do governo Ronald Reagan.',
    },
    {
      slug: 'neoliberalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Neoliberalismo acrescenta ao que se leu em Ronald Reagan?',
      reason:
        'Ronald Reagan conduziu redução tributária e desregulamentação econômica associadas ao Neoliberalismo.',
    },
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question: 'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Ronald Reagan?',
      reason: 'Ronald Reagan participou de Segunda Guerra Mundial.',
    },
  ],
  'salario-minimo': [
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Salário mínimo?',
      reason: 'Getúlio Vargas foi instituído por Salário mínimo.',
    },
    {
      slug: 'milton-friedman',
      relation: 'aprofundamento',
      question: 'Que contexto Milton Friedman acrescenta ao que se leu em Salário mínimo?',
      reason:
        'A leitura de Salário mínimo trata de Milton Friedman no capítulo “Pensadores e obras”.',
    },
  ],
  'salvador-allende': [
    {
      slug: 'augusto-pinochet',
      relation: 'aprofundamento',
      question: 'Que contexto Augusto Pinochet acrescenta ao que se leu em Salvador Allende?',
      reason:
        'A leitura de Salvador Allende trata de Augusto Pinochet no capítulo “História e épocas”.',
    },
    {
      slug: 'marxismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Salvador Allende para Marxismo?',
      reason: 'Salvador Allende influenciou Marxismo.',
    },
    {
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Salvador Allende?',
      reason:
        'A leitura de Salvador Allende trata de Fidel Castro no capítulo “Pensadores e obras”.',
    },
  ],
  'segunda-guerra-mundial': [
    {
      slug: 'primeira-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Primeira Guerra Mundial acrescenta ao que se leu em Segunda Guerra Mundial?',
      reason: 'Segunda Guerra Mundial sucedeu Primeira Guerra Mundial.',
    },
    {
      slug: 'holocausto',
      relation: 'aprofundamento',
      question: 'Que contexto Holocausto acrescenta ao que se leu em Segunda Guerra Mundial?',
      reason:
        'Holocausto foi perpetrado pelos regimes do Eixo sob ocupação militar durante a Segunda Guerra Mundial.',
    },
    {
      slug: 'nikita-khrushchov',
      relation: 'aprofundamento',
      question:
        'Que contexto Nikita Khrushchov acrescenta ao que se leu em Segunda Guerra Mundial?',
      reason: 'Nikita Khrushchov participou de Segunda Guerra Mundial.',
    },
  ],
  'simon-bolivar': [
    {
      slug: 'nacionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nacionalismo acrescenta ao que se leu em Simón Bolívar?',
      reason: 'Simón Bolívar participou de Nacionalismo.',
    },
    {
      slug: 'george-washington',
      relation: 'aprofundamento',
      question: 'Que contexto George Washington acrescenta ao que se leu em Simón Bolívar?',
      reason:
        'A leitura de George Washington retoma Simón Bolívar no capítulo “Experiências históricas”.',
    },
    {
      slug: 'revolucao',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução acrescenta ao que se leu em Simón Bolívar?',
      reason: 'A leitura de Revolução retoma Simón Bolívar no capítulo “Formuladores e usos”.',
    },
  ],
  sindicalismo: [
    {
      slug: 'greve',
      relation: 'aprofundamento',
      question: 'Que contexto Greve acrescenta ao que se leu em Sindicalismo?',
      reason: 'Sindicalismo emprega como instrumento clássico de pressão e negociação a Greve.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Sindicalismo?',
      reason: 'Getúlio Vargas foi controlado por Sindicalismo.',
    },
    {
      slug: 'margaret-thatcher',
      relation: 'divergencia',
      question: 'Em que ponto Margaret Thatcher e Sindicalismo se separam?',
      reason:
        'Margaret Thatcher restringiu greves e reduziu o poder de barganha dos sindicatos na greve de 1984–1985 contra o Sindicalismo.',
    },
  ],
  'sindicalismo-revolucionario': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Sindicalismo revolucionário para Estado?',
      reason: 'Sindicalismo revolucionário influenciou Estado.',
    },
    {
      slug: 'primeira-guerra-mundial',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Sindicalismo revolucionário para Primeira Guerra Mundial?',
      reason: 'Sindicalismo revolucionário influenciou Primeira Guerra Mundial.',
    },
  ],
  sionismo: [
    {
      slug: 'antissemitismo',
      relation: 'aprofundamento',
      question: 'Que contexto Antissemitismo acrescenta ao que se leu em Sionismo?',
      reason: 'A leitura de Sionismo trata de Antissemitismo no capítulo “Origens e formação”.',
    },
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Sionismo?',
      reason: 'A leitura de Sionismo trata de Guerra Fria no capítulo “Experiências históricas”.',
    },
    {
      slug: 'holocausto',
      relation: 'aprofundamento',
      question: 'Que contexto Holocausto acrescenta ao que se leu em Sionismo?',
      reason: 'A leitura de Sionismo trata de Holocausto no capítulo “História e épocas”.',
    },
  ],
  'social-democracia': [
    {
      slug: 'ferdinand-lassalle',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Ferdinand Lassalle para Social-democracia?',
      reason: 'Ferdinand Lassalle influenciou Social-democracia.',
    },
    {
      slug: 'bernie-sanders',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Social-democracia para Bernie Sanders?',
      reason: 'Bernie Sanders foi influenciado por Social-democracia.',
    },
    {
      slug: 'internacional-socialista',
      relation: 'aprofundamento',
      question:
        'Que contexto Internacional Socialista acrescenta ao que se leu em Social-democracia?',
      reason: 'Internacional Socialista é classificado com a ideologia Social-democracia.',
    },
  ],
  'socialismo-libertario': [
    {
      slug: 'noam-chomsky',
      relation: 'aprofundamento',
      question: 'Que contexto Noam Chomsky acrescenta ao que se leu em Socialismo libertário?',
      reason:
        'A leitura de Socialismo libertário trata de Noam Chomsky no capítulo “Pensadores e obras”.',
    },
  ],
  'socialismo-utopico': [
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Socialismo utópico?',
      reason: 'Charles Fourier é associado ao movimento Socialismo utópico.',
    },
    {
      slug: 'henri-de-saint-simon',
      relation: 'aprofundamento',
      question: 'Que contexto Henri de Saint-Simon acrescenta ao que se leu em Socialismo utópico?',
      reason: 'Henri de Saint-Simon é associado ao movimento Socialismo utópico.',
    },
    {
      slug: 'robert-owen',
      relation: 'aprofundamento',
      question: 'Que contexto Robert Owen acrescenta ao que se leu em Socialismo utópico?',
      reason:
        'A leitura de Socialismo utópico trata de Robert Owen no capítulo “Origens e formação”.',
    },
  ],
  'sociedade-das-nacoes': [
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Sociedade das Nações?',
      reason: 'Organização das Nações Unidas sucedeu Sociedade das Nações.',
    },
    {
      slug: 'revolucao-francesa',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Francesa acrescenta ao que se leu em Sociedade das Nações?',
      reason: 'França é membro de Sociedade das Nações.',
    },
    {
      slug: 'estado-de-direito',
      relation: 'aprofundamento',
      question: 'Que contexto Estado de direito acrescenta ao que se leu em Sociedade das Nações?',
      reason:
        'A leitura de Sociedade das Nações trata de Estado de direito no capítulo “Correntes e vertentes”.',
    },
  ],
  'sociedade-fabiana': [
    {
      slug: 'oswald-mosley',
      relation: 'aprofundamento',
      question: 'Que contexto Oswald Mosley acrescenta ao que se leu em Sociedade Fabiana?',
      reason: 'Oswald Mosley foi membro de Sociedade Fabiana.',
    },
  ],
  'tancredo-neves': [
    {
      slug: 'constituinte-de-1987',
      relation: 'aprofundamento',
      question:
        'Que contexto Assembleia Nacional Constituinte de 1987 acrescenta ao que se leu em Tancredo Neves?',
      reason:
        'A leitura de Assembleia Nacional Constituinte de 1987 retoma Tancredo Neves no capítulo “Origens e formação”.',
    },
  ],
  tecnocracia: [
    {
      slug: 'tecnologia-e-poder',
      relation: 'aprofundamento',
      question: 'Que contexto Tecnologia e poder acrescenta ao que se leu em Tecnocracia?',
      reason:
        'A leitura de Tecnocracia trata de Tecnologia e poder no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'positivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Positivismo acrescenta ao que se leu em Tecnocracia?',
      reason: 'A leitura de Tecnocracia trata de Positivismo no capítulo “Correntes e vertentes”.',
    },
    {
      slug: 'bretton-woods',
      relation: 'aprofundamento',
      question: 'Que contexto Bretton Woods acrescenta ao que se leu em Tecnocracia?',
      reason:
        'A leitura de Tecnocracia trata de Bretton Woods no capítulo “Experiências históricas”.',
    },
  ],
  'tecnologia-e-poder': [
    {
      slug: 'tecnocracia',
      relation: 'aprofundamento',
      question: 'Que contexto Tecnocracia acrescenta ao que se leu em Tecnologia e poder?',
      reason:
        'A leitura de Tecnologia e poder trata de Tecnocracia no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Tecnologia e poder?',
      reason:
        'A leitura de Tecnologia e poder trata de Aceleracionismo no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'estado-de-direito',
      relation: 'aprofundamento',
      question: 'Que contexto Estado de direito acrescenta ao que se leu em Tecnologia e poder?',
      reason:
        'A leitura de Tecnologia e poder trata de Estado de direito no capítulo “Brasil, trabalho em plataformas e soberania”.',
    },
  ],
  tenentismo: [
    {
      slug: 'revolucao-de-1930',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Tenentismo para Revolução de 1930?',
      reason: 'Tenentismo influenciou Revolução de 1930.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Tenentismo para Getúlio Vargas?',
      reason: 'Tenentismo influenciou Getúlio Vargas.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Tenentismo para Revolução?',
      reason: 'Tenentismo influenciou Revolução.',
    },
  ],
  'thomas-paine': [
    {
      slug: 'liberalismo',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Thomas Paine para Liberalismo?',
      reason: 'Thomas Paine influenciou Liberalismo.',
    },
    {
      slug: 'george-washington',
      relation: 'aprofundamento',
      question: 'Que contexto George Washington acrescenta ao que se leu em Thomas Paine?',
      reason:
        'A leitura de George Washington retoma Thomas Paine no capítulo “Pensadores e obras”.',
    },
  ],
  titoismo: [
    {
      slug: 'trotskismo',
      relation: 'divergencia',
      question: 'Em que ponto Trotskismo e Titoísmo se separam?',
      reason: 'Titoísmo acusou Trotskismo.',
    },
    {
      slug: 'nao-alinhados',
      relation: 'aprofundamento',
      question:
        'Que contexto Movimento dos Países Não Alinhados acrescenta ao que se leu em Titoísmo?',
      reason:
        'A leitura de Titoísmo trata de Movimento dos Países Não Alinhados no capítulo “História e épocas”.',
    },
  ],
  tortura: [
    {
      slug: 'lei-da-anistia',
      relation: 'continuidade',
      question: 'Que evidências ajudam a entender a passagem de Lei da Anistia para Tortura?',
      reason: 'Lei da Anistia influenciou Tortura.',
    },
    {
      slug: 'ai-5',
      relation: 'aprofundamento',
      question: 'Que contexto Ato Institucional nº 5 acrescenta ao que se leu em Tortura?',
      reason: 'Ato Institucional n.º 5 contribuiu para Tortura.',
    },
    {
      slug: 'iluminismo',
      relation: 'aprofundamento',
      question: 'Que contexto Iluminismo acrescenta ao que se leu em Tortura?',
      reason: 'A leitura de Tortura trata de Iluminismo no capítulo “Origens e formação”.',
    },
  ],
  trabalhismo: [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Trabalhismo?',
      reason: 'Trabalhismo brasileiro associado a Estado.',
    },
    {
      slug: 'joao-goulart',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Trabalhismo brasileiro para João Goulart?',
      reason: 'Trabalhismo brasileiro influenciou João Goulart.',
    },
    {
      slug: 'positivismo',
      relation: 'continuidade',
      question:
        'Que evidências ajudam a entender a passagem de Positivismo para Trabalhismo brasileiro?',
      reason: 'Positivismo influenciou Trabalhismo brasileiro.',
    },
  ],
  tradicionalismo: [
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Tradicionalismo?',
      reason: 'A leitura de Tradicionalismo trata de Carlismo no capítulo “História e épocas”.',
    },
    {
      slug: 'eurasianismo',
      relation: 'aprofundamento',
      question: 'Que contexto Eurasianismo acrescenta ao que se leu em Tradicionalismo?',
      reason:
        'A leitura de Tradicionalismo trata de Eurasianismo no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'joseph-de-maistre',
      relation: 'aprofundamento',
      question: 'Que contexto Joseph de Maistre acrescenta ao que se leu em Tradicionalismo?',
      reason:
        'A leitura de Tradicionalismo trata de Joseph de Maistre no capítulo “Origens e formação”.',
    },
  ],
  trotskismo: [
    {
      slug: 'titoismo',
      relation: 'divergencia',
      question: 'Em que ponto Titoísmo e Trotskismo se separam?',
      reason: 'Titoísmo acusou Trotskismo.',
    },
    {
      slug: 'marxismo',
      relation: 'aprofundamento',
      question: 'Que contexto Marxismo acrescenta ao que se leu em Trotskismo?',
      reason:
        'A leitura de Marxismo retoma Trotskismo no capítulo “Concordar com Marx não encerra o debate”.',
    },
  ],
  'uniao-europeia': [
    {
      slug: 'revolucao-francesa',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Francesa acrescenta ao que se leu em União Europeia?',
      reason: 'França é membro de União Europeia.',
    },
    {
      slug: 'democracia-crista',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia cristã acrescenta ao que se leu em União Europeia?',
      reason:
        'Democracia cristã forneceu lideranças fundadoras e matriz doutrinária para a União Europeia.',
    },
    {
      slug: 'globalizacao',
      relation: 'aprofundamento',
      question: 'Que contexto Globalização acrescenta ao que se leu em União Europeia?',
      reason:
        'Globalização acelerou a formação de mercados comuns e blocos regionais como a União Europeia.',
    },
  ],
  'uniao-sovietica': [
    {
      slug: 'dissolucao-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Dissolução da União Soviética acrescenta ao que se leu em União Soviética?',
      reason: 'Dissolução da União Soviética ocorreu em União Soviética.',
    },
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em União Soviética?',
      reason: 'Partido Comunista da União Soviética governou União Soviética.',
    },
    {
      slug: 'guerra-civil-espanhola',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Espanhola acrescenta ao que se leu em União Soviética?',
      reason: 'União Soviética participou de Guerra Civil Espanhola.',
    },
  ],
  'willy-brandt': [
    {
      slug: 'olof-palme',
      relation: 'aprofundamento',
      question: 'Que contexto Olof Palme acrescenta ao que se leu em Willy Brandt?',
      reason: 'A leitura de Olof Palme retoma Willy Brandt no capítulo “Pensadores e obras”.',
    },
  ],
};
