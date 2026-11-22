export type UiLocale = 'pt-BR' | 'en';

export const DEFAULT_LOCALE: UiLocale = 'pt-BR';
export const SUPPORTED_LOCALES: readonly UiLocale[] = ['pt-BR', 'en'];

export function normalizeLocale(value: string | null | undefined): UiLocale | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'pt-br' || normalized === 'pt') return 'pt-BR';
  if (normalized === 'en' || normalized.startsWith('en-')) return 'en';
  return null;
}

export const ptBrCatalogue = {
  // Header
  'header.brand.aria': 'ATLAS, página inicial',
  'header.menu.toggle': 'Menu',
  'header.nav.aria': 'Navegação principal',
  'header.nav.readings': 'Leituras',
  'header.nav.readings.title': 'Leituras contínuas por tema',
  'header.nav.itineraries': 'Itinerários',
  'header.nav.itineraries.title': 'Percursos guiados por perguntas',
  'header.nav.archive': 'Acervo',
  'header.nav.graph': 'Grafo',
  'header.nav.map': 'Mapa',
  'header.nav.howto': 'Como usar',
  'header.search.aria': 'Busca no acervo',
  'header.search.label': 'Buscar no acervo',
  'header.search.placeholder': 'Buscar no acervo…',
  'header.search.submit': 'Buscar',
  'header.changelog.aria': 'Novidades e histórico de versões',
  'header.changelog.title': 'Novidades',
  'header.locale.label': 'Idioma da interface',
  'header.locale.pt': 'Português (Brasil)',
  'header.locale.en': 'English',

  // Featured readings (shared by header/footer)
  'reading.marxismo.title': 'Marxismo',
  'reading.marxismo.note': 'Trabalho, valor e divergências',
  'reading.liberalismo.title': 'Liberalismo',
  'reading.liberalismo.note': 'Liberdade, propriedade e mercado',
  'reading.social-democracia.title': 'Social-democracia',
  'reading.social-democracia.note': 'Reforma, Estado e bem-estar',
  'reading.anarquismo.title': 'Anarquismo',
  'reading.anarquismo.note': 'Autoridade, autonomia e apoio mútuo',

  // Footer
  'footer.invitation.headingPrefix': 'Consulte o',
  'footer.invitation.headingEmphasis': 'acervo completo.',
  'footer.invitation.cta': 'Explorar o acervo',
  'footer.directory.aria': 'Mapa do acervo',
  'footer.section.read': 'Ler',
  'footer.section.explore': 'Explorar',
  'footer.section.project': 'Projeto',
  'footer.itinerary.title': 'Itinerários temáticos',
  'footer.itinerary.note': 'Roteiros passo a passo por perguntas: leituras, verbetes e grafo.',
  'footer.link.allReadings': 'Todas as leituras',
  'footer.link.graph': 'Grafo do acervo',
  'footer.link.map': 'Mapa-múndi histórico',
  'footer.link.search': 'Buscar no acervo',
  'footer.link.github': 'Código no GitHub',
  'footer.link.issues': 'Sugerir correção ou fonte',
  'footer.link.privacy': 'Privacidade',
  'footer.link.cookies': 'Cookies',
  'footer.link.changelog': 'Novidades',
  'footer.fine.sources':
    'Imagens do Wikimedia Commons, com autoria e licença junto a cada uma. Textos de consulta da Wikipédia (CC BY-SA 4.0) e dados do Wikidata (CC0), com fonte em cada registro.',
  'footer.fine.editorial':
    'Conteúdo em formação: textos com fontes e revisão humana pendente, sinalizada em cada página. Tipografia Zilla Slab e Archivo (SIL OFL). Construído com Angular.',
  'footer.signature.aria': 'ATLAS, voltar à página inicial',

  // Catalogues (used in footer directory)
  'catalogue.entidades.title': 'Entidades',
  'catalogue.ideologias.title': 'Ideologias',
  'catalogue.pessoas.title': 'Pessoas',
  'catalogue.obras.title': 'Obras',
  'catalogue.paises.title': 'Países',
  'catalogue.estados.title': 'Estados',
  'catalogue.cidades.title': 'Cidades',
  'catalogue.locais.title': 'Locais',
  'catalogue.regimes.title': 'Regimes',
  'catalogue.partidos.title': 'Partidos',
  'catalogue.instituicoes.title': 'Instituições',
  'catalogue.acontecimentos.title': 'Acontecimentos',
  'catalogue.conceitos.title': 'Conceitos',
  'catalogue.lugares.title': 'Lugares',
  'catalogue.fontes.title': 'Fontes',
} as const;

