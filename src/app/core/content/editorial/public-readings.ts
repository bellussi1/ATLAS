import { readingPath } from '@core/routing/reading-routes';

export interface ReadingRegistryEntry {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  /** Compiled and reachable by direct URL, but excluded from home, search, links and sitemap. */
  readonly unlisted?: boolean;
}

export const readingRegistry: readonly ReadingRegistryEntry[] = [
  {
    slug: 'marxismo',
    title: 'Marxismo',
    summary: 'Uma tradição, muitas leituras: conceitos, pensadores e divergências.',
  },
  {
    slug: 'liberalismo',
    title: 'Liberalismo',
    summary: 'Explore pessoas, ideias, obras e acontecimentos na leitura do liberalismo.',
  },
  {
    slug: 'social-democracia',
    title: 'Social-democracia',
    summary: 'Reformas, Estado de bem-estar e disputas com o socialismo e o liberalismo.',
  },
  {
    slug: 'anarquismo',
    title: 'Anarquismo',
    summary: 'Origens, correntes, experiências históricas e debates do anarquismo.',
  },
  {
    slug: 'nazismo',
    title: 'Nazismo',
    summary:
      'Origens, ideias, pessoas, experiências e debates críticos sobre o nacional-socialismo.',
  },
  {
    slug: 'stalinismo',
    title: 'Stalinismo',
    summary: 'Ideologia, Estado soviético, industrialização forçada, repressão e interpretações.',
    unlisted: true,
  },
  {
    slug: 'trabalhismo',
    title: 'Trabalhismo',
    summary: 'Tradição política brasileira: Vargas, PTB, legislação trabalhista e debates.',
  },
  {
    slug: 'era-vargas',
    title: 'Era Vargas',
    summary:
      'Do Estado oligárquico ao Estado social: revolução de 1930, Estado Novo, CLT e legado.',
  },
  {
    slug: 'golpe-de-1964',
    title: 'Golpe de 1964',
    summary:
      'A ruptura democrática de 1964: crise política, atores, justificativas e consequências.',
  },
  {
    slug: 'estado',
    title: 'Estado',
    summary:
      'Soberania, monopólio da força, contratualismo, formas históricas e disputas teóricas sobre o Estado.',
  },
  {
    slug: 'revolucao',
    title: 'Revolução',
    summary:
      'Rupturas políticas e sociais: ciclos revolucionários modernos, teorias, impasses e legado.',
  },
  {
    slug: 'karl-marx',
    title: 'Karl Marx',
    summary:
      'Trajetória intelectual, crítica da economia política, obras centrais, militância e recepção.',
  },
  {
    slug: 'adam-smith',
    title: 'Adam Smith',
    summary:
      'Iluminismo escocês, sentimentos morais, divisão do trabalho, mercado e papel do Estado.',
  },
  {
    slug: 'segunda-guerra-mundial',
    title: 'Segunda Guerra Mundial',
    summary:
      'Origens, frentes, regimes em confronto, Holocausto, participação brasileira e nova ordem global.',
  },
  {
    slug: 'ditadura-militar-brasileira',
    title: 'Ditadura militar brasileira',
    summary:
      'Regime de 1964–1985: Atos Institucionais, censura, repressão, economia, resistência e transição.',
  },
  {
    slug: 'capitalismo',
    title: 'Capitalismo',
    summary:
      'Propriedade privada, trabalho assalariado, mercados, crises cíclicas, variedades históricas e debates.',
  },
  {
    slug: 'feminismo',
    title: 'Feminismo',
    summary:
      'Sufrágio, direitos civis e reprodutivos, divisão sexual do trabalho, ondas históricas e caso brasileiro.',
  },
  {
    slug: 'constituicao-brasileira-de-1988',
    title: 'Constituição Brasileira de 1988',
    summary:
      'Assembleia Constituinte, direitos fundamentais, SUS, federalismo cooperativo e impasses contemporâneos.',
  },
  {
    slug: 'democracia',
    title: 'Democracia',
    summary:
      'Sufrágio universal, Estado de direito, parlamentarismo, presidencialismo, redemocratização e desafios.',
  },
  {
    slug: 'fascismo',
    title: 'Fascismo',
    summary:
      'Fascismo italiano, ultranacionalismo, corporativismo, comparações com o nazismo e o Integralismo Brasileiro.',
  },
  {
    slug: 'guerra-fria',
    title: 'Guerra Fria',
    summary:
      'Ordem bipolar EUA–URSS (1947–1991), dissuasão nuclear, conflitos periféricos, América Latina e dissolução soviética.',
  },
  {
    slug: 'iluminismo',
    title: 'Iluminismo',
    summary:
      'Século das Luzes: razão pública, contratualismo, separação de poderes, tolerância e tensões coloniais.',
  },
  {
    slug: 'escravidao-e-abolicao',
    title: 'Escravidão e abolição',
    summary:
      'Sistema escravista no Brasil, resistência negra, abolicionismo, Lei Áurea (1888) e pós-abolição.',
  },
  {
    slug: 'revolucao-francesa',
    title: 'Revolução Francesa',
    summary:
      'Queda do Antigo Regime (1789–1799), soberania popular, direitos do cidadão, Haiti, Napoleão e repercussões nas Américas.',
  },
  {
    slug: 'direitos-humanos',
    title: 'Direitos humanos',
    summary:
      'Declarações de direitos, ONU e DUDH (1948), gerações de direitos, cortes internacionais e debates sobre universalismo.',
  },
  {
    slug: 'nacionalismo',
    title: 'Nacionalismo',
    summary:
      'Formação dos Estados-nação, identidade cívica e étnica, anticolonialismo, nacional-desenvolvimentismo e ultranacionalismo.',
  },
  {
    slug: 'colonialismo-e-imperialismo',
    title: 'Colonialismo e imperialismo',
    summary:
      'Expansão europeia, sistema colonial nas Américas, partilha da África e Ásia, descolonização e teorias da dependência.',
  },
  {
    slug: 'populismos',
    title: 'Populismos',
    summary:
      'Conceito disputado: mobilização popular, liderança carismática, críticas liberais e marxistas e usos na América Latina.',
  },
  {
    slug: 'primeira-republica',
    title: 'Primeira República',
    summary:
      'Brasil (1889–1930): Constituição de 1891, federalismo oligárquico, coronelismo, Canudos, tenentismo e crise de 1930.',
  },
  {
    slug: 'getulio-vargas',
    title: 'Getúlio Vargas',
    summary:
      'Trajetória política de 1930 a 1954: Revolução de 1930, Estado Novo, CLT, Petrobras, PTB e crise de agosto de 1954.',
  },
  {
    slug: 'meio-ambiente-e-justica-climatica',
    title: 'Meio ambiente e justiça climática',
    summary:
      'Ecologia política, mudanças climáticas, acordos internacionais, Amazônia, desigualdade ambiental e transição justa.',
  },
  {
    slug: 'tecnologia-e-poder',
    title: 'Tecnologia e poder',
    summary:
      'Informática, plataformas digitais, vigilância, automação do trabalho, soberania de dados e regulação algorítmica.',
  },
  {
    slug: 'revolucao-russa',
    title: 'Revolução Russa',
    summary:
      'Queda do czarismo em 1917, sovietes, Outubro bolchevique, Guerra Civil, NEP e impactos internacionais.',
  },
  {
    slug: 'revolucao-cubana',
    title: 'Revolução Cubana',
    summary:
      'Derrubada de Fulgencio Batista em 1959, reformas agrárias, Crise dos Mísseis, bloqueio e repercussões na América Latina.',
  },
  {
    slug: 'guerra-do-paraguai',
    title: 'Guerra do Paraguai',
    summary:
      'Conflito da Tríplice Aliança (1864–1870): disputas no Prata, mobilização militar, devastação demográfica e debates historiográficos.',
  },
  {
    slug: 'independencia-do-brasil',
    title: 'Independência do Brasil',
    summary:
      'Crise do sistema colonial, vinda da corte em 1808, Cortes de Lisboa, 1822, guerras provinciais e preservação da escravidão.',
  },
  {
    slug: 'revolucao-industrial',
    title: 'Revolução Industrial',
    summary:
      'Mecanização têxtil e a vapor na Grã-Bretanha, sistema fabril, urbanização, movimento operário e ondas tecnológicas.',
  },
  {
    slug: 'primeira-guerra-mundial',
    title: 'Primeira Guerra Mundial',
    summary:
      'Alianças imperialistas, guerra de trincheiras (1914–1918), colapso de impérios, Tratado de Versalhes e Liga das Nações.',
  },
  {
    slug: 'uniao-sovietica',
    title: 'União Soviética',
    summary:
      'Formação da URSS (1922–1991), planejamento central, coletivização, superpotência na Guerra Fria, Perestroika e dissolução.',
  },
  {
    slug: 'uniao-europeia',
    title: 'União Europeia',
    summary:
      'Da CECA (1951) a Maastricht (1992): mercado único, zona do euro, instituições supranacionais, Brexit e debates sobre soberania.',
  },
  {
    slug: 'imperio-do-brasil',
    title: 'Império do Brasil',
    summary:
      'Monarquia constitucional (1822–1889): Poder Moderador, Regência, Segundo Reinado, economia cafeeira, escravidão e crise de 1889.',
  },
  {
    slug: 'sindicalismo',
    title: 'Sindicalismo',
    summary:
      'Organização coletiva do trabalho: greves, negociação coletiva, sindicalismo revolucionário e reformista, CLT e novo sindicalismo.',
  },
  {
    slug: 'globalizacao',
    title: 'Globalização',
    summary:
      'Integração econômica, financeira, informacional e cultural: cadeias globais, governança multilateral, desigualdades e reações.',
  },
  {
    slug: 'neoliberalismo',
    title: 'Neoliberalismo',
    summary:
      'De Mont Pèlerin e Hayek às reformas de Thatcher, Reagan, Chile e Consenso de Washington: privatizações, desregulação e críticas.',
  },
  {
    slug: 'redemocratizacao-do-brasil',
    title: 'Redemocratização do Brasil',
    summary:
      'Transição de 1974–1989: distensão, Lei da Anistia, novo sindicalismo, Diretas Já, Constituinte de 1988 e eleições diretas.',
  },
  {
    slug: 'democracia-crista',
    title: 'Democracia cristã',
    summary:
      'Doutrina social católica, economia social de mercado, partidos europeus do pós-guerra, América Latina e distinções frente ao conservadorismo.',
  },
  {
    slug: 'federalismo',
    title: 'Federalismo',
    summary:
      'Divisão territorial de poder: EUA (1787), federalismo dual e cooperativo, pacto federativo brasileiro de 1891 a 1988 e disputas fiscais.',
  },
  {
    slug: 'descolonizacao',
    title: 'Descolonização',
    summary:
      'Haiti (1804), Índia (1947), Bandung (1955), Argélia, ano africano de 1960, Resolução 1514 da ONU, colônias portuguesas e neocolonialismo.',
  },
  {
    slug: 'republicanismo',
    title: 'Republicanismo',
    summary:
      'Roma, Cícero, Maquiavel, revoluções atlânticas, Manifesto Republicano de 1870, Proclamação de 1889 e o neorrepublicanismo de Pettit.',
  },
  {
    slug: 'anarcossindicalismo',
    title: 'Anarcossindicalismo',
    summary:
      'Sindicatos como motor da revolução: ação direta, greve geral, CNT espanhola, FORA argentina, COB e a greve geral de 1917 no Brasil.',
  },
  {
    slug: 'tecnocracia',
    title: 'Tecnocracia',
    summary:
      'Saint-Simon, Comte, o movimento tecnocrático dos anos 1930, Burnham e Galbraith, DASP, PAEG e os governos técnicos contemporâneos.',
  },
  {
    slug: 'escola-keynesiana',
    title: 'Escola keynesiana',
    summary:
      'Teoria geral (1936), demanda efetiva, multiplicador, Bretton Woods, era de ouro do pós-guerra, estagflação, monetarismo e retorno em 2008.',
  },
  {
    slug: 'quilombismo',
    title: 'Quilombismo',
    summary:
      'Abdias Nascimento, Palmares, Teatro Experimental do Negro, crítica à democracia racial, pan-africanismo e direitos quilombolas na Constituição de 1988.',
  },
  {
    slug: 'socialismo-libertario',
    title: 'Socialismo libertário',
    summary:
      'Déjacque, Proudhon, Bakunin, Kropotkin, conselhos operários, Kronstadt, Revolução Espanhola, autonomismo, Chomsky e Bookchin.',
  },
  {
    slug: 'ambientalismo',
    title: 'Ambientalismo',
    summary:
      'Thoreau, Primavera silenciosa, Estocolmo 1972, relatório Brundtland, Rio-92, Chico Mendes, artigo 225 da Constituição e acordos climáticos.',
  },
  {
    slug: 'ecossocialismo',
    title: 'Ecossocialismo',
    summary:
      'Marx e a falha metabólica, William Morris, Commoner, Gorz, O’Connor, Manifesto Ecossocialista de 2001, Declaração de Belém e decrescimento.',
  },
  {
    slug: 'ecologia-profunda',
    title: 'Ecologia profunda',
    summary:
      'Arne Næss, ecologia rasa e profunda, programa de oito pontos, Aldo Leopold, Earth First!, críticas de Bookchin, ecofeministas e do Sul Global.',
  },
  {
    slug: 'islamismo',
    title: 'Islamismo',
    summary:
      'Maomé e o Alcorão, cinco pilares, califados, sunitas e xiitas, Império Otomano, pan-islamismo, islã político, Revolução Iraniana e Revolta dos Malês.',
  },
  {
    slug: 'peronismo',
    title: 'Peronismo',
    summary:
      '17 de outubro de 1945, justicialismo, Evita e o voto feminino de 1947, Constituição de 1949, golpe de 1955, exílio, retorno de 1973 e as muitas vertentes do Partido Justicialista.',
  },
  {
    slug: 'desenvolvimentismo',
    title: 'Desenvolvimentismo',
    summary:
      'Prebisch e a CEPAL, substituição de importações, Vargas, Plano de Metas e Brasília, Celso Furtado e a Sudene, milagre econômico, crise da dívida e novo desenvolvimentismo.',
  },
  {
    slug: 'positivismo',
    title: 'Positivismo',
    summary:
      'Comte e a lei dos três estados, sociologia, Igreja Positivista do Brasil, Benjamin Constant, Ordem e Progresso, castilhismo gaúcho, Durkheim e Círculo de Viena.',
  },
  {
    slug: 'integralismo-brasileiro',
    title: 'Integralismo brasileiro',
    summary:
      'Plínio Salgado, Manifesto de Outubro de 1932, camisas verdes, Batalha da Praça da Sé, Intentona e anticomunismo, Estado Novo, levante de 1938, PRP e o debate sobre fascismo.',
  },
  {
    slug: 'sionismo',
    title: 'Sionismo',
    summary:
      'Antissemitismo e pogroms, Herzl e o Congresso de Basileia de 1897, Declaração Balfour, Mandato Britânico, Holocausto, partilha da ONU de 1947, independência de Israel, Nakba e o debate sobre colonialismo.',
  },
  {
    slug: 'kemalismo',
    title: 'Kemalismo',
    summary:
      'Fim do Império Otomano, Movimento Nacional de 1919, república de 1923, abolição do califado, seis flechas, alfabeto latino, voto feminino, golpes militares e erosão sob o AKP.',
  },
  {
    slug: 'titoismo',
    title: 'Titoísmo',
    summary:
      'Partisans, ruptura Tito–Stalin de 1948, autogestão operária, socialismo de mercado, Movimento dos Não Alinhados, Constituição de 1974, morte de Tito e guerras dos anos 1990.',
  },
  {
    slug: 'apartheid',
    title: 'Apartheid',
    summary:
      'Lei das Terras de 1913, eleição de 1948, registro populacional, bantustões, Carta da Liberdade, Sharpeville, Mandela e Rivonia, Soweto, sanções, discurso de De Klerk em 1990 e eleições de 1994.',
  },
  {
    slug: 'direitos-civis',
    title: 'Direitos civis',
    summary:
      'Locke e o contrato social, Marshall e a cidadania, emendas da Reconstrução, Jim Crow, Brown v. Board, Montgomery, Lei dos Direitos Civis de 1964, Pacto de 1966, Lei Afonso Arinos e Constituição de 1988.',
  },
  {
    slug: 'movimento-zapatista',
    title: 'Movimento zapatista',
    summary:
      'Emiliano Zapata e o Plano de Ayala, levante de 1º de janeiro de 1994, NAFTA, Subcomandante Marcos, Acordos de San Andrés, caracóis e Juntas de Bom Governo e o altermundialismo.',
  },
  {
    slug: 'corporativismo',
    title: 'Corporativismo',
    summary:
      'Rerum Novarum, União de Friburgo, Carta del Lavoro de 1927, Salazar, Vargas e a CLT de 1943, unicidade sindical, Justiça do Trabalho, Schmitter e o neocorporativismo europeu.',
  },
  {
    slug: 'progressismo',
    title: 'Progressismo',
    summary:
      'Condorcet e o progresso, Era Progressiva, Theodore Roosevelt e Wilson, sufrágio feminino, New Deal, Nova Esquerda, progressismo fiscal e cultural e a crítica conservadora.',
  },
  {
    slug: 'populismo-de-esquerda',
    title: 'Populismo de esquerda',
    summary:
      'Partido do Povo americano, Laclau e Mouffe, Chávez e o socialismo do século XXI, Evo Morales, Podemos e Syriza, crise de 2008 e o debate sobre populismo e democracia.',
  },
  {
    slug: 'populismo-de-direita',
    title: 'Populismo de direita',
    summary:
      'Definição de Mudde, nativismo e autoritarismo, partidos europeus desde os anos 1990, imigração e euroceticismo, Trump, Bolsonaro e o debate sobre retrocesso democrático.',
  },
  {
    slug: 'socialismo-utopico',
    title: 'Socialismo utópico',
    summary:
      'Saint-Simon e a sociedade industrial, falanstérios de Fourier, New Lanark e New Harmony de Owen, Rochdale e o cooperativismo, Falanstério do Saí e a distinção de Engels entre socialismo utópico e científico.',
  },
  {
    slug: 'luxemburguismo',
    title: 'Luxemburguismo',
    summary:
      'Reforma ou revolução contra Bernstein, greve de massas de 1905, Acumulação do capital, oposição à guerra, Liga Espartaquista, Revolução Alemã de 1918-1919, crítica a Lênin e assassinato em 1919.',
  },
  {
    slug: 'sindicalismo-revolucionario',
    title: 'Sindicalismo revolucionário',
    summary:
      'Primeira Internacional, Bolsas do Trabalho e Pelloutier, CGT e Carta de Amiens de 1906, ação direta e greve geral, Sorel, IWW, Confederação Operária Brasileira e greve geral de 1917.',
  },
  {
    slug: 'neoconservadorismo',
    title: 'Neoconservadorismo',
    summary:
      'Ex-esquerdistas de Nova York, Irving Kristol e The Public Interest, crítica à Grande Sociedade, Kirkpatrick e Reagan, fim da Guerra Fria, 11 de setembro, Guerra do Iraque e o debate sobre intervencionismo.',
  },
  {
    slug: 'falangismo',
    title: 'Falangismo',
    summary:
      'José Antonio Primo de Rivera, Falange e JONS, Guerra Civil Espanhola, unificação de 1937, FET y de las JONS, sindicatos verticais, Divisão Azul, tecnocratas e o fim do Movimento Nacional.',
  },
  {
    slug: 'juche',
    title: 'Juche',
    summary:
      'Divisão da Coreia, Guerra da Coreia, discurso de 1955, autossuficiência e independência entre Moscou e Pequim, Constituição de 1972, culto à personalidade, fome dos anos 1990, Songun e armas nucleares.',
  },
  {
    slug: 'guerra-civil-americana',
    title: 'Guerra Civil Americana',
    summary:
      'Escravidão e expansão para o Oeste, eleição de Lincoln, secessão, Forte Sumter, Proclamação de Emancipação, Gettysburg, Appomattox, 13ª Emenda, Reconstrução, Causa Perdida e confederados no Brasil.',
  },
  {
    slug: 'bonapartismo',
    title: 'Bonapartismo',
    summary:
      'Napoleão, 18 Brumário, plebiscitos e Código Civil, Waterloo, Luís Napoleão e o golpe de 1851, Segundo Império, Sedan, O 18 de Brumário de Marx, cesarismo de Gramsci e bonapartismo em Trotsky.',
  },
  {
    slug: 'militarismo',
    title: 'Militarismo',
    summary:
      'Prússia e prussianismo, Bismarck e o Império Alemão, corrida armamentista e Primeira Guerra, Japão imperial, complexo industrial-militar, Questão Militar, tenentismo, golpe de 1964 e controle civil das Forças Armadas.',
  },
  {
    slug: 'comunismo-de-conselhos',
    title: 'Comunismo de conselhos',
    summary:
      'Conselhos de 1918, KAPD, Pannekoek e Gorter, Esquerdismo de Lênin, Kronstadt, capitalismo de Estado, Paul Mattick e o ressurgimento conselhista dos anos 1960.',
  },
  {
    slug: 'anarcocomunismo',
    title: 'Anarcocomunismo',
    summary:
      'De cada qual segundo sua capacidade, a cada qual segundo suas necessidades, Kropotkin e A conquista do pão, ajuda mútua, Malatesta, Makhnovtchina, Plataforma, Revolução Espanhola e Colônia Cecília.',
  },
  {
    slug: 'anarcocapitalismo',
    title: 'Anarcocapitalismo',
    summary:
      'Molinari e a produção da segurança, Escola Austríaca, Mises e o cálculo econômico, Rothbard e o princípio da não agressão, David Friedman, Nozick, Hoppe e o debate sobre ser ou não anarquismo.',
  },
  {
    slug: 'pan-islamismo',
    title: 'Pan-islamismo',
    summary:
      'Al-Afghani e Abduh, Abdul Hamid II e o califado, movimento Khilafat, abolição do califado em 1924, Paquistão, Organização para a Cooperação Islâmica, rivalidade com o pan-arabismo e islamismo político.',
  },
  {
    slug: 'internacionalismo',
    title: 'Internacionalismo',
    summary:
      'Kant e a paz perpétua, Manifesto Comunista, Primeira, Segunda e Terceira Internacionais, colapso de 1914, Wilson e a Liga das Nações, Internacional Comunista, ONU, não alinhamento e Intentona de 1935.',
  },
  {
    slug: 'georgismo',
    title: 'Georgismo',
    summary:
      'Henry George e Progresso e pobreza, renda da terra em Ricardo, imposto único, campanha de Nova York de 1886, Sun Yat-sen, Tolstói, imposto sobre o valor da terra, especulação urbana e o IPTU progressivo.',
  },
  {
    slug: 'distributismo',
    title: 'Distributismo',
    summary:
      'Rerum Novarum e Quadragesimo Anno, subsidiariedade, Chesterton e Belloc, O Estado servil, Liga Distributista, cooperativas de Mondragón, Schumacher e o debate sobre terceira via.',
  },
  {
    slug: 'comunitarismo',
    title: 'Comunitarismo',
    summary:
      'Aristóteles e Hegel, Uma teoria da justiça de Rawls, MacIntyre, Sandel e o eu desvinculado, Taylor, Walzer, Etzioni e o comunitarismo responsivo, terceira via e críticas de relativismo.',
  },
  {
    slug: 'tradicionalismo',
    title: 'Tradicionalismo',
    summary:
      'Burke e Maistre diante da Revolução Francesa, ultramontanismo, carlismo, integralismo lusitano, Action Française, Escola Tradicionalista de Guénon, TFP de Plinio Corrêa de Oliveira e tradicionalismo católico.',
  },
  {
    slug: 'paleoconservadorismo',
    title: 'Paleoconservadorismo',
    summary:
      'Velha Direita contra o New Deal, America First de 1940, cisão com os neoconservadores, Kirk, Buchanan e Francis, aliança paleolibertária, imigração, protecionismo, localismo e trumpismo.',
  },
  {
    slug: 'objetivismo',
    title: 'Objetivismo',
    summary:
      'Ayn Rand e a fuga da União Soviética, A nascente e o romance da greve dos empreendedores, realidade objetiva, egoísmo racional, capitalismo laissez-faire, o círculo de Rand, Greenspan, libertários e críticas filosóficas.',
  },
  {
    slug: 'mutualismo-movimento',
    title: 'Mutualismo (movimento)',
    summary:
      'Sociedades de socorro mútuo, Proudhon e o mutualismo econômico, Banco do Povo, Primeira Internacional, cooperativismo, sociedades de imigrantes e de trabalhadores negros no Brasil e a previdência pública.',
  },
  {
    slug: 'carlismo',
    title: 'Carlismo',
    summary:
      'Pragmática Sanção e sucessão de Isabel II, Carlos V, Deus, Pátria, Foros e Rei, três guerras carlistas, foros bascos e navarros, requetés de 1936, unificação de 1937, Montejurra e o Partido Carlista.',
  },
  {
    slug: 'austrofascismo',
    title: 'Austrofascismo',
    summary:
      'Primeira República austríaca, Heimwehr, suspensão do parlamento em 1933, guerra civil de 1934, Constituição corporativa, Frente Patriótica, assassinato de Dollfuss, Schuschnigg e Anschluss.',
  },
  {
    slug: 'eurasianismo',
    title: 'Eurasianismo',
    summary:
      'Emigração russa, Trubetskoy e Savitsky, Êxodo para o Oriente de 1921, herança mongol, Gumilyov, neoeurasianismo de Dugin, multipolaridade, União Econômica Eurasiática e críticas ao imperialismo.',
  },
  {
    slug: 'nacional-bolchevismo',
    title: 'Nacional-bolchevismo',
    summary:
      'Weimar e o Tratado de Versalhes, comunistas de Hamburgo, Niekisch e a revista Resistência, irmãos Strasser, Rapallo e Molotov-Ribbentrop, Thiriart e o nacionalismo europeu, Limonov, Dugin e o Partido Nacional-Bolchevique.',
  },
  {
    slug: 'aceleracionismo',
    title: 'Aceleracionismo',
    summary:
      'Zelazny e o nome, Deleuze e Guattari, desterritorialização, Nick Land e o CCRU, manifesto aceleracionista de 2013, Mark Fisher e o realismo capitalista, pós-trabalho, neorreação e apropriação extremista.',
  },
  {
    slug: 'anarcoprimitivismo',
    title: 'Anarcoprimitivismo',
    summary:
      'Revolução Neolítica, domesticação, Sahlins e a sociedade da abundância original, Perlman, Zerzan, a revista Fifth Estate, Kaczynski, crítica de Bookchin, Keeley e a guerra antes da civilização.',
  },
  {
    slug: 'leninismo',
    title: 'Leninismo',
    summary:
      'Que fazer? e o partido de vanguarda, bolcheviques e mencheviques, imperialismo, Teses de Abril, Revolução de Outubro, guerra civil, Terror Vermelho, NEP, Internacional Comunista e o surgimento do marxismo-leninismo.',
  },
  {
    slug: 'trotskismo',
    title: 'Trotskismo',
    summary:
      'Revolução permanente, soviete de 1905, Outubro e o Exército Vermelho, Oposição de Esquerda, exílio, A revolução traída, Estado operário degenerado, Quarta Internacional e Programa de Transição, assassinato em 1940.',
  },
  {
    slug: 'maoismo',
    title: 'Maoísmo',
    summary:
      'Campesinato revolucionário, Longa Marcha, Sobre a contradição, guerra popular, 1949, Grande Salto Adiante, ruptura sino-soviética, Revolução Cultural, PCdoB e Araguaia, Sendero Luminoso e o balanço do legado de Mao.',
  },
  {
    slug: 'tenentismo',
    title: 'Tenentismo',
    summary:
      'Revolta dos 18 do Forte, revolta paulista de 1924, Coluna Prestes, críticas às oligarquias, Revolução de 1930, interventores, Clube 3 de Outubro, Revolução Constitucionalista e o debate sobre 1964.',
  },
  {
    slug: 'holocausto',
    title: 'Holocausto',
    summary:
      'Antissemitismo völkisch, ascensão de Hitler, Leis de Nuremberg, Noite dos Cristais, fuzilamentos no Leste, Conferência de Wannsee, campos de extermínio, libertação de Auschwitz, Nuremberg e a Convenção sobre Genocídio.',
  },
  {
    slug: 'pan-africanismo',
    title: 'Pan-africanismo',
    summary:
      'Henry Sylvester Williams e Du Bois, congressos pan-africanos, Marcus Garvey, negritude, Congresso de Manchester de 1945, Nkrumah e Gana, Organização da Unidade Africana, Cabral, Fanon e o pensamento negro brasileiro.',
  },
  {
    slug: 'revolucao-de-1930',
    title: 'Revolução de 1930',
    summary:
      'Crise de 1929 e do café, ruptura do pacto entre São Paulo e Minas, Aliança Liberal, eleição de Júlio Prestes, assassinato de João Pessoa, levante de 3 de outubro, deposição de Washington Luís e Governo Provisório.',
  },
  {
    slug: 'guerra-do-vietna',
    title: 'Guerra do Vietnã',
    summary:
      'Viet Minh e Primeira Guerra da Indochina, partição de 1954, Frente de Libertação Nacional, Golfo de Tonkin, bombardeios, Ofensiva do Tet, movimento antiguerra, Acordos de Paris, queda de Saigon e Síndrome do Vietnã.',
  },
  {
    slug: 'guerra-da-coreia',
    title: 'Guerra da Coreia',
    summary:
      'Ocupação japonesa, divisão no paralelo 38, invasão de 1950, Conselho de Segurança da ONU, Incheon, entrada da China, demissão de MacArthur, armistício de 1953, Zona Desmilitarizada e as duas Coreias.',
  },
  {
    slug: 'revolucao-iraniana',
    title: 'Revolução Iraniana',
    summary:
      'Golpe de 1953, xá Pahlavi e Revolução Branca, SAVAK, Khomeini e o governo do jurista, greves de 1978, queda do xá, referendo de 1979, crise dos reféns, guerra com o Iraque e protestos recentes.',
  },
  {
    slug: 'revolucao-constitucionalista-de-1932',
    title: 'Revolução Constitucionalista de 1932',
    summary:
      'Interventor tenentista em São Paulo, Frente Única Paulista, MMDC, 9 de julho, 87 dias de combate, Ouro para o bem de São Paulo, acusação de separatismo, derrota militar e Constituição de 1934.',
  },
  {
    slug: 'nova-esquerda',
    title: 'Nova Esquerda',
    summary:
      'Revolução Húngara de 1956, New Left Review, Port Huron, movimento estudantil, Marcuse, protestos contra a Guerra do Vietnã, maio de 1968, Primavera de Praga, 1968 no Brasil e o legado dos novos movimentos sociais.',
  },
  {
    slug: 'escola-austriaca',
    title: 'Escola Austríaca',
    summary:
      'Menger e a revolução marginalista, disputa do método, Böhm-Bawerk, cálculo econômico socialista, Hayek contra Keynes, O caminho da servidão, Sociedade Mont Pèlerin, Nobel de 1974 e críticas de falseabilidade.',
  },
  {
    slug: 'guerra-civil-espanhola',
    title: 'Guerra Civil Espanhola',
    summary:
      'Segunda República, Frente Popular, golpe de 17 de julho de 1936, revolução anarquista, intervenção nazista e fascista, Brigadas Internacionais, Guernica, conflitos de 1937, queda de Barcelona e Madri, exílio e repressão.',
  },
  {
    slug: 'diretas-ja',
    title: 'Diretas Já',
    summary:
      'Abertura política, crise econômica, Teotônio Vilela, emenda Dante de Oliveira, comícios da Sé, da Candelária e do Anhangabaú, votação de 25 de abril de 1984, Colégio Eleitoral, Tancredo Neves e José Sarney.',
  },
  {
    slug: 'dissolucao-da-uniao-sovietica',
    title: 'Dissolução da União Soviética',
    summary:
      'Estagnação, perestroika e glasnost, Chernobyl, retirada do Afeganistão, revoluções de 1989, queda do Muro de Berlim, independências bálticas, golpe de agosto de 1991, acordos de Belaveja e renúncia de Gorbatchov.',
  },
  {
    slug: 'estado-novo',
    title: 'Estado Novo',
    summary:
      'Plano Cohen, golpe de 10 de novembro de 1937, Constituição Polaca, fim dos partidos e do integralismo, DIP e censura, salário mínimo e CLT, CSN e Vale, entrada na guerra, FEB e queda de Vargas.',
  },
  {
    slug: 'plano-real',
    title: 'Plano Real',
    summary:
      'Hiperinflação, planos Cruzado, Bresser, Verão e Collor, impeachment e governo Itamar, equipe econômica, URV, lançamento do real em julho de 1994, âncora cambial, crises de 1998 e 1999, metas de inflação e responsabilidade fiscal.',
  },
  {
    slug: 'lei-da-anistia',
    title: 'Lei da Anistia',
    summary:
      'Campanha pela anistia ampla, geral e irrestrita, lei de agosto de 1979, volta dos exilados, crimes conexos, atentados da extrema-direita e Riocentro, decisão do STF de 2010, Corte Interamericana e Comissão Nacional da Verdade.',
  },
  {
    slug: 'golpe-no-chile-1973',
    title: 'Golpe no Chile de 1973',
    summary:
      'Eleição de Allende em 1970, Unidade Popular, nacionalização do cobre, crise econômica e polarização, intervenção dos Estados Unidos, bombardeio do La Moneda, morte de Allende, ditadura de Pinochet, Chicago Boys e plebiscito de 1988.',
  },
  {
    slug: 'primavera-de-praga',
    title: 'Primavera de Praga',
    summary:
      'Golpe comunista de 1948, Dubček, Programa de Ação, fim da censura, Manifesto das Duas Mil Palavras, invasão do Pacto de Varsóvia, Doutrina Brejnev, Jan Palach, normalização de Husák e herança em 1989.',
  },
  {
    slug: 'revolucao-hungara-de-1956',
    title: 'Revolução Húngara de 1956',
    summary:
      'Rákosi e o stalinismo húngaro, discurso secreto de Khruschov, outubro polonês, manifestação de 23 de outubro, conselhos operários, Imre Nagy, saída do Pacto de Varsóvia, invasão de 4 de novembro, Kádár e exílio.',
  },
  {
    slug: 'bretton-woods',
    title: 'Bretton Woods',
    summary:
      'Conferência de julho de 1944, Keynes e White, FMI e Banco Mundial, câmbio fixo e conversibilidade do dólar em ouro, controle de capitais, GATT, dilema de Triffin, fim do padrão em 1971 e câmbio flutuante.',
  },
  {
    slug: 'plano-marshall',
    title: 'Plano Marshall',
    summary:
      'Devastação de 1945, discurso de Harvard, Doutrina Truman, Programa de Recuperação Europeia, recusa soviética, OECE, beneficiários, missões de produtividade, integração europeia e debate sobre a eficácia.',
  },
  {
    slug: 'guerra-civil-chinesa',
    title: 'Guerra Civil Chinesa',
    summary:
      'Revolução de 1911, Primeira Frente Unida, massacre de Xangai e golpe de Wuhan, levante de Nanchang, Longa Marcha, guerra contra o Japão, retomada em 1946, campanhas decisivas, 1º de outubro de 1949 e Taiwan.',
  },
  {
    slug: 'constituinte-de-1987',
    title: 'Assembleia Nacional Constituinte de 1987',
    summary:
      'Emenda de 1985, Congresso Constituinte, 559 constituintes e 26 mulheres, subcomissões e emendas populares, Carta das Mulheres, discurso de Ailton Krenak, Centrão, mandato de Sarney e promulgação em 5 de outubro de 1988.',
  },
  {
    slug: 'republica-de-weimar',
    title: 'República de Weimar',
    summary:
      'Revolução de novembro, Constituição de 1919, Versalhes e mito da facada nas costas, golpe de Kapp, hiperinflação de 1923, anos dourados, cultura de Weimar, Grande Depressão, artigo 48 e ascensão nazista.',
  },
  {
    slug: 'partido-comunista-brasileiro',
    title: 'Partido Comunista Brasileiro',
    summary:
      'Fundação em 1922, Astrogildo Pereira, Internacional Comunista, Prestes e a Intentona de 1935, legalidade de 1945 a 1947, Declaração de Março de 1958, cisão de 1962, ditadura e luta armada, Marighella e a convenção de 1992.',
  },
  {
    slug: 'nao-alinhados',
    title: 'Movimento dos Países Não Alinhados',
    summary:
      'Índia e Iugoslávia na ONU em 1950, Conferência de Bandung, Declaração de Brijuni, cúpula de Belgrado de 1961, Nehru, Nasser, Tito, Sukarno e Nkrumah, Grupo dos 77, nova ordem econômica, Havana 1979 e o pós-1991.',
  },
  {
    slug: 'imperio-otomano',
    title: 'Império Otomano',
    summary:
      'Osmã I, conquista de Constantinopla, Solimão, sistema de millets, janízaros, debate sobre o declínio, Tanzimat, Jovens Turcos, Primeira Guerra Mundial, genocídio armênio, partilha do Oriente Médio e abolição da monarquia.',
  },
  {
    slug: 'ai-5',
    title: 'Ato Institucional nº 5',
    summary:
      'Protestos de 1968, Passeata dos Cem Mil, greves de Contagem e Osasco, discurso de Márcio Moreira Alves, decreto de 13 de dezembro, fechamento do Congresso, censura, suspensão do habeas corpus, anos de chumbo, DOI-CODI e revogação.',
  },
  {
    slug: 'guerra-do-iraque',
    title: 'Guerra do Iraque',
    summary:
      'Saddam Hussein, 11 de setembro e Guerra ao Terror, armas de destruição em massa, invasão de 20 de março de 2003, ocupação, insurgência, guerra sectária, Abu Ghraib, captura e execução de Saddam, retirada de 2011 e Estado Islâmico.',
  },
  {
    slug: 'estado-de-direito',
    title: 'Estado de direito',
    summary:
      'Contenção do poder absoluto, Magna Carta, Locke e Montesquieu, separação de poderes, Dicey e o rule of law, Rechtsstaat, concepções formal e material, Raz e O’Donnell, legalismo autoritário e o caso brasileiro.',
  },
  {
    slug: 'sociedade-das-nacoes',
    title: 'Sociedade das Nações',
    summary:
      'Quatorze Pontos de Wilson, Pacto de 1919, segurança coletiva, ausência dos Estados Unidos, mandatos, sucessos dos anos 1920, Manchúria, Etiópia, Guerra do Chaco, saída do Brasil em 1926 e herança para a ONU.',
  },
  {
    slug: 'otan',
    title: 'OTAN',
    summary:
      'Tratado de Washington de 1949, artigo 5º, Guerra da Coreia e estrutura militar, saída da França do comando integrado em 1966, Pacto de Varsóvia, fim da Guerra Fria, expansão para o leste, Kosovo, Afeganistão e Ucrânia.',
  },
  {
    slug: 'oea',
    title: 'Organização dos Estados Americanos',
    summary:
      'Pan-americanismo, Conferência de Bogotá de 1948, Carta da OEA, Tratado do Rio, suspensão de Cuba em 1962, Sistema Interamericano de Direitos Humanos, Carta Democrática de 2001, Honduras 2009, Bolívia 2019 e saída da Nicarágua.',
  },
  {
    slug: 'sociedade-fabiana',
    title: 'Sociedade Fabiana',
    summary:
      'Fundação em 1884, Fábio Cunctator, gradualismo e permeação, Ensaios fabianos, Webb e Shaw, London School of Economics, Comitê de Representação Trabalhista, cláusula IV, Beveridge, governo Attlee, críticas de Trotsky e influência na Índia.',
  },
  {
    slug: 'reforma-protestante',
    title: 'Reforma Protestante',
    summary:
      'Noventa e cinco teses, Lutero, imprensa, Zuínglio e Calvino, anglicanismo, anabatistas, Guerra dos Camponeses, Paz de Augsburgo, Contrarreforma, Concílio de Trento, jesuítas, Guerra dos Trinta Anos, Weber e o protestantismo no Brasil.',
  },
  {
    slug: 'colonizacao-espanhola-da-america',
    title: 'Colonização espanhola da América',
    summary:
      'Colombo, Tordesilhas, conquista do México e do Peru, colapso demográfico, encomienda e Leis Novas, Las Casas e o debate de Valladolid, vice-reinos, prata de Potosí, sociedade de castas, revoltas indígenas e independências.',
  },
  {
    slug: 'internacional-comunista',
    title: 'Internacional Comunista',
    summary:
      'Fundação em 1919, ruptura com a Segunda Internacional, 21 condições, frente única, bolchevização, terceiro período e social-fascismo, Frente Popular, expulsão de Trotsky, Pacto Molotov-Ribbentrop, dissolução em 1943 e o PCB e a Intentona de 1935.',
  },
  {
    slug: 'antissemitismo',
    title: 'Antissemitismo',
    summary:
      'Antijudaísmo cristão, Cruzadas, expulsões, Lutero, criação do termo em 1880, pogroms, caso Dreyfus, Protocolos, antissemitismo nazista e Holocausto, Estado Novo e integralismo no Brasil e definições contemporâneas.',
  },
  {
    slug: 'pandemia-de-covid-19',
    title: 'Pandemia de covid-19',
    summary:
      'Surto em Wuhan, emergência internacional e pandemia, quarentenas, recessão global, vacinas, origem do vírus, fim da emergência em 2023, primeiro caso no Brasil, crise de Manaus, vacinação, CPI da covid e debates sobre a resposta do governo.',
  },
  {
    slug: 'escandalo-do-mensalao',
    title: 'Escândalo do mensalão',
    summary:
      'Entrevista de Roberto Jefferson em 2005, acusações de pagamentos a parlamentares, Marcos Valério, cassação de Jefferson e Dirceu, denúncia de 40 nomes, julgamento da Ação Penal 470 em 2012, mensalão mineiro, teoria do domínio do fato e efeitos políticos.',
  },
  {
    slug: 'partido-comunista-da-china',
    title: 'Partido Comunista da China',
    summary:
      'Fundação em 1921 com apoio da Internacional Comunista, frentes únicas com o Kuomintang, Longa Marcha, vitória em 1949, Grande Salto Adiante, Revolução Cultural, reformas de Deng, Tiananmen, socialismo com características chinesas e Xi Jinping.',
  },
  {
    slug: 'salario-minimo',
    title: 'Salário mínimo',
    summary:
      'Leis da Nova Zelândia e de Victoria, sentença Harvester, Reino Unido em 1909, New Deal, Organização Internacional do Trabalho, Vargas e o decreto de 1940, CLT, Constituição de 1988, política de valorização e o debate entre economistas sobre emprego e pobreza.',
  },
  {
    slug: 'mahatma-gandhi',
    title: 'Mahatma Gandhi',
    summary:
      'Formação em Londres, África do Sul e primeira desobediência civil em 1906, retorno à Índia em 1915, liderança do Congresso, Marcha do Sal, Deixem a Índia, partilha de 1947, assassinato em 1948, satyagraha, swaraj e a influência sobre King e Mandela.',
  },
  {
    slug: 'margaret-thatcher',
    title: 'Margaret Thatcher',
    summary:
      'Origem em Grantham, Finchley, Ministério da Educação, liderança conservadora em 1975, eleição de 1979, monetarismo, privatizações, greve dos mineiros, Guerra das Malvinas, aliança com Reagan, imposto comunitário, queda em 1990 e debates sobre o thatcherismo.',
  },
  {
    slug: 'democracia-direta',
    title: 'Democracia direta',
    summary:
      'Assembleia ateniense, Rousseau e a soberania inalienável, Comuna e conselhos, democracia semidireta suíça, referendo, plebiscito e iniciativa popular, Uruguai e Bolívia, Constituição de 1988, orçamento participativo e a crítica da tirania da maioria.',
  },
  {
    slug: 'nikita-khrushchov',
    title: 'Nikita Khrushchov',
    summary:
      'Origem camponesa e operária, carreira sob Stalin, luta pela sucessão em 1953, Discurso Secreto de 1956, degelo, Hungria, grupo antipartido, Sputnik, coexistência pacífica, ruptura sino-soviética, Muro de Berlim, crise dos mísseis e deposição em 1964.',
  },
  {
    slug: 'ronald-reagan',
    title: 'Ronald Reagan',
    summary:
      'Carreira em Hollywood, discurso de 1964, governo da Califórnia, eleição de 1980, economia pelo lado da oferta, déficits, greve dos controladores, Iniciativa de Defesa Estratégica, Contras e Irã-Contras, cúpulas com Gorbachev e herança no Partido Republicano.',
  },
  {
    slug: 'janio-quadros',
    title: 'Jânio Quadros',
    summary:
      'Ascensão em São Paulo, vassoura e moralismo, eleição de 1960 com apoio da UDN, João Goulart vice, política externa independente, condecoração de Che Guevara, renúncia em 1961, crise da legalidade, parlamentarismo, cassação em 1964 e segunda prefeitura.',
  },
  {
    slug: 'raul-prebisch',
    title: 'Raúl Prebisch',
    summary:
      'Formação em Buenos Aires, Banco Central da Argentina, saída sob pressão de Perón, CEPAL e o estudo de 1949, centro e periferia, termos de troca, substituição de importações, UNCTAD, influência sobre Furtado e o desenvolvimentismo e críticas liberais e dependentistas.',
  },
  {
    slug: 'milton-friedman',
    title: 'Milton Friedman',
    summary:
      'Formação em Chicago, função consumo e renda permanente, Capitalismo e liberdade, história monetária e Grande Depressão, curva de Phillips e estagflação, Nobel de 1976, Chile de Pinochet, Livre para escolher, propostas de imposto de renda negativo e vouchers e críticas keynesianas.',
  },
  {
    slug: 'aquecimento-global',
    title: 'Aquecimento global',
    summary:
      'Efeito estufa, Arrhenius, Callendar, Broecker, relatório Charney, Hansen em 1988, IPCC, Rio 92, Quioto, Acordo de Paris e meta de 1,5 °C, aumento de 1,09 °C, impactos, negacionismo, justiça climática e desmatamento no Brasil.',
  },
  {
    slug: 'eurico-gaspar-dutra',
    title: 'Eurico Gaspar Dutra',
    summary:
      'Carreira militar, Ministério da Guerra em 1936, participação no Estado Novo, Força Expedicionária Brasileira, deposição de Vargas, eleição de 1945, Constituição de 1946, proibição dos jogos de azar, cassação do PCB, rompimento com a União Soviética, Plano SALTE e fundação da Arena.',
  },
  {
    slug: 'norberto-bobbio',
    title: 'Norberto Bobbio',
    summary:
      'Formação em Turim, filiação ao Partido Fascista, Justiça e Liberdade, carta de Siena, Resistência e Partido de Ação, positivismo jurídico, democracia como regras do jogo, socialismo liberal, A era dos direitos, Direita e esquerda, senador vitalício e recepção no Brasil.',
  },
  {
    slug: 'thomas-paine',
    title: 'Thomas Paine',
    summary:
      'Origem em Thetford, chegada à América com carta de Franklin, Senso comum em 1776, A crise americana, Os direitos do homem contra Burke, Convenção Nacional francesa, prisão em Paris, A idade da razão, Justiça agrária e a ideia de renda mínima, volta aos Estados Unidos e herança.',
  },
  {
    slug: 'joseph-schumpeter',
    title: 'Joseph Schumpeter',
    summary:
      'Formação em Viena, Teoria do desenvolvimento econômico, ministro das Finanças da Áustria, falência bancária, Bonn e Harvard, Econometric Society, Ciclos econômicos, Capitalismo, socialismo e democracia, destruição criadora, teoria elitista da democracia e os neoschumpeterianos.',
  },
  {
    slug: 'robert-owen',
    title: 'Robert Owen',
    summary:
      'Origem em Newtown, gerência de fábricas em Manchester, New Lanark, jornada de 10,5 horas, escolas infantis, Uma nova visão da sociedade, adesão ao socialismo em 1817, New Harmony, sindicato nacional, bolsas de trabalho, cooperativismo, espiritualismo e crítica de Marx e Engels.',
  },
  {
    slug: 'charles-fourier',
    title: 'Charles Fourier',
    summary:
      'Origem em Besançon, comércio em Lyon, primeiro livro em 1808, teoria das paixões, falanstérios de 400 famílias, quatro fases da história, crítica do comércio, igualdade de gênero, Index, influência em 1848, falanstério do Saí no Brasil e crítica de Marx e Engels.',
  },
  {
    slug: 'george-washington',
    title: 'George Washington',
    summary:
      'Família de proprietários da Virgínia, Regimento da Virgínia, casamento com Martha Custis, Exército Continental, Vale Forge, Yorktown, renúncia ao comando em 1783, Convenção Constitucional, presidência entre 1789 e 1797, discurso de despedida e escravidão em Mount Vernon.',
  },
  {
    slug: 'partido-da-social-democracia-brasileira',
    title: 'Partido da Social Democracia Brasileira',
    summary:
      'Dissidência do PMDB na Constituinte, Covas, Montoro e Fernando Henrique, social-democracia e parlamentarismo, Plano Real, governos FHC, reeleição, privatizações, polarização com o PT de 2003 a 2016, impeachment de Dilma, governo Temer e declínio eleitoral.',
  },
  {
    slug: 'movimento-democratico-brasileiro',
    title: 'Movimento Democrático Brasileiro',
    summary:
      'Bipartidarismo e criação em 1966, oposição consentida, autênticos, eleições de 1974, Pacote de Abril, refundação como PMDB em 1980, governadores de 1982, Diretas Já, Tancredo e Sarney, Constituinte e Ulysses Guimarães, partido guarda-chuva, governo Temer e volta ao nome MDB.',
  },
  {
    slug: 'congresso-nacional-do-brasil',
    title: 'Congresso Nacional do Brasil',
    summary:
      'Assembleia Geral do Império criada em 1824, Senado vitalício, Poder Moderador, bicameralismo republicano de 1891, fechamentos e dissoluções, AI-2, AI-5 e Pacote de Abril, Constituinte de 1987, Constituição de 1988, impeachments, CPIs, foro privilegiado e prédio de Niemeyer.',
  },
  {
    slug: 'luiz-inacio-lula-da-silva',
    title: 'Luiz Inácio Lula da Silva',
    summary:
      'Infância em Garanhuns e migração para São Paulo, sindicato de São Bernardo, greves de 1978 a 1980, fundação do PT, Diretas Já, Constituinte, derrotas de 1989 a 1998, eleição de 2002, Fome Zero e Bolsa Família, mensalão, Lava Jato, prisão e anulação das condenações e volta ao poder em 2023.',
  },
  {
    slug: 'joao-goulart',
    title: 'João Goulart',
    summary:
      'Origem em São Borja, ligação com Vargas, Ministério do Trabalho e salário mínimo, vice-presidente de JK e Jânio, crise da legalidade, parlamentarismo, plebiscito de 1963, Reformas de Base, Comício da Central, golpe de 1964, exílio, Frente Ampla e suspeitas sobre sua morte.',
  },
  {
    slug: 'fernando-henrique-cardoso',
    title: 'Fernando Henrique Cardoso',
    summary:
      'Origem militar, sociologia na USP, Dependência e desenvolvimento na América Latina, exílio no Chile, aposentadoria compulsória, Cebrap, MDB e Senado, fundação do PSDB, Ministério da Fazenda e Plano Real, eleição de 1994, reeleição, privatizações, Lei de Responsabilidade Fiscal e transição para Lula.',
  },
  {
    slug: 'jose-marti',
    title: 'José Martí',
    summary:
      'Nascimento em Havana, prisão e deportação, estudos na Espanha, exílio no México, na Guatemala e em Nova York, jornalismo e poesia modernista, Nossa América, crítica ao expansionismo americano, Partido Revolucionário Cubano, morte em Dos Ríos e apropriações de sua memória.',
  },
  {
    slug: 'juan-domingo-peron',
    title: 'Juan Domingo Perón',
    summary:
      'Carreira militar, golpe de 1943, Secretaria do Trabalho, 17 de outubro de 1945, eleição de 1946, Eva Perón, justicialismo e terceira posição, voto feminino, reeleição de 1951, conflito com a Igreja, queda em 1955, exílio, proscrição, volta em 1973 e morte em 1974.',
  },
  {
    slug: 'tortura',
    title: 'Tortura',
    summary:
      'Tortura judicial e penas cruéis, Declaração de Direitos inglesa de 1689, crítica iluminista, regimes totalitários e guerras coloniais, Convenção de Genebra, Declaração Universal, Convenção da ONU de 1984, ditadura brasileira e DOI-Codi, Brasil: nunca mais, Comissão Nacional da Verdade e debates contemporâneos.',
  },
  {
    slug: 'partido-comunista-da-uniao-sovietica',
    title: 'Partido Comunista da União Soviética',
    summary:
      'Partido Operário Social-Democrata Russo, bolcheviques e mencheviques, tomada do poder em 1917, Nova Política Econômica, Stalin e o marxismo-leninismo, expurgos, Congresso, Comitê Central e Politburo, Khrushchov, estagnação, Gorbachev, glasnost e perestroika e suspensão em 1991.',
  },
  {
    slug: 'joseph-de-maistre',
    title: 'Joseph de Maistre',
    summary:
      'Origem na Saboia, Senado da Saboia, invasão francesa e exílio, Cartas de um monarquista saboiano, Estudo sobre a soberania, Considerações sobre a França, embaixada em São Petersburgo, Do papa, Noites de São Petersburgo, ultramontanismo e comparação com Burke.',
  },
  {
    slug: 'deodoro-da-fonseca',
    title: 'Deodoro da Fonseca',
    summary:
      'Família militar alagoana, Guerra do Paraguai, Questão Militar e Clube Militar, proclamação da República, Governo Provisório, separação entre Igreja e Estado, Encilhamento, Constituição de 1891, eleição indireta, dissolução do Congresso, Revolta da Armada, renúncia e o debate sobre a participação popular.',
  },
  {
    slug: 'dilma-rousseff',
    title: 'Dilma Rousseff',
    summary:
      'Juventude em Belo Horizonte, organizações armadas, prisão e tortura, carreira técnica no Rio Grande do Sul, Ministério de Minas e Energia, Casa Civil, eleição de 2010, Comissão Nacional da Verdade, jornadas de junho, reeleição de 2014, crise econômica, impeachment e presidência do Novo Banco de Desenvolvimento.',
  },
  {
    slug: 'evo-morales',
    title: 'Evo Morales',
    summary:
      'Infância aimará em Orinoca, migração para o Chapare, sindicato cocalero, Movimento ao Socialismo, guerra do gás, eleição de 2005, nacionalização dos hidrocarbonetos, Constituição plurinacional, referendos, redução da pobreza, eleição de 2019, renúncia, exílio e ruptura com Luis Arce.',
  },
  {
    slug: 'greve',
    title: 'Greve',
    summary:
      'Secessão da plebe romana, greves na Revolução Industrial, Marx contra Proudhon, legalização, greve geral e sindicalismo revolucionário, Flint e a onda de 1937, Gdańsk, greve geral de 1917, Estado Novo e ditadura, greves do ABC, Constituição de 1988, lei 7.783 e serviços essenciais.',
  },
  {
    slug: 'jean-jaures',
    title: 'Jean Jaurès',
    summary:
      'Formação na Escola Normal Superior, deputado republicano, greve de Carmaux e adesão ao socialismo, caso Dreyfus, debate com Jules Guesde, L’Humanité, unificação socialista de 1905, História socialista da Revolução Francesa, pacifismo na Segunda Internacional, assassinato e Panteão.',
  },
  {
    slug: 'henri-de-saint-simon',
    title: 'Henri de Saint-Simon',
    summary:
      'Origem aristocrática, guerra de independência americana, renúncia ao título e especulação na Revolução, Cartas de um habitante de Genebra, A Indústria, parceria com Auguste Comte, parábola dos ociosos, Novo Cristianismo, discípulos sansimonistas, ferrovias e bancos, e o debate sobre socialismo utópico e tecnocracia.',
  },
  {
    slug: 'paul-von-hindenburg',
    title: 'Paul von Hindenburg',
    summary:
      'Origem junker em Posen, guerras da unificação alemã, Tannenberg, Alto Comando com Ludendorff, guerra submarina, derrota de 1918, lenda da punhalada pelas costas, eleição de 1925, gabinetes presidenciais, reeleição de 1932 contra Hitler, nomeação de Hitler e morte em 1934.',
  },
  {
    slug: 'ferdinand-lassalle',
    title: 'Ferdinand Lassalle',
    summary:
      'Família judaica de Breslau, hegelianismo, caso Hatzfeldt, revolução de 1848, amizade e rivalidade com Marx, Heráclito e O sistema dos direitos adquiridos, A essência da Constituição, ADAV, lei de bronze dos salários, cooperativas estatais, conversas com Bismarck, duelo e morte, e a fusão de Gotha.',
  },
  {
    slug: 'juscelino-kubitschek',
    title: 'Juscelino Kubitschek',
    summary:
      'Infância em Diamantina, medicina, prefeitura de Belo Horizonte e Pampulha, governo de Minas e Cemig, eleição de 1955 e golpe preventivo de Lott, Plano de Metas, indústria automobilística, Brasília, Sudene, Operação Pan-Americana, ruptura com o FMI, cassação, Frente Ampla e morte em 1976.',
  },
  {
    slug: 'fernando-collor',
    title: 'Fernando Collor',
    summary:
      'Família política alagoana, prefeitura de Maceió pela Arena, governo de Alagoas, eleição de 1989 contra Lula, Plano Collor e bloqueio da poupança, abertura comercial, privatizações, Mercosul, denúncias de Pedro Collor e PC Farias, caras-pintadas, impeachment e renúncia, mandato de senador e condenação de 2023.',
  },
  {
    slug: 'chico-mendes',
    title: 'Chico Mendes',
    summary:
      'Infância no seringal, alfabetização tardia, sindicatos de Brasiléia e Xapuri, empates, política da ditadura para a Amazônia, fundação do PT, Conselho Nacional dos Seringueiros, Aliança dos Povos da Floresta, prêmio Global 500, reservas extrativistas, assassinato e legado internacional.',
  },
  {
    slug: 'abdias-do-nascimento',
    title: 'Abdias do Nascimento',
    summary:
      'Infância em Franca, Frente Negra Brasileira, passagem e ruptura com o integralismo, prisão e Teatro do Sentenciado, Teatro Experimental do Negro, jornal Quilombo, Museu de Arte Negra, exílio nos Estados Unidos e na Nigéria, O genocídio do negro brasileiro, O quilombismo, MNU, PDT, mandatos de deputado e senador e Ipeafro.',
  },
  {
    slug: 'daniel-ortega',
    title: 'Daniel Ortega',
    summary:
      'Juventude em Manágua, Frente Sandinista, prisão e libertação, insurreição de 1979, junta de governo, guerra dos Contras, eleição de 1984, derrota para Violeta Chamorro, acusação de Zoilamérica, pacto com Arnoldo Alemán, volta ao poder em 2007, reeleição indefinida, protestos de 2018, prisões de 2021 e sanções.',
  },
  {
    slug: 'noam-chomsky',
    title: 'Noam Chomsky',
    summary:
      'Família judaica na Filadélfia, Universidade da Pensilvânia e Zellig Harris, MIT, Estruturas sintáticas, crítica a Skinner, gramática universal, oposição à Guerra do Vietnã, A responsabilidade dos intelectuais, modelo de propaganda, controvérsias sobre o Camboja e o caso Faurisson, Fórum Social Mundial e relação com o Brasil.',
  },
  {
    slug: 'oswald-mosley',
    title: 'Oswald Mosley',
    summary:
      'Família de baronetes, Primeira Guerra Mundial, deputado conservador, independente e trabalhista, memorando de 1930, Partido Novo, União Britânica de Fascistas, camisas negras, comício de Olympia, batalha de Cable Street, lei de ordem pública de 1936, casamento com Diana Mitford, internação em 1940, Movimento da União e exílio.',
  },
  {
    slug: 'papa-francisco',
    title: 'Papa Francisco',
    summary:
      'Família de imigrantes italianos, Companhia de Jesus, provincial durante a ditadura argentina, arcebispo de Buenos Aires, cardeal, eleição de 2013, Evangelii gaudium, Laudato si’, Amoris laetitia, Fratelli tutti, sínodo da Amazônia, abusos sexuais, acordo com a China, bênçãos a casais do mesmo sexo e morte em 2025.',
  },
  {
    slug: 'bernie-sanders',
    title: 'Bernie Sanders',
    summary:
      'Infância no Brooklyn, militância estudantil pelos direitos civis, Partido da União pela Liberdade, prefeitura de Burlington, Câmara e Caucus Progressista, Senado, campanhas de 2016 e 2020, saúde universal e salário mínimo, e o debate entre socialismo democrático e social-democracia.',
  },
  {
    slug: 'jeremy-corbyn',
    title: 'Jeremy Corbyn',
    summary:
      'Infância em Wiltshire, sindicalismo e conselho de Haringey, deputado por Islington North, oposição à Guerra do Iraque, eleição para líder em 2015, desafio de 2016, eleições de 2017 e 2019, renacionalizações, Brexit, acusações de antissemitismo, suspensão e reeleição como independente.',
  },
  {
    slug: 'carlos-andres-perez',
    title: 'Carlos Andrés Pérez',
    summary:
      'Origem em Rubio, Ação Democrática e Rómulo Betancourt, ministério do Interior, primeiro mandato e nacionalizações, Grande Venezuela, segundo mandato, ajuste do FMI, Caracazo, golpes de 1992, destituição em 1993, exílio, morte em Miami e a ascensão de Hugo Chávez.',
  },
  {
    slug: 'zumbi-dos-palmares',
    title: 'Zumbi dos Palmares',
    summary:
      'Palmares na serra da Barriga, Ganga Zumba e o acordo de 1678, liderança de Zumbi, expedições de Domingos Jorge Velho, queda de 1694, morte em 1695, lacunas das fontes, Grupo Palmares, Movimento Negro Unificado, 20 de novembro e feriado nacional.',
  },
  {
    slug: 'divorcio',
    title: 'Divórcio',
    summary:
      'Origem latina, casamento como sacramento, Reforma Protestante, Revolução Francesa, casamento civil, desquite, emenda de 1977 e Lei do Divórcio, Constituição de 1988, divórcio em cartório, emenda de 2010, Portugal, Itália, Espanha, Irlanda, Malta, divórcio sem culpa e o período de reflexão na China.',
  },
  {
    slug: 'jose-ortega-y-gasset',
    title: 'José Ortega y Gasset',
    summary:
      'Família de jornalistas em Madri, estudos na Alemanha, cátedra de metafísica, Meditações do Quixote, Liga de Educação Política, El Sol, Espanha invertebrada, Revista de Occidente, A rebelião das massas, Agrupamento ao Serviço da República, deputado constituinte, exílio, Instituto de Humanidades e morte em 1955.',
  },
  {
    slug: 'louis-blanc',
    title: 'Louis Blanc',
    summary:
      'Nascimento em Madri, ruína familiar em 1830, A organização do trabalho, História de dez anos, jornal A Reforma, governo provisório de 1848, Comissão do Luxemburgo, oficinas nacionais, jornadas de junho, exílio na Inglaterra, História da Revolução Francesa, deputado em 1871 e anistia da Comuna.',
  },
  {
    slug: 'internacional-socialista',
    title: 'Internacional Socialista',
    summary:
      'Antecedentes na Segunda Internacional e na Internacional Operária e Socialista, fundação em 1951, Declaração de Frankfurt, Guerra Fria, presidência de Willy Brandt, apoio às transições de Portugal e Espanha, sandinistas, América Latina, expulsões de 2011, Aliança Progressista e debates sobre sua coerência.',
  },
  {
    slug: 'salvador-allende',
    title: 'Salvador Allende',
    summary:
      'Família de Valparaíso, medicina, fundação do Partido Socialista, ministério da Saúde, Senado, quatro candidaturas, eleição de 1970, Unidade Popular, nacionalização do cobre, reforma agrária, crise econômica, oposição dos Estados Unidos, greves, golpe de 1973 e a perícia de 2011.',
  },
  {
    slug: 'che-guevara',
    title: 'Che Guevara',
    summary:
      'Infância em Rosário e Córdoba, medicina, viagens pela América Latina, Guatemala, encontro com os Castro, Granma e Sierra Maestra, Santa Clara, La Cabaña, reforma agrária, Banco Nacional e Ministério da Indústria, homem novo, Congo, Bolívia, execução em La Higuera e o mito.',
  },
  {
    slug: 'fidel-castro',
    title: 'Fidel Castro',
    summary:
      'Infância em Birán, direito em Havana, assalto ao Moncada, A história me absolverá, exílio no México, Granma, Sierra Maestra, queda de Batista, reforma agrária, Baía dos Porcos, Crise dos Mísseis, Partido Comunista, Angola, Mariel, Período Especial, transição para Raúl e morte em 2016.',
  },
  {
    slug: 'augusto-pinochet',
    title: 'Augusto Pinochet',
    summary:
      'Carreira militar, nomeação por Allende, golpe de 11 de setembro, junta militar, DINA e repressão, assassinato de Letelier, Chicago Boys, Constituição de 1980, crise de 1982, atentado de 1986, plebiscito de 1988, transição, prisão em Londres, contas secretas e o legado controverso.',
  },
  {
    slug: 'carlos-lacerda',
    title: 'Carlos Lacerda',
    summary:
      'Família política do Rio, juventude comunista, leitura do manifesto da ANL, ruptura em 1939, Tribuna da Imprensa, UDN, campanha contra Vargas, atentado da Rua Tonelero, crise de 1955, governo da Guanabara, apoio ao golpe de 1964, Frente Ampla, cassação em 1968 e morte em 1977.',
  },
  {
    slug: 'nelson-mandela',
    title: 'Nelson Mandela',
    summary:
      'Infância em Mvezo e Qunu, Fort Hare e Joanesburgo, Liga Jovem do CNA, Campanha de Desafio, Carta da Liberdade, julgamento por traição, Sharpeville, Umkhonto we Sizwe, prisão de 1962, julgamento de Rivonia, Robben Island, libertação em 1990, Nobel, presidência, Comissão da Verdade e Reconciliação e controvérsias.',
  },
  {
    slug: 'martin-luther-king-jr',
    title: 'Martin Luther King Jr.',
    summary:
      'Infância em Atlanta, formação teológica, boicote de Montgomery, Conferência da Liderança Cristã do Sul, Birmingham e a Carta da prisão, Marcha sobre Washington, Nobel, leis de direitos civis e de voto, Selma, Chicago, oposição à Guerra do Vietnã, Campanha dos Pobres, vigilância do FBI e assassinato.',
  },
  {
    slug: 'willy-brandt',
    title: 'Willy Brandt',
    summary:
      'Nascimento em Lübeck como Herbert Frahm, militância socialista, exílio na Noruega e na Suécia, retorno, prefeitura de Berlim e o Muro, grande coalizão, chancelaria, Ostpolitik, genuflexão de Varsóvia, Nobel, reformas internas, caso Guillaume, Internacional Socialista e Comissão Norte-Sul.',
  },
  {
    slug: 'olof-palme',
    title: 'Olof Palme',
    summary:
      'Família aristocrática em Estocolmo, estudos nos Estados Unidos, juventude social-democrata, assessor de Tage Erlander, primeiro-ministro em 1969, reforma constitucional, Vietnã e o discurso de 1972, visita a Cuba, derrota de 1976, fundos dos assalariados, volta em 1982, Comissão Palme e assassinato de 1986.',
  },
  {
    slug: 'antonio-gramsci',
    title: 'Antonio Gramsci',
    summary:
      'Infância na Sardenha, Universidade de Turim, Partido Socialista, L’Ordine Nuovo e conselhos de fábrica, fundação do Partido Comunista em 1921, Moscou e a Internacional, prisão em 1926, julgamento, Cadernos do cárcere, hegemonia, intelectual orgânico, guerra de posição, morte em 1937 e recepção no Brasil.',
  },
  {
    slug: 'malcolm-x',
    title: 'Malcolm X',
    summary:
      'Infância em Omaha e Michigan, morte do pai, juventude em Boston e no Harlem, prisão e conversão, Nação do Islã, ministro no Harlem, crítica à integração, ruptura em 1964, peregrinação a Meca, Organização para a Unidade Afro-Americana, assassinato em 1965 e a autobiografia.',
  },
  {
    slug: 'simon-bolivar',
    title: 'Simón Bolívar',
    summary:
      'Família criolla em Caracas, formação com Simón Rodríguez, juramento de Roma, primeira república venezuelana, Campanha Admirável, guerra de morte, Carta da Jamaica, apoio do Haiti, Angostura, Boyacá, Grã-Colômbia, Carabobo, Ayacucho, Bolívia, Congresso do Panamá, ditadura, dissolução e morte em 1830.',
  },
  {
    slug: 'oswaldo-aranha',
    title: 'Oswaldo Aranha',
    summary:
      'Origem em Alegrete, advocacia e política gaúcha, Aliança Liberal, Revolução de 1930, ministérios da Justiça e da Fazenda, embaixada em Washington, chancelaria, disputa com os militares germanófilos, Conferência do Rio de 1942, presidência da Assembleia Geral da ONU, partilha da Palestina e volta à Fazenda em 1953.',
  },
  {
    slug: 'julio-prestes',
    title: 'Júlio Prestes',
    summary:
      'Nascimento em Itapetininga, direito em São Paulo, Partido Republicano Paulista, deputado estadual e federal, governo de São Paulo, indicação de Washington Luís, ruptura do café com leite, eleição de 1930, acusações de fraude, Revolução de 1930, exílio, volta e morte em 1946.',
  },
  {
    slug: 'tancredo-neves',
    title: 'Tancredo Neves',
    summary:
      'Nascimento em São João del-Rei, vereador em 1935, PSD, ministério da Justiça de Vargas, crise de 1954, primeiro-ministro em 1961, oposição moderada à ditadura no MDB, Partido Popular e PMDB, governo de Minas, Diretas Já, Aliança Democrática, Colégio Eleitoral, doença, morte em 1985 e a versão sobre a causa da morte.',
  },
  {
    slug: 'papado',
    title: 'Papado',
    summary:
      'Sucessão de Pedro e debate histórico, primado de Roma, Estados Pontifícios, reforma gregoriana e eleição pelos cardeais em 1059, cisma do Oriente, papado de Avinhão, Grande Cisma, Reforma, infalibilidade de 1870, Rerum Novarum, Tratado de Latrão, Pio XI e o nazismo, Vaticano II, João Paulo II, Francisco e Leão XIV.',
  },
  {
    slug: 'rui-barbosa',
    title: 'Rui Barbosa',
    summary:
      'Jurista, jornalista, abolicionista e estadista brasileiro: Constituição de 1891, Encilhamento, Conferência de Haia de 1907 e Campanha Civilista.',
  },
  {
    slug: 'floriano-peixoto',
    title: 'Floriano Peixoto',
    summary:
      'Marechal do Exército e segundo presidente da República do Brasil (1891–1894), marcou a consolidação autoritária do regime republicano diante da Revolta da Armada e da Revolução Federalista.',
  },
  {
    slug: 'leonel-brizola',
    title: 'Leonel Brizola',
    summary:
      'Governador do Rio Grande do Sul e do Rio de Janeiro, liderou a Campanha da Legalidade em 1961, fundou o PDT e implantou os CIEPs.',
  },
  {
    slug: 'darcy-ribeiro',
    title: 'Darcy Ribeiro',
    summary:
      'Antropólogo, educador e político brasileiro: fundou a UnB, idealizou os CIEPs e escreveu O Povo Brasileiro.',
  },
  {
    slug: 'john-maynard-keynes',
    title: 'John Maynard Keynes',
    summary:
      'Economista britânico, autor de A Teoria Geral do Emprego, do Juro e da Moeda (1936) e protagonista da Conferência de Bretton Woods (1944).',
  },
  {
    slug: 'hannah-arendt',
    title: 'Hannah Arendt',
    summary:
      'Teórica política alemã naturalizada norte-americana, autora de As Origens do Totalitarismo, A Condição Humana e Eichmann em Jerusalém.',
  },
  {
    slug: 'frantz-fanon',
    title: 'Frantz Fanon',
    summary:
      'Psiquiatra e pensador martinicano, autor de Pele Negra, Máscaras Brancas e Os Condenados da Terra, militante da libertação argelina.',
  },
  {
    slug: 'emiliano-zapata',
    title: 'Emiliano Zapata',
    summary:
      'Líder camponês da Revolução Mexicana, comandante do Exército Libertador do Sul e autor do Plano de Ayala de 1911.',
  },
  {
    slug: 'luis-carlos-prestes',
    title: 'Luís Carlos Prestes',
    summary:
      'Militar e dirigente comunista brasileiro: comandou a Coluna Prestes nos anos 1920, foi secretário-geral do PCB e atravessou prisões e exílios até a anistia de 1979.',
  },
  {
    slug: 'joaquim-nabuco',
    title: 'Joaquim Nabuco',
    summary:
      'Jurista, escritor, diplomata e parlamentar brasileiro, autor de O Abolicionismo (1883) e uma das principais lideranças da campanha pelo fim da escravidão.',
  },
  {
    slug: 'celso-furtado',
    title: 'Celso Furtado',
    summary:
      'Economista brasileiro, autor de Formação Econômica do Brasil, idealizador da SUDENE e formulador do pensamento desenvolvimentista na CEPAL.',
  },
  {
    slug: 'ulysses-guimaraes',
    title: 'Ulysses Guimarães',
    summary:
      'Líder da oposição democrática no MDB durante a ditadura militar, protagonista das Diretas Já e presidente da Assembleia Nacional Constituinte de 1987–1988.',
  },
  {
    slug: 'rosa-luxemburgo',
    title: 'Rosa Luxemburgo',
    summary:
      'Teórica marxista e militante revolucionária polonesa-alemã, autora de Reforma ou Revolução e fundadora da Liga Espartaquista.',
  },
  {
    slug: 'thomas-hobbes',
    title: 'Thomas Hobbes',
    summary:
      'Filósofo inglês do século XVII, autor de Leviatã (1651) e formulador da teoria moderna do contrato social e da soberania estatal.',
  },
  {
    slug: 'john-locke',
    title: 'John Locke',
    summary:
      'Filósofo inglês do século XVII, autor de Dois Tratados sobre o Governo (1689) e referência fundadora do liberalismo político e dos direitos naturais.',
  },
  {
    slug: 'deng-xiaoping',
    title: 'Deng Xiaoping',
    summary:
      'Dirigente chinês que conduziu a política de Reforma e Abertura a partir de 1978, combinando abertura econômica e controle político do Partido Comunista da China.',
  },
  {
    slug: 'dom-pedro-ii',
    title: 'Dom Pedro II',
    summary:
      'Segundo e último imperador do Brasil (1840–1889): parlamentarismo às avessas, Poder Moderador, Guerra do Paraguai, abolição gradual e crise da monarquia.',
  },
  {
    slug: 'florestan-fernandes',
    title: 'Florestan Fernandes',
    summary:
      'Sociólogo e deputado constituinte brasileiro, fundador da sociologia crítica na USP e referência nos estudos sobre relações raciais e revolução burguesa no Brasil.',
  },
  {
    slug: 'milton-santos',
    title: 'Milton Santos',
    summary:
      'Geógrafo brasileiro vencedor do Prêmio Vautrin Lud, teórico do espaço geográfico, da urbanização desigual e crítico da globalização neoliberal.',
  },
  {
    slug: 'paulo-freire',
    title: 'Paulo Freire',
    summary:
      'Educador e filósofo brasileiro, patrono da educação nacional e autor de Pedagogia do Oprimido, referência mundial em alfabetização crítica e educação popular.',
  },
  {
    slug: 'jean-jacques-rousseau',
    title: 'Jean-Jacques Rousseau',
    summary:
      'Filósofo iluminista genebrino, autor de O Contrato Social (1762) e formulador dos conceitos de vontade geral e soberania popular.',
  },
  {
    slug: 'montesquieu',
    title: 'Montesquieu',
    summary:
      'Filósofo político francês do Iluminismo, autor de O Espírito das Leis (1748) e principal formulador da teoria da separação dos poderes.',
  },
  {
    slug: 'mikhail-gorbachev',
    title: 'Mikhail Gorbachev',
    summary:
      'Último dirigente da União Soviética (1985–1991), artífice da perestroika e da glasnost, cujo mandato marcou o fim da Guerra Fria e a dissolução da URSS.',
  },
  {
    slug: 'vladimir-lenin',
    title: 'Vladimir Lenin',
    summary:
      'Líder bolchevique da Revolução Russa de 1917, formulador do partido de vanguarda e fundador do Estado soviético.',
  },
];

export const unlistedReadingSlugs: ReadonlySet<string> = new Set(
  readingRegistry.filter((entry) => entry.unlisted).map((entry) => entry.slug),
);

export function isUnlistedReading(slug: string): boolean {
  return unlistedReadingSlugs.has(slug);
}

// Public reading destinations shown on curated cards; actual page implementations remain feature-owned.
export const publicReadings = readingRegistry
  .filter(
    (entry) =>
      !entry.unlisted &&
      ['marxismo', 'liberalismo', 'social-democracia', 'anarquismo'].includes(entry.slug),
  )
  .map((entry) => ({
    slug: entry.slug,
    title: entry.title,
    summary: entry.summary,
    path: readingPath(entry.slug),
  }));
