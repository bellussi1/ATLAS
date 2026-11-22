// Kept apart from the search functions so the home, header and footer can import the catalogue
// metadata without pulling the discovery index and its full content schemas into the initial bundle.

/** Canonical address of a catalogue: the archive is the only entry point. */
export const catalogueUrl = (path: string) => (path === 'acervo' ? '/acervo' : `/acervo/${path}`);

/**
 * Reader-facing order inside the archive tree. It is intentionally independent from the table
 * order above: the tree groups what is read together, then the context records, then places.
 */
export const explorerRecordCatalogueOrder = [
  'entidades',
  'pessoas',
  'ideologias',
  'obras',
  'conceitos',
  'paises',
  'estados',
  'cidades',
  'locais',
  'regimes',
  'partidos',
  'instituicoes',
  'acontecimentos',
  'lugares',
] as const;

export const explorerGroups = [
  { id: 'acervo', title: 'Acervo' },
  { id: 'ideias', title: 'Ideias e pessoas' },
  { id: 'contexto', title: 'Contexto e instituições' },
  { id: 'fontes', title: 'Fontes' },
] as const;

export interface ExplorerCatalogueMeta {
  readonly group: (typeof explorerGroups)[number]['id'];
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly metaDescription?: string;
}

export const explorerCatalogues: readonly ExplorerCatalogueMeta[] = [
  {
    group: 'acervo',
    path: 'acervo',
    title: 'Acervo',
    description: 'Busque em todo o acervo: registros e leituras contínuas.',
    metaDescription:
      'Busque em todo o acervo do ATLAS: pessoas, ideologias, obras, países, regimes, acontecimentos, conceitos e fontes históricas com filtros.',
  },
  {
    group: 'ideias',
    path: 'entidades',
    title: 'Entidades',
    description: 'Pessoas, ideias, obras, acontecimentos e instituições em contexto.',
    metaDescription:
      'Catálogo de entidades históricas e políticas do ATLAS: pessoas, ideias, obras, acontecimentos e instituições com fontes e conexões.',
  },
  {
    group: 'ideias',
    path: 'ideologias',
    title: 'Ideologias',
    description: 'Tradições e ideias políticas, com suas conexões e fontes.',
    metaDescription:
      'Catálogo de ideologias e tradições políticas: marxismo, liberalismo, social-democracia, anarquismo, trabalhismo e outras correntes com fontes.',
  },
  {
    group: 'ideias',
    path: 'pessoas',
    title: 'Pessoas',
    description: 'Trajetórias e ideias nas relações registradas pelo acervo.',
    metaDescription:
      'Catálogo de pensadores, líderes políticos e figuras históricas: biografias resumidas, obras, influências e fontes documentadas.',
  },
  {
    group: 'ideias',
    path: 'obras',
    title: 'Obras',
    description: 'Documentos e obras para investigar argumentos e contextos.',
    metaDescription:
      'Catálogo de livros, manifestos, constituições e documentos históricos com contexto, autores, conexões e fontes identificadas.',
  },
  {
    group: 'contexto',
    path: 'paises',
    title: 'Países',
    description: 'Estados soberanos, atuais e históricos, com bandeira e recorte territorial.',
    metaDescription:
      'Catálogo de países e Estados soberanos no ATLAS: contexto histórico, regimes políticos, acontecimentos e conexões no mapa-múndi.',
  },
  {
    group: 'contexto',
    path: 'estados',
    title: 'Estados',
    description: 'Estados, províncias, impérios e formações políticas históricas.',
    metaDescription:
      'Catálogo de Estados, impérios, províncias e formações políticas históricas com recorte temporal, território e fontes.',
  },
  {
    group: 'contexto',
    path: 'cidades',
    title: 'Cidades',
    description: 'Capitais e cidades com papel político, econômico ou cultural.',
    metaDescription:
      'Catálogo de cidades e capitais históricas: marcos políticos, econômicos e culturais conectados ao grafo do ATLAS.',
  },
  {
    group: 'contexto',
    path: 'locais',
    title: 'Locais',
    description: 'Sítios, edifícios e marcos com significado histórico.',
    metaDescription:
      'Catálogo de locais, edifícios e marcos históricos com localização, acontecimentos ligados e fontes documentadas.',
  },
  {
    group: 'contexto',
    path: 'regimes',
    title: 'Regimes',
    description: 'Recortes temporais e classificações atribuídas, sem confundir país e governo.',
    metaDescription:
      'Catálogo de regimes políticos e períodos históricos: democracia, ditaduras, monarquias e repúblicas com atribuição e limites.',
  },
  {
    group: 'contexto',
    path: 'partidos',
    title: 'Partidos',
    description: 'Registros de partidos, com contexto institucional e fontes identificadas.',
    metaDescription:
      'Catálogo de partidos políticos históricos e contemporâneos no Brasil e no mundo, com contexto institucional e fontes.',
  },
  {
    group: 'contexto',
    path: 'instituicoes',
    title: 'Instituições',
    description: 'Instituições em seus contextos históricos e documentais.',
    metaDescription:
      'Catálogo de instituições políticas, econômicas, jurídicas e sociais em seus contextos históricos e documentais.',
  },
  {
    group: 'contexto',
    path: 'acontecimentos',
    title: 'Acontecimentos',
    description: 'Acontecimentos datados e suas fontes, sem causalidade automática.',
    metaDescription:
      'Catálogo de acontecimentos históricos datados: revoluções, guerras, golpes, tratados e reformas com fontes documentadas.',
  },
  {
    group: 'ideias',
    path: 'conceitos',
    title: 'Conceitos',
    description: 'Formulações e questões conceituais registradas no acervo.',
    metaDescription:
      'Catálogo de conceitos políticos, econômicos e sociais: Estado, soberania, mais-valia, cidadania, democracia e outras formulações.',
  },
  {
    group: 'contexto',
    path: 'lugares',
    title: 'Lugares',
    description: 'Regiões, continentes e termos geográficos.',
    metaDescription:
      'Catálogo de lugares, regiões e continentes: recortes geográficos ligados a acontecimentos, países e tradições políticas.',
  },
  {
    group: 'fontes',
    path: 'fontes',
    title: 'Fontes',
    description: 'Referências cadastradas e os registros que as citam.',
    metaDescription:
      'Catálogo de fontes bibliográficas, documentos primários e referências citadas nos verbetes, leituras e relações do ATLAS.',
  },
];
