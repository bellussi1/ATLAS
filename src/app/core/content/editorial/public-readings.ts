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
