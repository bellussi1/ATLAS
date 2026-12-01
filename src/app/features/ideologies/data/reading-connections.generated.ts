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
      slug: 'revolucao-iraniana',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Iraniana acrescenta ao que se leu em Abdias do Nascimento?',
      reason: 'No acervo, Revolução Iraniana articula-se com Abdias do Nascimento.',
    },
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
  ],
  aceleracionismo: [
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Aceleracionismo?',
      reason: 'No acervo, Karl Marx é citado como precursor pelo Aceleracionismo.',
    },
    {
      slug: 'anarcoprimitivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcoprimitivismo acrescenta ao que se leu em Aceleracionismo?',
      reason: 'No acervo, Aceleracionismo articula-se com Anarcoprimitivismo.',
    },
    {
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question: 'Que contexto Bonapartismo acrescenta ao que se leu em Aceleracionismo?',
      reason: 'No acervo, Aceleracionismo articula-se com Bonapartismo.',
    },
  ],
  'adam-smith': [
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Adam Smith?',
      reason: 'No acervo, Georgismo associado a Adam Smith.',
    },
    {
      slug: 'henri-de-saint-simon',
      relation: 'continuidade',
      question: 'O que passa de Adam Smith para Henri de Saint-Simon, e o que muda no caminho?',
      reason: 'No acervo, Adam Smith influenciou Henri de Saint-Simon.',
    },
    {
      slug: 'revolucao-industrial',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Industrial acrescenta ao que se leu em Adam Smith?',
      reason:
        'No acervo, Revolução Industrial ofereceu o cenário inicial da divisão manufatureira do trabalho analisada por Adam Smith.',
    },
  ],
  'ai-5': [
    {
      slug: 'congresso-nacional-do-brasil',
      relation: 'aprofundamento',
      question:
        'Que contexto Congresso Nacional do Brasil acrescenta ao que se leu em Ato Institucional nº 5?',
      reason:
        'No acervo, Ato Institucional n.º 5 fechou por tempo indeterminado o Congresso Nacional do Brasil.',
    },
    {
      slug: 'golpe-de-1964',
      relation: 'continuidade',
      question:
        'O que passa de Ato Institucional nº 5 para Golpe de 1964, e o que muda no caminho?',
      reason: 'No acervo, Ato Institucional n.º 5 endureceu Golpe de Estado no Brasil em 1964.',
    },
    {
      slug: 'nova-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Nova Esquerda acrescenta ao que se leu em Ato Institucional nº 5?',
      reason:
        'A leitura de Nova Esquerda retoma Ato Institucional nº 5 no capítulo “História e épocas”.',
    },
  ],
  ambientalismo: [
    {
      slug: 'ecologia-profunda',
      relation: 'aprofundamento',
      question: 'Que contexto Ecologia profunda acrescenta ao que se leu em Ambientalismo?',
      reason: 'No acervo, Ecologia profunda pertence ao Ambientalismo.',
    },
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Ambientalismo?',
      reason: 'No acervo, Ambientalismo articula-se com Austrofascismo.',
    },
    {
      slug: 'chico-mendes',
      relation: 'aprofundamento',
      question: 'Que contexto Chico Mendes acrescenta ao que se leu em Ambientalismo?',
      reason: 'A leitura de Ambientalismo trata de Chico Mendes no capítulo “Pensadores e obras”.',
    },
  ],
  anarcocapitalismo: [
    {
      slug: 'escola-austriaca',
      relation: 'continuidade',
      question: 'O que passa de Anarcocapitalismo para Escola Austríaca, e o que muda no caminho?',
      reason: 'No acervo, Escola Austríaca influenciou Anarcocapitalismo.',
    },
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Anarcocapitalismo?',
      reason: 'No acervo, Anarcocapitalismo articula-se com Carlismo.',
    },
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Anarcocapitalismo?',
      reason: 'No acervo, Anarcocapitalismo articula-se com Austrofascismo.',
    },
  ],
  anarcocomunismo: [
    {
      slug: 'positivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Positivismo acrescenta ao que se leu em Anarcocomunismo?',
      reason: 'No acervo, Anarcocomunismo articula-se com Positivismo.',
    },
    {
      slug: 'sindicalismo-revolucionario',
      relation: 'aprofundamento',
      question:
        'Que contexto Sindicalismo revolucionário acrescenta ao que se leu em Anarcocomunismo?',
      reason: 'No acervo, Sindicalismo revolucionário articula-se com Anarcocomunismo.',
    },
    {
      slug: 'tradicionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Tradicionalismo acrescenta ao que se leu em Anarcocomunismo?',
      reason: 'No acervo, Tradicionalismo articula-se com Anarcocomunismo.',
    },
  ],
  anarcoprimitivismo: [
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Anarcoprimitivismo?',
      reason: 'No acervo, Aceleracionismo articula-se com Anarcoprimitivismo.',
    },
    {
      slug: 'mutualismo-movimento',
      relation: 'aprofundamento',
      question:
        'Que contexto Mutualismo (movimento) acrescenta ao que se leu em Anarcoprimitivismo?',
      reason: 'No acervo, Anarcoprimitivismo articula-se com Mutualismo (movimento).',
    },
    {
      slug: 'objetivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Objetivismo acrescenta ao que se leu em Anarcoprimitivismo?',
      reason: 'No acervo, Anarcoprimitivismo articula-se com Objetivismo.',
    },
  ],
  anarcossindicalismo: [
    {
      slug: 'anarcocomunismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocomunismo acrescenta ao que se leu em Anarcossindicalismo?',
      reason: 'No acervo, Anarcocomunismo articula-se com Anarcossindicalismo.',
    },
    {
      slug: 'noam-chomsky',
      relation: 'aprofundamento',
      question: 'Que contexto Noam Chomsky acrescenta ao que se leu em Anarcossindicalismo?',
      reason: 'No acervo, Noam Chomsky é associado ao movimento Anarcossindicalismo.',
    },
    {
      slug: 'sindicalismo-revolucionario',
      relation: 'aprofundamento',
      question:
        'Que contexto Sindicalismo revolucionário acrescenta ao que se leu em Anarcossindicalismo?',
      reason:
        'No acervo, Anarcossindicalismo associação documentada com Sindicalismo revolucionário.',
    },
  ],
  anarquismo: [
    {
      slug: 'anarcocomunismo',
      relation: 'continuidade',
      question: 'O que passa de Anarquismo para Anarcocomunismo, e o que muda no caminho?',
      reason: 'No acervo, Anarquismo influenciou Anarcocomunismo.',
    },
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question: 'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Anarquismo?',
      reason: 'No acervo, Anarquismo articula-se com Fernando Henrique Cardoso.',
    },
    {
      slug: 'socialismo-libertario',
      relation: 'continuidade',
      question: 'O que passa de Anarquismo para Socialismo libertário, e o que muda no caminho?',
      reason: 'No acervo, Anarquismo influenciou Socialismo libertário.',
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
      question: 'O que passa de Antonio Gramsci para Karl Marx, e o que muda no caminho?',
      reason: 'No acervo, Antonio Gramsci é listado no Wikidata como influenciado por Karl Marx.',
    },
    {
      slug: 'adam-smith',
      relation: 'aprofundamento',
      question: 'Que contexto Adam Smith acrescenta ao que se leu em Antonio Gramsci?',
      reason: 'No acervo, Antonio Gramsci articula-se com Adam Smith.',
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
      reason: 'No acervo, Nelson Mandela lutou contra o Apartheid.',
    },
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Apartheid?',
      reason: 'No acervo, Apartheid articula-se com Charles Fourier.',
    },
    {
      slug: 'pan-africanismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-africanismo acrescenta ao que se leu em Apartheid?',
      reason:
        'A leitura de Apartheid trata de Pan-africanismo no capítulo “Correntes e vertentes”.',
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
      slug: 'willy-brandt',
      relation: 'aprofundamento',
      question: 'Que contexto Willy Brandt acrescenta ao que se leu em Augusto Pinochet?',
      reason: 'No acervo, Willy Brandt articula-se com Augusto Pinochet.',
    },
    {
      slug: 'direitos-humanos',
      relation: 'divergencia',
      question: 'Em que ponto Direitos humanos e Augusto Pinochet se separam?',
      reason: 'No acervo, Augusto Pinochet criticou / reagiu contra Direitos humanos.',
    },
  ],
  austrofascismo: [
    {
      slug: 'comunitarismo',
      relation: 'aprofundamento',
      question: 'Que contexto Comunitarismo acrescenta ao que se leu em Austrofascismo?',
      reason: 'No acervo, Austrofascismo articula-se com Comunitarismo.',
    },
    {
      slug: 'anarcocapitalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocapitalismo acrescenta ao que se leu em Austrofascismo?',
      reason: 'No acervo, Anarcocapitalismo articula-se com Austrofascismo.',
    },
    {
      slug: 'anarcoprimitivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcoprimitivismo acrescenta ao que se leu em Austrofascismo?',
      reason: 'No acervo, Anarcoprimitivismo articula-se com Austrofascismo.',
    },
  ],
  'bernie-sanders': [
    {
      slug: 'escandalo-do-mensalao',
      relation: 'aprofundamento',
      question: 'Que contexto Escândalo do mensalão acrescenta ao que se leu em Bernie Sanders?',
      reason: 'No acervo, Bernie Sanders articula-se com Escândalo do mensalão.',
    },
    {
      slug: 'direitos-civis',
      relation: 'aprofundamento',
      question: 'Que contexto Direitos civis acrescenta ao que se leu em Bernie Sanders?',
      reason:
        'A leitura de Bernie Sanders trata de Direitos civis no capítulo “Origens e formação”.',
    },
  ],
  bonapartismo: [
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Bonapartismo?',
      reason: 'No acervo, Aceleracionismo articula-se com Bonapartismo.',
    },
    {
      slug: 'anarcoprimitivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcoprimitivismo acrescenta ao que se leu em Bonapartismo?',
      reason: 'No acervo, Anarcoprimitivismo articula-se com Bonapartismo.',
    },
    {
      slug: 'eurasianismo',
      relation: 'aprofundamento',
      question: 'Que contexto Eurasianismo acrescenta ao que se leu em Bonapartismo?',
      reason: 'No acervo, Bonapartismo articula-se com Eurasianismo.',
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
      question: 'O que passa de Bretton Woods para Capitalismo, e o que muda no caminho?',
      reason:
        'No acervo, Acordos de Bretton Woods estabilizou os fluxos de comércio e investimento da expansão do pós-1945 do Capitalismo.',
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
      slug: 'globalizacao',
      relation: 'aprofundamento',
      question: 'Que contexto Globalização acrescenta ao que se leu em Capitalismo?',
      reason:
        'No acervo, Globalização integrou cadeias produtivas, finanças e comércio transnacional na fase contemporânea do Capitalismo.',
    },
    {
      slug: 'bretton-woods',
      relation: 'continuidade',
      question: 'O que passa de Capitalismo para Bretton Woods, e o que muda no caminho?',
      reason:
        'No acervo, Acordos de Bretton Woods estabilizou os fluxos de comércio e investimento da expansão do pós-1945 do Capitalismo.',
    },
    {
      slug: 'ecossocialismo',
      relation: 'divergencia',
      question: 'Em que ponto Ecossocialismo e Capitalismo se separam?',
      reason: 'No acervo, Ecossocialismo criticou / reagiu contra Capitalismo.',
    },
  ],
  carlismo: [
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Carlismo?',
      reason: 'No acervo, Aceleracionismo articula-se com Carlismo.',
    },
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Carlismo?',
      reason: 'No acervo, Austrofascismo articula-se com Carlismo.',
    },
    {
      slug: 'ecologia-profunda',
      relation: 'aprofundamento',
      question: 'Que contexto Ecologia profunda acrescenta ao que se leu em Carlismo?',
      reason: 'No acervo, Carlismo articula-se com Ecologia profunda.',
    },
  ],
  'carlos-lacerda': [
    {
      slug: 'joao-goulart',
      relation: 'aprofundamento',
      question: 'Que contexto João Goulart acrescenta ao que se leu em Carlos Lacerda?',
      reason: 'A leitura de Carlos Lacerda trata de João Goulart no capítulo “Pensadores e obras”.',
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
      slug: 'apartheid',
      relation: 'aprofundamento',
      question: 'Que contexto Apartheid acrescenta ao que se leu em Charles Fourier?',
      reason: 'No acervo, Apartheid articula-se com Charles Fourier.',
    },
    {
      slug: 'robert-owen',
      relation: 'aprofundamento',
      question: 'Que contexto Robert Owen acrescenta ao que se leu em Charles Fourier?',
      reason: 'A leitura de Robert Owen retoma Charles Fourier no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Charles Fourier?',
      reason: 'A leitura de Charles Fourier trata de Karl Marx no capítulo “Pensadores e obras”.',
    },
  ],
  'che-guevara': [
    {
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Che Guevara?',
      reason: 'No acervo, Che Guevara lutou ao lado de Fidel Castro.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Che Guevara?',
      reason: 'No acervo, Che Guevara é classificado em associação com Karl Marx.',
    },
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Paraguai acrescenta ao que se leu em Che Guevara?',
      reason: 'No acervo, Che Guevara articula-se com Guerra do Paraguai.',
    },
  ],
  'chico-mendes': [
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
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Chico Mendes?',
      reason: 'A leitura de Chico Mendes trata de Guerra Fria no capítulo “História e épocas”.',
    },
  ],
  'colonialismo-e-imperialismo': [
    {
      slug: 'descolonizacao',
      relation: 'aprofundamento',
      question:
        'Que contexto Descolonização acrescenta ao que se leu em Colonialismo e imperialismo?',
      reason:
        'A leitura de Colonialismo e imperialismo trata de Descolonização no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'pan-africanismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Pan-africanismo acrescenta ao que se leu em Colonialismo e imperialismo?',
      reason:
        'A leitura de Colonialismo e imperialismo trata de Pan-africanismo no capítulo “Teóricos e lideranças anticoloniais”.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Ditadura militar brasileira acrescenta ao que se leu em Colonialismo e imperialismo?',
      reason:
        'A leitura de Ditadura militar brasileira retoma Colonialismo e imperialismo no capítulo “Conexões com outras tradições”.',
    },
  ],
  'colonizacao-espanhola-da-america': [
    {
      slug: 'salario-minimo',
      relation: 'aprofundamento',
      question:
        'Que contexto Salário mínimo acrescenta ao que se leu em Colonização espanhola da América?',
      reason: 'No acervo, Colonização espanhola da América articula-se com Salário mínimo.',
    },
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
      slug: 'distributismo',
      relation: 'aprofundamento',
      question: 'Que contexto Distributismo acrescenta ao que se leu em Comunismo de conselhos?',
      reason: 'No acervo, Comunismo de conselhos articula-se com Distributismo.',
    },
    {
      slug: 'comunitarismo',
      relation: 'aprofundamento',
      question: 'Que contexto Comunitarismo acrescenta ao que se leu em Comunismo de conselhos?',
      reason: 'No acervo, Comunismo de conselhos articula-se com Comunitarismo.',
    },
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Comunismo de conselhos?',
      reason: 'No acervo, Austrofascismo articula-se com Comunismo de conselhos.',
    },
  ],
  comunitarismo: [
    {
      slug: 'comunismo-de-conselhos',
      relation: 'aprofundamento',
      question: 'Que contexto Comunismo de conselhos acrescenta ao que se leu em Comunitarismo?',
      reason: 'No acervo, Comunismo de conselhos articula-se com Comunitarismo.',
    },
    {
      slug: 'distributismo',
      relation: 'aprofundamento',
      question: 'Que contexto Distributismo acrescenta ao que se leu em Comunitarismo?',
      reason: 'No acervo, Comunitarismo articula-se com Distributismo.',
    },
    {
      slug: 'falangismo',
      relation: 'aprofundamento',
      question: 'Que contexto Falangismo acrescenta ao que se leu em Comunitarismo?',
      reason: 'No acervo, Comunitarismo articula-se com Falangismo.',
    },
  ],
  'congresso-nacional-do-brasil': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Congresso Nacional do Brasil?',
      reason: 'No acervo, Congresso Nacional do Brasil associado a Estado.',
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
      reason: 'No acervo, Getúlio Vargas foi palco Corporativismo.',
    },
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Corporativismo?',
      reason: 'No acervo, Austrofascismo articula-se com Corporativismo.',
    },
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Corporativismo?',
      reason: 'No acervo, Carlismo articula-se com Corporativismo.',
    },
  ],
  'daniel-ortega': [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Daniel Ortega para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Daniel Ortega influenciou Revolução.',
    },
    {
      slug: 'uniao-europeia',
      relation: 'divergencia',
      question: 'Em que ponto União Europeia e Daniel Ortega se separam?',
      reason: 'No acervo, Daniel Ortega sancionou União Europeia.',
    },
    {
      slug: 'direitos-humanos',
      relation: 'continuidade',
      question: 'O que passa de Daniel Ortega para Direitos humanos, e o que muda no caminho?',
      reason: 'No acervo, Daniel Ortega influenciou Direitos humanos.',
    },
  ],
  democracia: [
    {
      slug: 'democracia-direta',
      relation: 'continuidade',
      question: 'O que passa de Democracia para Democracia direta, e o que muda no caminho?',
      reason: 'No acervo, Democracia representativa influenciou Democracia direta.',
    },
    {
      slug: 'social-democracia',
      relation: 'aprofundamento',
      question: 'Que contexto Social-democracia acrescenta ao que se leu em Democracia?',
      reason:
        'A leitura de Democracia trata de Social-democracia no capítulo “Marcos e ondas históricas”.',
    },
    {
      slug: 'democracia-crista',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia cristã acrescenta ao que se leu em Democracia?',
      reason:
        'A leitura de Democracia trata de Democracia cristã no capítulo “Teóricos e tradições”.',
    },
  ],
  'democracia-crista': [
    {
      slug: 'federalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Federalismo acrescenta ao que se leu em Democracia cristã?',
      reason: 'No acervo, Democracia cristã articula-se com Federalismo.',
    },
    {
      slug: 'nazismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nazismo acrescenta ao que se leu em Democracia cristã?',
      reason: 'No acervo, Nazismo articula-se com Democracia cristã.',
    },
  ],
  'democracia-direta': [
    {
      slug: 'escandalo-do-mensalao',
      relation: 'aprofundamento',
      question: 'Que contexto Escândalo do mensalão acrescenta ao que se leu em Democracia direta?',
      reason: 'No acervo, Democracia direta articula-se com Escândalo do mensalão.',
    },
    {
      slug: 'descolonizacao',
      relation: 'aprofundamento',
      question: 'Que contexto Descolonização acrescenta ao que se leu em Democracia direta?',
      reason: 'No acervo, Democracia direta articula-se com Descolonização.',
    },
    {
      slug: 'socialismo-libertario',
      relation: 'continuidade',
      question:
        'O que passa de Democracia direta para Socialismo libertário, e o que muda no caminho?',
      reason: 'No acervo, Socialismo libertário influenciou Democracia direta.',
    },
  ],
  'deodoro-da-fonseca': [
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Paraguai acrescenta ao que se leu em Deodoro da Fonseca?',
      reason: 'No acervo, Deodoro da Fonseca participou de Guerra do Paraguai.',
    },
    {
      slug: 'julio-prestes',
      relation: 'aprofundamento',
      question: 'Que contexto Júlio Prestes acrescenta ao que se leu em Deodoro da Fonseca?',
      reason: 'No acervo, Deodoro da Fonseca articula-se com Júlio Prestes.',
    },
    {
      slug: 'escravidao-e-abolicao',
      relation: 'aprofundamento',
      question:
        'Que contexto Escravidão e abolição acrescenta ao que se leu em Deodoro da Fonseca?',
      reason:
        'A leitura de Deodoro da Fonseca trata de Escravidão e abolição no capítulo “História e épocas”.',
    },
  ],
  descolonizacao: [
    {
      slug: 'democracia-direta',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia direta acrescenta ao que se leu em Descolonização?',
      reason: 'No acervo, Democracia direta articula-se com Descolonização.',
    },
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
      slug: 'republicanismo',
      relation: 'aprofundamento',
      question: 'Que contexto Republicanismo acrescenta ao que se leu em Desenvolvimentismo?',
      reason: 'No acervo, Desenvolvimentismo articula-se com Republicanismo.',
    },
  ],
  'dilma-rousseff': [
    {
      slug: 'revolucao-industrial',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Industrial acrescenta ao que se leu em Dilma Rousseff?',
      reason: 'No acervo, Dilma Rousseff articula-se com Revolução Industrial.',
    },
    {
      slug: 'era-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Era Vargas acrescenta ao que se leu em Dilma Rousseff?',
      reason: 'A leitura de Era Vargas retoma Dilma Rousseff no capítulo “Intérpretes e obras”.',
    },
  ],
  'direitos-civis': [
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
      reason: 'No acervo, Martin Luther King Jr. liderou o movimento pelos Direitos civis.',
    },
    {
      slug: 'bernie-sanders',
      relation: 'aprofundamento',
      question: 'Que contexto Bernie Sanders acrescenta ao que se leu em Direitos civis?',
      reason: 'A leitura de Bernie Sanders retoma Direitos civis no capítulo “Origens e formação”.',
    },
  ],
  'direitos-humanos': [
    {
      slug: 'augusto-pinochet',
      relation: 'divergencia',
      question: 'Em que ponto Augusto Pinochet e Direitos humanos se separam?',
      reason: 'No acervo, Augusto Pinochet criticou / reagiu contra Direitos humanos.',
    },
    {
      slug: 'che-guevara',
      relation: 'aprofundamento',
      question: 'Que contexto Che Guevara acrescenta ao que se leu em Direitos humanos?',
      reason: 'No acervo, Che Guevara articula-se com Direitos humanos.',
    },
    {
      slug: 'daniel-ortega',
      relation: 'continuidade',
      question: 'O que passa de Direitos humanos para Daniel Ortega, e o que muda no caminho?',
      reason: 'No acervo, Daniel Ortega influenciou Direitos humanos.',
    },
  ],
  'diretas-ja': [
    {
      slug: 'luiz-inacio-lula-da-silva',
      relation: 'aprofundamento',
      question: 'Que contexto Luiz Inácio Lula da Silva acrescenta ao que se leu em Diretas Já?',
      reason: 'No acervo, Luiz Inácio Lula da Silva participou de Diretas Já.',
    },
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question: 'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Diretas Já?',
      reason: 'No acervo, Fernando Henrique Cardoso participou de Diretas Já.',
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
      slug: 'divorcio',
      relation: 'aprofundamento',
      question: 'Que contexto Divórcio acrescenta ao que se leu em Dissolução da União Soviética?',
      reason: 'No acervo, Dissolução da União Soviética articula-se com Divórcio.',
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
  distributismo: [
    {
      slug: 'comunismo-de-conselhos',
      relation: 'aprofundamento',
      question: 'Que contexto Comunismo de conselhos acrescenta ao que se leu em Distributismo?',
      reason: 'No acervo, Comunismo de conselhos articula-se com Distributismo.',
    },
    {
      slug: 'comunitarismo',
      relation: 'aprofundamento',
      question: 'Que contexto Comunitarismo acrescenta ao que se leu em Distributismo?',
      reason: 'No acervo, Comunitarismo articula-se com Distributismo.',
    },
    {
      slug: 'falangismo',
      relation: 'aprofundamento',
      question: 'Que contexto Falangismo acrescenta ao que se leu em Distributismo?',
      reason: 'No acervo, Distributismo articula-se com Falangismo.',
    },
  ],
  'ditadura-militar-brasileira': [
    {
      slug: 'juscelino-kubitschek',
      relation: 'divergencia',
      question: 'Em que ponto Juscelino Kubitschek e Ditadura militar brasileira se separam?',
      reason:
        'No acervo, Juscelino Kubitschek sofreu perseguição e teve morte apurada sob a Ditadura militar brasileira.',
    },
    {
      slug: 'joao-goulart',
      relation: 'divergencia',
      question: 'Em que ponto João Goulart e Ditadura militar brasileira se separam?',
      reason: 'No acervo, Ditadura militar brasileira depôs João Goulart.',
    },
    {
      slug: 'lei-da-anistia',
      relation: 'aprofundamento',
      question:
        'Que contexto Lei da Anistia acrescenta ao que se leu em Ditadura militar brasileira?',
      reason:
        'No acervo, Lei da Anistia foi sancionada ainda durante a Ditadura militar brasileira.',
    },
  ],
  divorcio: [
    {
      slug: 'dissolucao-da-uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto Dissolução da União Soviética acrescenta ao que se leu em Divórcio?',
      reason: 'No acervo, Dissolução da União Soviética articula-se com Divórcio.',
    },
  ],
  'ecologia-profunda': [
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Ecologia profunda?',
      reason: 'No acervo, Carlismo articula-se com Ecologia profunda.',
    },
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Ecologia profunda?',
      reason: 'No acervo, Ecologia profunda articula-se com Georgismo.',
    },
    {
      slug: 'austrofascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Austrofascismo acrescenta ao que se leu em Ecologia profunda?',
      reason: 'No acervo, Austrofascismo articula-se com Ecologia profunda.',
    },
  ],
  ecossocialismo: [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Ecossocialismo para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Ecossocialismo influenciou Revolução.',
    },
    {
      slug: 'militarismo',
      relation: 'aprofundamento',
      question: 'Que contexto Militarismo acrescenta ao que se leu em Ecossocialismo?',
      reason: 'No acervo, Ecossocialismo articula-se com Militarismo.',
    },
    {
      slug: 'corporativismo',
      relation: 'aprofundamento',
      question: 'Que contexto Corporativismo acrescenta ao que se leu em Ecossocialismo?',
      reason: 'No acervo, Corporativismo articula-se com Ecossocialismo.',
    },
  ],
  'era-vargas': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'O que passa de Era Vargas para Estado, e o que muda no caminho?',
      reason: 'No acervo, Era Vargas influenciou Estado.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Era Vargas?',
      reason: 'No acervo, Era Vargas associado a Getúlio Vargas.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Era Vargas para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Era Vargas influenciou Revolução.',
    },
  ],
  'escandalo-do-mensalao': [
    {
      slug: 'bernie-sanders',
      relation: 'aprofundamento',
      question: 'Que contexto Bernie Sanders acrescenta ao que se leu em Escândalo do mensalão?',
      reason: 'No acervo, Bernie Sanders articula-se com Escândalo do mensalão.',
    },
    {
      slug: 'democracia-direta',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia direta acrescenta ao que se leu em Escândalo do mensalão?',
      reason: 'No acervo, Democracia direta articula-se com Escândalo do mensalão.',
    },
    {
      slug: 'escola-austriaca',
      relation: 'aprofundamento',
      question: 'Que contexto Escola Austríaca acrescenta ao que se leu em Escândalo do mensalão?',
      reason: 'No acervo, Escândalo do mensalão articula-se com Escola Austríaca.',
    },
  ],
  'escola-austriaca': [
    {
      slug: 'ronald-reagan',
      relation: 'continuidade',
      question: 'O que passa de Escola Austríaca para Ronald Reagan, e o que muda no caminho?',
      reason: 'No acervo, Escola Austríaca influenciou Ronald Reagan.',
    },
    {
      slug: 'escandalo-do-mensalao',
      relation: 'aprofundamento',
      question: 'Que contexto Escândalo do mensalão acrescenta ao que se leu em Escola Austríaca?',
      reason: 'No acervo, Escândalo do mensalão articula-se com Escola Austríaca.',
    },
    {
      slug: 'joseph-schumpeter',
      relation: 'aprofundamento',
      question: 'Que contexto Joseph Schumpeter acrescenta ao que se leu em Escola Austríaca?',
      reason:
        'A leitura de Joseph Schumpeter retoma Escola Austríaca no capítulo “Origens e formação”.',
    },
  ],
  'escola-keynesiana': [
    {
      slug: 'milton-friedman',
      relation: 'divergencia',
      question: 'Em que ponto Milton Friedman e Escola keynesiana se separam?',
      reason:
        'No acervo, Milton Friedman formulou a contrarrevolução monetarista em crítica à Escola keynesiana.',
    },
    {
      slug: 'desenvolvimentismo',
      relation: 'aprofundamento',
      question: 'Que contexto Desenvolvimentismo acrescenta ao que se leu em Escola keynesiana?',
      reason: 'No acervo, Desenvolvimentismo articula-se com Escola keynesiana.',
    },
    {
      slug: 'bretton-woods',
      relation: 'aprofundamento',
      question: 'Que contexto Bretton Woods acrescenta ao que se leu em Escola keynesiana?',
      reason:
        'No acervo, Acordos de Bretton Woods institucionalizou a coordenação monetária internacional sob influência da Escola keynesiana.',
    },
  ],
  'escravidao-e-abolicao': [
    {
      slug: 'independencia-do-brasil',
      relation: 'continuidade',
      question:
        'O que passa de Escravidão e abolição para Independência do Brasil, e o que muda no caminho?',
      reason:
        'No acervo, Independência do Brasil instaurou a organização constitucional do Império do Brasil.',
    },
    {
      slug: 'primeira-republica',
      relation: 'continuidade',
      question:
        'O que passa de Escravidão e abolição para Primeira República, e o que muda no caminho?',
      reason:
        'No acervo, Império do Brasil foi deposto pelo golpe de 15 de novembro de 1889 que inaugurou a Primeira República Brasileira.',
    },
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question:
        'Que contexto Guerra do Paraguai acrescenta ao que se leu em Escravidão e abolição?',
      reason: 'No acervo, Império do Brasil participou de Guerra do Paraguai.',
    },
  ],
  estado: [
    {
      slug: 'evo-morales',
      relation: 'continuidade',
      question: 'O que passa de Estado para Evo Morales, e o que muda no caminho?',
      reason: 'No acervo, Evo Morales influenciou Estado.',
    },
    {
      slug: 'olof-palme',
      relation: 'continuidade',
      question: 'O que passa de Estado para Olof Palme, e o que muda no caminho?',
      reason: 'No acervo, Olof Palme influenciou Estado.',
    },
    {
      slug: 'paul-von-hindenburg',
      relation: 'aprofundamento',
      question: 'Que contexto Paul von Hindenburg acrescenta ao que se leu em Estado?',
      reason: 'No acervo, Paul von Hindenburg associado a Estado.',
    },
  ],
  'estado-de-direito': [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'O que passa de Estado de direito para Estado, e o que muda no caminho?',
      reason: 'No acervo, Estado de direito influenciou Estado.',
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
      reason: 'No acervo, Getúlio Vargas instaurou o Estado Novo (Brasil).',
    },
    {
      slug: 'eurico-gaspar-dutra',
      relation: 'aprofundamento',
      question: 'Que contexto Eurico Gaspar Dutra acrescenta ao que se leu em Estado Novo?',
      reason:
        'A leitura de Eurico Gaspar Dutra retoma Estado Novo no capítulo “Origens e formação”.',
    },
    {
      slug: 'corporativismo',
      relation: 'aprofundamento',
      question: 'Que contexto Corporativismo acrescenta ao que se leu em Estado Novo?',
      reason:
        'A leitura de Estado Novo trata de Corporativismo no capítulo “Pilares e princípios”.',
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
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question: 'Que contexto Bonapartismo acrescenta ao que se leu em Eurasianismo?',
      reason: 'No acervo, Bonapartismo articula-se com Eurasianismo.',
    },
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Eurasianismo?',
      reason: 'No acervo, Eurasianismo articula-se com Georgismo.',
    },
  ],
  'eurico-gaspar-dutra': [
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Eurico Gaspar Dutra?',
      reason: 'No acervo, Eurico Gaspar Dutra participou de Segunda Guerra Mundial.',
    },
    {
      slug: 'feminismo',
      relation: 'aprofundamento',
      question: 'Que contexto Feminismo acrescenta ao que se leu em Eurico Gaspar Dutra?',
      reason: 'No acervo, Eurico Gaspar Dutra articula-se com Feminismo.',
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
      question: 'O que passa de Evo Morales para Estado, e o que muda no caminho?',
      reason: 'No acervo, Evo Morales influenciou Estado.',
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
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question: 'Que contexto Bonapartismo acrescenta ao que se leu em Falangismo?',
      reason: 'No acervo, Bonapartismo articula-se com Falangismo.',
    },
    {
      slug: 'distributismo',
      relation: 'aprofundamento',
      question: 'Que contexto Distributismo acrescenta ao que se leu em Falangismo?',
      reason: 'No acervo, Distributismo articula-se com Falangismo.',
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
        'No acervo, Austrofascismo adaptou o corporativismo católico e autoritário da década de 1930 ao modelo do Fascismo.',
    },
    {
      slug: 'integralismo-brasileiro',
      relation: 'aprofundamento',
      question: 'Que contexto Integralismo brasileiro acrescenta ao que se leu em Fascismo?',
      reason: 'No acervo, Integralismo brasileiro é comparado por historiadores ao Fascismo.',
    },
    {
      slug: 'falangismo',
      relation: 'continuidade',
      question: 'O que passa de Fascismo para Falangismo, e o que muda no caminho?',
      reason: 'No acervo, Fascismo influenciou Falangismo.',
    },
  ],
  federalismo: [
    {
      slug: 'imperio-do-brasil',
      relation: 'divergencia',
      question: 'Em que ponto Império do Brasil e Federalismo se separam?',
      reason:
        'No acervo, Império do Brasil conteve aspirações provinciais descentralizadoras ao rejeitar o Federalismo.',
    },
    {
      slug: 'democracia-crista',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia cristã acrescenta ao que se leu em Federalismo?',
      reason: 'No acervo, Democracia cristã articula-se com Federalismo.',
    },
    {
      slug: 'escravidao-e-abolicao',
      relation: 'divergencia',
      question: 'Em que ponto Escravidão e abolição e Federalismo se separam?',
      reason:
        'No acervo, Império do Brasil conteve aspirações provinciais descentralizadoras ao rejeitar o Federalismo.',
    },
  ],
  feminismo: [
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Feminismo?',
      reason: 'No acervo, Feminismo teve o termo cunhado por Charles Fourier.',
    },
    {
      slug: 'eurico-gaspar-dutra',
      relation: 'aprofundamento',
      question: 'Que contexto Eurico Gaspar Dutra acrescenta ao que se leu em Feminismo?',
      reason: 'No acervo, Eurico Gaspar Dutra articula-se com Feminismo.',
    },
    {
      slug: 'progressismo',
      relation: 'aprofundamento',
      question: 'Que contexto Progressismo acrescenta ao que se leu em Feminismo?',
      reason: 'No acervo, Progressismo defende Feminismo.',
    },
  ],
  'ferdinand-lassalle': [
    {
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Ferdinand Lassalle?',
      reason: 'No acervo, Ferdinand Lassalle articula-se com Fidel Castro.',
    },
    {
      slug: 'olof-palme',
      relation: 'aprofundamento',
      question: 'Que contexto Olof Palme acrescenta ao que se leu em Ferdinand Lassalle?',
      reason: 'No acervo, Olof Palme articula-se com Ferdinand Lassalle.',
    },
  ],
  'fernando-collor': [
    {
      slug: 'movimento-democratico-brasileiro',
      relation: 'aprofundamento',
      question:
        'Que contexto Movimento Democrático Brasileiro acrescenta ao que se leu em Fernando Collor?',
      reason: 'No acervo, Fernando Collor foi filiado a Movimento Democrático Brasileiro (1980).',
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
        'O que passa de Fernando Henrique Cardoso para Luiz Inácio Lula da Silva, e o que muda no caminho?',
      reason: 'No acervo, Fernando Henrique Cardoso influenciou Luiz Inácio Lula da Silva.',
    },
    {
      slug: 'anarquismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarquismo acrescenta ao que se leu em Fernando Henrique Cardoso?',
      reason: 'No acervo, Anarquismo articula-se com Fernando Henrique Cardoso.',
    },
    {
      slug: 'diretas-ja',
      relation: 'aprofundamento',
      question: 'Que contexto Diretas Já acrescenta ao que se leu em Fernando Henrique Cardoso?',
      reason: 'No acervo, Fernando Henrique Cardoso participou de Diretas Já.',
    },
  ],
  'fidel-castro': [
    {
      slug: 'che-guevara',
      relation: 'aprofundamento',
      question: 'Que contexto Che Guevara acrescenta ao que se leu em Fidel Castro?',
      reason: 'No acervo, Che Guevara lutou ao lado de Fidel Castro.',
    },
    {
      slug: 'jose-marti',
      relation: 'continuidade',
      question: 'O que passa de Fidel Castro para José Martí, e o que muda no caminho?',
      reason: 'No acervo, José Martí influenciou Fidel Castro.',
    },
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question: 'O que passa de Fidel Castro para Karl Marx, e o que muda no caminho?',
      reason: 'No acervo, Karl Marx influenciou Fidel Castro.',
    },
  ],
  'george-washington': [
    {
      slug: 'globalizacao',
      relation: 'aprofundamento',
      question: 'Que contexto Globalização acrescenta ao que se leu em George Washington?',
      reason: 'No acervo, George Washington articula-se com Globalização.',
    },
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
      reason: 'No acervo, Georgismo associado a Adam Smith.',
    },
    {
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question: 'Que contexto Bonapartismo acrescenta ao que se leu em Georgismo?',
      reason: 'No acervo, Bonapartismo articula-se com Georgismo.',
    },
    {
      slug: 'ecologia-profunda',
      relation: 'aprofundamento',
      question: 'Que contexto Ecologia profunda acrescenta ao que se leu em Georgismo?',
      reason: 'No acervo, Ecologia profunda articula-se com Georgismo.',
    },
  ],
  'getulio-vargas': [
    {
      slug: 'julio-prestes',
      relation: 'divergencia',
      question: 'Em que ponto Júlio Prestes e Getúlio Vargas se separam?',
      reason: 'No acervo, Júlio Prestes foi impedido de assumir pelo movimento de Getúlio Vargas.',
    },
    {
      slug: 'revolucao-de-1930',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução de 1930 acrescenta ao que se leu em Getúlio Vargas?',
      reason: 'No acervo, Getúlio Vargas chefiou o governo provisório da Revolução de 1930.',
    },
    {
      slug: 'revolucao-constitucionalista-de-1932',
      relation: 'divergencia',
      question: 'Em que ponto Revolução Constitucionalista de 1932 e Getúlio Vargas se separam?',
      reason:
        'No acervo, Revolução Constitucionalista de 1932 tentou derrubar o governo provisório de Getúlio Vargas.',
    },
  ],
  globalizacao: [
    {
      slug: 'bretton-woods',
      relation: 'continuidade',
      question: 'O que passa de Globalização para Bretton Woods, e o que muda no caminho?',
      reason:
        'No acervo, Acordos de Bretton Woods criou o FMI, o Banco Mundial e o quadro institucional antecedente da Globalização.',
    },
    {
      slug: 'uniao-europeia',
      relation: 'aprofundamento',
      question: 'Que contexto União Europeia acrescenta ao que se leu em Globalização?',
      reason:
        'No acervo, Globalização acelerou a formação de mercados comuns e blocos regionais como a União Europeia.',
    },
    {
      slug: 'george-washington',
      relation: 'aprofundamento',
      question: 'Que contexto George Washington acrescenta ao que se leu em Globalização?',
      reason: 'No acervo, George Washington articula-se com Globalização.',
    },
  ],
  'golpe-de-1964': [
    {
      slug: 'joao-goulart',
      relation: 'divergencia',
      question: 'Em que ponto João Goulart e Golpe de 1964 se separam?',
      reason: 'No acervo, Golpe de Estado no Brasil em 1964 depôs João Goulart.',
    },
    {
      slug: 'ai-5',
      relation: 'continuidade',
      question:
        'O que passa de Golpe de 1964 para Ato Institucional nº 5, e o que muda no caminho?',
      reason: 'No acervo, Ato Institucional n.º 5 endureceu Golpe de Estado no Brasil em 1964.',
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
      reason: 'No acervo, Augusto Pinochet encabeçou o Golpe de Estado no Chile em 1973.',
    },
    {
      slug: 'salvador-allende',
      relation: 'aprofundamento',
      question: 'Que contexto Salvador Allende acrescenta ao que se leu em Golpe no Chile de 1973?',
      reason: 'No acervo, Golpe de Estado no Chile em 1973 derrubou Salvador Allende.',
    },
    {
      slug: 'simon-bolivar',
      relation: 'aprofundamento',
      question: 'Que contexto Simón Bolívar acrescenta ao que se leu em Golpe no Chile de 1973?',
      reason: 'No acervo, Simón Bolívar articula-se com Golpe de Estado no Chile em 1973.',
    },
  ],
  greve: [
    {
      slug: 'malcolm-x',
      relation: 'aprofundamento',
      question: 'Que contexto Malcolm X acrescenta ao que se leu em Greve?',
      reason: 'No acervo, Greve articula-se com Malcolm X.',
    },
    {
      slug: 'guerra-civil-chinesa',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Chinesa acrescenta ao que se leu em Greve?',
      reason: 'No acervo, Greve articula-se com Guerra Civil Chinesa.',
    },
    {
      slug: 'globalizacao',
      relation: 'aprofundamento',
      question: 'Que contexto Globalização acrescenta ao que se leu em Greve?',
      reason: 'No acervo, Globalização articula-se com Greve.',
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
      slug: 'greve',
      relation: 'aprofundamento',
      question: 'Que contexto Greve acrescenta ao que se leu em Guerra Civil Chinesa?',
      reason: 'No acervo, Greve articula-se com Guerra Civil Chinesa.',
    },
    {
      slug: 'partido-comunista-da-china',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da China acrescenta ao que se leu em Guerra Civil Chinesa?',
      reason: 'No acervo, Partido Comunista da China participou de Guerra Civil Chinesa.',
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
      slug: 'nikita-khrushchov',
      relation: 'aprofundamento',
      question:
        'Que contexto Nikita Khrushchov acrescenta ao que se leu em Guerra Civil Espanhola?',
      reason: 'No acervo, Guerra Civil Espanhola articula-se com Nikita Khrushchov.',
    },
    {
      slug: 'capitalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Capitalismo acrescenta ao que se leu em Guerra Civil Espanhola?',
      reason: 'No acervo, Capitalismo articula-se com Guerra Civil Espanhola.',
    },
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Guerra Civil Espanhola?',
      reason:
        'A leitura de Guerra Civil Espanhola trata de Carlismo no capítulo “Pilares e princípios”.',
    },
  ],
  'guerra-da-coreia': [
    {
      slug: 'guerra-civil-chinesa',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Civil Chinesa acrescenta ao que se leu em Guerra da Coreia?',
      reason:
        'A leitura de Guerra Civil Chinesa retoma Guerra da Coreia no capítulo “Conexões com outras tradições”.',
    },
    {
      slug: 'otan',
      relation: 'aprofundamento',
      question: 'Que contexto OTAN acrescenta ao que se leu em Guerra da Coreia?',
      reason: 'A leitura de OTAN retoma Guerra da Coreia no capítulo “História e épocas”.',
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
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Guerra do Iraque?',
      reason: 'No acervo, Partido Comunista da União Soviética articula-se com Guerra do Iraque.',
    },
    {
      slug: 'uniao-europeia',
      relation: 'aprofundamento',
      question: 'Que contexto União Europeia acrescenta ao que se leu em Guerra do Iraque?',
      reason: 'No acervo, Guerra do Iraque articula-se com União Europeia.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto União Soviética acrescenta ao que se leu em Guerra do Iraque?',
      reason: 'No acervo, União Soviética articula-se com Guerra do Iraque.',
    },
  ],
  'guerra-do-paraguai': [
    {
      slug: 'imperio-do-brasil',
      relation: 'aprofundamento',
      question: 'Que contexto Império do Brasil acrescenta ao que se leu em Guerra do Paraguai?',
      reason: 'No acervo, Império do Brasil participou de Guerra do Paraguai.',
    },
    {
      slug: 'deodoro-da-fonseca',
      relation: 'aprofundamento',
      question: 'Que contexto Deodoro da Fonseca acrescenta ao que se leu em Guerra do Paraguai?',
      reason: 'No acervo, Deodoro da Fonseca participou de Guerra do Paraguai.',
    },
    {
      slug: 'che-guevara',
      relation: 'aprofundamento',
      question: 'Que contexto Che Guevara acrescenta ao que se leu em Guerra do Paraguai?',
      reason: 'No acervo, Che Guevara articula-se com Guerra do Paraguai.',
    },
  ],
  'guerra-do-vietna': [
    {
      slug: 'martin-luther-king-jr',
      relation: 'divergencia',
      question: 'Em que ponto Martin Luther King Jr. e Guerra do Vietnã se separam?',
      reason: 'No acervo, Martin Luther King Jr. opôs-se à Guerra do Vietnã.',
    },
    {
      slug: 'daniel-ortega',
      relation: 'aprofundamento',
      question: 'Que contexto Daniel Ortega acrescenta ao que se leu em Guerra do Vietnã?',
      reason: 'No acervo, Daniel Ortega articula-se com Guerra do Vietnã.',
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
      slug: 'sociedade-das-nacoes',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade das Nações acrescenta ao que se leu em Guerra Fria?',
      reason: 'No acervo, Organização das Nações Unidas sucedeu Sociedade das Nações.',
    },
    {
      slug: 'internacionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Internacionalismo acrescenta ao que se leu em Guerra Fria?',
      reason:
        'No acervo, Organização das Nações Unidas é classificado com a ideologia Internacionalismo.',
    },
    {
      slug: 'guerra-da-coreia',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra da Coreia acrescenta ao que se leu em Guerra Fria?',
      reason: 'A leitura de Guerra Fria trata de Guerra da Coreia no capítulo “Marcos e épocas”.',
    },
  ],
  'henri-de-saint-simon': [
    {
      slug: 'adam-smith',
      relation: 'continuidade',
      question: 'O que passa de Henri de Saint-Simon para Adam Smith, e o que muda no caminho?',
      reason: 'No acervo, Adam Smith influenciou Henri de Saint-Simon.',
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
      question: 'O que passa de Iluminismo para Império Otomano, e o que muda no caminho?',
      reason: 'No acervo, Iluminismo influenciou Império Otomano.',
    },
    {
      slug: 'progressismo',
      relation: 'continuidade',
      question: 'O que passa de Iluminismo para Progressismo, e o que muda no caminho?',
      reason: 'No acervo, Iluminismo influenciou Progressismo.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Iluminismo para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Iluminismo influenciou Revolução.',
    },
  ],
  'imperio-do-brasil': [
    {
      slug: 'guerra-do-paraguai',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Paraguai acrescenta ao que se leu em Império do Brasil?',
      reason: 'No acervo, Império do Brasil participou de Guerra do Paraguai.',
    },
    {
      slug: 'federalismo',
      relation: 'divergencia',
      question: 'Em que ponto Federalismo e Império do Brasil se separam?',
      reason:
        'No acervo, Império do Brasil conteve aspirações provinciais descentralizadoras ao rejeitar o Federalismo.',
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
      slug: 'joseph-de-maistre',
      relation: 'aprofundamento',
      question: 'Que contexto Joseph de Maistre acrescenta ao que se leu em Império Otomano?',
      reason: 'No acervo, Império Otomano articula-se com Joseph de Maistre.',
    },
    {
      slug: 'primeira-guerra-mundial',
      relation: 'aprofundamento',
      question: 'Que contexto Primeira Guerra Mundial acrescenta ao que se leu em Império Otomano?',
      reason:
        'No acervo, Primeira Guerra Mundial culminou na partilha territorial do Oriente Médio e dissolução do Império Otomano.',
    },
    {
      slug: 'iluminismo',
      relation: 'continuidade',
      question: 'O que passa de Império Otomano para Iluminismo, e o que muda no caminho?',
      reason: 'No acervo, Iluminismo influenciou Império Otomano.',
    },
  ],
  'independencia-do-brasil': [
    {
      slug: 'imperio-do-brasil',
      relation: 'continuidade',
      question:
        'O que passa de Independência do Brasil para Império do Brasil, e o que muda no caminho?',
      reason:
        'No acervo, Independência do Brasil instaurou a organização constitucional do Império do Brasil.',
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
      slug: 'juche',
      relation: 'aprofundamento',
      question: 'Que contexto Juche acrescenta ao que se leu em Integralismo brasileiro?',
      reason: 'No acervo, Integralismo brasileiro articula-se com Juche.',
    },
    {
      slug: 'ecologia-profunda',
      relation: 'aprofundamento',
      question:
        'Que contexto Ecologia profunda acrescenta ao que se leu em Integralismo brasileiro?',
      reason: 'No acervo, Ecologia profunda articula-se com Integralismo brasileiro.',
    },
    {
      slug: 'ecossocialismo',
      relation: 'aprofundamento',
      question: 'Que contexto Ecossocialismo acrescenta ao que se leu em Integralismo brasileiro?',
      reason: 'No acervo, Ecossocialismo articula-se com Integralismo brasileiro.',
    },
  ],
  'internacional-comunista': [
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Internacional Comunista?',
      reason: 'No acervo, Internacional Comunista liderou Partido Comunista da União Soviética.',
    },
    {
      slug: 'antonio-gramsci',
      relation: 'aprofundamento',
      question: 'Que contexto Antonio Gramsci acrescenta ao que se leu em Internacional Comunista?',
      reason:
        'A leitura de Internacional Comunista trata de Antonio Gramsci no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'guerra-civil-espanhola',
      relation: 'aprofundamento',
      question:
        'Que contexto Guerra Civil Espanhola acrescenta ao que se leu em Internacional Comunista?',
      reason:
        'A leitura de Internacional Comunista trata de Guerra Civil Espanhola no capítulo “História e épocas”.',
    },
  ],
  'internacional-socialista': [
    {
      slug: 'olof-palme',
      relation: 'aprofundamento',
      question: 'Que contexto Olof Palme acrescenta ao que se leu em Internacional Socialista?',
      reason: 'No acervo, Internacional Socialista articula-se com Olof Palme.',
    },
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
  ],
  internacionalismo: [
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Internacionalismo?',
      reason:
        'No acervo, Organização das Nações Unidas é classificado com a ideologia Internacionalismo.',
    },
    {
      slug: 'juche',
      relation: 'aprofundamento',
      question: 'Que contexto Juche acrescenta ao que se leu em Internacionalismo?',
      reason: 'No acervo, Internacionalismo articula-se com Juche.',
    },
    {
      slug: 'sociedade-das-nacoes',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade das Nações acrescenta ao que se leu em Internacionalismo?',
      reason: 'No acervo, Sociedade das Nações é classificado com a ideologia Internacionalismo.',
    },
  ],
  islamismo: [
    {
      slug: 'pan-islamismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-islamismo acrescenta ao que se leu em Islamismo?',
      reason: 'No acervo, Pan-islamismo esteve associado a Islamismo.',
    },
    {
      slug: 'comunitarismo',
      relation: 'aprofundamento',
      question: 'Que contexto Comunitarismo acrescenta ao que se leu em Islamismo?',
      reason: 'No acervo, Comunitarismo articula-se com Islamismo.',
    },
    {
      slug: 'distributismo',
      relation: 'aprofundamento',
      question: 'Que contexto Distributismo acrescenta ao que se leu em Islamismo?',
      reason: 'No acervo, Distributismo articula-se com Islamismo.',
    },
  ],
  'janio-quadros': [
    {
      slug: 'joao-goulart',
      relation: 'aprofundamento',
      question: 'Que contexto João Goulart acrescenta ao que se leu em Jânio Quadros?',
      reason: 'No acervo, Jânio Quadros renunciou e foi sucedido por João Goulart.',
    },
    {
      slug: 'juscelino-kubitschek',
      relation: 'aprofundamento',
      question: 'Que contexto Juscelino Kubitschek acrescenta ao que se leu em Jânio Quadros?',
      reason: 'No acervo, Jânio Quadros sucedeu Juscelino Kubitschek.',
    },
    {
      slug: 'jeremy-corbyn',
      relation: 'aprofundamento',
      question: 'Que contexto Jeremy Corbyn acrescenta ao que se leu em Jânio Quadros?',
      reason: 'No acervo, Jânio Quadros articula-se com Jeremy Corbyn.',
    },
  ],
  'jean-jaures': [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Jean Jaurès para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Jean Jaurès influenciou Revolução.',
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
  'jeremy-corbyn': [
    {
      slug: 'janio-quadros',
      relation: 'aprofundamento',
      question: 'Que contexto Jânio Quadros acrescenta ao que se leu em Jeremy Corbyn?',
      reason: 'No acervo, Jânio Quadros articula-se com Jeremy Corbyn.',
    },
  ],
  'joao-goulart': [
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'divergencia',
      question: 'Em que ponto Ditadura militar brasileira e João Goulart se separam?',
      reason: 'No acervo, Ditadura militar brasileira depôs João Goulart.',
    },
    {
      slug: 'juscelino-kubitschek',
      relation: 'aprofundamento',
      question: 'Que contexto Juscelino Kubitschek acrescenta ao que se leu em João Goulart?',
      reason:
        'No acervo, João Goulart exerceu a vice-presidência da República (1956–1961) na chapa de Juscelino Kubitschek.',
    },
    {
      slug: 'carlos-lacerda',
      relation: 'aprofundamento',
      question: 'Que contexto Carlos Lacerda acrescenta ao que se leu em João Goulart?',
      reason: 'A leitura de João Goulart trata de Carlos Lacerda no capítulo “Pensadores e obras”.',
    },
  ],
  'jose-marti': [
    {
      slug: 'fidel-castro',
      relation: 'continuidade',
      question: 'O que passa de José Martí para Fidel Castro, e o que muda no caminho?',
      reason: 'No acervo, José Martí influenciou Fidel Castro.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de José Martí para Revolução, e o que muda no caminho?',
      reason: 'No acervo, José Martí influenciou Revolução.',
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
      slug: 'imperio-otomano',
      relation: 'aprofundamento',
      question: 'Que contexto Império Otomano acrescenta ao que se leu em Joseph de Maistre?',
      reason: 'No acervo, Império Otomano articula-se com Joseph de Maistre.',
    },
    {
      slug: 'joseph-schumpeter',
      relation: 'aprofundamento',
      question: 'Que contexto Joseph Schumpeter acrescenta ao que se leu em Joseph de Maistre?',
      reason: 'No acervo, Joseph de Maistre articula-se com Joseph Schumpeter.',
    },
    {
      slug: 'papado',
      relation: 'aprofundamento',
      question: 'Que contexto Papado acrescenta ao que se leu em Joseph de Maistre?',
      reason:
        'A leitura de Joseph de Maistre trata de Papado no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  'joseph-schumpeter': [
    {
      slug: 'joseph-de-maistre',
      relation: 'aprofundamento',
      question: 'Que contexto Joseph de Maistre acrescenta ao que se leu em Joseph Schumpeter?',
      reason: 'No acervo, Joseph de Maistre articula-se com Joseph Schumpeter.',
    },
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
      slug: 'milton-friedman',
      relation: 'aprofundamento',
      question: 'Que contexto Milton Friedman acrescenta ao que se leu em Juan Domingo Perón?',
      reason: 'No acervo, Juan Domingo Perón articula-se com Milton Friedman.',
    },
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
  ],
  juche: [
    {
      slug: 'nacional-bolchevismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nacional-bolchevismo acrescenta ao que se leu em Juche?',
      reason: 'No acervo, Juche articula-se com Nacional-bolchevismo.',
    },
    {
      slug: 'guerra-da-coreia',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra da Coreia acrescenta ao que se leu em Juche?',
      reason: 'A leitura de Juche trata de Guerra da Coreia no capítulo “Origens e formação”.',
    },
    {
      slug: 'integralismo-brasileiro',
      relation: 'aprofundamento',
      question: 'Que contexto Integralismo brasileiro acrescenta ao que se leu em Juche?',
      reason: 'No acervo, Integralismo brasileiro articula-se com Juche.',
    },
  ],
  'julio-prestes': [
    {
      slug: 'era-vargas',
      relation: 'divergencia',
      question: 'Em que ponto Era Vargas e Júlio Prestes se separam?',
      reason: 'No acervo, Era Vargas impediu Júlio Prestes.',
    },
    {
      slug: 'deodoro-da-fonseca',
      relation: 'aprofundamento',
      question: 'Que contexto Deodoro da Fonseca acrescenta ao que se leu em Júlio Prestes?',
      reason: 'No acervo, Deodoro da Fonseca articula-se com Júlio Prestes.',
    },
    {
      slug: 'oswaldo-aranha',
      relation: 'aprofundamento',
      question: 'Que contexto Oswaldo Aranha acrescenta ao que se leu em Júlio Prestes?',
      reason:
        'A leitura de Júlio Prestes trata de Oswaldo Aranha no capítulo “Pensadores e obras”.',
    },
  ],
  'juscelino-kubitschek': [
    {
      slug: 'carlos-lacerda',
      relation: 'divergencia',
      question: 'Em que ponto Carlos Lacerda e Juscelino Kubitschek se separam?',
      reason: 'No acervo, Carlos Lacerda tentou impedir a posse de Juscelino Kubitschek.',
    },
    {
      slug: 'joao-goulart',
      relation: 'aprofundamento',
      question: 'Que contexto João Goulart acrescenta ao que se leu em Juscelino Kubitschek?',
      reason:
        'No acervo, João Goulart exerceu a vice-presidência da República (1956–1961) na chapa de Juscelino Kubitschek.',
    },
    {
      slug: 'ditadura-militar-brasileira',
      relation: 'divergencia',
      question: 'Em que ponto Ditadura militar brasileira e Juscelino Kubitschek se separam?',
      reason:
        'No acervo, Juscelino Kubitschek sofreu perseguição e teve morte apurada sob a Ditadura militar brasileira.',
    },
  ],
  'karl-marx': [
    {
      slug: 'ferdinand-lassalle',
      relation: 'aprofundamento',
      question: 'Que contexto Ferdinand Lassalle acrescenta ao que se leu em Karl Marx?',
      reason: 'No acervo, Ferdinand Lassalle é classificado em associação com Karl Marx.',
    },
    {
      slug: 'luxemburguismo',
      relation: 'continuidade',
      question: 'O que passa de Karl Marx para Luxemburguismo, e o que muda no caminho?',
      reason: 'No acervo, Karl Marx influenciou Luxemburguismo.',
    },
    {
      slug: 'antonio-gramsci',
      relation: 'continuidade',
      question: 'O que passa de Karl Marx para Antonio Gramsci, e o que muda no caminho?',
      reason: 'No acervo, Antonio Gramsci é listado no Wikidata como influenciado por Karl Marx.',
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
      slug: 'movimento-zapatista',
      relation: 'aprofundamento',
      question: 'Que contexto Movimento zapatista acrescenta ao que se leu em Kemalismo?',
      reason: 'No acervo, Kemalismo articula-se com Movimento zapatista.',
    },
    {
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question: 'Que contexto Bonapartismo acrescenta ao que se leu em Kemalismo?',
      reason: 'No acervo, Bonapartismo articula-se com Kemalismo.',
    },
  ],
  'lei-da-anistia': [
    {
      slug: 'ai-5',
      relation: 'aprofundamento',
      question: 'Que contexto Ato Institucional nº 5 acrescenta ao que se leu em Lei da Anistia?',
      reason: 'No acervo, Ato Institucional n.º 5 articula-se com Lei da Anistia.',
    },
    {
      slug: 'tortura',
      relation: 'aprofundamento',
      question: 'Que contexto Tortura acrescenta ao que se leu em Lei da Anistia?',
      reason: 'A leitura de Tortura retoma Lei da Anistia no capítulo “Experiências históricas”.',
    },
  ],
  leninismo: [
    {
      slug: 'partido-comunista-brasileiro',
      relation: 'aprofundamento',
      question: 'Que contexto Partido Comunista Brasileiro acrescenta ao que se leu em Leninismo?',
      reason: 'No acervo, Partido Comunista Brasileiro baseia-se Leninismo.',
    },
    {
      slug: 'internacional-comunista',
      relation: 'aprofundamento',
      question: 'Que contexto Internacional Comunista acrescenta ao que se leu em Leninismo?',
      reason: 'No acervo, Internacional Comunista é classificado com a ideologia Leninismo.',
    },
    {
      slug: 'juche',
      relation: 'divergencia',
      question: 'Em que ponto Juche e Leninismo se separam?',
      reason: 'No acervo, Juche substituiu Leninismo.',
    },
  ],
  liberalismo: [
    {
      slug: 'estado',
      relation: 'continuidade',
      question: 'O que passa de Liberalismo para Estado, e o que muda no caminho?',
      reason: 'No acervo, Liberalismo influenciou Estado.',
    },
    {
      slug: 'karl-marx',
      relation: 'divergencia',
      question: 'Em que ponto Karl Marx e Liberalismo se separam?',
      reason: 'No acervo, Karl Marx criticou Liberalismo.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Liberalismo para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Liberalismo influenciou Revolução.',
    },
  ],
  'louis-blanc': [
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
      reason: 'No acervo, Dilma Rousseff sucedeu Luiz Inácio Lula da Silva.',
    },
    {
      slug: 'diretas-ja',
      relation: 'aprofundamento',
      question: 'Que contexto Diretas Já acrescenta ao que se leu em Luiz Inácio Lula da Silva?',
      reason: 'No acervo, Luiz Inácio Lula da Silva participou de Diretas Já.',
    },
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'continuidade',
      question:
        'O que passa de Luiz Inácio Lula da Silva para Fernando Henrique Cardoso, e o que muda no caminho?',
      reason: 'No acervo, Fernando Henrique Cardoso influenciou Luiz Inácio Lula da Silva.',
    },
  ],
  luxemburguismo: [
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question: 'O que passa de Luxemburguismo para Karl Marx, e o que muda no caminho?',
      reason: 'No acervo, Karl Marx influenciou Luxemburguismo.',
    },
    {
      slug: 'mutualismo-movimento',
      relation: 'aprofundamento',
      question: 'Que contexto Mutualismo (movimento) acrescenta ao que se leu em Luxemburguismo?',
      reason: 'No acervo, Luxemburguismo articula-se com Mutualismo (movimento).',
    },
    {
      slug: 'nacional-bolchevismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nacional-bolchevismo acrescenta ao que se leu em Luxemburguismo?',
      reason: 'No acervo, Luxemburguismo articula-se com Nacional-bolchevismo.',
    },
  ],
  'mahatma-gandhi': [
    {
      slug: 'martin-luther-king-jr',
      relation: 'continuidade',
      question:
        'O que passa de Mahatma Gandhi para Martin Luther King Jr., e o que muda no caminho?',
      reason:
        'No acervo, Martin Luther King Jr. inspirou-se no ativismo não violento de Mahatma Gandhi.',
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
      slug: 'greve',
      relation: 'aprofundamento',
      question: 'Que contexto Greve acrescenta ao que se leu em Malcolm X?',
      reason: 'No acervo, Greve articula-se com Malcolm X.',
    },
    {
      slug: 'nelson-mandela',
      relation: 'aprofundamento',
      question: 'Que contexto Nelson Mandela acrescenta ao que se leu em Malcolm X?',
      reason: 'No acervo, Nelson Mandela articula-se com Malcolm X.',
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
      slug: 'ronald-reagan',
      relation: 'aprofundamento',
      question: 'Que contexto Ronald Reagan acrescenta ao que se leu em Margaret Thatcher?',
      reason:
        'No acervo, Margaret Thatcher conduziu nos anos 1980 convergência atlântica liberal-conservadora e estratégica com Ronald Reagan.',
    },
    {
      slug: 'milton-friedman',
      relation: 'continuidade',
      question: 'O que passa de Margaret Thatcher para Milton Friedman, e o que muda no caminho?',
      reason: 'No acervo, Milton Friedman influenciou Margaret Thatcher.',
    },
    {
      slug: 'sindicalismo',
      relation: 'divergencia',
      question: 'Em que ponto Sindicalismo e Margaret Thatcher se separam?',
      reason:
        'No acervo, Margaret Thatcher restringiu greves e reduziu o poder de barganha dos sindicatos na greve de 1984–1985 contra o Sindicalismo.',
    },
  ],
  'martin-luther-king-jr': [
    {
      slug: 'malcolm-x',
      relation: 'divergencia',
      question: 'Em que ponto Malcolm X e Martin Luther King Jr. se separam?',
      reason: 'No acervo, Malcolm X divergiu da não violência de Martin Luther King Jr..',
    },
  ],
  marxismo: [
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Marxismo?',
      reason: 'No acervo, Marxismo articula-se com Karl Marx.',
    },
    {
      slug: 'partido-comunista-brasileiro',
      relation: 'aprofundamento',
      question: 'Que contexto Partido Comunista Brasileiro acrescenta ao que se leu em Marxismo?',
      reason: 'No acervo, Partido Comunista Brasileiro baseia-se Marxismo.',
    },
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Marxismo?',
      reason: 'No acervo, Marxismo é associado por Mark Fisher ao Aceleracionismo.',
    },
  ],
  'meio-ambiente-e-justica-climatica': [
    {
      slug: 'ecologia-profunda',
      relation: 'aprofundamento',
      question:
        'Que contexto Ecologia profunda acrescenta ao que se leu em Meio ambiente e justiça climática?',
      reason: 'No acervo, Ecologia profunda pertence ao Ambientalismo.',
    },
    {
      slug: 'titoismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Titoísmo acrescenta ao que se leu em Meio ambiente e justiça climática?',
      reason: 'No acervo, Titoísmo articula-se com Ambientalismo.',
    },
    {
      slug: 'ambientalismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Ambientalismo acrescenta ao que se leu em Meio ambiente e justiça climática?',
      reason:
        'A leitura de Meio ambiente e justiça climática trata de Ambientalismo no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  militarismo: [
    {
      slug: 'movimento-zapatista',
      relation: 'aprofundamento',
      question: 'Que contexto Movimento zapatista acrescenta ao que se leu em Militarismo?',
      reason: 'No acervo, Militarismo articula-se com Movimento zapatista.',
    },
    {
      slug: 'mutualismo-movimento',
      relation: 'aprofundamento',
      question: 'Que contexto Mutualismo (movimento) acrescenta ao que se leu em Militarismo?',
      reason: 'No acervo, Militarismo articula-se com Mutualismo (movimento).',
    },
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Militarismo?',
      reason: 'No acervo, Aceleracionismo articula-se com Militarismo.',
    },
  ],
  'milton-friedman': [
    {
      slug: 'ronald-reagan',
      relation: 'continuidade',
      question: 'O que passa de Milton Friedman para Ronald Reagan, e o que muda no caminho?',
      reason:
        'No acervo, Milton Friedman atuou como assessor econômico e referência intelectual do governo Ronald Reagan.',
    },
    {
      slug: 'juan-domingo-peron',
      relation: 'aprofundamento',
      question: 'Que contexto Juan Domingo Perón acrescenta ao que se leu em Milton Friedman?',
      reason: 'No acervo, Juan Domingo Perón articula-se com Milton Friedman.',
    },
    {
      slug: 'margaret-thatcher',
      relation: 'continuidade',
      question: 'O que passa de Milton Friedman para Margaret Thatcher, e o que muda no caminho?',
      reason: 'No acervo, Milton Friedman influenciou Margaret Thatcher.',
    },
  ],
  'movimento-democratico-brasileiro': [
    {
      slug: 'tancredo-neves',
      relation: 'aprofundamento',
      question:
        'Que contexto Tancredo Neves acrescenta ao que se leu em Movimento Democrático Brasileiro?',
      reason: 'No acervo, Tancredo Neves foi filiado a Movimento Democrático Brasileiro (1980).',
    },
    {
      slug: 'fernando-collor',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Collor acrescenta ao que se leu em Movimento Democrático Brasileiro?',
      reason: 'No acervo, Fernando Collor foi filiado a Movimento Democrático Brasileiro (1980).',
    },
    {
      slug: 'margaret-thatcher',
      relation: 'aprofundamento',
      question:
        'Que contexto Margaret Thatcher acrescenta ao que se leu em Movimento Democrático Brasileiro?',
      reason:
        'No acervo, Margaret Thatcher articula-se com Movimento Democrático Brasileiro (1980).',
    },
  ],
  'movimento-zapatista': [
    {
      slug: 'kemalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Kemalismo acrescenta ao que se leu em Movimento zapatista?',
      reason: 'No acervo, Kemalismo articula-se com Movimento zapatista.',
    },
    {
      slug: 'militarismo',
      relation: 'aprofundamento',
      question: 'Que contexto Militarismo acrescenta ao que se leu em Movimento zapatista?',
      reason: 'No acervo, Militarismo articula-se com Movimento zapatista.',
    },
    {
      slug: 'mutualismo-movimento',
      relation: 'aprofundamento',
      question:
        'Que contexto Mutualismo (movimento) acrescenta ao que se leu em Movimento zapatista?',
      reason: 'No acervo, Movimento zapatista articula-se com Mutualismo (movimento).',
    },
  ],
  'mutualismo-movimento': [
    {
      slug: 'objetivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Objetivismo acrescenta ao que se leu em Mutualismo (movimento)?',
      reason: 'No acervo, Mutualismo (movimento) articula-se com Objetivismo.',
    },
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Mutualismo (movimento)?',
      reason: 'No acervo, Aceleracionismo articula-se com Mutualismo (movimento).',
    },
    {
      slug: 'anarcoprimitivismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Anarcoprimitivismo acrescenta ao que se leu em Mutualismo (movimento)?',
      reason: 'No acervo, Anarcoprimitivismo articula-se com Mutualismo (movimento).',
    },
  ],
  'nacional-bolchevismo': [
    {
      slug: 'republica-de-weimar',
      relation: 'aprofundamento',
      question:
        'Que contexto República de Weimar acrescenta ao que se leu em Nacional-bolchevismo?',
      reason: 'No acervo, República de Weimar abrigou debates sobre Nacional-bolchevismo.',
    },
    {
      slug: 'objetivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Objetivismo acrescenta ao que se leu em Nacional-bolchevismo?',
      reason: 'No acervo, Nacional-bolchevismo articula-se com Objetivismo.',
    },
    {
      slug: 'juche',
      relation: 'aprofundamento',
      question: 'Que contexto Juche acrescenta ao que se leu em Nacional-bolchevismo?',
      reason: 'No acervo, Juche articula-se com Nacional-bolchevismo.',
    },
  ],
  nacionalismo: [
    {
      slug: 'imperio-otomano',
      relation: 'aprofundamento',
      question: 'Que contexto Império Otomano acrescenta ao que se leu em Nacionalismo?',
      reason: 'A leitura de Nacionalismo trata de Império Otomano no capítulo “Marcos e épocas”.',
    },
    {
      slug: 'integralismo-brasileiro',
      relation: 'aprofundamento',
      question: 'Que contexto Integralismo brasileiro acrescenta ao que se leu em Nacionalismo?',
      reason: 'No acervo, Integralismo brasileiro defendia Nacionalismo.',
    },
    {
      slug: 'internacionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Internacionalismo acrescenta ao que se leu em Nacionalismo?',
      reason:
        'A leitura de Nacionalismo trata de Internacionalismo no capítulo “Intérpretes e correntes”.',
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
      reason:
        'No acervo, Holocausto foi o genocídio sistemático perpetrado pelo regime do Nazismo.',
    },
    {
      slug: 'fascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Fascismo acrescenta ao que se leu em Nazismo?',
      reason:
        'No acervo, Fascismo compartilha matriz ultranacionalista e antidemocrática entre guerras com o Nazismo.',
    },
    {
      slug: 'paul-von-hindenburg',
      relation: 'aprofundamento',
      question: 'Que contexto Paul von Hindenburg acrescenta ao que se leu em Nazismo?',
      reason: 'A leitura de Nazismo trata de Paul von Hindenburg no capítulo “Pensadores e obras”.',
    },
  ],
  'nelson-mandela': [
    {
      slug: 'malcolm-x',
      relation: 'aprofundamento',
      question: 'Que contexto Malcolm X acrescenta ao que se leu em Nelson Mandela?',
      reason: 'No acervo, Nelson Mandela articula-se com Malcolm X.',
    },
    {
      slug: 'oswaldo-aranha',
      relation: 'aprofundamento',
      question: 'Que contexto Oswaldo Aranha acrescenta ao que se leu em Nelson Mandela?',
      reason: 'No acervo, Oswaldo Aranha articula-se com Nelson Mandela.',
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
      slug: 'paleoconservadorismo',
      relation: 'aprofundamento',
      question: 'Que contexto Paleoconservadorismo acrescenta ao que se leu em Neoconservadorismo?',
      reason: 'No acervo, Neoconservadorismo articula-se com Paleoconservadorismo.',
    },
    {
      slug: 'eurasianismo',
      relation: 'aprofundamento',
      question: 'Que contexto Eurasianismo acrescenta ao que se leu em Neoconservadorismo?',
      reason: 'No acervo, Eurasianismo articula-se com Neoconservadorismo.',
    },
  ],
  neoliberalismo: [
    {
      slug: 'escola-keynesiana',
      relation: 'divergencia',
      question: 'Em que ponto Escola keynesiana e Neoliberalismo se separam?',
      reason:
        'No acervo, Escola keynesiana foi alvo da ofensiva monetarista e desregulamentadora nos anos 1970 do Neoliberalismo.',
    },
    {
      slug: 'margaret-thatcher',
      relation: 'aprofundamento',
      question: 'Que contexto Margaret Thatcher acrescenta ao que se leu em Neoliberalismo?',
      reason:
        'No acervo, Margaret Thatcher implementou privatizações, corte de gastos e enfraquecimento sindical inspirados no Neoliberalismo.',
    },
    {
      slug: 'milton-friedman',
      relation: 'continuidade',
      question: 'O que passa de Neoliberalismo para Milton Friedman, e o que muda no caminho?',
      reason:
        'No acervo, Milton Friedman forneceu fundamentos monetaristas e defesa da livre iniciativa ao Neoliberalismo.',
    },
  ],
  'nikita-khrushchov': [
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Nikita Khrushchov?',
      reason: 'No acervo, Nikita Khrushchov foi filiado a Partido Comunista da União Soviética.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto União Soviética acrescenta ao que se leu em Nikita Khrushchov?',
      reason:
        'No acervo, União Soviética passou pelo ciclo de desestalinização e coexistência pacífica sob Nikita Khrushchov.',
    },
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Nikita Khrushchov?',
      reason: 'No acervo, Nikita Khrushchov participou de Segunda Guerra Mundial.',
    },
  ],
  'noam-chomsky': [
    {
      slug: 'norberto-bobbio',
      relation: 'aprofundamento',
      question: 'Que contexto Norberto Bobbio acrescenta ao que se leu em Noam Chomsky?',
      reason: 'No acervo, Noam Chomsky articula-se com Norberto Bobbio.',
    },
    {
      slug: 'anarcossindicalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcossindicalismo acrescenta ao que se leu em Noam Chomsky?',
      reason: 'No acervo, Noam Chomsky é associado ao movimento Anarcossindicalismo.',
    },
    {
      slug: 'nova-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Nova Esquerda acrescenta ao que se leu em Noam Chomsky?',
      reason: 'No acervo, Noam Chomsky é associado ao movimento Nova Esquerda.',
    },
  ],
  'norberto-bobbio': [
    {
      slug: 'noam-chomsky',
      relation: 'aprofundamento',
      question: 'Que contexto Noam Chomsky acrescenta ao que se leu em Norberto Bobbio?',
      reason: 'No acervo, Noam Chomsky articula-se com Norberto Bobbio.',
    },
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
      reason: 'No acervo, Noam Chomsky é associado ao movimento Nova Esquerda.',
    },
    {
      slug: 'revolucao-hungara-de-1956',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Húngara de 1956 acrescenta ao que se leu em Nova Esquerda?',
      reason:
        'A leitura de Nova Esquerda trata de Revolução Húngara de 1956 no capítulo “Origens e formação”.',
    },
  ],
  objetivismo: [
    {
      slug: 'paleoconservadorismo',
      relation: 'aprofundamento',
      question: 'Que contexto Paleoconservadorismo acrescenta ao que se leu em Objetivismo?',
      reason: 'No acervo, Objetivismo articula-se com Paleoconservadorismo.',
    },
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Objetivismo?',
      reason: 'No acervo, Aceleracionismo articula-se com Objetivismo.',
    },
    {
      slug: 'anarcoprimitivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcoprimitivismo acrescenta ao que se leu em Objetivismo?',
      reason: 'No acervo, Anarcoprimitivismo articula-se com Objetivismo.',
    },
  ],
  oea: [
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
      slug: 'estado',
      relation: 'continuidade',
      question: 'O que passa de Olof Palme para Estado, e o que muda no caminho?',
      reason: 'No acervo, Olof Palme influenciou Estado.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Olof Palme para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Olof Palme influenciou Revolução.',
    },
    {
      slug: 'ferdinand-lassalle',
      relation: 'aprofundamento',
      question: 'Que contexto Ferdinand Lassalle acrescenta ao que se leu em Olof Palme?',
      reason: 'No acervo, Olof Palme articula-se com Ferdinand Lassalle.',
    },
  ],
  'oswald-mosley': [
    {
      slug: 'sociedade-fabiana',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade Fabiana acrescenta ao que se leu em Oswald Mosley?',
      reason: 'No acervo, Oswald Mosley foi membro de Sociedade Fabiana.',
    },
    {
      slug: 'primeira-guerra-mundial',
      relation: 'aprofundamento',
      question: 'Que contexto Primeira Guerra Mundial acrescenta ao que se leu em Oswald Mosley?',
      reason: 'No acervo, Oswald Mosley participou de Primeira Guerra Mundial.',
    },
  ],
  'oswaldo-aranha': [
    {
      slug: 'era-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Era Vargas acrescenta ao que se leu em Oswaldo Aranha?',
      reason: 'No acervo, Oswaldo Aranha participou da Era Vargas.',
    },
    {
      slug: 'nelson-mandela',
      relation: 'aprofundamento',
      question: 'Que contexto Nelson Mandela acrescenta ao que se leu em Oswaldo Aranha?',
      reason: 'No acervo, Oswaldo Aranha articula-se com Nelson Mandela.',
    },
    {
      slug: 'eurico-gaspar-dutra',
      relation: 'aprofundamento',
      question: 'Que contexto Eurico Gaspar Dutra acrescenta ao que se leu em Oswaldo Aranha?',
      reason:
        'A leitura de Oswaldo Aranha trata de Eurico Gaspar Dutra no capítulo “Pensadores e obras”.',
    },
  ],
  otan: [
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
      reason: 'No acervo, França fundou Organização do Tratado do Atlântico Norte.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question: 'Que contexto União Soviética acrescenta ao que se leu em OTAN?',
      reason:
        'No acervo, Organização do Tratado do Atlântico Norte articula-se com União Soviética.',
    },
  ],
  paleoconservadorismo: [
    {
      slug: 'peronismo',
      relation: 'aprofundamento',
      question: 'Que contexto Peronismo acrescenta ao que se leu em Paleoconservadorismo?',
      reason: 'No acervo, Paleoconservadorismo articula-se com Peronismo.',
    },
    {
      slug: 'guerra-do-vietna',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra do Vietnã acrescenta ao que se leu em Paleoconservadorismo?',
      reason: 'No acervo, Guerra do Vietnã foi contexto para Paleoconservadorismo.',
    },
    {
      slug: 'objetivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Objetivismo acrescenta ao que se leu em Paleoconservadorismo?',
      reason: 'No acervo, Objetivismo articula-se com Paleoconservadorismo.',
    },
  ],
  'pan-africanismo': [
    {
      slug: 'abdias-do-nascimento',
      relation: 'aprofundamento',
      question: 'Que contexto Abdias do Nascimento acrescenta ao que se leu em Pan-africanismo?',
      reason: 'No acervo, Abdias do Nascimento atuou no Pan-africanismo.',
    },
    {
      slug: 'apartheid',
      relation: 'aprofundamento',
      question: 'Que contexto Apartheid acrescenta ao que se leu em Pan-africanismo?',
      reason:
        'A leitura de Pan-africanismo trata de Apartheid no capítulo “Experiências históricas”.',
    },
    {
      slug: 'colonialismo-e-imperialismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Colonialismo e imperialismo acrescenta ao que se leu em Pan-africanismo?',
      reason:
        'A leitura de Colonialismo e imperialismo retoma Pan-africanismo no capítulo “Teóricos e lideranças anticoloniais”.',
    },
  ],
  'pan-islamismo': [
    {
      slug: 'anarcoprimitivismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcoprimitivismo acrescenta ao que se leu em Pan-islamismo?',
      reason: 'No acervo, Anarcoprimitivismo articula-se com Pan-islamismo.',
    },
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Pan-islamismo?',
      reason: 'No acervo, Carlismo articula-se com Pan-islamismo.',
    },
    {
      slug: 'falangismo',
      relation: 'aprofundamento',
      question: 'Que contexto Falangismo acrescenta ao que se leu em Pan-islamismo?',
      reason: 'No acervo, Falangismo articula-se com Pan-islamismo.',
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
      slug: 'aquecimento-global',
      relation: 'aprofundamento',
      question: 'Que contexto Aquecimento global acrescenta ao que se leu em Papa Francisco?',
      reason:
        'A leitura de Papa Francisco trata de Aquecimento global no capítulo “Conceitos e palavras-chave”.',
    },
    {
      slug: 'papado',
      relation: 'aprofundamento',
      question: 'Que contexto Papado acrescenta ao que se leu em Papa Francisco?',
      reason:
        'A leitura de Papa Francisco trata de Papado no capítulo “Conceitos e palavras-chave”.',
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
      slug: 'marxismo',
      relation: 'aprofundamento',
      question: 'Que contexto Marxismo acrescenta ao que se leu em Partido Comunista Brasileiro?',
      reason: 'No acervo, Partido Comunista Brasileiro baseia-se Marxismo.',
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
      slug: 'partido-da-social-democracia-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido da Social Democracia Brasileira acrescenta ao que se leu em Partido Comunista da China?',
      reason:
        'No acervo, Partido Comunista da China articula-se com Partido da Social Democracia Brasileira.',
    },
    {
      slug: 'internacional-comunista',
      relation: 'aprofundamento',
      question:
        'Que contexto Internacional Comunista acrescenta ao que se leu em Partido Comunista da China?',
      reason:
        'A leitura de Partido Comunista da China trata de Internacional Comunista no capítulo “Origens e formação”.',
    },
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Partido Comunista da China?',
      reason:
        'A leitura de Partido Comunista da União Soviética retoma Partido Comunista da China no capítulo “Argumentos, críticas e respostas”.',
    },
  ],
  'partido-comunista-da-uniao-sovietica': [
    {
      slug: 'internacional-comunista',
      relation: 'aprofundamento',
      question:
        'Que contexto Internacional Comunista acrescenta ao que se leu em Partido Comunista da União Soviética?',
      reason: 'No acervo, Internacional Comunista liderou Partido Comunista da União Soviética.',
    },
    {
      slug: 'uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto União Soviética acrescenta ao que se leu em Partido Comunista da União Soviética?',
      reason: 'No acervo, Partido Comunista da União Soviética governou União Soviética.',
    },
    {
      slug: 'revolucao-russa',
      relation: 'aprofundamento',
      question:
        'Que contexto Revolução Russa acrescenta ao que se leu em Partido Comunista da União Soviética?',
      reason: 'No acervo, Partido Comunista da União Soviética participou de Revolução de Outubro.',
    },
  ],
  'partido-da-social-democracia-brasileira': [
    {
      slug: 'fernando-henrique-cardoso',
      relation: 'aprofundamento',
      question:
        'Que contexto Fernando Henrique Cardoso acrescenta ao que se leu em Partido da Social Democracia Brasileira?',
      reason:
        'No acervo, Fernando Henrique Cardoso foi membro de Partido da Social Democracia Brasileira.',
    },
    {
      slug: 'escandalo-do-mensalao',
      relation: 'aprofundamento',
      question:
        'Que contexto Escândalo do mensalão acrescenta ao que se leu em Partido da Social Democracia Brasileira?',
      reason:
        'A leitura de Partido da Social Democracia Brasileira trata de Escândalo do mensalão no capítulo “Experiências históricas”.',
    },
    {
      slug: 'partido-comunista-da-china',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da China acrescenta ao que se leu em Partido da Social Democracia Brasileira?',
      reason:
        'No acervo, Partido Comunista da China articula-se com Partido da Social Democracia Brasileira.',
    },
  ],
  'paul-von-hindenburg': [
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Paul von Hindenburg?',
      reason: 'No acervo, Paul von Hindenburg associado a Estado.',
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
      reason: 'No acervo, Juan Domingo Perón fundou Peronismo.',
    },
    {
      slug: 'paleoconservadorismo',
      relation: 'aprofundamento',
      question: 'Que contexto Paleoconservadorismo acrescenta ao que se leu em Peronismo?',
      reason: 'No acervo, Paleoconservadorismo articula-se com Peronismo.',
    },
    {
      slug: 'pan-islamismo',
      relation: 'aprofundamento',
      question: 'Que contexto Pan-islamismo acrescenta ao que se leu em Peronismo?',
      reason: 'No acervo, Pan-islamismo articula-se com Peronismo.',
    },
  ],
  'plano-marshall': [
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
      relation: 'continuidade',
      question:
        'O que passa de Plano Real para Fernando Henrique Cardoso, e o que muda no caminho?',
      reason: 'No acervo, Fernando Henrique Cardoso influenciou Plano Real.',
    },
    {
      slug: 'partido-da-social-democracia-brasileira',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido da Social Democracia Brasileira acrescenta ao que se leu em Plano Real?',
      reason: 'No acervo, Partido da Social Democracia Brasileira esteve associado Plano Real.',
    },
  ],
  'populismo-de-direita': [
    {
      slug: 'sionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Sionismo acrescenta ao que se leu em Populismo de direita?',
      reason: 'No acervo, Populismo de direita articula-se com Sionismo.',
    },
    {
      slug: 'comunismo-de-conselhos',
      relation: 'aprofundamento',
      question:
        'Que contexto Comunismo de conselhos acrescenta ao que se leu em Populismo de direita?',
      reason: 'No acervo, Comunismo de conselhos articula-se com Populismo de direita.',
    },
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Populismo de direita?',
      reason: 'No acervo, Georgismo articula-se com Populismo de direita.',
    },
  ],
  'populismo-de-esquerda': [
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Populismo de esquerda?',
      reason: 'No acervo, Georgismo articula-se com Populismo de esquerda.',
    },
    {
      slug: 'luxemburguismo',
      relation: 'aprofundamento',
      question: 'Que contexto Luxemburguismo acrescenta ao que se leu em Populismo de esquerda?',
      reason: 'No acervo, Luxemburguismo articula-se com Populismo de esquerda.',
    },
    {
      slug: 'nacional-bolchevismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Nacional-bolchevismo acrescenta ao que se leu em Populismo de esquerda?',
      reason: 'No acervo, Nacional-bolchevismo articula-se com Populismo de esquerda.',
    },
  ],
  populismos: [
    {
      slug: 'populismo-de-direita',
      relation: 'continuidade',
      question: 'O que passa de Populismos para Populismo de direita, e o que muda no caminho?',
      reason: 'No acervo, Populismo influenciou Populismo de direita.',
    },
    {
      slug: 'nacionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nacionalismo acrescenta ao que se leu em Populismos?',
      reason: 'No acervo, Populismo articula-se com Nacionalismo.',
    },
    {
      slug: 'populismo-de-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Populismo de esquerda acrescenta ao que se leu em Populismos?',
      reason:
        'A leitura de Populismos trata de Populismo de esquerda no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  positivismo: [
    {
      slug: 'trabalhismo',
      relation: 'continuidade',
      question: 'O que passa de Positivismo para Trabalhismo, e o que muda no caminho?',
      reason: 'No acervo, Positivismo influenciou Trabalhismo brasileiro.',
    },
    {
      slug: 'anarcocomunismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocomunismo acrescenta ao que se leu em Positivismo?',
      reason: 'No acervo, Anarcocomunismo articula-se com Positivismo.',
    },
    {
      slug: 'anarcossindicalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcossindicalismo acrescenta ao que se leu em Positivismo?',
      reason: 'No acervo, Anarcossindicalismo articula-se com Positivismo.',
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
        'No acervo, Primeira Guerra Mundial culminou na partilha territorial do Oriente Médio e dissolução do Império Otomano.',
    },
    {
      slug: 'oswald-mosley',
      relation: 'aprofundamento',
      question: 'Que contexto Oswald Mosley acrescenta ao que se leu em Primeira Guerra Mundial?',
      reason: 'No acervo, Oswald Mosley participou de Primeira Guerra Mundial.',
    },
    {
      slug: 'nikita-khrushchov',
      relation: 'aprofundamento',
      question:
        'Que contexto Nikita Khrushchov acrescenta ao que se leu em Primeira Guerra Mundial?',
      reason: 'No acervo, Nikita Khrushchov participou de Primeira Guerra Mundial.',
    },
  ],
  'primeira-republica': [
    {
      slug: 'julio-prestes',
      relation: 'aprofundamento',
      question: 'Que contexto Júlio Prestes acrescenta ao que se leu em Primeira República?',
      reason:
        'No acervo, Júlio Prestes foi o último presidente eleito na Primeira República Brasileira.',
    },
    {
      slug: 'deodoro-da-fonseca',
      relation: 'aprofundamento',
      question: 'Que contexto Deodoro da Fonseca acrescenta ao que se leu em Primeira República?',
      reason:
        'No acervo, Deodoro da Fonseca proclamou e presidiu o início da Primeira República Brasileira.',
    },
    {
      slug: 'republicanismo',
      relation: 'continuidade',
      question: 'O que passa de Primeira República para Republicanismo, e o que muda no caminho?',
      reason:
        'No acervo, Republicanismo inspirou a campanha pós-1870 e o regime inaugurado em 1889 da Primeira República Brasileira.',
    },
  ],
  progressismo: [
    {
      slug: 'eurasianismo',
      relation: 'aprofundamento',
      question: 'Que contexto Eurasianismo acrescenta ao que se leu em Progressismo?',
      reason: 'No acervo, Eurasianismo articula-se com Progressismo.',
    },
    {
      slug: 'feminismo',
      relation: 'aprofundamento',
      question: 'Que contexto Feminismo acrescenta ao que se leu em Progressismo?',
      reason: 'No acervo, Progressismo defende Feminismo.',
    },
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Progressismo?',
      reason: 'No acervo, Georgismo articula-se com Progressismo.',
    },
  ],
  quilombismo: [
    {
      slug: 'abdias-do-nascimento',
      relation: 'aprofundamento',
      question: 'Que contexto Abdias do Nascimento acrescenta ao que se leu em Quilombismo?',
      reason: 'No acervo, Abdias do Nascimento publicou a obra que nomeia o Quilombismo.',
    },
    {
      slug: 'comunismo-de-conselhos',
      relation: 'aprofundamento',
      question: 'Que contexto Comunismo de conselhos acrescenta ao que se leu em Quilombismo?',
      reason: 'No acervo, Comunismo de conselhos articula-se com Quilombismo.',
    },
    {
      slug: 'georgismo',
      relation: 'aprofundamento',
      question: 'Que contexto Georgismo acrescenta ao que se leu em Quilombismo?',
      reason: 'No acervo, Georgismo articula-se com Quilombismo.',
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
      reason: 'No acervo, Tancredo Neves liderou a transição civil na Redemocratização do Brasil.',
    },
    {
      slug: 'diretas-ja',
      relation: 'continuidade',
      question:
        'O que passa de Redemocratização do Brasil para Diretas Já, e o que muda no caminho?',
      reason: 'No acervo, Diretas Já impulsionou Redemocratização do Brasil.',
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
        'No acervo, Paul von Hindenburg exerceu a presidência do Reich de 1925 a 1934 na República de Weimar.',
    },
    {
      slug: 'nacional-bolchevismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Nacional-bolchevismo acrescenta ao que se leu em República de Weimar?',
      reason: 'No acervo, República de Weimar abrigou debates sobre Nacional-bolchevismo.',
    },
    {
      slug: 'greve',
      relation: 'aprofundamento',
      question: 'Que contexto Greve acrescenta ao que se leu em República de Weimar?',
      reason: 'A leitura de Greve retoma República de Weimar no capítulo “História e épocas”.',
    },
  ],
  republicanismo: [
    {
      slug: 'desenvolvimentismo',
      relation: 'aprofundamento',
      question: 'Que contexto Desenvolvimentismo acrescenta ao que se leu em Republicanismo?',
      reason: 'No acervo, Desenvolvimentismo articula-se com Republicanismo.',
    },
    {
      slug: 'escola-keynesiana',
      relation: 'aprofundamento',
      question: 'Que contexto Escola keynesiana acrescenta ao que se leu em Republicanismo?',
      reason: 'No acervo, Escola keynesiana articula-se com Republicanismo.',
    },
    {
      slug: 'federalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Federalismo acrescenta ao que se leu em Republicanismo?',
      reason:
        'No acervo, Federalismo articulou-se no pensamento constitucional moderno à divisão territorial do poder do Republicanismo.',
    },
  ],
  revolucao: [
    {
      slug: 'era-vargas',
      relation: 'continuidade',
      question: 'O que passa de Revolução para Era Vargas, e o que muda no caminho?',
      reason: 'No acervo, Era Vargas influenciou Revolução.',
    },
    {
      slug: 'daniel-ortega',
      relation: 'continuidade',
      question: 'O que passa de Revolução para Daniel Ortega, e o que muda no caminho?',
      reason: 'No acervo, Daniel Ortega influenciou Revolução.',
    },
    {
      slug: 'jean-jaures',
      relation: 'continuidade',
      question: 'O que passa de Revolução para Jean Jaurès, e o que muda no caminho?',
      reason: 'No acervo, Jean Jaurès influenciou Revolução.',
    },
  ],
  'revolucao-constitucionalista-de-1932': [
    {
      slug: 'getulio-vargas',
      relation: 'divergencia',
      question: 'Em que ponto Getúlio Vargas e Revolução Constitucionalista de 1932 se separam?',
      reason:
        'No acervo, Revolução Constitucionalista de 1932 tentou derrubar o governo provisório de Getúlio Vargas.',
    },
  ],
  'revolucao-cubana': [
    {
      slug: 'che-guevara',
      relation: 'aprofundamento',
      question: 'Que contexto Che Guevara acrescenta ao que se leu em Revolução Cubana?',
      reason: 'No acervo, Che Guevara participou de Revolução Cubana.',
    },
    {
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Revolução Cubana?',
      reason: 'No acervo, Fidel Castro participou de Revolução Cubana.',
    },
    {
      slug: 'revolucao-de-1930',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução de 1930 acrescenta ao que se leu em Revolução Cubana?',
      reason: 'No acervo, Revolução Cubana articula-se com Revolução de 1930.',
    },
  ],
  'revolucao-de-1930': [
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Revolução de 1930?',
      reason: 'No acervo, Getúlio Vargas chefiou o governo provisório da Revolução de 1930.',
    },
    {
      slug: 'julio-prestes',
      relation: 'divergencia',
      question: 'Em que ponto Júlio Prestes e Revolução de 1930 se separam?',
      reason: 'No acervo, Júlio Prestes reagiu contra Revolução de 1930.',
    },
    {
      slug: 'oswaldo-aranha',
      relation: 'aprofundamento',
      question: 'Que contexto Oswaldo Aranha acrescenta ao que se leu em Revolução de 1930?',
      reason: 'No acervo, Oswaldo Aranha participou de Revolução de 1930.',
    },
  ],
  'revolucao-francesa': [
    {
      slug: 'uniao-europeia',
      relation: 'aprofundamento',
      question: 'Que contexto União Europeia acrescenta ao que se leu em Revolução Francesa?',
      reason: 'No acervo, França é membro de União Europeia.',
    },
    {
      slug: 'bonapartismo',
      relation: 'aprofundamento',
      question: 'Que contexto Bonapartismo acrescenta ao que se leu em Revolução Francesa?',
      reason: 'No acervo, Bonapartismo associado ao país França.',
    },
    {
      slug: 'guerra-fria',
      relation: 'aprofundamento',
      question: 'Que contexto Guerra Fria acrescenta ao que se leu em Revolução Francesa?',
      reason: 'No acervo, França foi membro fundador de Organização das Nações Unidas.',
    },
  ],
  'revolucao-hungara-de-1956': [
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Revolução Húngara de 1956 para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Revolução Húngara de 1956 influenciou Revolução.',
    },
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
      reason: 'No acervo, Revolução Húngara de 1956 reagiu contra União Soviética.',
    },
  ],
  'revolucao-industrial': [
    {
      slug: 'adam-smith',
      relation: 'aprofundamento',
      question: 'Que contexto Adam Smith acrescenta ao que se leu em Revolução Industrial?',
      reason:
        'No acervo, Revolução Industrial ofereceu o cenário inicial da divisão manufatureira do trabalho analisada por Adam Smith.',
    },
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question: 'O que passa de Revolução Industrial para Karl Marx, e o que muda no caminho?',
      reason:
        'No acervo, Revolução Industrial forneceu o caso empírico central da crítica à grande indústria formulada por Karl Marx.',
    },
    {
      slug: 'sindicalismo',
      relation: 'continuidade',
      question: 'O que passa de Revolução Industrial para Sindicalismo, e o que muda no caminho?',
      reason:
        'No acervo, Revolução Industrial gerou conflitos sobre salários, jornada e segurança que impulsionaram o Sindicalismo.',
    },
  ],
  'revolucao-iraniana': [
    {
      slug: 'abdias-do-nascimento',
      relation: 'aprofundamento',
      question: 'Que contexto Abdias do Nascimento acrescenta ao que se leu em Revolução Iraniana?',
      reason: 'No acervo, Revolução Iraniana articula-se com Abdias do Nascimento.',
    },
  ],
  'revolucao-russa': [
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em Revolução Russa?',
      reason: 'No acervo, Partido Comunista da União Soviética participou de Revolução de Outubro.',
    },
    {
      slug: 'leninismo',
      relation: 'continuidade',
      question: 'O que passa de Revolução Russa para Leninismo, e o que muda no caminho?',
      reason: 'No acervo, Leninismo tornou-se Revolução de Outubro.',
    },
    {
      slug: 'fascismo',
      relation: 'aprofundamento',
      question: 'Que contexto Fascismo acrescenta ao que se leu em Revolução Russa?',
      reason: 'No acervo, Fascismo é classificado em associação com Revolução de Outubro.',
    },
  ],
  'robert-owen': [
    {
      slug: 'henri-de-saint-simon',
      relation: 'aprofundamento',
      question: 'Que contexto Henri de Saint-Simon acrescenta ao que se leu em Robert Owen?',
      reason:
        'A leitura de Robert Owen trata de Henri de Saint-Simon no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Robert Owen?',
      reason: 'A leitura de Robert Owen trata de Charles Fourier no capítulo “Pensadores e obras”.',
    },
  ],
  'ronald-reagan': [
    {
      slug: 'milton-friedman',
      relation: 'continuidade',
      question: 'O que passa de Ronald Reagan para Milton Friedman, e o que muda no caminho?',
      reason:
        'No acervo, Milton Friedman atuou como assessor econômico e referência intelectual do governo Ronald Reagan.',
    },
    {
      slug: 'neoliberalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Neoliberalismo acrescenta ao que se leu em Ronald Reagan?',
      reason:
        'No acervo, Ronald Reagan conduziu redução tributária e desregulamentação econômica associadas ao Neoliberalismo.',
    },
    {
      slug: 'segunda-guerra-mundial',
      relation: 'aprofundamento',
      question: 'Que contexto Segunda Guerra Mundial acrescenta ao que se leu em Ronald Reagan?',
      reason: 'No acervo, Ronald Reagan participou de Segunda Guerra Mundial.',
    },
  ],
  'salario-minimo': [
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Salário mínimo?',
      reason: 'No acervo, Getúlio Vargas foi instituído por Salário mínimo.',
    },
    {
      slug: 'colonizacao-espanhola-da-america',
      relation: 'aprofundamento',
      question:
        'Que contexto Colonização espanhola da América acrescenta ao que se leu em Salário mínimo?',
      reason: 'No acervo, Colonização espanhola da América articula-se com Salário mínimo.',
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
      slug: 'fidel-castro',
      relation: 'aprofundamento',
      question: 'Que contexto Fidel Castro acrescenta ao que se leu em Salvador Allende?',
      reason:
        'A leitura de Salvador Allende trata de Fidel Castro no capítulo “Pensadores e obras”.',
    },
    {
      slug: 'karl-marx',
      relation: 'aprofundamento',
      question: 'Que contexto Karl Marx acrescenta ao que se leu em Salvador Allende?',
      reason: 'A leitura de Karl Marx retoma Salvador Allende no capítulo “Trajetória e obras”.',
    },
  ],
  'segunda-guerra-mundial': [
    {
      slug: 'primeira-guerra-mundial',
      relation: 'aprofundamento',
      question:
        'Que contexto Primeira Guerra Mundial acrescenta ao que se leu em Segunda Guerra Mundial?',
      reason: 'No acervo, Segunda Guerra Mundial sucedeu Primeira Guerra Mundial.',
    },
    {
      slug: 'holocausto',
      relation: 'aprofundamento',
      question: 'Que contexto Holocausto acrescenta ao que se leu em Segunda Guerra Mundial?',
      reason:
        'No acervo, Holocausto foi perpetrado pelos regimes do Eixo sob ocupação militar durante a Segunda Guerra Mundial.',
    },
    {
      slug: 'eurico-gaspar-dutra',
      relation: 'aprofundamento',
      question:
        'Que contexto Eurico Gaspar Dutra acrescenta ao que se leu em Segunda Guerra Mundial?',
      reason: 'No acervo, Eurico Gaspar Dutra participou de Segunda Guerra Mundial.',
    },
  ],
  'simon-bolivar': [
    {
      slug: 'golpe-no-chile-1973',
      relation: 'aprofundamento',
      question: 'Que contexto Golpe no Chile de 1973 acrescenta ao que se leu em Simón Bolívar?',
      reason: 'No acervo, Simón Bolívar articula-se com Golpe de Estado no Chile em 1973.',
    },
    {
      slug: 'nacionalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Nacionalismo acrescenta ao que se leu em Simón Bolívar?',
      reason: 'No acervo, Simón Bolívar participou de Nacionalismo.',
    },
    {
      slug: 'george-washington',
      relation: 'aprofundamento',
      question: 'Que contexto George Washington acrescenta ao que se leu em Simón Bolívar?',
      reason:
        'A leitura de George Washington retoma Simón Bolívar no capítulo “Experiências históricas”.',
    },
  ],
  sindicalismo: [
    {
      slug: 'greve',
      relation: 'aprofundamento',
      question: 'Que contexto Greve acrescenta ao que se leu em Sindicalismo?',
      reason:
        'No acervo, Sindicalismo emprega como instrumento clássico de pressão e negociação a Greve.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'aprofundamento',
      question: 'Que contexto Getúlio Vargas acrescenta ao que se leu em Sindicalismo?',
      reason: 'No acervo, Getúlio Vargas foi controlado por Sindicalismo.',
    },
    {
      slug: 'margaret-thatcher',
      relation: 'divergencia',
      question: 'Em que ponto Margaret Thatcher e Sindicalismo se separam?',
      reason:
        'No acervo, Margaret Thatcher restringiu greves e reduziu o poder de barganha dos sindicatos na greve de 1984–1985 contra o Sindicalismo.',
    },
  ],
  'sindicalismo-revolucionario': [
    {
      slug: 'anarcocomunismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Anarcocomunismo acrescenta ao que se leu em Sindicalismo revolucionário?',
      reason: 'No acervo, Sindicalismo revolucionário articula-se com Anarcocomunismo.',
    },
    {
      slug: 'federalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Federalismo acrescenta ao que se leu em Sindicalismo revolucionário?',
      reason: 'No acervo, Sindicalismo revolucionário associado a Federalismo.',
    },
    {
      slug: 'progressismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Progressismo acrescenta ao que se leu em Sindicalismo revolucionário?',
      reason: 'No acervo, Progressismo articula-se com Sindicalismo revolucionário.',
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
      slug: 'populismo-de-direita',
      relation: 'aprofundamento',
      question: 'Que contexto Populismo de direita acrescenta ao que se leu em Sionismo?',
      reason: 'No acervo, Populismo de direita articula-se com Sionismo.',
    },
    {
      slug: 'populismo-de-esquerda',
      relation: 'aprofundamento',
      question: 'Que contexto Populismo de esquerda acrescenta ao que se leu em Sionismo?',
      reason: 'No acervo, Populismo de esquerda articula-se com Sionismo.',
    },
  ],
  'social-democracia': [
    {
      slug: 'ferdinand-lassalle',
      relation: 'continuidade',
      question:
        'O que passa de Social-democracia para Ferdinand Lassalle, e o que muda no caminho?',
      reason: 'No acervo, Ferdinand Lassalle influenciou Social-democracia.',
    },
    {
      slug: 'internacional-socialista',
      relation: 'aprofundamento',
      question:
        'Que contexto Internacional Socialista acrescenta ao que se leu em Social-democracia?',
      reason:
        'No acervo, Internacional Socialista é classificado com a ideologia Social-democracia.',
    },
    {
      slug: 'karl-marx',
      relation: 'continuidade',
      question: 'O que passa de Social-democracia para Karl Marx, e o que muda no caminho?',
      reason: 'No acervo, Karl Marx influenciou Social-democracia.',
    },
  ],
  'socialismo-libertario': [
    {
      slug: 'democracia-direta',
      relation: 'continuidade',
      question:
        'O que passa de Socialismo libertário para Democracia direta, e o que muda no caminho?',
      reason: 'No acervo, Socialismo libertário influenciou Democracia direta.',
    },
    {
      slug: 'desenvolvimentismo',
      relation: 'aprofundamento',
      question:
        'Que contexto Desenvolvimentismo acrescenta ao que se leu em Socialismo libertário?',
      reason: 'No acervo, Socialismo libertário articula-se com Desenvolvimentismo.',
    },
    {
      slug: 'escola-keynesiana',
      relation: 'aprofundamento',
      question: 'Que contexto Escola keynesiana acrescenta ao que se leu em Socialismo libertário?',
      reason: 'No acervo, Socialismo libertário articula-se com Escola keynesiana.',
    },
  ],
  'socialismo-utopico': [
    {
      slug: 'henri-de-saint-simon',
      relation: 'aprofundamento',
      question: 'Que contexto Henri de Saint-Simon acrescenta ao que se leu em Socialismo utópico?',
      reason: 'No acervo, Henri de Saint-Simon é associado ao movimento Socialismo utópico.',
    },
    {
      slug: 'charles-fourier',
      relation: 'aprofundamento',
      question: 'Que contexto Charles Fourier acrescenta ao que se leu em Socialismo utópico?',
      reason: 'No acervo, Charles Fourier é associado ao movimento Socialismo utópico.',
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
      reason: 'No acervo, Organização das Nações Unidas sucedeu Sociedade das Nações.',
    },
    {
      slug: 'sociedade-fabiana',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade Fabiana acrescenta ao que se leu em Sociedade das Nações?',
      reason: 'No acervo, Sociedade das Nações articula-se com Sociedade Fabiana.',
    },
    {
      slug: 'revolucao-francesa',
      relation: 'aprofundamento',
      question: 'Que contexto Revolução Francesa acrescenta ao que se leu em Sociedade das Nações?',
      reason: 'No acervo, França é membro de Sociedade das Nações.',
    },
  ],
  'sociedade-fabiana': [
    {
      slug: 'oswald-mosley',
      relation: 'aprofundamento',
      question: 'Que contexto Oswald Mosley acrescenta ao que se leu em Sociedade Fabiana?',
      reason: 'No acervo, Oswald Mosley foi membro de Sociedade Fabiana.',
    },
    {
      slug: 'sociedade-das-nacoes',
      relation: 'aprofundamento',
      question: 'Que contexto Sociedade das Nações acrescenta ao que se leu em Sociedade Fabiana?',
      reason: 'No acervo, Sociedade das Nações articula-se com Sociedade Fabiana.',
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
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Tecnocracia?',
      reason: 'No acervo, Tecnocracia articula-se com Aceleracionismo.',
    },
    {
      slug: 'ambientalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Ambientalismo acrescenta ao que se leu em Tecnocracia?',
      reason: 'No acervo, Tecnocracia articula-se com Ambientalismo.',
    },
    {
      slug: 'anarcocapitalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocapitalismo acrescenta ao que se leu em Tecnocracia?',
      reason: 'No acervo, Tecnocracia articula-se com Anarcocapitalismo.',
    },
  ],
  'tecnologia-e-poder': [
    {
      slug: 'aceleracionismo',
      relation: 'aprofundamento',
      question: 'Que contexto Aceleracionismo acrescenta ao que se leu em Tecnologia e poder?',
      reason: 'No acervo, Tecnocracia articula-se com Aceleracionismo.',
    },
    {
      slug: 'ambientalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Ambientalismo acrescenta ao que se leu em Tecnologia e poder?',
      reason: 'No acervo, Tecnocracia articula-se com Ambientalismo.',
    },
    {
      slug: 'anarcocapitalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocapitalismo acrescenta ao que se leu em Tecnologia e poder?',
      reason: 'No acervo, Tecnocracia articula-se com Anarcocapitalismo.',
    },
  ],
  tenentismo: [
    {
      slug: 'revolucao-de-1930',
      relation: 'continuidade',
      question: 'O que passa de Tenentismo para Revolução de 1930, e o que muda no caminho?',
      reason: 'No acervo, Tenentismo influenciou Revolução de 1930.',
    },
    {
      slug: 'getulio-vargas',
      relation: 'continuidade',
      question: 'O que passa de Tenentismo para Getúlio Vargas, e o que muda no caminho?',
      reason: 'No acervo, Tenentismo influenciou Getúlio Vargas.',
    },
    {
      slug: 'revolucao',
      relation: 'continuidade',
      question: 'O que passa de Tenentismo para Revolução, e o que muda no caminho?',
      reason: 'No acervo, Tenentismo influenciou Revolução.',
    },
  ],
  'thomas-paine': [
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
      reason: 'No acervo, Titoísmo acusou Trotskismo.',
    },
    {
      slug: 'ambientalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Ambientalismo acrescenta ao que se leu em Titoísmo?',
      reason: 'No acervo, Titoísmo articula-se com Ambientalismo.',
    },
    {
      slug: 'anarcocapitalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocapitalismo acrescenta ao que se leu em Titoísmo?',
      reason: 'No acervo, Titoísmo articula-se com Anarcocapitalismo.',
    },
  ],
  tortura: [
    {
      slug: 'lei-da-anistia',
      relation: 'aprofundamento',
      question: 'Que contexto Lei da Anistia acrescenta ao que se leu em Tortura?',
      reason: 'A leitura de Tortura trata de Lei da Anistia no capítulo “Experiências históricas”.',
    },
    {
      slug: 'iluminismo',
      relation: 'aprofundamento',
      question: 'Que contexto Iluminismo acrescenta ao que se leu em Tortura?',
      reason: 'A leitura de Tortura trata de Iluminismo no capítulo “Origens e formação”.',
    },
    {
      slug: 'golpe-de-1964',
      relation: 'aprofundamento',
      question: 'Que contexto Golpe de 1964 acrescenta ao que se leu em Tortura?',
      reason: 'A leitura de Golpe de 1964 retoma Tortura no capítulo “Conceitos e palavras-chave”.',
    },
  ],
  trabalhismo: [
    {
      slug: 'era-vargas',
      relation: 'continuidade',
      question: 'O que passa de Trabalhismo para Era Vargas, e o que muda no caminho?',
      reason: 'No acervo, Trabalhismo brasileiro influenciou Era Vargas.',
    },
    {
      slug: 'estado',
      relation: 'aprofundamento',
      question: 'Que contexto Estado acrescenta ao que se leu em Trabalhismo?',
      reason: 'No acervo, Trabalhismo brasileiro associado a Estado.',
    },
    {
      slug: 'joao-goulart',
      relation: 'continuidade',
      question: 'O que passa de Trabalhismo para João Goulart, e o que muda no caminho?',
      reason: 'No acervo, Trabalhismo brasileiro influenciou João Goulart.',
    },
  ],
  tradicionalismo: [
    {
      slug: 'anarcocomunismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcocomunismo acrescenta ao que se leu em Tradicionalismo?',
      reason: 'No acervo, Tradicionalismo articula-se com Anarcocomunismo.',
    },
    {
      slug: 'anarcossindicalismo',
      relation: 'aprofundamento',
      question: 'Que contexto Anarcossindicalismo acrescenta ao que se leu em Tradicionalismo?',
      reason: 'No acervo, Tradicionalismo articula-se com Anarcossindicalismo.',
    },
    {
      slug: 'carlismo',
      relation: 'aprofundamento',
      question: 'Que contexto Carlismo acrescenta ao que se leu em Tradicionalismo?',
      reason: 'A leitura de Tradicionalismo trata de Carlismo no capítulo “História e épocas”.',
    },
  ],
  trotskismo: [
    {
      slug: 'titoismo',
      relation: 'divergencia',
      question: 'Em que ponto Titoísmo e Trotskismo se separam?',
      reason: 'No acervo, Titoísmo acusou Trotskismo.',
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
      reason: 'No acervo, França é membro de União Europeia.',
    },
    {
      slug: 'democracia-crista',
      relation: 'aprofundamento',
      question: 'Que contexto Democracia cristã acrescenta ao que se leu em União Europeia?',
      reason:
        'No acervo, Democracia cristã forneceu lideranças fundadoras e matriz doutrinária para a União Europeia.',
    },
    {
      slug: 'globalizacao',
      relation: 'aprofundamento',
      question: 'Que contexto Globalização acrescenta ao que se leu em União Europeia?',
      reason:
        'No acervo, Globalização acelerou a formação de mercados comuns e blocos regionais como a União Europeia.',
    },
  ],
  'uniao-sovietica': [
    {
      slug: 'nikita-khrushchov',
      relation: 'aprofundamento',
      question: 'Que contexto Nikita Khrushchov acrescenta ao que se leu em União Soviética?',
      reason:
        'No acervo, União Soviética passou pelo ciclo de desestalinização e coexistência pacífica sob Nikita Khrushchov.',
    },
    {
      slug: 'dissolucao-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Dissolução da União Soviética acrescenta ao que se leu em União Soviética?',
      reason: 'No acervo, Dissolução da União Soviética ocorreu em União Soviética.',
    },
    {
      slug: 'partido-comunista-da-uniao-sovietica',
      relation: 'aprofundamento',
      question:
        'Que contexto Partido Comunista da União Soviética acrescenta ao que se leu em União Soviética?',
      reason: 'No acervo, Partido Comunista da União Soviética governou União Soviética.',
    },
  ],
  'willy-brandt': [
    {
      slug: 'augusto-pinochet',
      relation: 'aprofundamento',
      question: 'Que contexto Augusto Pinochet acrescenta ao que se leu em Willy Brandt?',
      reason: 'No acervo, Willy Brandt articula-se com Augusto Pinochet.',
    },
    {
      slug: 'olof-palme',
      relation: 'aprofundamento',
      question: 'Que contexto Olof Palme acrescenta ao que se leu em Willy Brandt?',
      reason: 'A leitura de Olof Palme retoma Willy Brandt no capítulo “Pensadores e obras”.',
    },
  ],
};
