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
  'catalogue.pessoas.description': 'Trajetórias e ideias nas relações registradas pelo acervo.',
  'catalogue.obras.description': 'Documentos e obras para investigar argumentos e contextos.',
  'catalogue.paises.description':
    'Estados soberanos, atuais e históricos, com bandeira e recorte territorial.',
  'catalogue.acontecimentos.description':
    'Acontecimentos datados e suas fontes, sem causalidade automática.',
  'catalogue.conceitos.description': 'Formulações e questões conceituais registradas no acervo.',
  'catalogue.fontes.description': 'Referências cadastradas e os registros que as citam.',

  // Cookies page
  'cookies.kicker': 'Armazenamento e preferências',
  'cookies.title': 'Cookies e armazenamento.',
  'cookies.deck':
    'O ATLAS usa apenas cookies técnicos de preferência e histórico de rotas do tour guiado. Você escolhe se aceita os opcionais ou mantém somente o funcionamento essencial.',
  'cookies.decision.all': 'Todos os cookies aceitos (inclui histórico de rotas e medição).',
  'cookies.decision.essential':
    'Apenas essenciais (rotas vistas ficam só na sessão atual, sem medição).',
  'cookies.decision.unset': 'Ainda não escolhido nesta visita.',
  'cookies.seal.all': 'Consentimento · todos os cookies',
  'cookies.seal.essential': 'Consentimento · apenas essenciais',
  'cookies.seal.unset': 'Consentimento · escolha pendente',
  'cookies.current.title': 'Preferência atual',
  'cookies.tours.title': 'Rever os tours',
  'cookies.tours.intro': 'Cada rota oferece o tour guiado na primeira visita.',
  'cookies.tours.seenPrefix': 'Rotas já vistas:',
  'cookies.tours.none': 'Nenhuma rota marcada como vista no momento.',
  'cookies.tours.reset': 'Mostrar os tours de novo',
  'cookies.tours.cleared': 'Pronto. Cada página volta a abrir o tour na próxima visita.',
  'cookies.details.title': 'O que fica guardado',
  'cookies.table.aria': 'Itens guardados no navegador',
  'cookies.table.col.item': 'Item',
  'cookies.table.col.where': 'Onde',
  'cookies.table.col.purpose': 'Para quê',
  'cookies.table.col.until': 'Até quando',
  'cookies.table.consent.where': 'Cookie essencial',
  'cookies.table.consent.purpose':
    'Guardar a sua escolha entre aceitar todos os cookies ou apenas os essenciais.',
  'cookies.table.consent.until': '1 ano',
  'cookies.table.seen.where': 'Cookie opcional',
  'cookies.table.seen.purpose':
    'Lembrar quais rotas você já conheceu no tour guiado, para não abri-lo de novo na próxima visita.',
  'cookies.table.seen.until': '1 ano (apagado se escolher essenciais)',
  'cookies.table.reload.where': 'Armazenamento da aba',
  'cookies.table.reload.purpose':
    'Evitar que a página recarregue sem parar quando uma versão nova do site é publicada enquanto você a lê.',
  'cookies.table.reload.until': 'Até fechar a aba',
  'cookies.storage.notePrefix': 'As preferências ficam no seu aparelho; sem o seu consentimento em',
  'cookies.storage.noteSuffix':
    ', o histórico de rotas não é salvo entre visitas e a medição de visitas não é carregada.',
  'cookies.measurement.title': 'Medição de visitas',
  'cookies.measurement.bodyPrefix':
    'Quando autorizada, a medição é agregada e sem perfil individual. Veja como funciona e quem processa em',
  'cookies.clear.title': 'Como apagar tudo',
  'cookies.clear.body':
    'Nas configurações do navegador, limpe os cookies e dados do site. Nada de importante se perde: você só volta a escolher as preferências e a ver os tours.',
  'cookies.note.updated':
    'Última atualização: 21/11/2026. Dúvidas ou pedido de remoção: abra uma issue no',
  'cookies.note.repo': 'repositório',

  // Privacy page
  'privacy.kicker': 'Transparência',
  'privacy.title': 'O que o ATLAS mede.',
  'privacy.deck':
    'O site não tem login, anúncio nem perfil de leitor. A medição existe para entender quais leituras e itinerários são úteis e para corrigir o que quebra.',
  'privacy.seal': 'Sem login · sem perfil individual',
  'privacy.summary.title': 'Em resumo',
  'privacy.summary.fact1': 'Nenhuma conta, cadastro ou identificação pessoal.',
  'privacy.summary.fact2': 'Medição agregada carregada apenas após o seu consentimento.',
  'privacy.summary.fact3': 'Sem venda de dados, anúncios ou rastreamento entre sites.',
  'privacy.summary.cta': 'Gerenciar cookies',
  'privacy.measured.title': 'O que é medido',
  'privacy.measured.body':
    'Page views por rota e métricas agregadas de desempenho. Nada de texto de página, nome, e-mail ou identificador de pessoa. Os números são agregados.',
  'privacy.processor.title': 'Quem processa',
  'privacy.processor.body':
    'Cloudflare Web Analytics. O serviço é cookieless e não faz perfil entre sites. O endereço IP é processado pelo fornecedor para contar a visita; o ATLAS não guarda o IP.',
  'privacy.retention.title': 'Por quanto tempo',
  'privacy.retention.body':
    'Relatórios agregados ficam por até 12 meses. O histórico é usado para comparar períodos e decidir a ordem de leituras e itinerários.',
  'privacy.optout.title': 'Como desligar',
  'privacy.optout.bodyPrefix': 'Na página de',
  'privacy.optout.link': 'Cookies e armazenamento',
  'privacy.optout.bodySuffix':
    ', escolha "Apenas essenciais" para impedir o carregamento da medição. Bloqueadores de script também impedem a medição sem afetar o conteúdo.',
  'privacy.cookies.title': 'Cookies',
  'privacy.cookies.bodyPrefix':
    'A medição e o histórico de rotas do tour só são ativados após o seu consentimento. O que o site guarda no navegador, e como alterar a sua escolha, está em',

  // Changelog page
  'changelog.kicker': 'Histórico de versões',
  'changelog.title': 'Novidades.',
  'changelog.deck':
    'O que mudou em cada versão publicada do ATLAS — novas leituras, recursos de exploração, melhorias de acesso e correções.',
  'changelog.sealPrefix': 'Versão atual ·',
  'changelog.githubReleases': 'Releases no GitHub',
  'changelog.viewOnGithub': 'Ver no GitHub',
  'changelog.openRoute': 'Abrir',

  // Home hero
  'home.hero.topWord': 'TUDO',
  'home.hero.stampItalic': 'se',
  'home.hero.stampWord': 'LIGA.',
  'home.hero.stampAria': 'LIGA. Clique para recompor o mosaico',
  'home.hero.lead':
    'Ideias, pessoas, obras e acontecimentos formam uma rede. Escolha um ponto, abra o contexto e siga a próxima conexão, sempre com a fonte por perto.',
  'home.hero.doorsAria': 'Acesso rápido',
  'home.hero.door.readings.title': 'Explorar leituras',
  'home.hero.door.readings.sub': '{{readings}} leituras contínuas em {{chapters}} capítulos',
  'home.hero.door.graph.title': 'Abrir o grafo',
  'home.hero.door.graph.sub': '{{links}} ligações em rede',
  'home.hero.door.map.title': 'Ver o mapa-múndi',
  'home.hero.door.map.sub': 'Países e impérios no tempo',
  'home.hero.door.itineraries.title': 'Seguir itinerários',
  'home.hero.door.itineraries.sub': 'Roteiros passo a passo por perguntas',
  'home.hero.mode.acervo': 'Leituras contínuas',
  'home.hero.mode.grafo': 'Rede de ligações',
  'home.hero.mode.mapa': 'Fronteiras no tempo',
  'home.hero.mode.itinerarios': 'Roteiros por perguntas',
  'home.hero.plateStats': '{{entities}} registros · {{relations}} relações · {{sources}} fontes',
  'home.hero.surprisePrompt': 'Não sabe por onde começar?',
  'home.hero.surpriseBtn': 'Surpreenda-me',
  'home.about.titlePrefix': 'Um acervo público de',
  'home.about.titleEmphasis': 'relações históricas.',
  'home.about.thesis':
    'História, política, economia e sociedade em acesso aberto, com conexões verificáveis e fontes ao lado do texto.',
  'home.about.pillar1.title': 'Leitura com contexto',
  'home.about.pillar1.body':
    'Cada termo citado abre a ficha da pessoa, obra, conceito ou acontecimento sem sair do capítulo.',
  'home.about.pillar2.title': 'Relações no espaço e no tempo',
  'home.about.pillar2.body':
    'O grafo e o mapa-múndi ligam influências, rupturas, tratados e fronteiras no mundo e no Brasil.',
  'home.about.pillar3.title': 'Evidência visível',
  'home.about.pillar3.body':
    'Fato documentado, interpretação e controvérsia aparecem separados, com fonte e licença pública.',
  'home.posterLoom.recompose': 'Outra composição',

  // Home page bands
  'home.readings.titlePrefix': 'Leituras',
  'home.readings.titleEmphasis': 'contínuas.',
  'home.readings.lead':
    'Um assunto lido de ponta a ponta, do começo ao debate atual, com a fonte junto ao texto.',
  'home.readings.anatomyAria': 'Como uma leitura se organiza',
  'home.readings.step1.title': 'Capítulos em ordem',
  'home.readings.step1.body': 'Perguntas, conceitos, pessoas, obras, cronologia e divergências.',
  'home.readings.step2.title': 'O caso brasileiro',
  'home.readings.step2.body': 'Partidos, governos e intelectuais que levaram a ideia ao país.',
  'home.readings.step3.title': 'Fonte por perto',
  'home.readings.step3.body':
    'Fato, interpretação e controvérsia marcados, com a referência ao lado.',
  'home.readings.step4.title': 'Uma leva à outra',
  'home.readings.step4.body': 'Termos abrem fichas; o fim de cada leitura aponta a próxima.',
  'home.readings.listAria': 'Leituras em destaque',
  'home.readings.allTitle': 'Todas as leituras',
  'home.readings.publishedCount': '{{count}} publicadas',
  'home.map.titlePrefix': 'O mundo',
  'home.map.titleEmphasis': 'no tempo.',
  'home.map.lead':
    'Países, impérios e cidades num globo, ligados por influências, rupturas e alianças. Arraste a linha do tempo e veja o que acontecia em cada lugar.',
  'home.map.openAria': 'Abrir o mapa-múndi',
  'home.map.openLabel': 'Abrir o mapa-múndi',
  'home.map.erasKicker': 'Abrir o mapa num período:',
  'home.itineraries.titlePrefix': 'Seguir',
  'home.itineraries.titleEmphasis': 'um itinerário.',
  'home.itineraries.lead':
    'Não sabe por onde começar? Cada itinerário organiza leituras, verbetes e o grafo em paradas conectadas ao redor de uma pergunta.',
  'home.itineraries.openPath': 'Abrir mapa do percurso',
  'home.itineraries.exploreAll': 'Explorar todos os itinerários',
  'home.itinerary.trabalhismo.kind': 'Histórico',
  'home.itinerary.trabalhismo.title': 'Trabalhismo, Estado social e reformas no século XX',
  'home.itinerary.trabalhismo.question':
    'Como projetos trabalhistas e social-democratas combinaram direitos do trabalho, industrialização e democracia?',
  'home.itinerary.trabalhismo.stops': '6 paradas · 2 ramos',
  'home.itinerary.liberdade.kind': 'Comparativo',
  'home.itinerary.liberdade.title': 'Liberalismo e socialismo: liberdade, propriedade e Estado',
  'home.itinerary.liberdade.question':
    'Como tradições políticas distintas respondem ao conflito entre liberdade individual, propriedade e ação estatal?',
  'home.itinerary.liberdade.stops': '6 paradas · 2 ramos',
  'home.itinerary.autoritarismos.kind': 'Conceitual',
  'home.itinerary.autoritarismos.title': 'Totalitarismo, partido único e crítica pluralista',
  'home.itinerary.autoritarismos.question':
    'Como conceitos de totalitarismo, liberalismo e socialismo antiautoritário analisam regimes de partido único?',
  'home.itinerary.autoritarismos.stops': '5 paradas · 2 ramos',
  'home.catalogues.titlePrefix': 'Explorar',
  'home.catalogues.titleEmphasis': 'por tipo.',
  'home.catalogues.lead':
    'Pessoas, obras, países, acontecimentos, conceitos e fontes: escolha um tipo de ficha e comece por ele.',
  'home.catalogues.fullArchiveTitle': 'Acervo completo',
  'home.catalogues.fullArchiveNote': 'Busque em todas as fichas de uma vez, com filtros por tipo.',
  'home.catalogues.networkTitle': 'Rede de ligações',
  'home.catalogues.networkNote': 'O acervo como mapa: siga quem se liga a quem.',

  // Home howto
  'howto.titlePrefix': 'Entender o mundo',
  'howto.titleEmphasis': 'pelas ligações.',
  'howto.lead':
    'Cada pessoa, obra, conceito e acontecimento tem ficha própria, ligações com o que veio antes e depois, e a fonte ao lado de cada afirmação.',
  'howto.purpose.context.term': 'Contexto',
  'howto.purpose.context.text': 'Quando e onde cada ideia ou fato aparece.',
  'howto.purpose.relations.term': 'Relações',
  'howto.purpose.relations.text': 'Quem influenciou quem e quem participou do quê.',
  'howto.purpose.evidence.term': 'Evidência',
  'howto.purpose.evidence.text': 'Fato, interpretação e controvérsia, cada um com a fonte.',
  'howto.subtitle': 'Por onde começar',
  'howto.exampleLabel': 'Exemplo',
  'howto.othersAria': 'Outros caminhos',
  'howto.leadPath.verb': 'Ler uma leitura contínua',
  'howto.leadPath.text':
    'Um assunto de ponta a ponta, em capítulos. Termos sublinhados abrem a ficha sem tirar você do texto.',
  'howto.leadPath.example':
    '{{titles}} e mais {{extra}} leituras, com {{chapters}} capítulos no total.',
  'howto.other.follow.verb': 'Seguir as ligações',
  'howto.other.follow.text': 'Busque um nome e isole a vizinhança dele em um ou dois saltos.',
  'howto.other.follow.example': '{{links}} ligações entre {{nodes}} pontos do acervo.',
  'howto.other.map.verb': 'Situar no mapa',
  'howto.other.map.text': 'Países e impérios em cada época, com recorte de datas.',
  'howto.other.map.fallbackExample': 'Escolha uma época na linha do tempo.',
  'howto.other.itinerary.verb': 'Percorrer um itinerário',
  'howto.other.itinerary.text': 'Roteiros passo a passo que partem de uma pergunta.',
  'howto.other.itinerary.example':
    'Como o trabalhismo combinou legislação social e nacionalismo desenvolvimentista no Brasil?',
  'howto.archive.prompt': 'Já sabe o que procura?',
  'howto.archive.stats': '{{verbetes}} verbetes e {{sources}} fontes.',
  'howto.archive.cta': 'Buscar no acervo',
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
  'catalogue.pessoas.description':
    'Trajectories and ideas across the relations recorded in the archive.',
  'catalogue.obras.description': 'Documents and works to investigate arguments and contexts.',
  'catalogue.paises.description':
    'Current and historical sovereign states, with flags and territorial scope.',
  'catalogue.acontecimentos.description':
    'Dated events and their sources, without automatic causality.',
  'catalogue.conceitos.description':
    'Formulations and conceptual questions recorded in the archive.',
  'catalogue.fontes.description': 'Registered references and the records that cite them.',

  // Cookies page
  'cookies.kicker': 'Storage and preferences',
  'cookies.title': 'Cookies and storage.',
  'cookies.deck':
    'ATLAS uses only technical preference cookies and guided tour route history. You choose whether to accept optional cookies or keep only essential functionality.',
  'cookies.decision.all': 'All cookies accepted (includes route history and measurement).',
  'cookies.decision.essential':
    'Essential only (visited routes stay in the current session only, without measurement).',
  'cookies.decision.unset': 'Not yet chosen in this visit.',
  'cookies.seal.all': 'Consent · all cookies',
  'cookies.seal.essential': 'Consent · essential only',
  'cookies.seal.unset': 'Consent · choice pending',
  'cookies.current.title': 'Current preference',
  'cookies.tours.title': 'Replay tours',
  'cookies.tours.intro': 'Each route offers a guided tour on your first visit.',
  'cookies.tours.seenPrefix': 'Routes already seen:',
  'cookies.tours.none': 'No routes marked as seen at the moment.',
  'cookies.tours.reset': 'Show tours again',
  'cookies.tours.cleared': 'Done. Each page will open the tour again on your next visit.',
  'cookies.details.title': 'What is stored',
  'cookies.table.aria': 'Items stored in the browser',
  'cookies.table.col.item': 'Item',
  'cookies.table.col.where': 'Where',
  'cookies.table.col.purpose': 'Purpose',
  'cookies.table.col.until': 'Retention',
  'cookies.table.consent.where': 'Essential cookie',
  'cookies.table.consent.purpose':
    'Store your choice between accepting all cookies or essential ones only.',
  'cookies.table.consent.until': '1 year',
  'cookies.table.seen.where': 'Optional cookie',
  'cookies.table.seen.purpose':
    'Remember which routes you have visited in the guided tour so it does not reopen on your next visit.',
  'cookies.table.seen.until': '1 year (deleted if essential only is chosen)',
  'cookies.table.reload.where': 'Tab storage',
  'cookies.table.reload.purpose':
    'Prevent the page from reloading repeatedly when a new version of the site is published while you read.',
  'cookies.table.reload.until': 'Until tab closes',
  'cookies.storage.notePrefix': 'Preferences stay on your device; without your consent in',
  'cookies.storage.noteSuffix':
    ', route history is not saved across visits and visit measurement is not loaded.',
  'cookies.measurement.title': 'Visit measurement',
  'cookies.measurement.bodyPrefix':
    'When authorized, measurement is aggregated and without individual profiles. See how it works and who processes it in',
  'cookies.clear.title': 'How to clear everything',
  'cookies.clear.body':
    'In your browser settings, clear cookies and site data. Nothing important is lost: you will simply choose your preferences and see the tours again.',
  'cookies.note.updated':
    'Last updated: 2026-11-21. Questions or removal requests: open an issue in the',
  'cookies.note.repo': 'repository',

  // Privacy page
  'privacy.kicker': 'Transparency',
  'privacy.title': 'What ATLAS measures.',
  'privacy.deck':
    'The site has no login, ads or reader profiles. Measurement exists to understand which readings and itineraries are useful and to fix what breaks.',
  'privacy.seal': 'No login · no individual profile',
  'privacy.summary.title': 'In brief',
  'privacy.summary.fact1': 'No accounts, sign-ups or personal identification.',
  'privacy.summary.fact2': 'Aggregated measurement loaded only after your consent.',
  'privacy.summary.fact3': 'No data selling, ads or cross-site tracking.',
  'privacy.summary.cta': 'Manage cookies',
  'privacy.measured.title': 'What is measured',
  'privacy.measured.body':
    'Page views per route and aggregated performance metrics. No page text, name, email or personal identifier. Numbers are aggregated.',
  'privacy.processor.title': 'Who processes it',
  'privacy.processor.body':
    'Cloudflare Web Analytics. The service is cookieless and builds no cross-site profile. The IP address is processed by the provider to count the visit; ATLAS does not store IPs.',
  'privacy.retention.title': 'How long',
  'privacy.retention.body':
    'Aggregated reports are kept for up to 12 months. History is used to compare periods and decide the order of readings and itineraries.',
  'privacy.optout.title': 'How to turn off',
  'privacy.optout.bodyPrefix': 'On the',
  'privacy.optout.link': 'Cookies and storage',
  'privacy.optout.bodySuffix':
    ' page, choose "Essential only" to prevent measurement from loading. Script blockers also block measurement without affecting content.',
  'privacy.cookies.title': 'Cookies',
  'privacy.cookies.bodyPrefix':
    'Measurement and tour route history are only enabled after your consent. What the site stores in the browser, and how to change your choice, is listed in',

  // Changelog page
  'changelog.kicker': 'Version history',
  'changelog.title': 'Changelog.',
  'changelog.deck':
    'What changed in each published version of ATLAS — new readings, exploration features, access improvements and fixes.',
  'changelog.sealPrefix': 'Current version ·',
  'changelog.githubReleases': 'Releases on GitHub',
  'changelog.viewOnGithub': 'View on GitHub',
  'changelog.openRoute': 'Open',

  // Home hero
  'home.hero.topWord': 'ALL',
  'home.hero.stampItalic': 'things',
  'home.hero.stampWord': 'LINK.',
  'home.hero.stampAria': 'LINK. Click to recompose the mosaic',
  'home.hero.lead':
    'Ideas, people, works and events form a network. Pick a point, open the context and follow the next connection, always with the source nearby.',
  'home.hero.doorsAria': 'Quick access',
  'home.hero.door.readings.title': 'Explore readings',
  'home.hero.door.readings.sub': '{{readings}} continuous readings in {{chapters}} chapters',
  'home.hero.door.graph.title': 'Open the graph',
  'home.hero.door.graph.sub': '{{links}} network links',
  'home.hero.door.map.title': 'View the world map',
  'home.hero.door.map.sub': 'Countries and empires across time',
  'home.hero.door.itineraries.title': 'Follow itineraries',
  'home.hero.door.itineraries.sub': 'Step-by-step paths by question',
  'home.hero.mode.acervo': 'Continuous readings',
  'home.hero.mode.grafo': 'Connection network',
  'home.hero.mode.mapa': 'Borders across time',
  'home.hero.mode.itinerarios': 'Paths by question',
  'home.hero.plateStats': '{{entities}} records · {{relations}} relations · {{sources}} sources',
  'home.hero.surprisePrompt': 'Not sure where to start?',
  'home.hero.surpriseBtn': 'Surprise me',
  'home.about.titlePrefix': 'A public archive of',
  'home.about.titleEmphasis': 'historical relations.',
  'home.about.thesis':
    'History, politics, economics and society in open access, with verifiable connections and sources alongside the text.',
  'home.about.pillar1.title': 'Reading with context',
  'home.about.pillar1.body':
    'Every cited term opens the record for the person, work, concept or event without leaving the chapter.',
  'home.about.pillar2.title': 'Relations in space and time',
  'home.about.pillar2.body':
    'The graph and world map connect influences, ruptures, treaties and borders in Brazil and the world.',
  'home.about.pillar3.title': 'Visible evidence',
  'home.about.pillar3.body':
    'Documented fact, interpretation and controversy appear separated, with source and public license.',
  'home.posterLoom.recompose': 'Another composition',

  // Home page bands
  'home.readings.titlePrefix': 'Continuous',
  'home.readings.titleEmphasis': 'readings.',
  'home.readings.lead':
    'A subject read from end to end, from its origins to current debate, with the source next to the text.',
  'home.readings.anatomyAria': 'How a reading is structured',
  'home.readings.step1.title': 'Chapters in order',
  'home.readings.step1.body': 'Questions, concepts, people, works, chronology and divergences.',
  'home.readings.step2.title': 'The Brazilian case',
  'home.readings.step2.body':
    'Parties, governments and intellectuals who brought the idea to Brazil.',
  'home.readings.step3.title': 'Source nearby',
  'home.readings.step3.body':
    'Fact, interpretation and controversy marked, with the reference alongside.',
  'home.readings.step4.title': 'One leads to another',
  'home.readings.step4.body': 'Terms open records; the end of each reading points to the next.',
  'home.readings.listAria': 'Featured readings',
  'home.readings.allTitle': 'All readings',
  'home.readings.publishedCount': '{{count}} published',
  'home.map.titlePrefix': 'The world',
  'home.map.titleEmphasis': 'in time.',
  'home.map.lead':
    'Countries, empires and cities on a globe, linked by influences, ruptures and alliances. Scrub the timeline to see what happened in each place.',
  'home.map.openAria': 'Open the world map',
  'home.map.openLabel': 'Open the world map',
  'home.map.erasKicker': 'Open the map in a period:',
  'home.itineraries.titlePrefix': 'Follow',
  'home.itineraries.titleEmphasis': 'an itinerary.',
  'home.itineraries.lead':
    'Not sure where to start? Each itinerary organizes readings, entries and the graph into connected stops around a question.',
  'home.itineraries.openPath': 'Open path map',
  'home.itineraries.exploreAll': 'Explore all itineraries',
  'home.itinerary.trabalhismo.kind': 'Historical',
  'home.itinerary.trabalhismo.title': 'Laborism, welfare state and 20th-century reforms',
  'home.itinerary.trabalhismo.question':
    'How did laborist and social-democratic projects combine labor rights, industrialization and democracy?',
  'home.itinerary.trabalhismo.stops': '6 stops · 2 branches',
  'home.itinerary.liberdade.kind': 'Comparative',
  'home.itinerary.liberdade.title': 'Liberalism and socialism: liberty, property and the state',
  'home.itinerary.liberdade.question':
    'How do distinct political traditions answer the conflict between individual liberty, property and state action?',
  'home.itinerary.liberdade.stops': '6 stops · 2 branches',
  'home.itinerary.autoritarismos.kind': 'Conceptual',
  'home.itinerary.autoritarismos.title': 'Totalitarianism, single party and pluralist critique',
  'home.itinerary.autoritarismos.question':
    'How do concepts of totalitarianism, liberalism and anti-authoritarian socialism analyze single-party regimes?',
  'home.itinerary.autoritarismos.stops': '5 stops · 2 branches',
  'home.catalogues.titlePrefix': 'Explore',
  'home.catalogues.titleEmphasis': 'by type.',
  'home.catalogues.lead':
    'People, works, countries, events, concepts and sources: pick a record type and start there.',
  'home.catalogues.fullArchiveTitle': 'Full archive',
  'home.catalogues.fullArchiveNote': 'Search across all records at once, with type filters.',
  'home.catalogues.networkTitle': 'Connection network',
  'home.catalogues.networkNote': 'The archive as a map: follow who connects to whom.',

  // Home howto
  'howto.titlePrefix': 'Understand the world',
  'howto.titleEmphasis': 'through connections.',
  'howto.lead':
    'Every person, work, concept and event has its own record, links to what came before and after, and the source next to each claim.',
  'howto.purpose.context.term': 'Context',
  'howto.purpose.context.text': 'When and where each idea or fact appears.',
  'howto.purpose.relations.term': 'Relations',
  'howto.purpose.relations.text': 'Who influenced whom and who took part in what.',
  'howto.purpose.evidence.term': 'Evidence',
  'howto.purpose.evidence.text': 'Fact, interpretation and controversy, each with its source.',
  'howto.subtitle': 'Where to start',
  'howto.exampleLabel': 'Example',
  'howto.othersAria': 'Other paths',
  'howto.leadPath.verb': 'Read a continuous reading',
  'howto.leadPath.text':
    'A subject from end to end, in chapters. Underlined terms open the record without taking you out of the text.',
  'howto.leadPath.example':
    '{{titles}} and {{extra}} more readings, with {{chapters}} chapters in total.',
  'howto.other.follow.verb': 'Follow the links',
  'howto.other.follow.text': 'Search a name and isolate its neighborhood in one or two hops.',
  'howto.other.follow.example': '{{links}} links across {{nodes}} archive points.',
  'howto.other.map.verb': 'Locate on the map',
  'howto.other.map.text': 'Countries and empires in each era, with date ranges.',
  'howto.other.map.fallbackExample': 'Pick an era on the timeline.',
  'howto.other.itinerary.verb': 'Walk an itinerary',
  'howto.other.itinerary.text': 'Step-by-step paths starting from a question.',
  'howto.other.itinerary.example':
    'How did Brazilian laborism combine social legislation and developmentalist nationalism?',
  'howto.archive.prompt': 'Already know what you are looking for?',
  'howto.archive.stats': '{{verbetes}} entries and {{sources}} sources.',
  'howto.archive.cta': 'Search the archive',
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