export type UiTranslationKey = keyof typeof ptBrCatalogue;

export const enCatalogue: Partial<Record<UiTranslationKey, string>> = {
  // Header
  'header.brand.aria': 'ATLAS, home page',
  'header.menu.toggle': 'Menu',
  'header.nav.aria': 'Main navigation',
  'header.nav.readings': 'Readings',
  'header.nav.readings.title': 'Continuous readings by topic',
  'header.nav.itineraries': 'Itineraries',
  'header.nav.itineraries.title': 'Guided paths by question',
  'header.nav.archive': 'Archive',
  'header.nav.graph': 'Graph',
  'header.nav.map': 'Map',
  'header.nav.howto': 'How to use',
  'header.search.aria': 'Search the archive',
  'header.search.label': 'Search the archive',
  'header.search.placeholder': 'Search the archive…',
  'header.search.submit': 'Search',
  'header.changelog.aria': 'Changelog and version history',
  'header.changelog.title': 'Changelog',
  'header.locale.label': 'Interface language',
  'header.locale.pt': 'Portuguese (Brazil)',
  'header.locale.en': 'English',

  // Featured readings
  'reading.marxismo.title': 'Marxism',
  'reading.marxismo.note': 'Labor, value and divergences',
  'reading.liberalismo.title': 'Liberalism',
  'reading.liberalismo.note': 'Liberty, property and market',
  'reading.social-democracia.title': 'Social democracy',
  'reading.social-democracia.note': 'Reform, state and welfare',
  'reading.anarquismo.title': 'Anarchism',
  'reading.anarquismo.note': 'Authority, autonomy and mutual aid',

  // Footer
  'footer.invitation.headingPrefix': 'Browse the',
  'footer.invitation.headingEmphasis': 'full archive.',
  'footer.invitation.cta': 'Explore the archive',
  'footer.directory.aria': 'Archive directory',
  'footer.section.read': 'Read',
  'footer.section.explore': 'Explore',
  'footer.section.project': 'Project',
  'footer.itinerary.title': 'Thematic itineraries',
  'footer.itinerary.note': 'Step-by-step paths by question: readings, entries and graph.',
  'footer.link.allReadings': 'All readings',
  'footer.link.graph': 'Archive graph',
  'footer.link.map': 'Historical world map',
  'footer.link.search': 'Search the archive',
  'footer.link.github': 'Source on GitHub',
  'footer.link.issues': 'Suggest a correction or source',
  'footer.link.privacy': 'Privacy',
  'footer.link.cookies': 'Cookies',
  'footer.link.changelog': 'Changelog',
  'footer.fine.sources':
    'Images from Wikimedia Commons, with authorship and license alongside each one. Reference texts from Wikipedia (CC BY-SA 4.0) and data from Wikidata (CC0), with sources on every record.',
  'footer.fine.editorial':
    'Work in progress: sourced texts with human review pending, flagged on every page. Typeset in Zilla Slab and Archivo (SIL OFL). Built with Angular.',
  'footer.signature.aria': 'ATLAS, back to home page',

  // Catalogues
  'catalogue.entidades.title': 'Entities',
  'catalogue.ideologias.title': 'Ideologies',
  'catalogue.pessoas.title': 'People',
  'catalogue.obras.title': 'Works',
  'catalogue.paises.title': 'Countries',
  'catalogue.estados.title': 'States',
  'catalogue.cidades.title': 'Cities',
  'catalogue.locais.title': 'Sites',
  'catalogue.regimes.title': 'Regimes',
  'catalogue.partidos.title': 'Parties',
  'catalogue.instituicoes.title': 'Institutions',
  'catalogue.acontecimentos.title': 'Events',
  'catalogue.conceitos.title': 'Concepts',
  'catalogue.lugares.title': 'Places',
  'catalogue.fontes.title': 'Sources',
};

export function translateUi(
  locale: UiLocale,
  key: UiTranslationKey,
  params?: Record<string, string | number>,
  catalogues: {
    readonly 'pt-BR': Record<UiTranslationKey, string>;
    readonly en: Partial<Record<UiTranslationKey, string>>;
  } = { 'pt-BR': ptBrCatalogue, en: enCatalogue },
): string {
  const template =
    locale === 'en' ? (catalogues.en[key] ?? catalogues['pt-BR'][key]) : catalogues['pt-BR'][key];
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, token: string) =>
    token in params ? String(params[token]) : `{{${token}}}`,
  );
}
