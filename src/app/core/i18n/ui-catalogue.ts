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

  // Featured readings (shared by header/footer/not-found)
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

  // App shell
  'shell.skipToContent': 'Pular para o conteúdo',
  'shell.main.failureAria': 'Falha de navegação',
  'shell.loading.default': 'Carregando…',
  'shell.loading.graph': 'Preparando a rede de ligações…',
  'shell.loading.map': 'Preparando o mapa-múndi histórico…',
  'shell.loading.reading': 'Abrindo a leitura contínua…',
  'shell.loading.entry': 'Carregando a ficha do verbete…',
  'shell.loading.archive': 'Carregando o acervo…',
  'shell.loading.hint':
    'Na primeira visita, o acervo é baixado uma única vez para navegação rápida depois.',
  'shell.previous.home': 'Início',
  'shell.meta.defaultTitle': 'ATLAS — Enciclopédia de história, política, economia e sociedade',
  'shell.meta.defaultDescription':
    'Enciclopédia gratuita de história, política, economia e sociedade: leituras, verbetes, grafo de conexões e mapa-múndi histórico com fontes verificáveis.',

  // Navigation failure
  'failure.title.reading': 'A leitura não abriu',
  'failure.title.entry': 'O verbete não abriu',
  'failure.title.graph': 'O grafo não abriu',
  'failure.title.archive': 'O acervo não abriu',
  'failure.title.page': 'A página não abriu',
  'failure.lead.chunk':
    'Um recurso necessário não carregou. Verifique a conexão e tente novamente.',
  'failure.lead.route':
    'A navegação para este endereço não foi concluída. O conteúdo anterior continua disponível.',
  'failure.recovery.readings': 'Ver outras leituras',
  'failure.recovery.archive': 'Buscar no acervo',
  'failure.contextPrefix': 'Você continua em',
  'failure.address': 'Endereço',
  'failure.retry': 'Tentar novamente',
  'failure.retrying': 'Tentando novamente…',
  'failure.dismiss': 'Continuar na página anterior',
  'failure.note':
    'Se o problema continuar, recarregue a página ou escolha outro caminho no acervo.',

  // Breadcrumbs
  'breadcrumbs.aria': 'Breadcrumb',
  'breadcrumbs.home': 'Início',

  // Cookie banner
  'cookie.aria': 'Preferências de cookies',
  'cookie.text':
    'O ATLAS usa cookies opcionais para lembrar quais rotas você já conheceu no tour guiado e para medição agregada de visitas.',
  'cookie.configure': 'Configurar em Cookies',
  'cookie.acceptAll': 'Aceitar todos',
  'cookie.acceptEssential': 'Apenas essenciais',

  // Pagination
  'pagination.label': 'Paginação',
  'pagination.previous': 'Anterior',
  'pagination.next': 'Próxima',
  'pagination.pageOf': 'Página {{page}} de {{pageCount}}',

  // Section switcher
  'sectionSwitcher.toggle': 'Seções',
  'sectionSwitcher.aria': 'Seções do acervo',
  'sectionSwitcher.home': 'Início',

  // Not found
  'notFound.heading': 'Página não encontrada',
  'notFound.message': 'Este endereço não existe no acervo. Escolha um dos caminhos abaixo.',
  'notFound.nav.aria': 'Caminhos sugeridos',
  'notFound.door.marxism.hint': 'Leitura da tradição',
  'notFound.door.liberalism.hint': 'Leitura exploratória',
  'notFound.door.archive.hint': 'Todos os registros',
  'notFound.door.home.label': 'Início',
  'notFound.door.home.hint': 'Voltar à abertura',
  'notFound.recompose': 'Recompor o mosaico',

  // Claim references
  'claim.status.draft': 'Versão preliminar',
  'claim.status.pending': 'Revisão editorial pendente',
  'claim.status.verified': 'Verificada após revisão registrada',
  'claim.status.contested': 'Contestada',
  'claim.status.needs-update': 'Precisa de atualização',
  'claim.classification.documented-fact': 'Fato documentado',
  'claim.classification.attributed-thesis': 'Tese atribuída',
  'claim.classification.interpretation': 'Interpretação',
  'claim.classification.hypothesis': 'Hipótese',
  'claim.classification.inference': 'Inferência',
  'claim.classification.contested-claim': 'Alegação contestada',
  'claim.classification.unverified': 'Não verificado',
  'claim.relation.supports': 'Sustenta',
  'claim.relation.contests': 'Contesta',
  'claim.relation.contextualizes': 'Contextualiza',
  'claim.openInIndex': 'Abrir esta fonte no índice',
  'claim.consultOriginal': 'Consultar fonte original',
  'claim.excerptAndEdition': 'Trecho e edição',
  'claim.edition': 'Edição:',
  'claim.publication': 'Publicação:',
  'claim.accessed': 'Consulta:',
  'claim.reviewedBy': 'Revisado por {{reviewer}} em {{date}}',
  'claim.noHumanReview': 'Sem revisão humana registrada.',

  // Record card
  'recordCard.kind.person': 'Pessoa',
  'recordCard.kind.work': 'Obra',
  'recordCard.kind.concept': 'Conceito',
  'recordCard.kind.event': 'Acontecimento',
  'recordCard.kind.ideology': 'Corrente',
  'recordCard.kind.institution': 'Instituição',
  'recordCard.kind.party': 'Partido',
  'recordCard.kind.place': 'Lugar',
  'recordCard.kind.country': 'País',
  'recordCard.kind.regime': 'Regime',
  'recordCard.kind.government': 'Governo',
  'recordCard.kind.historical-polity': 'Formação política',
  'recordCard.kind.record': 'Registro',
  'recordCard.relation.singular': '{{count}} relação',
  'recordCard.relation.plural': '{{count}} relações',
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

  // App shell
  'shell.skipToContent': 'Skip to content',
  'shell.main.failureAria': 'Navigation failure',
  'shell.loading.default': 'Loading…',
  'shell.loading.graph': 'Preparing the connection network…',
  'shell.loading.map': 'Preparing the historical world map…',
  'shell.loading.reading': 'Opening continuous reading…',
  'shell.loading.entry': 'Loading entry sheet…',
  'shell.loading.archive': 'Loading archive…',
  'shell.loading.hint':
    'On your first visit, the archive is downloaded once for fast navigation afterward.',
  'shell.previous.home': 'Home',
  'shell.meta.defaultTitle': 'ATLAS — Encyclopedia of history, politics, economics and society',
  'shell.meta.defaultDescription':
    'Free encyclopedia of history, politics, economics and society: readings, entries, connection graph and historical world map with verifiable sources.',

  // Navigation failure
  'failure.title.reading': 'The reading could not open',
  'failure.title.entry': 'The entry could not open',
  'failure.title.graph': 'The graph could not open',
  'failure.title.archive': 'The archive could not open',
  'failure.title.page': 'The page could not open',
  'failure.lead.chunk': 'A required resource failed to load. Check your connection and try again.',
  'failure.lead.route':
    'Navigation to this address did not complete. The previous content remains available.',
  'failure.recovery.readings': 'Browse other readings',
  'failure.recovery.archive': 'Search the archive',
  'failure.contextPrefix': 'You are still on',
  'failure.address': 'Address',
  'failure.retry': 'Try again',
  'failure.retrying': 'Trying again…',
  'failure.dismiss': 'Stay on previous page',
  'failure.note': 'If the issue persists, reload the page or choose another path in the archive.',

  // Breadcrumbs
  'breadcrumbs.aria': 'Breadcrumb',
  'breadcrumbs.home': 'Home',

  // Cookie banner
  'cookie.aria': 'Cookie preferences',
  'cookie.text':
    'ATLAS uses optional cookies to remember which routes you have visited in the guided tour and for aggregated visit measurement.',
  'cookie.configure': 'Configure in Cookies',
  'cookie.acceptAll': 'Accept all',
  'cookie.acceptEssential': 'Essential only',

  // Pagination
  'pagination.label': 'Pagination',
  'pagination.previous': 'Previous',
  'pagination.next': 'Next',
  'pagination.pageOf': 'Page {{page}} of {{pageCount}}',

  // Section switcher
  'sectionSwitcher.toggle': 'Sections',
  'sectionSwitcher.aria': 'Archive sections',
  'sectionSwitcher.home': 'Home',

  // Not found
  'notFound.heading': 'Page not found',
  'notFound.message': 'This address does not exist in the archive. Choose one of the paths below.',
  'notFound.nav.aria': 'Suggested paths',
  'notFound.door.marxism.hint': 'Tradition reading',
  'notFound.door.liberalism.hint': 'Exploratory reading',
  'notFound.door.archive.hint': 'All records',
  'notFound.door.home.label': 'Home',
  'notFound.door.home.hint': 'Back to start',
  'notFound.recompose': 'Recompose mosaic',

  // Claim references
  'claim.status.draft': 'Preliminary draft',
  'claim.status.pending': 'Editorial review pending',
  'claim.status.verified': 'Verified after recorded review',
  'claim.status.contested': 'Contested',
  'claim.status.needs-update': 'Needs update',
  'claim.classification.documented-fact': 'Documented fact',
  'claim.classification.attributed-thesis': 'Attributed thesis',
  'claim.classification.interpretation': 'Interpretation',
  'claim.classification.hypothesis': 'Hypothesis',
  'claim.classification.inference': 'Inference',
  'claim.classification.contested-claim': 'Contested claim',
  'claim.classification.unverified': 'Unverified',
  'claim.relation.supports': 'Supports',
  'claim.relation.contests': 'Contests',
  'claim.relation.contextualizes': 'Contextualizes',
  'claim.openInIndex': 'Open this source in the index',
  'claim.consultOriginal': 'Consult original source',
  'claim.excerptAndEdition': 'Excerpt and edition',
  'claim.edition': 'Edition:',
  'claim.publication': 'Published:',
  'claim.accessed': 'Accessed:',
  'claim.reviewedBy': 'Reviewed by {{reviewer}} on {{date}}',
  'claim.noHumanReview': 'No recorded human review.',

  // Record card
  'recordCard.kind.person': 'Person',
  'recordCard.kind.work': 'Work',
  'recordCard.kind.concept': 'Concept',
  'recordCard.kind.event': 'Event',
  'recordCard.kind.ideology': 'Current',
  'recordCard.kind.institution': 'Institution',
  'recordCard.kind.party': 'Party',
  'recordCard.kind.place': 'Place',
  'recordCard.kind.country': 'Country',
  'recordCard.kind.regime': 'Regime',
  'recordCard.kind.government': 'Government',
  'recordCard.kind.historical-polity': 'Historical polity',
  'recordCard.kind.record': 'Record',
  'recordCard.relation.singular': '{{count}} relation',
  'recordCard.relation.plural': '{{count}} relations',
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
