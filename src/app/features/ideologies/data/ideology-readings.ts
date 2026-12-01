import { isUnlistedReading } from '@core/content/editorial/public-readings';
import { DERIVED_READING_CONNECTIONS } from '@ideologies/data/reading-connections.generated';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';
import type { MosaicPalette } from '@shared/ui/geometric-mosaic/mosaic-tiles';

/** How another reading relates to the one just finished. */
export type ReadingRelation = 'contraste' | 'continuidade' | 'divergencia' | 'aprofundamento';

/** Reader-facing name of each relation; the card says why the path belongs here. */
export const readingRelationLabels: Readonly<Record<ReadingRelation, string>> = {
  contraste: 'Contraste',
  continuidade: 'Continuidade',
  divergencia: 'Divergência',
  aprofundamento: 'Aprofundamento',
};

/** One curated path to another continuous reading, with the reason it is worth following. */
export interface ReadingConnection {
  slug: string;
  /** Kind of relation the target has with the reading that closes. */
  relation: ReadingRelation;
  /** A question the target helps answer, not a summary of the other tradition. */
  question: string;
  reason: string;
  /** The card that receives the wider composition; one per reading. */
  lead?: boolean;
  /** Licensed image attached to the target; resolved from the graph, never a repeated portrait. */
  imageEntityId?: string;
}

export interface IdeologyReading {
  slug: string;
  label: string;
  metaDescription: string;
  /** Palette used by the closing cards and the geometric fallback. */
  palette: MosaicPalette;
  /** Three to five curated neighbours, each with its relation and reason. */
  connections: readonly ReadingConnection[];
}

export interface ResolvedReadingConnection extends ReadingConnection {
  label: string;
  /** Derived from a documented graph relation or a chapter, not from curation. */
  derived?: boolean;
}

/**
 * PAGE_STANDARD: a reading closes with 3 to 5 curated connections. Derived paths only top up a
 * reading that has fewer than MIN_READING_CONNECTIONS curated ones; they never push past it.
 */
export const MIN_READING_CONNECTIONS = 3;
export const MAX_READING_CONNECTIONS = 5;

/**
 * Public readings. Publishing a reading adds one entry here and one in `published-ideologies.ts`;
 * the closing cards read the curated paths below, never the position of the reading in this list.
 */
export const ideologyReadings: readonly IdeologyReading[] = [
  {
    slug: 'marxismo',
    label: 'Marxismo',
    metaDescription:
      'O que é marxismo: materialismo histórico, mais-valia, luta de classes, pensadores, cronologia, vertentes, críticas e fontes.',
    palette: 'marx',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'contraste',
        lead: true,
        question: 'O que separa a crítica da propriedade da defesa da liberdade individual?',
        reason:
          'Compara a crítica da propriedade e do mercado com a defesa liberal da liberdade individual.',
        imageEntityId: 'ideology-liberalism',
      },
      {
        slug: 'anarquismo',
        relation: 'divergencia',
        question:
          'Por que duas críticas ao Estado chegam a respostas opostas sobre o partido e a revolução?',
        reason: 'Confronta duas respostas socialistas sobre o Estado, o partido e a revolução.',
        imageEntityId: 'wiki-topic-sindicato',
      },
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        question: 'O que muda quando a disputa socialista passa pela urna?',
        reason: 'Segue a disputa entre reforma e revolução dentro da tradição socialista.',
        imageEntityId: 'wiki-topic-grande-depressao',
      },
    ],
  },
  {
    slug: 'liberalismo',
    label: 'Liberalismo',
    metaDescription:
      'O que é liberalismo: direitos individuais, Estado de direito, livre mercado, pensadores, vertentes históricas, críticas e fontes.',
    palette: 'liberal',
    connections: [
      {
        slug: 'marxismo',
        relation: 'contraste',
        lead: true,
        question: 'A liberdade formal basta para enfrentar a desigualdade material?',
        reason: 'Examina a crítica socialista à liberdade formal e à propriedade privada.',
        imageEntityId: 'work-communist-manifesto',
      },
      {
        slug: 'social-democracia',
        relation: 'aprofundamento',
        question: 'Como direitos sociais e intervenção estatal reformulam o programa liberal?',
        reason: 'Mostra como direitos sociais e intervenção estatal reformulam o programa liberal.',
        imageEntityId: 'wiki-topic-grande-depressao',
      },
      {
        slug: 'anarquismo',
        relation: 'contraste',
        question:
          'Onde termina a limitação do Estado e começa a recusa de toda autoridade estatal?',
        reason:
          'Contrasta a limitação do Estado com a recusa anarquista de toda autoridade estatal.',
        imageEntityId: 'wiki-topic-sindicato',
      },
    ],
  },
  {
    slug: 'social-democracia',
    label: 'Social-democracia',
    metaDescription:
      'O que é social-democracia: reformas graduais, Estado de bem-estar social, democracia parlamentar e disputas com socialismo e liberalismo.',
    palette: 'social-democracia',
    connections: [
      {
        slug: 'marxismo',
        relation: 'divergencia',
        lead: true,
        question: 'Reforma e revolução ainda dividem a tradição socialista?',
        reason:
          'Recupera a polêmica revisionista sobre reformas, revolução e organização da classe.',
        imageEntityId: 'work-communist-manifesto',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'O Estado de bem-estar cabe na tradição de limitação do poder?',
        reason: 'Compara o Estado de bem-estar com a tradição liberal de limitação do poder.',
        imageEntityId: 'ideology-liberalism',
      },
      {
        slug: 'anarquismo',
        relation: 'divergencia',
        question: 'A via eleitoral e sindical responde à recusa anarquista do Estado?',
        reason: 'Confronta a estratégia eleitoral e sindical com a recusa anarquista do Estado.',
        imageEntityId: 'wiki-topic-sindicato',
      },
    ],
  },
  {
    slug: 'anarquismo',
    label: 'Anarquismo',
    metaDescription:
      'O que é anarquismo: recusa ao Estado, autogestão, federalismo, correntes históricas, experiências e debates com o marxismo.',
    palette: 'anarquismo',
    connections: [
      {
        slug: 'marxismo',
        relation: 'divergencia',
        lead: true,
        question:
          'O que a ruptura com Marx revela sobre Estado, partido e ditadura do proletariado?',
        reason:
          'Retoma a ruptura entre Bakunin e Marx sobre Estado, partido e ditadura do proletariado.',
        imageEntityId: 'work-communist-manifesto',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'Ação direta e autogestão contra a via parlamentar e o Estado social?',
        reason: 'Contrasta a ação direta e a autogestão com a via parlamentar e o Estado social.',
        imageEntityId: 'wiki-topic-grande-depressao',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'Liberdade anarquista e liberdade liberal partem do mesmo problema da coerção?',
        reason: 'Distingue a liberdade anarquista da liberdade liberal e do problema da coerção.',
        imageEntityId: 'ideology-liberalism',
      },
    ],
  },
  {
    slug: 'nazismo',
    label: 'Nazismo',
    metaDescription:
      'O que foi o nazismo: ideologia e regime nacional-socialista na Alemanha, origens, antissemitismo, Estado totalitário, atores e fontes.',
    palette: 'fascismo',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'contraste',
        lead: true,
        question: 'O que o nazismo rejeita na democracia liberal e no pluralismo?',
        reason: 'Confronta a recusa nazista da democracia liberal com a tradição liberal.',
      },
      {
        slug: 'stalinismo',
        relation: 'divergencia',
        question: 'O que separa dois regimes autoritários do século XX?',
        reason: 'Distingue projetos, bases sociais e inimigos dos dois regimes.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'Como a social-democracia resistiu ao avanço nazista?',
        reason: 'Situa a resistência social-democrata diante da destruição do regime.',
      },
    ],
  },
  {
    slug: 'stalinismo',
    label: 'Stalinismo',
    metaDescription:
      'Ideologia e políticas de Stalin na URSS: industrialização, repressão, vertentes e legado.',
    palette: 'marx',
    connections: [
      {
        slug: 'marxismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como o stalinismo se apresenta como herdeiro do marxismo?',
        reason: 'Segue a disputa sobre o que o marxismo deveria ser depois de Lenin.',
      },
      {
        slug: 'nazismo',
        relation: 'contraste',
        question: 'O que aproxima e o que separa stalinismo e nazismo?',
        reason: 'Compara dois regimes autoritários com projetos e inimigos distintos.',
      },
      {
        slug: 'anarquismo',
        relation: 'divergencia',
        question: 'Por que a crítica anarquista ao Estado atinge o stalinismo?',
        reason: 'Confronta a crítica libertária com a centralização stalinista.',
      },
    ],
  },
  {
    slug: 'trabalhismo',
    label: 'Trabalhismo',
    metaDescription:
      'O que é trabalhismo no Brasil: Getúlio Vargas, PTB, CLT, sindicalismo, Estado social, reformas de base e legado histórico.',
    palette: 'social-democracia',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'O que o trabalhismo compartilha com a social-democracia?',
        reason: 'Aproxima a aposta no Estado social e nos direitos do trabalho.',
      },
      {
        slug: 'marxismo',
        relation: 'aprofundamento',
        question: 'Por que o trabalhismo não se confunde com o socialismo?',
        reason: 'Distingue a integração da classe trabalhadora ao Estado do projeto socialista.',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'Como o trabalhismo disputa a agenda liberal no Brasil?',
        reason: 'Contrasta a centralidade do Estado social com a agenda liberal.',
      },
    ],
  },
  {
    slug: 'era-vargas',
    label: 'Era Vargas',
    metaDescription:
      'O que foi a Era Vargas (1930–1945): Revolução de 1930, Constituição de 1934, Estado Novo, CLT, industrialização, trabalhismo e fontes.',
    palette: 'nacionalismo',
    connections: [
      {
        slug: 'trabalhismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que o Estado varguista deixou para o trabalhismo organizado?',
        reason:
          'Segue a institucionalização dos direitos do trabalho e a disputa política pelo legado de Vargas.',
      },
      {
        slug: 'golpe-de-1964',
        relation: 'continuidade',
        question: 'Como a crise do pacto varguista desemboca no golpe?',
        reason: 'Conecta a política de massas dos anos 1950 à ruptura de 1964.',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'Como a agenda liberal disputou o Estado varguista?',
        reason: 'Contrasta a centralização do Estado social com a crítica liberal.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'O Estado social brasileiro seguiu o modelo europeu?',
        reason: 'Compara a construção brasileira com a social-democracia europeia.',
      },
    ],
  },
  {
    slug: 'golpe-de-1964',
    label: 'Golpe de 1964',
    metaDescription:
      'O que foi o Golpe de 1964 no Brasil: crise política no governo João Goulart, atores civis e militares, justificativas e consequências.',
    palette: 'conservadorismo',
    connections: [
      {
        slug: 'era-vargas',
        relation: 'continuidade',
        lead: true,
        question: 'Quais heranças do varguismo estão em disputa em 1964?',
        reason: 'Recua até a formação do Estado social e da política de massas.',
      },
      {
        slug: 'trabalhismo',
        relation: 'contraste',
        question: 'O que o golpe interrompe no trabalhismo?',
        reason: 'Mostra a ruptura com o projeto trabalhista e com a organização sindical.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Como a esquerda interpretou a ruptura?',
        reason: 'Confronta leituras sobre classes, Estado e revolução.',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'Como a ordem e a propriedade foram invocadas?',
        reason: 'Examina a justificativa liberal-conservadora do golpe.',
      },
    ],
  },
  {
    slug: 'estado',
    label: 'Estado',
    metaDescription:
      'Soberania, monopólio da força, contratualismo, formas históricas e disputas teóricas sobre o Estado.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como o liberalismo busca limitar o poder soberano?',
        reason: 'Explora separação de poderes, constitucionalismo e direitos individuais.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Por que o marxismo interpreta o Estado como expressão de classe?',
        reason: 'Confronta a visão contratualista com a crítica materialista do Estado.',
      },
      {
        slug: 'anarquismo',
        relation: 'divergencia',
        question: 'É possível organizar a sociedade sem autoridade estatal?',
        reason: 'Examina a recusa radical do Estado e as propostas de autogestão.',
      },
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        question: 'Como o Estado social amplia direitos sem romper a democracia?',
        reason: 'Acompanha a construção do Estado de bem-estar no século XX.',
      },
    ],
  },
  {
    slug: 'revolucao',
    label: 'Revolução',
    metaDescription:
      'Rupturas políticas e sociais: ciclos revolucionários modernos, teorias, impasses e legado.',
    palette: 'marx',
    connections: [
      {
        slug: 'marxismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como o marxismo teorizou a transição revolucionária?',
        reason: 'Conecta lutas de classes, crise do Estado e estratégia revolucionária.',
      },
      {
        slug: 'estado',
        relation: 'contraste',
        question: 'O que acontece com o aparelho de Estado depois de uma ruptura?',
        reason: 'Examina como revoluções destroem ou recompõem a soberania estatal.',
      },
      {
        slug: 'anarquismo',
        relation: 'divergencia',
        question: 'A revolução precisa de partido e governo provisório?',
        reason: 'Contrasta o caminho insurreicional libertário com a tomada do poder.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'Reformas graduais substituem a ruptura revolucionária?',
        reason: 'Retoma o debate histórico entre reforma eleitoral e revolução.',
      },
    ],
  },
  {
    slug: 'karl-marx',
    label: 'Karl Marx',
    metaDescription:
      'Trajetória intelectual, crítica da economia política, obras centrais, militância e recepção de Karl Marx.',
    palette: 'marx',
    connections: [
      {
        slug: 'marxismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a obra de Marx se desdobrou em tradições políticas distintas?',
        reason: 'Acompanha a sistematização e as disputas em torno do legado marxista.',
      },
      {
        slug: 'adam-smith',
        relation: 'contraste',
        question: 'Onde Marx parte de Adam Smith e onde rompe com a economia política clássica?',
        reason: 'Compara teoria do valor-trabalho, mercado e exploração.',
      },
      {
        slug: 'revolucao',
        relation: 'aprofundamento',
        question: 'Como as revoluções de 1848 e a Comuna de Paris moldaram seu pensamento?',
        reason: 'Situa a militância de Marx nos ciclos revolucionários europeus.',
      },
      {
        slug: 'anarquismo',
        relation: 'divergencia',
        question: 'Por que Marx e Bakunin romperam na Primeira Internacional?',
        reason: 'Examina a divisão sobre partido, Estado e organização operária.',
      },
    ],
  },
  {
    slug: 'adam-smith',
    label: 'Adam Smith',
    metaDescription:
      'Iluminismo escocês, sentimentos morais, divisão do trabalho, mercado e papel do Estado em Adam Smith.',
    palette: 'liberal',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a economia política de Smith fundamentou a tradição liberal?',
        reason: 'Conecta liberdade de comércio, instituições e limites da intervenção estatal.',
      },
      {
        slug: 'karl-marx',
        relation: 'contraste',
        question: 'Como Marx leu e criticou A Riqueza das Nações?',
        reason: 'Contrasta divisão do trabalho, valor e conflito distributivo.',
      },
      {
        slug: 'estado',
        relation: 'aprofundamento',
        question: 'Quais funções públicas Smith atribui ao soberano?',
        reason: 'Desfaz a caricatura do Estado mínimo absoluto e mostra suas atribuições.',
      },
    ],
  },
  {
    slug: 'segunda-guerra-mundial',
    label: 'Segunda Guerra Mundial',
    metaDescription:
      'Origens, frentes, regimes em confronto, Holocausto, participação brasileira e nova ordem global.',
    palette: 'fascismo',
    connections: [
      {
        slug: 'nazismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como o projeto expansionista e racial nazista levou à guerra total?',
        reason: 'Detalha a ideologia e a estrutura do regime que deflagrou o conflito na Europa.',
      },
      {
        slug: 'stalinismo',
        relation: 'contraste',
        question: 'Qual foi o papel da URSS na frente oriental e na ordem pós-1945?',
        reason: 'Examina o regime soviético, o pacto de 1939 e a vitória sobre o Eixo.',
      },
      {
        slug: 'era-vargas',
        relation: 'continuidade',
        question: 'Como a entrada do Brasil na guerra abalou o Estado Novo?',
        reason: 'Liga a FEB na Itália à crise interna da ditadura varguista.',
      },
      {
        slug: 'estado',
        relation: 'aprofundamento',
        question: 'Como o pós-guerra redesenhou a soberania e as instituições internacionais?',
        reason: 'Conecta o fim do conflito à ONU e ao Estado de bem-estar social.',
      },
    ],
  },
  {
    slug: 'ditadura-militar-brasileira',
    label: 'Ditadura militar brasileira',
    metaDescription:
      'Regime de 1964–1985: Atos Institucionais, censura, repressão, economia, resistência e transição democrática.',
    palette: 'conservadorismo',
    connections: [
      {
        slug: 'golpe-de-1964',
        relation: 'continuidade',
        lead: true,
        question: 'Como a derrubada de João Goulart abriu 21 anos de regime militar?',
        reason: 'Recua à crise de 1964 e aos atores civis e militares da ruptura.',
      },
      {
        slug: 'era-vargas',
        relation: 'contraste',
        question: 'O que aproxima e o que separa o Estado Novo da ditadura de 1964?',
        reason: 'Compara dois regimes autoritários brasileiros em projetos e bases sociais.',
      },
      {
        slug: 'trabalhismo',
        relation: 'contraste',
        question: 'Como o regime reprimiu sindicatos e o legado trabalhista?',
        reason: 'Mostra intervenções sindicais, arrocho salarial e reorganização operária.',
      },
      {
        slug: 'estado',
        relation: 'aprofundamento',
        question: 'Como os Atos Institucionais subordinaram o Congresso e o Judiciário?',
        reason: 'Analisa a fachada constitucional e a doutrina de segurança nacional.',
      },
    ],
  },
  {
    slug: 'capitalismo',
    label: 'Capitalismo',
    metaDescription:
      'O que é capitalismo: propriedade privada, acumulação, trabalho assalariado, crises cíclicas, modelos institucionais e debates.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como o ideário liberal justifica propriedade privada, concorrência e mercados?',
        reason: 'Examina as bases jurídicas e econômicas da economia de mercado.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Por que a crítica marxista vê exploração e crise na acumulação de capital?',
        reason: 'Confronta mais-valia, divisão de classes e limites estruturais do capital.',
      },
      {
        slug: 'adam-smith',
        relation: 'aprofundamento',
        question: 'Que papel Adam Smith atribui à divisão do trabalho e ao Estado na riqueza?',
        reason: 'Retoma o texto fundador da economia política clássica sobre mercado e comércio.',
      },
    ],
  },
  {
    slug: 'feminismo',
    label: 'Feminismo',
    metaDescription:
      'O que é feminismo: cidadania, sufrágio, autonomia corporal, trabalho reprodutivo, vertentes e lutas brasileiras.',
    palette: 'feminismo',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como autoras feministas tensionaram o universalismo liberal desde 1791?',
        reason: 'Retoma Wollstonecraft, Mill e a ampliação da igualdade civil e política.',
      },
      {
        slug: 'marxismo',
        relation: 'divergencia',
        question: 'Qual a relação entre trabalho reprodutivo doméstico e exploração capitalista?',
        reason: 'Analisa o diálogo e os atritos entre feminismo socialista e crítica de classe.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question: 'O que o movimento de mulheres conquistou na Constituinte de 1987–1988?',
        reason: 'Liga a Carta das Mulheres aos direitos civis e sociais inscritos em 1988.',
      },
    ],
  },
  {
    slug: 'constituicao-brasileira-de-1988',
    label: 'Constituição Brasileira de 1988',
    metaDescription:
      'Constituição de 1988: Assembleia Constituinte, direitos fundamentais, cláusulas pétreas, SUS, federalismo e debates.',
    palette: 'atlas',
    connections: [
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'contraste',
        lead: true,
        question: 'Como a Constituição Cidadã rompeu com os Atos Institucionais de 1964–1985?',
        reason:
          'Contrasta o ordenamento autoritário anterior com as garantias fundamentais de 1988.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question: 'Como cláusulas pétreas e sufrágio universal sustentam o ciclo democrático?',
        reason: 'Aproxima a arquitetura constitucional de 1988 da teoria democrática comparada.',
      },
      {
        slug: 'estado',
        relation: 'continuidade',
        question: 'Como a Carta redesenhou o federalismo, os três Poderes e a seguridade social?',
        reason: 'Examina a organização jurídica e administrativa do Estado brasileiro vigente.',
      },
    ],
  },
  {
    slug: 'democracia',
    label: 'Democracia',
    metaDescription:
      'O que é democracia: sufrágio universal, Estado de direito, parlamentarismo, presidencialismo, poliarquia e erosão institucional.',
    palette: 'liberal',
    connections: [
      {
        slug: 'estado',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como constituições e separação de poderes limitam o poder estatal?',
        reason: 'Conecta legitimidade eleitoral à arquitetura jurídica do Estado moderno.',
      },
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        question:
          'Onde a democracia representativa converge e tensiona com o liberalismo político?',
        reason: 'Examina direitos de minorias, imprensa livre e regra majoritária.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'aprofundamento',
        question:
          'Como a Constituição de 1988 institucionalizou o mais longo ciclo democrático brasileiro?',
        reason: 'Observa regras eleitorais, participação social e desafios pós-redemocratização.',
      },
    ],
  },
  {
    slug: 'fascismo',
    label: 'Fascismo',
    metaDescription:
      'O que é fascismo: ultranacionalismo, partido único, violência política, corporativismo e comparações históricas.',
    palette: 'fascismo',
    connections: [
      {
        slug: 'nazismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Onde o fascismo italiano converge com o nazismo e onde deles diverge?',
        reason: 'Compara corporativismo estatal, racismo biológico e mobilização de massas.',
      },
      {
        slug: 'era-vargas',
        relation: 'contraste',
        question: 'Como o Estado Novo brasileiro se diferenciou do fascismo europeu?',
        reason: 'Confronta censura e corporativismo sindical com a repressão ao integralismo.',
      },
      {
        slug: 'segunda-guerra-mundial',
        relation: 'continuidade',
        question: 'Como a expansão fascista levou às alianças e frentes da guerra total?',
        reason: 'Conecta regimes do Eixo, mobilização militar e derrota em 1945.',
      },
    ],
  },
  {
    slug: 'guerra-fria',
    label: 'Guerra Fria',
    metaDescription:
      'Ordem bipolar EUA–URSS (1947–1991): contenção, dissuasão nuclear, conflitos periféricos, América Latina e dissolução.',
    palette: 'tissi',
    connections: [
      {
        slug: 'segunda-guerra-mundial',
        relation: 'continuidade',
        lead: true,
        question: 'Como o desfecho de 1945 dividiu a Europa e originou os blocos rivais?',
        reason: 'Liga as conferências aliadas do pós-guerra à ordem bipolar.',
      },
      {
        slug: 'golpe-de-1964',
        relation: 'aprofundamento',
        question: 'Como a disputa hemisférica influenciou rupturas democráticas na América Latina?',
        reason: 'Analisa doutrina de segurança nacional e reação dos Estados Unidos em 1964.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Como o alinhamento anticomunista moldou o regime de 1964–1985?',
        reason: 'Acompanha geopolítica, segurança interna e transição política brasileira.',
      },
    ],
  },
  {
    slug: 'iluminismo',
    label: 'Iluminismo',
    metaDescription:
      'Século das Luzes: autonomia da razão, esfera pública, contratualismo, tolerância religiosa e tensões coloniais.',
    palette: 'liberal',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a crítica iluminista ao absolutismo estruturou o ideário liberal?',
        reason: 'Conecta direitos individuais, tolerância e governo limitado por leis.',
      },
      {
        slug: 'adam-smith',
        relation: 'aprofundamento',
        question: 'Que lugar o Iluminismo escocês ocupa na obra de Adam Smith?',
        reason: 'Articula filosofia moral, sociabilidade e economia política no século XVIII.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question:
          'De que modo contratualismo e soberania popular abriram espaço à democracia moderna?',
        reason: 'Examina cidadania, separação de poderes e limites do universalismo ilustrado.',
      },
    ],
  },
  {
    slug: 'escravidao-e-abolicao',
    label: 'Escravidão e abolição',
    metaDescription:
      'Sistema escravista no Brasil (séculos XVI–XIX), resistência negra, leis graduais, Lei Áurea e pós-abolição.',
    palette: 'atlas',
    connections: [
      {
        slug: 'capitalismo',
        relation: 'aprofundamento',
        lead: true,
        question:
          'Como o trabalho escravizado se articulou à economia atlântica e ao mercado mundial?',
        reason: 'Examina tráfico atlântico, plantation exportadora e acumulação de capital.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question:
          'Por que a abolição formal em 1888 não assegurou cidadania plena à população negra?',
        reason: 'Contrasta exclusão eleitoral, trabalho rural e disputas por direitos civis.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question:
          'Como a Constituinte de 1988 tratou igualdade racial, racismo e terras quilombolas?',
        reason: 'Liga as demandas históricas do movimento negro às garantias constitucionais.',
      },
    ],
  },
  {
    slug: 'revolucao-francesa',
    label: 'Revolução Francesa',
    metaDescription:
      'Ruptura com o Antigo Regime (1789–1799): soberania popular, Declaração de 1789, jacobinismo, Haiti e impacto nas Américas.',
    palette: 'liberal',
    connections: [
      {
        slug: 'iluminismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como as ideias das Luzes alimentaram a ruptura com o absolutismo em 1789?',
        reason: 'Liga contratualismo, soberania popular e crítica aos privilégios estamentais.',
      },
      {
        slug: 'revolucao',
        relation: 'aprofundamento',
        question: 'Por que 1789 moldou o conceito moderno de revolução política e social?',
        reason: 'Situa a experiência francesa no ciclo comparado das revoluções modernas.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'continuidade',
        question: 'O que a Declaração de 1789 inaugurou e quem ela deixou de fora?',
        reason:
          'Conecta os direitos do homem e do cidadão às disputas abolicionistas e feministas.',
      },
    ],
  },
  {
    slug: 'direitos-humanos',
    label: 'Direitos humanos',
    metaDescription:
      'História e disputas dos direitos humanos: declarações modernas, ONU e DUDH (1948), cortes internacionais e caso brasileiro.',
    palette: 'social-democracia',
    connections: [
      {
        slug: 'segunda-guerra-mundial',
        relation: 'continuidade',
        lead: true,
        question: 'Como o pós-1945 e o Holocausto impulsionaram a Declaração Universal de 1948?',
        reason: 'Relaciona o colapso dos regimes totalitários à arquitetura jurídica da ONU.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question: 'Como a Constituição de 1988 incorporou garantias fundamentais e tratados?',
        reason: 'Mostra a recepção dos direitos civis, políticos e sociais na redemocratização.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question: 'Por que direitos fundamentais limitam decisões majoritárias na democracia?',
        reason:
          'Examina a tensão entre soberania popular, Estado de direito e proteção de minorias.',
      },
    ],
  },
  {
    slug: 'nacionalismo',
    label: 'Nacionalismo',
    metaDescription:
      'Formação do Estado-nação, nacionalismo cívico e étnico, lutas anticoloniais, nacional-desenvolvimentismo e ultranacionalismo.',
    palette: 'nacionalismo',
    connections: [
      {
        slug: 'estado',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como o princípio nacional se fundiu ao Estado territorial moderno?',
        reason: 'Analisa soberania, língua oficial, fronteiras e cidadania nacional.',
      },
      {
        slug: 'fascismo',
        relation: 'divergencia',
        question: 'Onde o nacionalismo cívico se separa do ultranacionalismo autoritário?',
        reason: 'Contrasta projetos de autodeterminação com mobilização excludente e militarista.',
      },
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'contraste',
        question: 'Como movimentos anticoloniais mobilizaram a ideia de nação na África e na Ásia?',
        reason: 'Mostra o papel do nacionalismo nas independências do século XX.',
      },
    ],
  },
  {
    slug: 'colonialismo-e-imperialismo',
    label: 'Colonialismo e imperialismo',
    metaDescription:
      'Expansão colonial moderna, partilha imperialista no século XIX, descolonização, dependência e heranças no Brasil.',
    palette: 'nacionalismo',
    connections: [
      {
        slug: 'capitalismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como a expansão colonial e imperial se ligou à acumulação capitalista global?',
        reason: 'Conecta mercantilismo, divisão internacional do trabalho e capital financeiro.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'continuidade',
        question: 'Qual foi o papel do tráfico atlântico na montagem do sistema colonial?',
        reason: 'Liga a economia colonial brasileira à escravidão em larga escala.',
      },
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        question: 'Como as lutas de descolonização se cruzaram com a disputa EUA–URSS?',
        reason: 'Examina independências afro-asiáticas e o Movimento dos Não Alinhados.',
      },
    ],
  },
  {
    slug: 'populismos',
    label: 'Populismos',
    metaDescription:
      'Conceito disputado na ciência política: povo contra elites, liderança carismática, vertentes e debates na América Latina.',
    palette: 'atlas',
    connections: [
      {
        slug: 'democracia',
        relation: 'contraste',
        lead: true,
        question: 'O populismo ameaça a democracia liberal ou expõe crises de representação?',
        reason: 'Contrasta interpretações sobre plebiscito, instituições e participação popular.',
      },
      {
        slug: 'era-vargas',
        relation: 'aprofundamento',
        question: 'Por que a historiografia brasileira revisou o rótulo de populismo para Vargas?',
        reason: 'Discute a passagem do conceito clássico para os estudos sobre trabalhismo.',
      },
      {
        slug: 'trabalhismo',
        relation: 'divergencia',
        question: 'O que distingue organização trabalhista autônoma de manipulação carismática?',
        reason: 'Mostra sindicatos, direitos sociais e agência dos trabalhadores no Brasil.',
      },
    ],
  },
  {
    slug: 'primeira-republica',
    label: 'Primeira República',
    metaDescription:
      'Brasil (1889–1930): Proclamação da República, Constituição de 1891, oligarquias, coronelismo, revoltas e crise de 1930.',
    palette: 'nacionalismo',
    connections: [
      {
        slug: 'era-vargas',
        relation: 'continuidade',
        lead: true,
        question: 'Como a crise das oligarquias em 1930 abriu caminho para o governo Vargas?',
        reason: 'Conecta o colapso do pacto estadual à centralização estatal pós-1930.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'continuidade',
        question: 'Que lugar a República recém-proclamada reservou aos libertos após 1888?',
        reason: 'Examina exclusão do voto analfabeto, trabalho rural e mobilizações negras.',
      },
      {
        slug: 'getulio-vargas',
        relation: 'aprofundamento',
        question:
          'Como Getúlio Vargas transitou da política gaúcha à chefia do Governo Provisório?',
        reason: 'Acompanha a trajetória política forjada nos quadros da Primeira República.',
      },
    ],
  },
  {
    slug: 'getulio-vargas',
    label: 'Getúlio Vargas',
    metaDescription:
      'Trajetória política de Getúlio Vargas (1930–1954): centralização, Estado Novo, CLT, industrialização, PTB e crise de 1954.',
    palette: 'nacionalismo',
    connections: [
      {
        slug: 'era-vargas',
        relation: 'aprofundamento',
        lead: true,
        question:
          'Como o período 1930–1945 reorganizou o Estado, a economia e o trabalho no Brasil?',
        reason: 'Amplia a biografia política para a estrutura institucional do ciclo varguista.',
      },
      {
        slug: 'trabalhismo',
        relation: 'continuidade',
        question: 'Como o projeto trabalhista sobreviveu a 1954 e chegou ao governo João Goulart?',
        reason: 'Liga a carta-testamento e o PTB às disputas pelas reformas de base.',
      },
      {
        slug: 'primeira-republica',
        relation: 'contraste',
        question: 'Com quais estruturas da República oligárquica Vargas rompeu em 1930?',
        reason: 'Contrasta federalismo oligárquico e centralização administrativa.',
      },
    ],
  },
  {
    slug: 'meio-ambiente-e-justica-climatica',
    label: 'Meio ambiente e justiça climática',
    metaDescription:
      'Crise climática, ecologia política, governança ambiental global, desigualdade socioambiental e debates sobre a Amazônia.',
    palette: 'ecologismo',
    connections: [
      {
        slug: 'capitalismo',
        relation: 'contraste',
        lead: true,
        question: 'Crescimento econômico contínuo é compatível com os limites planetários?',
        reason: 'Confronta transição verde de mercado, ecossocialismo e decrescimento.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'aprofundamento',
        question: 'Como o direito ao meio ambiente equilibrado entrou nas constituições e na ONU?',
        reason: 'Conecta justiça climática, povos indígenas e proteção intergeracional.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question: 'O que estabelece o artigo 225 da Constituição de 1988 sobre o meio ambiente?',
        reason: 'Situa o marco constitucional brasileiro na proteção da Amazônia e dos biomas.',
      },
    ],
  },
  {
    slug: 'tecnologia-e-poder',
    label: 'Tecnologia e poder',
    metaDescription:
      'Plataformas digitais, dados, vigilância, automação do trabalho, inteligência artificial, soberania digital e democracia.',
    palette: 'atlas',
    connections: [
      {
        slug: 'capitalismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como dados, plataformas e automação transformam a acumulação capitalista?',
        reason:
          'Examina capitalismo de vigilância, monopólios digitais e precarização do trabalho.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question:
          'Como algoritmos, desinformação e concentração de plataformas afetam o debate público?',
        reason: 'Analisa regulação digital, liberdade de expressão e integridade eleitoral.',
      },
      {
        slug: 'estado',
        relation: 'aprofundamento',
        question:
          'Que instrumentos o Estado tem para regular infraestruturas digitais transnacionais?',
        reason: 'Discute soberania de dados, privacidade e governança de inteligência artificial.',
      },
    ],
  },
  {
    slug: 'revolucao-russa',
    label: 'Revolução Russa',
    metaDescription:
      'Revolução de 1917: queda da autocracia czarista, sovietes, Outubro bolchevique, Guerra Civil, NEP e repercussão global.',
    palette: 'marx',
    connections: [
      {
        slug: 'uniao-sovietica',
        relation: 'continuidade',
        lead: true,
        question: 'Como a vitória bolchevique em 1917 levou à criação da União Soviética em 1922?',
        reason: 'Acompanha a passagem da guerra civil e da NEP para o Estado soviético.',
      },
      {
        slug: 'primeira-guerra-mundial',
        relation: 'aprofundamento',
        question: 'Por que o desgaste militar na Primeira Guerra acelerou o colapso do czarismo?',
        reason: 'Liga derrota no front, crise de abastecimento e Paz de Brest-Litovsk.',
      },
      {
        slug: 'marxismo',
        relation: 'aprofundamento',
        question: 'Como Lênin e os bolcheviques adaptaram o marxismo a um império agrário?',
        reason: 'Examina partido de vanguarda, sovietes e ruptura com a Segunda Internacional.',
      },
    ],
  },
  {
    slug: 'revolucao-cubana',
    label: 'Revolução Cubana',
    metaDescription:
      'Revolução de 1959 em Cuba: guerrilha em Sierra Maestra, reformas sociais, Crise dos Mísseis e impacto na América Latina.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como Cuba se tornou epicentro da Crise dos Mísseis de 1962 na Guerra Fria?',
        reason: 'Situa o embargo dos EUA e o alinhamento com a URSS na disputa bipolar.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'contraste',
        question:
          'Como o exemplo cubano influenciou a esquerda armada e o anticomunismo no Brasil?',
        reason:
          'Conecta a doutrina de segurança nacional às disputas latino-americanas dos anos 1960.',
      },
      {
        slug: 'revolucao',
        relation: 'aprofundamento',
        question: 'O que diferenciou a via guerrilheira cubana de outras revoluções do século XX?',
        reason: 'Compara o foco rural com insurreições urbanas e lutas anticoloniais.',
      },
    ],
  },
  {
    slug: 'guerra-do-paraguai',
    label: 'Guerra do Paraguai',
    metaDescription:
      'Guerra da Tríplice Aliança (1864–1870): geopolítica platina, Exército Brasileiro, devastação do Paraguai e crise do Império.',
    palette: 'atlas',
    connections: [
      {
        slug: 'escravidao-e-abolicao',
        relation: 'continuidade',
        lead: true,
        question:
          'Por que o alistamento de negros libertos acelerou a crise da escravidão no Brasil?',
        reason:
          'Liga a volta dos Voluntários da Pátria à campanha abolicionista e à Lei do Ventre Livre.',
      },
      {
        slug: 'primeira-republica',
        relation: 'continuidade',
        question: 'Como o fortalecimento político do Exército após 1870 preparou 1889?',
        reason: 'Conecta a Questão Militar à queda da monarquia e à Proclamação da República.',
      },
      {
        slug: 'nacionalismo',
        relation: 'aprofundamento',
        question:
          'Como o conflito consolidou fronteiras e identidades nacionais na Bacia do Prata?',
        reason: 'Examina a afirmação estatal de Brasil, Argentina, Uruguai e Paraguai.',
      },
    ],
  },
  {
    slug: 'independencia-do-brasil',
    label: 'Independência do Brasil',
    metaDescription:
      'Processo de 1808–1825: corte no Rio de Janeiro, Cortes de Lisboa, 7 de Setembro, guerras provinciais e unidade territorial.',
    palette: 'atlas',
    connections: [
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'contraste',
        lead: true,
        question: 'Em que a emancipação brasileira divergiu das independências hispano-americanas?',
        reason:
          'Contrasta ruptura republicana fragmentada com continuidade monárquica e territorial.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'continuidade',
        question:
          'Por que a independência política de 1822 manteve intacto o trabalho escravizado?',
        reason: 'Mostra o pacto das elites agrárias na preservação da escravidão sob o Império.',
      },
      {
        slug: 'revolucao-francesa',
        relation: 'aprofundamento',
        question:
          'Como as guerras napoleônicas forçaram a transferência da corte portuguesa em 1808?',
        reason: 'Liga o bloqueio continental na Europa à abertura dos portos no Brasil.',
      },
    ],
  },
  {
    slug: 'revolucao-industrial',
    label: 'Revolução Industrial',
    metaDescription:
      'Industrialização moderna: máquina a vapor, sistema fabril, urbanização, trabalho assalariado, crises e transformações globais.',
    palette: 'atlas',
    connections: [
      {
        slug: 'capitalismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como a mecanização e a fábrica consolidaram o capitalismo industrial moderno?',
        reason: 'Examina produtividade, capital fixo, divisão do trabalho e mercados globais.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question:
          'Por que as condições fabris do século XIX fundamentaram a crítica de Marx e Engels?',
        reason: 'Liga jornadas extensas, trabalho infantil e surgimento do proletariado urbano.',
      },
      {
        slug: 'meio-ambiente-e-justica-climatica',
        relation: 'continuidade',
        question: 'Por que a queima em massa de carvão inaugura a curva moderna de emissões?',
        reason: 'Conecta matriz fóssil industrial às mudanças climáticas contemporâneas.',
      },
    ],
  },
  {
    slug: 'primeira-guerra-mundial',
    label: 'Primeira Guerra Mundial',
    metaDescription:
      'Conflito de 1914–1918: imperialismo, alianças, trincheiras, queda de quatro impérios, Tratado de Versalhes e entre-guerras.',
    palette: 'atlas',
    connections: [
      {
        slug: 'segunda-guerra-mundial',
        relation: 'continuidade',
        lead: true,
        question: 'Como a paz instável de Versalhes alimentou o revisionismo que levou a 1939?',
        reason: 'Examina reparações, crise econômica e ascensão de regimes autoritários na Europa.',
      },
      {
        slug: 'revolucao-russa',
        relation: 'continuidade',
        question: 'De que modo a guerra total precipitou a queda dos Romanov em 1917?',
        reason: 'Conecta derrotas no front oriental às revoluções de Fevereiro e Outubro.',
      },
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'aprofundamento',
        question: 'Qual foi o peso da rivalidade imperialista na deflagração do conflito em 1914?',
        reason: 'Mostra disputas coloniais, corrida armamentista e tropas coloniais no front.',
      },
    ],
  },
  {
    slug: 'uniao-sovietica',
    label: 'União Soviética',
    metaDescription:
      'URSS (1922–1991): partido único, planos quinquenais, Segunda Guerra, superpotência nuclear, Perestroika e dissolução.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        lead: true,
        question:
          'Como a URSS disputou hegemonia geopolítica, tecnológica e ideológica com os EUA?',
        reason: 'Analisa Pacto de Varsóvia, corrida espacial, crises do bloco e distensão.',
      },
      {
        slug: 'revolucao-russa',
        relation: 'continuidade',
        question: 'Que instituições nascidas em 1917 moldaram a federação soviética de 1922?',
        reason: 'Liga o partido bolchevique e os sovietes à estrutura estatal da URSS.',
      },
      {
        slug: 'segunda-guerra-mundial',
        relation: 'aprofundamento',
        question: 'Por que a frente oriental foi decisiva para a derrota da Alemanha nazista?',
        reason: 'Retoma Stalingrado, sacrifício demográfico e reorganização da Europa Oriental.',
      },
    ],
  },
  {
    slug: 'uniao-europeia',
    label: 'União Europeia',
    metaDescription:
      'Integração europeia pós-1945: CECA, Tratado de Roma, Maastricht, mercado único, euro, ampliação a leste e debates atuais.',
    palette: 'atlas',
    connections: [
      {
        slug: 'segunda-guerra-mundial',
        relation: 'continuidade',
        lead: true,
        question: 'Como o trauma de 1939–1945 impulsionou a cooperação supranacional na Europa?',
        reason:
          'Mostra a busca por paz duradoura entre França e Alemanha via integração econômica.',
      },
      {
        slug: 'estado',
        relation: 'contraste',
        question:
          'Como a União Europeia compartilha soberania entre Estados-membros e instituições comuns?',
        reason: 'Examina Parlamento Europeu, Comissão, Corte de Justiça e déficit democrático.',
      },
      {
        slug: 'nacionalismo',
        relation: 'contraste',
        question:
          'Por que o euroceticismo e o Brexit reacenderam o debate sobre soberania nacional?',
        reason: 'Contrasta integração supranacional com pressões identitárias e fiscais.',
      },
    ],
  },
  {
    slug: 'imperio-do-brasil',
    label: 'Império do Brasil',
    metaDescription:
      'Monarquia brasileira (1822–1889): Constituição de 1824, Poder Moderador, Regência, Segundo Reinado, café, escravidão e queda.',
    palette: 'atlas',
    connections: [
      {
        slug: 'independencia-do-brasil',
        relation: 'continuidade',
        lead: true,
        question: 'Como a ruptura de 1822 estruturou a monarquia constitucional brasileira?',
        reason: 'Liga a emancipação política à Constituição de 1824 e ao Estado unitário.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'aprofundamento',
        question: 'Por que o fim da escravidão em 1888 abalou a base política da monarquia?',
        reason:
          'Examina a dependência escravista do Segundo Reinado e a ruptura com os fazendeiros.',
      },
      {
        slug: 'primeira-republica',
        relation: 'contraste',
        question: 'O que mudou — e o que permaneceu — na passagem do Império para a República?',
        reason: 'Contrasta centralização monárquica com o federalismo oligárquico pós-1889.',
      },
    ],
  },
  {
    slug: 'sindicalismo',
    label: 'Sindicalismo',
    metaDescription:
      'Movimento sindical: greves, negociação coletiva, anarcossindicalismo, corporativismo da CLT, novo sindicalismo e trabalho digital.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-industrial',
        relation: 'continuidade',
        lead: true,
        question: 'Como o sistema fabril deu origem às primeiras associações operárias e greves?',
        reason: 'Liga as condições industriais do século XIX à organização coletiva do trabalho.',
      },
      {
        slug: 'trabalhismo',
        relation: 'aprofundamento',
        question: 'Qual foi o impacto da CLT e da estrutura sindical estatal no Brasil?',
        reason: 'Examina unicidade sindical, direitos trabalhistas e disputas por autonomia.',
      },
      {
        slug: 'redemocratizacao-do-brasil',
        relation: 'continuidade',
        question: 'Qual foi o papel das greves do ABC na crise da ditadura militar?',
        reason: 'Conecta o novo sindicalismo ao surgimento de centrais e partidos nos anos 1980.',
      },
    ],
  },
  {
    slug: 'globalizacao',
    label: 'Globalização',
    metaDescription:
      'Integração econômica, financeira e cultural em escala planetária: cadeias produtivas, OMC, desigualdade e soberania estatal.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoliberalismo',
        relation: 'aprofundamento',
        lead: true,
        question:
          'Como a liberalização comercial e financeira dos anos 1980–1990 acelerou a globalização?',
        reason: 'Relaciona desregulação de capitais, privatizações e cadeias globais de valor.',
      },
      {
        slug: 'capitalismo',
        relation: 'aprofundamento',
        question:
          'A globalização contemporânea é uma fase inédita ou continuidade da expansão capitalista?',
        reason: 'Compara a primeira onda global (1870–1914) com a financeirização pós-1970.',
      },
      {
        slug: 'tecnologia-e-poder',
        relation: 'continuidade',
        question: 'Como internet, plataformas e logística digital redesenharam a economia global?',
        reason: 'Mostra fluxos instantâneos de dados, trabalho remoto e concentração tecnológica.',
      },
    ],
  },
  {
    slug: 'neoliberalismo',
    label: 'Neoliberalismo',
    metaDescription:
      'Do Colóquio Walter Lippmann e Hayek às reformas de Thatcher, Reagan, Chile e anos 1990 na América Latina: Estado, mercado e críticas.',
    palette: 'liberal',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'divergencia',
        lead: true,
        question: 'O que diferencia o neoliberalismo do século XX do liberalismo clássico?',
        reason:
          'Contrasta laissez-faire oitocentista com o papel ativo do Estado na ordem de mercado.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'Como o programa neoliberal contestou o Estado de bem-estar social pós-1945?',
        reason: 'Analisa ajuste fiscal, privatizações e respostas da terceira via.',
      },
      {
        slug: 'globalizacao',
        relation: 'continuidade',
        question: 'Como o Consenso de Washington conectou reformas domésticas à abertura global?',
        reason: 'Situa a abertura comercial e financeira na América Latina nos anos 1990.',
      },
    ],
  },
  {
    slug: 'redemocratizacao-do-brasil',
    label: 'Redemocratização do Brasil',
    metaDescription:
      'Transição política brasileira (1974–1989): abertura lenta, anistia, greves, Diretas Já, Constituinte e retorno do voto direto.',
    palette: 'atlas',
    connections: [
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'contraste',
        lead: true,
        question: 'Como o regime de 1964–1985 negociou a transição sob pressão social e econômica?',
        reason: 'Recua às crises do milagre econômico, distensão e revogação do AI-5.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question:
          'Por que a Constituinte de 1987–1988 foi o marco institucional da nova República?',
        reason: 'Liga mobilização popular e Diretas Já às garantias da Carta de 1988.',
      },
      {
        slug: 'sindicalismo',
        relation: 'aprofundamento',
        question:
          'Como o movimento operário e movimentos sociais aceleraram o fim da tutela militar?',
        reason: 'Mostra greves do ABC, anistia ampla e reorganização partidária.',
      },
    ],
  },
  {
    slug: 'democracia-crista',
    label: 'Democracia cristã',
    metaDescription:
      'Tradição política inspirada na doutrina social cristã: economia social de mercado, integração europeia e atuação na América Latina.',
    palette: 'atlas',
    connections: [
      {
        slug: 'uniao-europeia',
        relation: 'continuidade',
        lead: true,
        question:
          'Qual foi o papel de lideranças democrata-cristãs na fundação da integração europeia?',
        reason: 'Liga Schuman, Adenauer e De Gasperi à CECA e ao Tratado de Roma.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question:
          'Onde a economia social de mercado converge e diverge do bem-estar social-democrata?',
        reason: 'Compara subsidiariedade, redes comunitárias e modelos de proteção social.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question:
          'Como partidos confessionais se integraram ao pluralismo democrático no século XX?',
        reason: 'Examina a conciliação entre valores religiosos, laicidade e Estado de direito.',
      },
    ],
  },
  {
    slug: 'federalismo',
    label: 'Federalismo',
    metaDescription:
      'Arquitetura federativa: autonomia regional e unidade nacional, EUA (1787), federalismo brasileiro (1891–1988) e partilha fiscal.',
    palette: 'atlas',
    connections: [
      {
        slug: 'estado',
        relation: 'aprofundamento',
        lead: true,
        question:
          'Como o Estado federal reparte soberania e competências frente ao Estado unitário?',
        reason:
          'Analisa constituição escrita, Senado, cortes constitucionais e autonomia subnacional.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question:
          'Por que a Constituição de 1988 inovou ao incluir os municípios como entes federativos?',
        reason: 'Examina o federalismo cooperativo em saúde, educação e repartição tributária.',
      },
      {
        slug: 'primeira-republica',
        relation: 'contraste',
        question: 'Como o federalismo oligárquico de 1891 diferiu do pacto federativo de 1988?',
        reason: 'Contrasta autonomia estadual desigual com mecanismos modernos de equalização.',
      },
    ],
  },
  {
    slug: 'descolonizacao',
    label: 'Descolonização',
    metaDescription:
      'Descolonização: das independências asiáticas e africanas ao Movimento Não Alinhado, à Resolução 1514 da ONU e ao debate sobre neocolonialismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'continuidade',
        lead: true,
        question: 'Que estruturas coloniais as independências do século XX precisaram desmontar?',
        reason:
          'Recua à partilha imperial e aos mecanismos de dominação que a descolonização enfrentou.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Como a rivalidade entre Washington e Moscou moldou as lutas de libertação?',
        reason: 'Mostra a disputa das superpotências por aliados entre os novos Estados.',
      },
      {
        slug: 'nacionalismo',
        relation: 'contraste',
        question: 'O nacionalismo anticolonial é o mesmo nacionalismo dos Estados europeus?',
        reason: 'Compara a nação como projeto de libertação e como projeto de expansão.',
      },
    ],
  },
  {
    slug: 'republicanismo',
    label: 'Republicanismo',
    metaDescription:
      'Republicanismo: coisa pública, virtude cívica e liberdade como não-dominação, de Roma e Maquiavel às revoluções atlânticas e à República brasileira.',
    palette: 'atlas',
    connections: [
      {
        slug: 'iluminismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como Montesquieu e Rousseau reelaboraram a ideia de república?',
        reason:
          'Liga a tradição clássica às teorias do século XVIII sobre soberania e separação de poderes.',
      },
      {
        slug: 'primeira-republica',
        relation: 'aprofundamento',
        question: 'O que a República brasileira de 1889 realizou do ideário republicano?',
        reason:
          'Examina a experiência brasileira entre o federalismo de 1891 e o domínio oligárquico.',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'Liberdade como não-interferência ou como não-dominação?',
        reason: 'Confronta as duas concepções de liberdade que estruturam o debate contemporâneo.',
      },
    ],
  },
  {
    slug: 'anarcossindicalismo',
    label: 'Anarcossindicalismo',
    metaDescription:
      'Anarcossindicalismo: ação direta, greve geral e autogestão, da Primeira Internacional à CNT espanhola e à greve geral de 1917 em São Paulo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'anarquismo',
        relation: 'continuidade',
        lead: true,
        question: 'Que ideias anarquistas o sindicalismo revolucionário levou para as fábricas?',
        reason: 'Volta à tradição de Proudhon, Bakunin e Kropotkin que formou a corrente.',
      },
      {
        slug: 'sindicalismo',
        relation: 'aprofundamento',
        question: 'Como o anarcossindicalismo se diferenciou do sindicalismo reformista?',
        reason: 'Situa a corrente na história mais ampla da organização dos trabalhadores.',
      },
      {
        slug: 'trabalhismo',
        relation: 'contraste',
        question: 'Por que o sindicato oficial da Era Vargas rompeu com a tradição anarquista?',
        reason: 'Contrasta a autonomia operária com o sindicalismo tutelado pelo Estado.',
      },
    ],
  },
  {
    slug: 'tecnocracia',
    label: 'Tecnocracia',
    metaDescription:
      'Tecnocracia: governo por especialistas, de Saint-Simon e do movimento dos anos 1930 aos economistas da ditadura brasileira e aos gabinetes técnicos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'estado',
        relation: 'continuidade',
        lead: true,
        question: 'Como a burocracia moderna abriu espaço para o governo de especialistas?',
        reason: 'Liga a tecnocracia à formação do Estado administrativo e à burocracia weberiana.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Por que o regime de 1964 apostou em economistas e planejadores?',
        reason: 'Examina a aliança entre militares e tecnocratas no planejamento econômico.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question: 'Quem deve decidir: especialistas ou cidadãos?',
        reason: 'Confronta competência técnica e soberania popular.',
      },
    ],
  },
  {
    slug: 'escola-keynesiana',
    label: 'Escola keynesiana',
    metaDescription:
      'Escola keynesiana: demanda efetiva, política anticíclica e pleno emprego, da Grande Depressão ao pós-guerra, à estagflação e à crise de 2008.',
    palette: 'atlas',
    connections: [
      {
        slug: 'capitalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que Keynes quis salvar o capitalismo de suas próprias crises?',
        reason: 'Situa a teoria keynesiana na história das crises e das reformas do capitalismo.',
      },
      {
        slug: 'social-democracia',
        relation: 'aprofundamento',
        question: 'Como a política keynesiana sustentou o Estado de bem-estar europeu?',
        reason: 'Mostra a aliança entre gestão da demanda e proteção social no pós-guerra.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'contraste',
        question: 'O que monetaristas e neoliberais criticaram no keynesianismo?',
        reason: 'Confronta intervenção anticíclica e prioridade à estabilidade de preços.',
      },
    ],
  },
  {
    slug: 'quilombismo',
    label: 'Quilombismo',
    metaDescription:
      'Quilombismo: a filosofia política de Abdias Nascimento, do quilombo de Palmares à crítica da democracia racial e aos direitos quilombolas de 1988.',
    palette: 'atlas',
    connections: [
      {
        slug: 'escravidao-e-abolicao',
        relation: 'continuidade',
        lead: true,
        question: 'Que heranças da escravidão o quilombismo pretende enfrentar?',
        reason: 'Recua à escravidão atlântica e aos quilombos como forma de resistência.',
      },
      {
        slug: 'descolonizacao',
        relation: 'aprofundamento',
        question:
          'Como o pan-africanismo e as independências africanas influenciaram Abdias Nascimento?',
        reason: 'Liga o quilombismo às lutas anticoloniais e ao pan-africanismo.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question: 'Como a Constituição de 1988 reconheceu os territórios quilombolas?',
        reason: 'Mostra a tradução jurídica de parte das reivindicações do movimento negro.',
      },
    ],
  },
  {
    slug: 'socialismo-libertario',
    label: 'Socialismo libertário',
    metaDescription:
      'Socialismo libertário: autogestão, conselhos e democracia direta, de Déjacque e Bakunin a Kronstadt, à Revolução Espanhola, a Chomsky e a Bookchin.',
    palette: 'atlas',
    connections: [
      {
        slug: 'anarquismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que o socialismo libertário herda do anarquismo social?',
        reason: 'Volta à tradição anarquista que forma a maior parte dessa família.',
      },
      {
        slug: 'anarcossindicalismo',
        relation: 'aprofundamento',
        question: 'Como sindicatos e conselhos poderiam gerir a economia sem Estado?',
        reason: 'Mostra uma das estratégias organizativas mais influentes da corrente.',
      },
      {
        slug: 'marxismo',
        relation: 'divergencia',
        question:
          'Por que libertários e marxistas-leninistas divergiram sobre o Estado na transição?',
        reason: 'Confronta autogestão imediata e ditadura do proletariado.',
      },
    ],
  },
  {
    slug: 'ambientalismo',
    label: 'Ambientalismo',
    metaDescription:
      'Ambientalismo: de Thoreau e Rachel Carson a Estocolmo 1972, Rio-92, Chico Mendes e ao Acordo de Paris, com vertentes, conquistas e controvérsias.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-industrial',
        relation: 'continuidade',
        lead: true,
        question: 'Como a industrialização criou os problemas que o ambientalismo enfrenta?',
        reason:
          'Recua à transformação energética e produtiva que alterou a relação com a natureza.',
      },
      {
        slug: 'meio-ambiente-e-justica-climatica',
        relation: 'aprofundamento',
        question: 'Como a crise climática redefiniu a agenda ambiental?',
        reason: 'Aprofunda o debate sobre clima, desigualdade e responsabilidades históricas.',
      },
      {
        slug: 'globalizacao',
        relation: 'contraste',
        question: 'Comércio global e proteção ambiental são compatíveis?',
        reason: 'Confronta integração econômica e limites ecológicos.',
      },
    ],
  },
  {
    slug: 'ecossocialismo',
    label: 'Ecossocialismo',
    metaDescription:
      'Ecossocialismo: de Marx e William Morris a Löwy e Kovel, a crítica ecológica do capitalismo e do produtivismo soviético e o planejamento democrático.',
    palette: 'atlas',
    connections: [
      {
        slug: 'marxismo',
        relation: 'continuidade',
        lead: true,
        question: 'Há uma ecologia em Marx?',
        reason: 'Volta às análises de Marx sobre trabalho, natureza e metabolismo social.',
      },
      {
        slug: 'ambientalismo',
        relation: 'aprofundamento',
        question: 'O que o ecossocialismo critica no ambientalismo reformista?',
        reason: 'Situa a corrente no campo mais amplo dos movimentos ecológicos.',
      },
      {
        slug: 'capitalismo',
        relation: 'contraste',
        question: 'A acumulação de capital é compatível com limites ecológicos?',
        reason: 'Confronta a dinâmica capitalista com a crítica ecossocialista.',
      },
    ],
  },
  {
    slug: 'ecologia-profunda',
    label: 'Ecologia profunda',
    metaDescription:
      'Ecologia profunda: Arne Næss, valor intrínseco da natureza, igualitarismo biocêntrico e as críticas de Bookchin, ecofeministas e do Sul Global.',
    palette: 'atlas',
    connections: [
      {
        slug: 'ambientalismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que distingue a ecologia profunda do ambientalismo reformista?',
        reason: 'Situa a corrente no campo dos movimentos ecológicos.',
      },
      {
        slug: 'ecossocialismo',
        relation: 'divergencia',
        question: 'A crise ecológica é questão de valores ou de estruturas econômicas?',
        reason: 'Confronta biocentrismo e crítica marxista do capitalismo.',
      },
      {
        slug: 'meio-ambiente-e-justica-climatica',
        relation: 'aprofundamento',
        question: 'Como a justiça climática responde às críticas feitas ao biocentrismo?',
        reason: 'Aprofunda o debate sobre natureza, desigualdade e responsabilidades.',
      },
    ],
  },
  {
    slug: 'islamismo',
    label: 'Islamismo',
    metaDescription:
      'Islã e política: crenças, califados, sunitas e xiitas, Império Otomano, pan-islamismo, islã político contemporâneo e presença muçulmana no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'descolonizacao',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como o islã político se relacionou com as lutas anticoloniais?',
        reason: 'Liga a religião às independências e aos nacionalismos do século XX.',
      },
      {
        slug: 'estado',
        relation: 'continuidade',
        question: 'Que relação o Estado moderno estabelece com a religião?',
        reason: 'Situa o debate sobre secularização, teocracia e laicidade.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question: 'Religião e soberania popular podem conviver?',
        reason: 'Confronta modelos de legitimidade religiosa e democrática.',
      },
    ],
  },
  {
    slug: 'peronismo',
    label: 'Peronismo',
    metaDescription:
      'Peronismo: do 17 de outubro de 1945 ao justicialismo, a Evita, ao golpe de 1955, ao retorno de 1973 e às disputas entre suas vertentes.',
    palette: 'atlas',
    connections: [
      {
        slug: 'populismos',
        relation: 'continuidade',
        lead: true,
        question: 'O peronismo é o caso exemplar do populismo latino-americano?',
        reason: 'Situa o movimento argentino no debate conceitual sobre populismo.',
      },
      {
        slug: 'trabalhismo',
        relation: 'contraste',
        question: 'O que separa o trabalhismo varguista do justicialismo de Perón?',
        reason:
          'Compara duas experiências contemporâneas de incorporação dos trabalhadores pelo Estado.',
      },
      {
        slug: 'getulio-vargas',
        relation: 'aprofundamento',
        question: 'Por que Vargas e Perón costumam ser estudados juntos?',
        reason:
          'Aprofunda a comparação entre os dois líderes que redefiniram a política sul-americana em meados do século XX.',
      },
    ],
  },
  {
    slug: 'desenvolvimentismo',
    label: 'Desenvolvimentismo',
    metaDescription:
      'Desenvolvimentismo: da CEPAL e de Raúl Prebisch ao Plano de Metas, a Celso Furtado, ao milagre econômico e ao novo desenvolvimentismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'era-vargas',
        relation: 'continuidade',
        lead: true,
        question: 'Como a Era Vargas lançou as bases do Estado desenvolvimentista brasileiro?',
        reason: 'Volta às empresas estatais e à legislação que inauguraram o ciclo de 1930 a 1960.',
      },
      {
        slug: 'escola-keynesiana',
        relation: 'aprofundamento',
        question: 'O que o desenvolvimentismo tomou de Keynes e o que acrescentou?',
        reason: 'Aprofunda a raiz keynesiana da defesa da intervenção estatal.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'contraste',
        question: 'Por que o Consenso de Washington foi lido como o fim do desenvolvimentismo?',
        reason:
          'Contrasta a industrialização dirigida com a agenda de liberalização dos anos 1990.',
      },
    ],
  },
  {
    slug: 'positivismo',
    label: 'Positivismo',
    metaDescription:
      'Positivismo: de Auguste Comte à sociologia de Durkheim, ao Círculo de Viena e à influência positivista na República brasileira e no Rio Grande do Sul.',
    palette: 'atlas',
    connections: [
      {
        slug: 'republicanismo',
        relation: 'continuidade',
        lead: true,
        question: 'Que república os positivistas brasileiros queriam?',
        reason:
          'Liga a doutrina de Comte ao ideário republicano que ajudou a consolidar a República de 1889.',
      },
      {
        slug: 'tecnocracia',
        relation: 'aprofundamento',
        question: 'A tecnocracia é herdeira do governo dos sábios imaginado por Comte?',
        reason: 'Aprofunda a ideia de que decisões públicas devem caber a especialistas.',
      },
      {
        slug: 'iluminismo',
        relation: 'contraste',
        question: 'O positivismo prolonga ou corrige o Iluminismo?',
        reason:
          'Contrasta a confiança iluminista na razão com a ênfase positivista em ordem e hierarquia.',
      },
    ],
  },
  {
    slug: 'integralismo-brasileiro',
    label: 'Integralismo brasileiro',
    metaDescription:
      'Integralismo brasileiro: da Ação Integralista de Plínio Salgado à Batalha da Praça da Sé, ao levante de 1938 e ao debate sobre fascismo no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'fascismo',
        relation: 'continuidade',
        lead: true,
        question: 'O integralismo foi a versão brasileira do fascismo?',
        reason: 'Retoma o modelo italiano que inspirou e financiou o movimento no início.',
      },
      {
        slug: 'era-vargas',
        relation: 'aprofundamento',
        question: 'Por que Vargas tolerou e depois dissolveu os integralistas?',
        reason: 'Mostra a relação entre a AIB e o regime que a extinguiu em 1937.',
      },
      {
        slug: 'anarcossindicalismo',
        relation: 'contraste',
        question: 'Quem estava do outro lado da Praça da Sé em 1934?',
        reason:
          'Contrasta o integralismo com as tradições operárias e antifascistas que o enfrentaram nas ruas.',
      },
    ],
  },
  {
    slug: 'sionismo',
    label: 'Sionismo',
    metaDescription:
      'Sionismo: do Congresso de Basileia à Declaração Balfour, ao Holocausto, à partilha da ONU, à criação de Israel e à controvérsia sobre a questão palestina.',
    palette: 'atlas',
    connections: [
      {
        slug: 'nacionalismo',
        relation: 'continuidade',
        lead: true,
        question: 'O sionismo é um nacionalismo como os outros do século XIX?',
        reason:
          'Situa o movimento judaico na onda europeia de nacionalismos que buscavam Estado próprio.',
      },
      {
        slug: 'nazismo',
        relation: 'aprofundamento',
        question: 'Como o Holocausto mudou o apoio internacional à criação de um Estado judeu?',
        reason: 'Aprofunda o contexto do genocídio que precedeu a partilha de 1947.',
      },
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'contraste',
        question:
          'Por que críticos descrevem o sionismo como colonialismo e defensores como libertação nacional?',
        reason: 'Confronta a leitura anticolonial e a leitura nacional do mesmo movimento.',
      },
    ],
  },
  {
    slug: 'kemalismo',
    label: 'Kemalismo',
    metaDescription:
      'Kemalismo: das ruínas do Império Otomano à república laica de Atatürk, às seis flechas, às reformas por decreto e à tutela militar na Turquia.',
    palette: 'atlas',
    connections: [
      {
        slug: 'nacionalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como o nacionalismo transformou um império multiétnico em Estado-nação?',
        reason: 'Retoma o nacionalismo como força que dissolveu os impérios depois de 1918.',
      },
      {
        slug: 'primeira-guerra-mundial',
        relation: 'aprofundamento',
        question: 'Que papel a derrota de 1918 teve na criação da república turca?',
        reason: 'Aprofunda o colapso otomano que abriu caminho a Mustafa Kemal.',
      },
      {
        slug: 'islamismo',
        relation: 'contraste',
        question: 'Por que o islamismo político cresceu justamente onde o laicismo foi imposto?',
        reason: 'Contrasta o projeto laico kemalista com o retorno da religião à política.',
      },
    ],
  },
  {
    slug: 'titoismo',
    label: 'Titoísmo',
    metaDescription:
      'Titoísmo: da resistência partisan à ruptura com Stalin, à autogestão iugoslava, ao Movimento Não Alinhado e à dissolução da Iugoslávia.',
    palette: 'atlas',
    connections: [
      {
        slug: 'stalinismo',
        relation: 'contraste',
        lead: true,
        question: 'O que Tito recusou do modelo soviético?',
        reason: 'Contrasta a via iugoslava com o modelo do qual rompeu em 1948.',
      },
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        question: 'Como um país comunista ficou fora dos dois blocos?',
        reason: 'Situa a Iugoslávia entre Moscou, Washington e o Terceiro Mundo.',
      },
      {
        slug: 'descolonizacao',
        relation: 'aprofundamento',
        question: 'Por que os novos Estados da Ásia e da África se aproximaram de Belgrado?',
        reason: 'Aprofunda o vínculo entre não alinhamento e independências do pós-guerra.',
      },
    ],
  },
  {
    slug: 'apartheid',
    label: 'Apartheid',
    metaDescription:
      'Apartheid: da segregação colonial à legislação de 1948, a Sharpeville, a Soweto, às sanções internacionais, a Mandela e às eleições multirraciais de 1994.',
    palette: 'atlas',
    connections: [
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'continuidade',
        lead: true,
        question: 'Que heranças coloniais o apartheid transformou em lei?',
        reason:
          'Recua à colonização holandesa e britânica que produziu a segregação anterior a 1948.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'aprofundamento',
        question: 'Como a ONU passou a tratar o apartheid como crime?',
        reason:
          'Aprofunda a resposta internacional ao regime e a afirmação da igualdade racial no direito.',
      },
      {
        slug: 'quilombismo',
        relation: 'contraste',
        question:
          'O que o Brasil da democracia racial tinha a ver com a África do Sul do apartheid?',
        reason:
          'Confronta segregação legal e racismo sem lei explícita, tema central do pensamento negro brasileiro.',
      },
    ],
  },
  {
    slug: 'direitos-civis',
    label: 'Direitos civis',
    metaDescription:
      'Direitos civis: de Locke ao Pacto Internacional de 1966, ao movimento negro nos Estados Unidos e à criminalização do racismo no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'direitos-humanos',
        relation: 'continuidade',
        lead: true,
        question: 'Qual a diferença entre direitos civis e direitos humanos?',
        reason: 'Situa os direitos do cidadão no quadro mais amplo dos direitos de toda pessoa.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'aprofundamento',
        question: 'Por que a abolição não trouxe direitos civis plenos aos libertos?',
        reason:
          'Aprofunda a herança da escravidão nas Américas que os movimentos por direitos civis enfrentaram.',
      },
      {
        slug: 'apartheid',
        relation: 'contraste',
        question:
          'O que separava a segregação do Sul dos Estados Unidos do apartheid sul-africano?',
        reason:
          'Compara dois sistemas de segregação legal contemporâneos e as lutas que os derrubaram.',
      },
    ],
  },
  {
    slug: 'movimento-zapatista',
    label: 'Movimento zapatista',
    metaDescription:
      'Movimento zapatista: de Emiliano Zapata ao levante de Chiapas em 1994, aos Acordos de San Andrés, à autonomia indígena e ao movimento altermundialista.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoliberalismo',
        relation: 'contraste',
        lead: true,
        question: 'Por que o levante coincidiu com a entrada em vigor do NAFTA?',
        reason:
          'Contrapõe a autonomia indígena à liberalização comercial que o movimento denunciou.',
      },
      {
        slug: 'socialismo-libertario',
        relation: 'continuidade',
        question: 'O zapatismo é uma forma de socialismo libertário?',
        reason: 'Liga a autonomia e a recusa do poder estatal às tradições libertárias.',
      },
      {
        slug: 'globalizacao',
        relation: 'aprofundamento',
        question: 'Como um movimento local se tornou referência global?',
        reason: 'Aprofunda o papel do zapatismo no altermundialismo e no Fórum Social Mundial.',
      },
    ],
  },
  {
    slug: 'corporativismo',
    label: 'Corporativismo',
    metaDescription:
      'Corporativismo: da doutrina social católica à Itália fascista, ao Estado Novo de Vargas, à CLT e ao neocorporativismo das democracias europeias.',
    palette: 'atlas',
    connections: [
      {
        slug: 'era-vargas',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como o corporativismo moldou sindicatos e leis trabalhistas no Brasil?',
        reason: 'Aprofunda a montagem do Estado corporativo brasileiro entre 1930 e 1945.',
      },
      {
        slug: 'fascismo',
        relation: 'continuidade',
        question: 'Por que o fascismo italiano fez do corporativismo sua vitrine econômica?',
        reason: 'Retoma o regime que transformou a doutrina em modelo de Estado.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'A concertação social nórdica é corporativismo democrático?',
        reason:
          'Contrasta o corporativismo autoritário com os pactos tripartites das democracias europeias.',
      },
    ],
  },
  {
    slug: 'progressismo',
    label: 'Progressismo',
    metaDescription:
      'Progressismo: da ideia iluminista de progresso à Era Progressiva, ao New Deal, à Nova Esquerda e às divisões entre progressismo econômico e cultural.',
    palette: 'atlas',
    connections: [
      {
        slug: 'iluminismo',
        relation: 'continuidade',
        lead: true,
        question: 'De onde vem a crença de que a sociedade pode ser melhorada deliberadamente?',
        reason: 'Volta à filosofia iluminista do progresso que dá nome à corrente.',
      },
      {
        slug: 'social-democracia',
        relation: 'aprofundamento',
        question: 'Qual a diferença entre ser progressista e ser social-democrata?',
        reason: 'Aprofunda a relação entre progressismo econômico e a esquerda reformista.',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'Por que nos Estados Unidos liberal virou sinônimo de progressista?',
        reason:
          'Contrasta o liberalismo clássico com o liberalismo social que os progressistas defenderam.',
      },
    ],
  },
  {
    slug: 'populismo-de-esquerda',
    label: 'Populismo de esquerda',
    metaDescription:
      'Populismo de esquerda: de Laclau e Mouffe a Chávez, Evo Morales, Podemos e Syriza, e o debate sobre igualdade, liderança e instituições.',
    palette: 'atlas',
    connections: [
      {
        slug: 'populismos',
        relation: 'continuidade',
        lead: true,
        question: 'O que o populismo de esquerda compartilha com outros populismos?',
        reason: 'Retoma o conceito geral de populismo antes de sua variante de esquerda.',
      },
      {
        slug: 'peronismo',
        relation: 'aprofundamento',
        question: 'O peronismo é o antepassado do populismo de esquerda latino-americano?',
        reason: 'Aprofunda a matriz nacional-popular argentina que inspirou teóricos como Laclau.',
      },
      {
        slug: 'populismo-de-direita',
        relation: 'contraste',
        question: 'Quem é o povo e quem é a elite para cada populismo?',
        reason: 'Contrasta as definições de povo e de inimigo nas duas variantes.',
      },
    ],
  },
  {
    slug: 'populismo-de-direita',
    label: 'Populismo de direita',
    metaDescription:
      'Populismo de direita: definição, nativismo, partidos europeus, Trump, Bolsonaro e o debate acadêmico sobre democracia, imigração e retrocesso democrático.',
    palette: 'atlas',
    connections: [
      {
        slug: 'populismos',
        relation: 'continuidade',
        lead: true,
        question: 'O que o populismo de direita compartilha com outros populismos?',
        reason: 'Retoma o conceito geral de populismo e suas definições concorrentes.',
      },
      {
        slug: 'nacionalismo',
        relation: 'aprofundamento',
        question: 'Por que o nativismo é central na direita populista?',
        reason:
          'Aprofunda o nacionalismo étnico e cultural que alimenta o discurso sobre imigração.',
      },
      {
        slug: 'populismo-de-esquerda',
        relation: 'contraste',
        question: 'Quem é o povo e quem é a elite para cada populismo?',
        reason: 'Contrasta as definições de povo e de inimigo nas duas variantes.',
      },
    ],
  },
  {
    slug: 'socialismo-utopico',
    label: 'Socialismo utópico',
    metaDescription:
      'Socialismo utópico: Saint-Simon, Fourier e Robert Owen, falanstérios, New Lanark, cooperativismo e a crítica de Marx e Engels ao socialismo utópico.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-industrial',
        relation: 'continuidade',
        lead: true,
        question: 'Que problemas da fábrica e da cidade industrial os utópicos queriam resolver?',
        reason: 'Volta à Revolução Industrial que motivou os primeiros projetos socialistas.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Por que Marx e Engels chamaram seus antecessores de utópicos?',
        reason: 'Contrasta os projetos de sociedade ideal com a análise materialista da história.',
      },
      {
        slug: 'anarquismo',
        relation: 'aprofundamento',
        question: 'O que o anarquismo herdou das comunidades cooperativas do início do século XIX?',
        reason:
          'Aprofunda a linhagem de autogestão e associação livre que passa dos utópicos aos libertários.',
      },
    ],
  },
  {
    slug: 'luxemburguismo',
    label: 'Luxemburguismo',
    metaDescription:
      'Luxemburguismo: Rosa Luxemburgo, a crítica ao reformismo e ao centralismo leninista, a greve de massas, a Revolução Alemã e o socialismo democrático revolucionário.',
    palette: 'atlas',
    connections: [
      {
        slug: 'marxismo',
        relation: 'continuidade',
        lead: true,
        question: 'Que leitura de Marx sustenta a confiança de Luxemburgo nas massas?',
        reason: 'Situa o luxemburguismo dentro da tradição marxista que ele reinterpreta.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'Por que Rosa Luxemburgo rompeu com o partido que ajudou a construir?',
        reason: 'Contrasta a via revolucionária com o reformismo que dominou o SPD.',
      },
      {
        slug: 'revolucao-russa',
        relation: 'aprofundamento',
        question: 'O que Rosa Luxemburgo criticou nos bolcheviques já em 1918?',
        reason:
          'Aprofunda a crítica luxemburguista à supressão das liberdades na Rússia revolucionária.',
      },
    ],
  },
  {
    slug: 'sindicalismo-revolucionario',
    label: 'Sindicalismo revolucionário',
    metaDescription:
      'Sindicalismo revolucionário: da Carta de Amiens à ação direta, à greve geral, ao IWW e à greve geral de 1917 no Brasil da Primeira República.',
    palette: 'atlas',
    connections: [
      {
        slug: 'anarcossindicalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Onde termina o sindicalismo revolucionário e começa o anarcossindicalismo?',
        reason: 'Liga duas correntes vizinhas cuja fronteira é ambígua em muitos contextos.',
      },
      {
        slug: 'primeira-republica',
        relation: 'aprofundamento',
        question:
          'Como o sindicalismo revolucionário organizou os operários brasileiros antes de 1930?',
        reason: 'Aprofunda o movimento operário da Primeira República e a greve geral de 1917.',
      },
      {
        slug: 'trabalhismo',
        relation: 'contraste',
        question:
          'Por que o sindicato tutelado de Vargas foi o oposto do sindicato revolucionário?',
        reason:
          'Contrasta a autonomia sindical com o modelo corporativo que a substituiu no Brasil.',
      },
    ],
  },
  {
    slug: 'neoconservadorismo',
    label: 'Neoconservadorismo',
    metaDescription:
      'Neoconservadorismo: de Irving Kristol e da crítica à Nova Esquerda ao governo Reagan, ao 11 de setembro, à invasão do Iraque e ao seu declínio no trumpismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'Como o anticomunismo da Guerra Fria formou os neoconservadores?',
        reason:
          'Retoma o confronto com a União Soviética que deu sentido à política externa neoconservadora.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'aprofundamento',
        question: 'Neoconservadorismo e neoliberalismo são a mesma coisa?',
        reason:
          'Distingue duas correntes que se aliaram no governo Reagan, mas têm origens e prioridades diferentes.',
      },
      {
        slug: 'populismo-de-direita',
        relation: 'contraste',
        question: 'Por que o trumpismo rompeu com o intervencionismo neoconservador?',
        reason:
          'Contrasta a promoção da democracia no exterior com o nacionalismo isolacionista da nova direita.',
      },
    ],
  },
  {
    slug: 'falangismo',
    label: 'Falangismo',
    metaDescription:
      'Falangismo: da Falange de José Antonio Primo de Rivera à Guerra Civil Espanhola, ao partido único de Franco, aos sindicatos verticais e à memória do franquismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'fascismo',
        relation: 'continuidade',
        lead: true,
        question: 'O falangismo foi uma cópia do fascismo italiano?',
        reason: 'Situa a Falange no conjunto dos fascismos europeus do entreguerras.',
      },
      {
        slug: 'corporativismo',
        relation: 'aprofundamento',
        question: 'Como funcionavam os sindicatos verticais do franquismo?',
        reason: 'Aprofunda o modelo corporativo que a Falange administrou sob Franco.',
      },
      {
        slug: 'integralismo-brasileiro',
        relation: 'contraste',
        question: 'Por que a Falange chegou ao poder e o integralismo não?',
        reason: 'Compara dois movimentos católicos de inspiração fascista com destinos opostos.',
      },
    ],
  },
  {
    slug: 'juche',
    label: 'Juche',
    metaDescription:
      'Juche: da divisão da Coreia e da Guerra da Coreia à ideologia de autossuficiência de Kim Il-sung, ao culto à personalidade e ao regime norte-coreano atual.',
    palette: 'atlas',
    connections: [
      {
        slug: 'stalinismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que o regime norte-coreano herdou do modelo stalinista?',
        reason:
          'Retoma o modelo soviético de partido único e culto à personalidade de onde o regime partiu.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Como a Guerra da Coreia moldou a ideologia do Norte?',
        reason: 'Aprofunda a divisão da península e o conflito que definiram o regime.',
      },
      {
        slug: 'titoismo',
        relation: 'contraste',
        question: 'Tito e Kim Il-sung buscaram independência de Moscou de formas diferentes?',
        reason: 'Compara duas vias nacionais ao socialismo com resultados políticos opostos.',
      },
    ],
  },
  {
    slug: 'guerra-civil-americana',
    label: 'Guerra Civil Americana',
    metaDescription:
      'Guerra Civil Americana: escravidão e secessão, Lincoln, Proclamação de Emancipação, Gettysburg, Appomattox, Reconstrução, Causa Perdida e os confederados no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'escravidao-e-abolicao',
        relation: 'continuidade',
        lead: true,
        question: 'Por que a escravidão nos Estados Unidos só terminou com uma guerra?',
        reason: 'Liga a guerra à história atlântica da escravidão e dos abolicionismos.',
      },
      {
        slug: 'direitos-civis',
        relation: 'aprofundamento',
        question: 'Por que a vitória de 1865 não garantiu direitos iguais aos libertos?',
        reason:
          'Aprofunda o caminho que vai da Reconstrução à luta pelos direitos civis do século XX.',
      },
      {
        slug: 'guerra-do-paraguai',
        relation: 'contraste',
        question: 'O que a guerra americana e a Guerra do Paraguai, contemporâneas, têm em comum?',
        reason:
          'Compara duas grandes guerras americanas dos anos 1860 e seus efeitos sobre a escravidão.',
      },
    ],
  },
  {
    slug: 'bonapartismo',
    label: 'Bonapartismo',
    metaDescription:
      'Bonapartismo: de Napoleão ao Segundo Império de Napoleão III e ao conceito de Marx, Gramsci e Trotsky sobre poder pessoal plebiscitário e autonomia do Estado.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-francesa',
        relation: 'continuidade',
        lead: true,
        question: 'Napoleão encerrou ou consolidou a Revolução Francesa?',
        reason: 'Volta à revolução de que o bonapartismo nasceu.',
      },
      {
        slug: 'populismos',
        relation: 'aprofundamento',
        question: 'O bonapartismo é um antepassado do populismo?',
        reason: 'Aprofunda a relação entre liderança plebiscitária e apelo direto ao povo.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question: 'O voto popular basta para tornar um regime democrático?',
        reason: 'Contrasta plebiscitos controlados com democracia representativa e liberdades.',
      },
    ],
  },
  {
    slug: 'militarismo',
    label: 'Militarismo',
    metaDescription:
      'Militarismo: da Prússia e do Japão imperial à Primeira Guerra Mundial, ao tenentismo, ao golpe de 1964 e ao debate sobre controle civil das Forças Armadas.',
    palette: 'atlas',
    connections: [
      {
        slug: 'primeira-guerra-mundial',
        relation: 'continuidade',
        lead: true,
        question: 'Que papel a corrida armamentista teve na eclosão da Primeira Guerra?',
        reason: 'Retoma o conflito em que o militarismo europeu levou à guerra total.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Como a ideia de missão militar justificou a ditadura de 1964?',
        reason: 'Aprofunda o militarismo brasileiro em sua forma mais duradoura de governo.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question: 'O que significa controle civil das Forças Armadas numa democracia?',
        reason: 'Contrasta a tutela militar com a subordinação das Forças Armadas ao poder civil.',
      },
    ],
  },
  {
    slug: 'comunismo-de-conselhos',
    label: 'Comunismo de conselhos',
    metaDescription:
      'Comunismo de conselhos: Pannekoek, Gorter, a crítica a Lênin, os conselhos operários da Revolução Alemã e a tese do capitalismo de Estado soviético.',
    palette: 'atlas',
    connections: [
      {
        slug: 'luxemburguismo',
        relation: 'continuidade',
        lead: true,
        question: 'O comunismo de conselhos levou adiante a herança de Rosa Luxemburgo?',
        reason:
          'Liga duas correntes que defenderam a auto-organização operária contra o centralismo.',
      },
      {
        slug: 'revolucao-russa',
        relation: 'contraste',
        question: 'Os sovietes de 1917 foram traídos pelos bolcheviques?',
        reason: 'Contrasta a defesa dos conselhos com o Estado de partido único soviético.',
      },
      {
        slug: 'socialismo-libertario',
        relation: 'aprofundamento',
        question: 'Onde marxistas antiautoritários e libertários se encontram?',
        reason: 'Aprofunda o campo comum entre conselhismo e socialismo libertário.',
      },
    ],
  },
  {
    slug: 'anarcocomunismo',
    label: 'Anarcocomunismo',
    metaDescription:
      'Anarcocomunismo: de Kropotkin e da ajuda mútua a Malatesta, à Makhnovtchina, à Revolução Espanhola de 1936 e às experiências anarquistas no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'anarquismo',
        relation: 'continuidade',
        lead: true,
        question: 'Que lugar o comunismo ocupa no conjunto das correntes anarquistas?',
        reason: 'Situa o anarcocomunismo no campo anarquista mais amplo.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Se anarquistas e marxistas compartilham o comunismo, por que se separaram?',
        reason: 'Contrasta o mesmo objetivo final com estratégias opostas sobre o Estado.',
      },
      {
        slug: 'anarcossindicalismo',
        relation: 'aprofundamento',
        question: 'Como o anarcocomunismo se organizou dentro dos sindicatos?',
        reason:
          'Aprofunda a relação entre comunismo libertário e sindicalismo na Espanha e no Brasil.',
      },
    ],
  },
  {
    slug: 'anarcocapitalismo',
    label: 'Anarcocapitalismo',
    metaDescription:
      'Anarcocapitalismo: de Molinari à Escola Austríaca, a Murray Rothbard, ao princípio da não agressão e ao debate sobre mercado, Estado e anarquismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'O anarcocapitalismo é o liberalismo levado ao extremo?',
        reason:
          'Retoma o liberalismo clássico de onde vêm os direitos de propriedade defendidos pela corrente.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'aprofundamento',
        question: 'O que separa um neoliberal de um anarcocapitalista?',
        reason: 'Distingue a reforma do Estado pelo mercado da proposta de abolir o Estado.',
      },
      {
        slug: 'anarquismo',
        relation: 'contraste',
        question: 'Por que a maioria dos anarquistas não reconhece o anarcocapitalismo?',
        reason:
          'Contrasta duas tradições que usam a mesma palavra com sentidos opostos sobre a propriedade.',
      },
    ],
  },
  {
    slug: 'pan-islamismo',
    label: 'Pan-islamismo',
    metaDescription:
      'Pan-islamismo: de Jamal al-Din al-Afghani e do califado otomano ao movimento Khilafat, à abolição de 1924, à cooperação entre Estados muçulmanos e ao islamismo político.',
    palette: 'atlas',
    connections: [
      {
        slug: 'islamismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a ideia de unidade muçulmana alimentou o islamismo político?',
        reason: 'Liga o pan-islamismo do século XIX ao islamismo político que o sucedeu.',
      },
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'aprofundamento',
        question: 'Por que o domínio europeu provocou um movimento de unidade religiosa?',
        reason: 'Aprofunda o contexto imperial a que o pan-islamismo respondeu.',
      },
      {
        slug: 'kemalismo',
        relation: 'contraste',
        question:
          'Por que a Turquia republicana aboliu o califado que os pan-islamistas defendiam?',
        reason: 'Contrasta a unidade religiosa transnacional com o Estado-nação laico.',
      },
    ],
  },
  {
    slug: 'internacionalismo',
    label: 'Internacionalismo',
    metaDescription:
      'Internacionalismo: de Kant e do Manifesto Comunista às Internacionais operárias, à Liga das Nações, à ONU, ao não alinhamento e à Intentona Comunista no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'nacionalismo',
        relation: 'contraste',
        lead: true,
        question: 'Por que o nacionalismo venceu o internacionalismo operário em 1914?',
        reason:
          'Contrasta a solidariedade de classe com a lealdade nacional que prevaleceu na guerra.',
      },
      {
        slug: 'marxismo',
        relation: 'continuidade',
        question: 'O que significa proletários de todos os países, uni-vos?',
        reason: 'Retoma a matriz marxista do internacionalismo socialista.',
      },
      {
        slug: 'globalizacao',
        relation: 'aprofundamento',
        question: 'A globalização é uma forma de internacionalismo?',
        reason: 'Aprofunda a relação entre integração econômica mundial e cooperação política.',
      },
    ],
  },
  {
    slug: 'georgismo',
    label: 'Georgismo',
    metaDescription:
      'Georgismo: Henry George, Progresso e pobreza, o imposto sobre o valor da terra, sua influência de Sun Yat-sen ao urbanismo e o debate sobre especulação imobiliária.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'O georgismo é liberal ou socialista?',
        reason: 'Retoma a economia política clássica de onde vem a teoria da renda da terra.',
      },
      {
        slug: 'progressismo',
        relation: 'aprofundamento',
        question: 'Qual foi o papel de Henry George na Era Progressiva?',
        reason: 'Aprofunda a influência georgista sobre os reformadores norte-americanos.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Socializar a renda da terra é o mesmo que socializar os meios de produção?',
        reason:
          'Contrasta a reforma tributária georgista com a proposta socialista de propriedade coletiva.',
      },
    ],
  },
  {
    slug: 'distributismo',
    label: 'Distributismo',
    metaDescription:
      'Distributismo: da Rerum Novarum a Chesterton e Belloc, à propriedade amplamente distribuída, às cooperativas de Mondragón e ao debate sobre terceira via.',
    palette: 'atlas',
    connections: [
      {
        slug: 'democracia-crista',
        relation: 'continuidade',
        lead: true,
        question:
          'O que a democracia cristã herdou da doutrina social que inspirou o distributismo?',
        reason: 'Retoma a matriz católica comum às duas correntes.',
      },
      {
        slug: 'corporativismo',
        relation: 'contraste',
        question:
          'Por que duas propostas nascidas da mesma encíclica chegaram a resultados tão diferentes?',
        reason: 'Contrasta propriedade distribuída e corporações tuteladas pelo Estado.',
      },
      {
        slug: 'capitalismo',
        relation: 'aprofundamento',
        question: 'Concentração de propriedade é um problema do capitalismo ou de seu desvio?',
        reason: 'Aprofunda a crítica distributista ao capitalismo concentrado.',
      },
    ],
  },
  {
    slug: 'comunitarismo',
    label: 'Comunitarismo',
    metaDescription:
      'Comunitarismo: a crítica de MacIntyre, Sandel, Taylor e Walzer ao liberalismo de Rawls, o comunitarismo responsivo de Etzioni e o debate sobre bem comum e direitos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'contraste',
        lead: true,
        question: 'O indivíduo vem antes da comunidade ou é formado por ela?',
        reason:
          'Contrasta o individualismo liberal com a ênfase comunitarista nos vínculos sociais.',
      },
      {
        slug: 'republicanismo',
        relation: 'continuidade',
        question: 'O que comunitarismo e republicanismo compartilham sobre a vida cívica?',
        reason: 'Liga duas tradições que valorizam virtude cívica e participação.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question: 'Democracia precisa de valores compartilhados?',
        reason: 'Aprofunda o papel das comunidades e associações na vida democrática.',
      },
    ],
  },
  {
    slug: 'tradicionalismo',
    label: 'Tradicionalismo',
    metaDescription:
      'Tradicionalismo: de Joseph de Maistre e da contrarrevolução ao carlismo, ao integralismo lusitano, à Escola Tradicionalista e à TFP no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-francesa',
        relation: 'contraste',
        lead: true,
        question: 'O que os tradicionalistas viam de criminoso na Revolução Francesa?',
        reason: 'Contrasta a contrarrevolução com o projeto revolucionário que ela combateu.',
      },
      {
        slug: 'integralismo-brasileiro',
        relation: 'aprofundamento',
        question: 'Como o tradicionalismo português e católico chegou ao Brasil?',
        reason:
          'Aprofunda a influência do integralismo lusitano e do catolicismo conservador no Brasil.',
      },
      {
        slug: 'democracia-crista',
        relation: 'continuidade',
        question: 'Por que parte do catolicismo político abandonou a contrarrevolução?',
        reason: 'Liga o tradicionalismo católico à corrente que aceitou a democracia.',
      },
    ],
  },
  {
    slug: 'paleoconservadorismo',
    label: 'Paleoconservadorismo',
    metaDescription:
      'Paleoconservadorismo: da Velha Direita isolacionista às campanhas de Pat Buchanan, à disputa com os neoconservadores e à influência no trumpismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoconservadorismo',
        relation: 'contraste',
        lead: true,
        question: 'Por que paleo e neoconservadores disputaram a alma da direita americana?',
        reason: 'Contrasta isolacionismo nacionalista e intervencionismo democrático.',
      },
      {
        slug: 'populismo-de-direita',
        relation: 'continuidade',
        question: 'O trumpismo é uma reformulação do paleoconservadorismo?',
        reason: 'Liga a corrente ao populismo de direita contemporâneo.',
      },
      {
        slug: 'nacionalismo',
        relation: 'aprofundamento',
        question: 'Que tipo de nacionalismo os paleoconservadores defendem?',
        reason: 'Aprofunda o nacionalismo econômico e cultural da corrente.',
      },
    ],
  },
  {
    slug: 'objetivismo',
    label: 'Objetivismo',
    metaDescription:
      'Objetivismo: a filosofia de Ayn Rand, de A nascente ao egoísmo racional, ao capitalismo laissez-faire e à influência no libertarianismo americano.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'O objetivismo radicaliza o liberalismo clássico?',
        reason: 'Retoma a defesa liberal dos direitos individuais e da propriedade.',
      },
      {
        slug: 'anarcocapitalismo',
        relation: 'contraste',
        question: 'Por que Rand recusou a abolição do Estado defendida pelos anarcocapitalistas?',
        reason: 'Contrasta governo limitado e ausência de Estado entre defensores do capitalismo.',
      },
      {
        slug: 'stalinismo',
        relation: 'aprofundamento',
        question: 'Como a experiência soviética marcou a filosofia de Rand?',
        reason: 'Aprofunda o contexto da revolução e do regime soviético de que ela fugiu.',
      },
    ],
  },
  {
    slug: 'mutualismo-movimento',
    label: 'Mutualismo (movimento)',
    metaDescription:
      'Mutualismo: das sociedades de socorro mútuo de trabalhadores e imigrantes ao mutualismo econômico de Proudhon, às cooperativas e à origem da previdência social.',
    palette: 'atlas',
    connections: [
      {
        slug: 'sindicalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como sociedades de ajuda mútua deram origem a sindicatos?',
        reason: 'Liga as associações de socorro mútuo às primeiras organizações operárias.',
      },
      {
        slug: 'anarquismo',
        relation: 'aprofundamento',
        question: 'O que o mutualismo econômico de Proudhon propunha?',
        reason: 'Aprofunda a vertente econômica do mutualismo no anarquismo.',
      },
      {
        slug: 'trabalhismo',
        relation: 'contraste',
        question: 'Por que a previdência estatal substituiu as sociedades de socorro mútuo?',
        reason: 'Contrasta a proteção voluntária entre trabalhadores com a previdência pública.',
      },
    ],
  },
  {
    slug: 'carlismo',
    label: 'Carlismo',
    metaDescription:
      'Carlismo: da disputa dinástica de 1833 às guerras carlistas, aos foros, aos requetés de 1936, à unificação com a Falange e ao Partido Carlista da transição.',
    palette: 'atlas',
    connections: [
      {
        slug: 'tradicionalismo',
        relation: 'continuidade',
        lead: true,
        question: 'O carlismo é a forma espanhola do tradicionalismo contrarrevolucionário?',
        reason: 'Situa o movimento na tradição contrarrevolucionária europeia.',
      },
      {
        slug: 'falangismo',
        relation: 'contraste',
        question: 'Por que carlistas e falangistas conviveram mal no mesmo partido?',
        reason: 'Contrasta monarquismo católico tradicional e fascismo modernizador.',
      },
      {
        slug: 'federalismo',
        relation: 'aprofundamento',
        question: 'O que os foros regionais têm a ver com autonomia e federalismo?',
        reason: 'Aprofunda a defesa carlista dos direitos históricos das regiões.',
      },
    ],
  },
  {
    slug: 'austrofascismo',
    label: 'Austrofascismo',
    metaDescription:
      'Austrofascismo: o regime católico e corporativo de Dollfuss e Schuschnigg, a guerra civil de 1934, o combate aos nazistas e o Anschluss de 1938.',
    palette: 'atlas',
    connections: [
      {
        slug: 'fascismo',
        relation: 'continuidade',
        lead: true,
        question: 'O regime de Dollfuss foi fascista?',
        reason: 'Situa o regime austríaco no debate sobre os fascismos europeus.',
      },
      {
        slug: 'corporativismo',
        relation: 'aprofundamento',
        question: 'Como a doutrina social católica inspirou o Estado corporativo austríaco?',
        reason: 'Aprofunda o modelo corporativo católico aplicado na Áustria.',
      },
      {
        slug: 'nazismo',
        relation: 'contraste',
        question: 'Por que um regime autoritário de direita combateu os nazistas?',
        reason:
          'Contrasta o autoritarismo católico austríaco com o nacional-socialismo pangermanista.',
      },
    ],
  },
  {
    slug: 'eurasianismo',
    label: 'Eurasianismo',
    metaDescription:
      'Eurasianismo: dos emigrados russos dos anos 1920 a Gumilyov e ao neoeurasianismo de Dugin, à multipolaridade e ao debate sobre o imperialismo russo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'uniao-sovietica',
        relation: 'continuidade',
        lead: true,
        question:
          'Por que emigrados antibolcheviques passaram a ver a União Soviética com simpatia?',
        reason: 'Liga o eurasianismo à experiência soviética, que parte dos eurasianistas apoiou.',
      },
      {
        slug: 'nacionalismo',
        relation: 'aprofundamento',
        question: 'Eurasianismo é nacionalismo russo ou projeto imperial multinacional?',
        reason: 'Aprofunda a relação entre identidade civilizacional e nacionalismo.',
      },
      {
        slug: 'liberalismo',
        relation: 'contraste',
        question: 'Por que o eurasianismo trata o liberalismo ocidental como inimigo?',
        reason: 'Contrasta a ideia de civilizações próprias com o universalismo liberal.',
      },
    ],
  },
  {
    slug: 'nacional-bolchevismo',
    label: 'Nacional-bolchevismo',
    metaDescription:
      'Nacional-bolchevismo: da Alemanha de Weimar e de Ernst Niekisch ao Partido Nacional-Bolchevique de Limonov e Dugin na Rússia pós-soviética.',
    palette: 'atlas',
    connections: [
      {
        slug: 'nazismo',
        relation: 'contraste',
        lead: true,
        question: 'Por que os nazistas perseguiram os nacional-bolcheviques?',
        reason: 'Contrasta a aproximação com Moscou e o anticomunismo radical do nazismo.',
      },
      {
        slug: 'eurasianismo',
        relation: 'continuidade',
        question: 'Como o nacional-bolchevismo se uniu ao neoeurasianismo na Rússia?',
        reason: 'Liga as duas correntes que convergiram no pós-soviético.',
      },
      {
        slug: 'stalinismo',
        relation: 'aprofundamento',
        question: 'O que os nacional-bolcheviques admiravam no Estado soviético de Stálin?',
        reason:
          'Aprofunda o modelo soviético de planejamento e mobilização que a corrente tomou como referência.',
      },
    ],
  },
  {
    slug: 'aceleracionismo',
    label: 'Aceleracionismo',
    metaDescription:
      'Aceleracionismo: de Deleuze e Guattari a Nick Land, ao aceleracionismo de esquerda de Srnicek e Williams, a Mark Fisher e às apropriações tecnológicas e extremistas.',
    palette: 'atlas',
    connections: [
      {
        slug: 'marxismo',
        relation: 'continuidade',
        lead: true,
        question: 'Marx foi o primeiro aceleracionista?',
        reason: 'Retoma a análise marxista do dinamismo revolucionário do capitalismo.',
      },
      {
        slug: 'tecnologia-e-poder',
        relation: 'aprofundamento',
        question: 'A automação pode libertar do trabalho ou apenas concentrar poder?',
        reason: 'Aprofunda a relação entre tecnologia, trabalho e poder político.',
      },
      {
        slug: 'ambientalismo',
        relation: 'contraste',
        question: 'Acelerar ou desacelerar diante da crise climática?',
        reason:
          'Contrasta a aposta na intensificação tecnológica com a crítica ecológica ao crescimento.',
      },
    ],
  },
  {
    slug: 'anarcoprimitivismo',
    label: 'Anarcoprimitivismo',
    metaDescription:
      'Anarcoprimitivismo: a crítica da civilização e da domesticação de John Zerzan, suas fontes antropológicas, sua relação com a ecologia profunda e as críticas de antropólogos e anarquistas.',
    palette: 'atlas',
    connections: [
      {
        slug: 'anarquismo',
        relation: 'continuidade',
        lead: true,
        question: 'O anarcoprimitivismo é anarquismo?',
        reason: 'Situa a corrente no campo anarquista, onde sua classificação é disputada.',
      },
      {
        slug: 'ecologia-profunda',
        relation: 'aprofundamento',
        question: 'O que a ecologia profunda e o anarcoprimitivismo compartilham?',
        reason: 'Aprofunda a crítica ecológica radical à civilização industrial.',
      },
      {
        slug: 'revolucao-industrial',
        relation: 'contraste',
        question: 'A industrialização foi progresso ou catástrofe?',
        reason: 'Contrasta a narrativa do progresso técnico com a crítica primitivista.',
      },
    ],
  },
  {
    slug: 'leninismo',
    label: 'Leninismo',
    metaDescription:
      'Leninismo: de Que fazer? e do partido de vanguarda à Revolução de Outubro, à guerra civil, à NEP e à formação do marxismo-leninismo soviético.',
    palette: 'atlas',
    connections: [
      {
        slug: 'marxismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que Lênin acrescentou ao marxismo?',
        reason: 'Situa o leninismo como interpretação do marxismo para a Rússia czarista.',
      },
      {
        slug: 'revolucao-russa',
        relation: 'aprofundamento',
        question: 'Como o partido de vanguarda chegou ao poder em 1917?',
        reason: 'Aprofunda a revolução em que o leninismo foi posto em prática.',
      },
      {
        slug: 'luxemburguismo',
        relation: 'contraste',
        question: 'Por que Rosa Luxemburgo criticou o centralismo de Lênin?',
        reason: 'Contrasta o partido de vanguarda com a confiança na espontaneidade das massas.',
      },
    ],
  },
  {
    slug: 'trotskismo',
    label: 'Trotskismo',
    metaDescription:
      'Trotskismo: da revolução permanente e da oposição a Stálin à Quarta Internacional, ao Estado operário degenerado e às correntes trotskistas no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'stalinismo',
        relation: 'contraste',
        lead: true,
        question: 'Por que Trótski e Stálin se tornaram inimigos mortais?',
        reason: 'Contrasta revolução permanente e socialismo em um só país.',
      },
      {
        slug: 'revolucao-russa',
        relation: 'continuidade',
        question: 'Que papel Trótski teve em 1905 e em 1917?',
        reason: 'Volta à revolução em que Trótski foi protagonista.',
      },
      {
        slug: 'internacionalismo',
        relation: 'aprofundamento',
        question: 'Por que Trótski fundou uma nova Internacional?',
        reason: 'Aprofunda o internacionalismo revolucionário oposto à Internacional stalinista.',
      },
    ],
  },
  {
    slug: 'maoismo',
    label: 'Maoísmo',
    metaDescription:
      'Maoísmo: da revolução camponesa de Mao Tsé-tung ao Grande Salto, à Revolução Cultural, ao PCdoB e à Guerrilha do Araguaia e ao Sendero Luminoso.',
    palette: 'atlas',
    connections: [
      {
        slug: 'leninismo',
        relation: 'continuidade',
        lead: true,
        question: 'Mao adaptou ou transformou o leninismo?',
        reason: 'Situa o maoísmo na herança leninista que ele reinterpretou.',
      },
      {
        slug: 'stalinismo',
        relation: 'contraste',
        question: 'Por que a China rompeu com a União Soviética?',
        reason: 'Contrasta o maoísmo com o modelo soviético depois de Stálin.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Como o maoísmo chegou ao Araguaia?',
        reason: 'Aprofunda a guerrilha maoísta enfrentada pela ditadura brasileira.',
      },
    ],
  },
  {
    slug: 'tenentismo',
    label: 'Tenentismo',
    metaDescription:
      'Tenentismo: dos 18 do Forte e da Coluna Prestes à Revolução de 1930, aos interventores tenentistas e ao debate sobre os militares na política brasileira.',
    palette: 'atlas',
    connections: [
      {
        slug: 'primeira-republica',
        relation: 'contraste',
        lead: true,
        question: 'O que os tenentes criticavam na República oligárquica?',
        reason: 'Contrasta o movimento com o regime que ele combateu.',
      },
      {
        slug: 'era-vargas',
        relation: 'continuidade',
        question: 'Que papel os tenentes tiveram no governo Vargas?',
        reason: 'Liga o tenentismo à revolução e ao regime que ajudou a criar.',
      },
      {
        slug: 'militarismo',
        relation: 'aprofundamento',
        question: 'O tenentismo foi uma forma de militarismo?',
        reason: 'Aprofunda a tradição de intervenção militar na política brasileira.',
      },
    ],
  },
  {
    slug: 'holocausto',
    label: 'Holocausto',
    metaDescription:
      'Holocausto: das Leis de Nuremberg e da Noite dos Cristais à Conferência de Wannsee, aos campos de extermínio, aos julgamentos de Nuremberg e à Convenção sobre Genocídio.',
    palette: 'atlas',
    connections: [
      {
        slug: 'nazismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a ideologia nazista conduziu ao extermínio?',
        reason: 'Liga o genocídio à ideologia e ao regime que o planejaram.',
      },
      {
        slug: 'segunda-guerra-mundial',
        relation: 'aprofundamento',
        question: 'Que relação há entre a guerra no Leste e a decisão de exterminar os judeus?',
        reason: 'Aprofunda o contexto da guerra em que o genocídio foi executado.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'contraste',
        question: 'Como o Holocausto mudou o direito internacional?',
        reason: 'Contrasta a destruição da dignidade humana com a resposta jurídica do pós-guerra.',
      },
    ],
  },
  {
    slug: 'pan-africanismo',
    label: 'Pan-africanismo',
    metaDescription:
      'Pan-africanismo: dos congressos de Du Bois e de Garvey ao Congresso de Manchester, a Nkrumah, à Organização da Unidade Africana e ao pensamento negro no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'descolonizacao',
        relation: 'continuidade',
        lead: true,
        question: 'Como o pan-africanismo inspirou as independências africanas?',
        reason: 'Liga o movimento ao processo de libertação dos países africanos.',
      },
      {
        slug: 'quilombismo',
        relation: 'aprofundamento',
        question: 'O que o quilombismo brasileiro herdou do pan-africanismo?',
        reason: 'Aprofunda a conexão entre pan-africanismo e pensamento negro no Brasil.',
      },
      {
        slug: 'pan-islamismo',
        relation: 'contraste',
        question: 'Unidade racial e unidade religiosa: que diferenças?',
        reason: 'Compara dois movimentos transnacionais de resposta ao colonialismo.',
      },
    ],
  },
  {
    slug: 'revolucao-de-1930',
    label: 'Revolução de 1930',
    metaDescription:
      'Revolução de 1930: da crise da Primeira República e da Aliança Liberal à deposição de Washington Luís, ao Governo Provisório de Vargas e ao debate historiográfico.',
    palette: 'atlas',
    connections: [
      {
        slug: 'primeira-republica',
        relation: 'contraste',
        lead: true,
        question: 'O que a Revolução de 1930 encerrou?',
        reason: 'Contrasta o novo regime com a república oligárquica que ele derrubou.',
      },
      {
        slug: 'era-vargas',
        relation: 'continuidade',
        question: 'Como a revolução abriu os quinze anos de Vargas no poder?',
        reason: 'Liga o movimento de 1930 ao período que ele inaugurou.',
      },
      {
        slug: 'tenentismo',
        relation: 'aprofundamento',
        question: 'Qual foi o peso dos tenentes na vitória de 1930?',
        reason: 'Aprofunda o papel dos oficiais rebeldes no movimento.',
      },
    ],
  },
  {
    slug: 'guerra-do-vietna',
    label: 'Guerra do Vietnã',
    metaDescription:
      'Guerra do Vietnã: da Primeira Guerra da Indochina à intervenção americana, à Ofensiva do Tet, ao movimento antiguerra e à queda de Saigon em 1975.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'Por que um país pequeno virou campo de batalha das superpotências?',
        reason: 'Situa a guerra no confronto global entre os blocos.',
      },
      {
        slug: 'descolonizacao',
        relation: 'aprofundamento',
        question: 'A guerra foi de independência ou ideológica?',
        reason: 'Aprofunda a origem anticolonial do conflito.',
      },
      {
        slug: 'neoconservadorismo',
        relation: 'contraste',
        question: 'Como a derrota no Vietnã dividiu a direita e a esquerda americanas?',
        reason: 'Contrasta as lições que intervencionistas e críticos tiraram da guerra.',
      },
    ],
  },
  {
    slug: 'guerra-da-coreia',
    label: 'Guerra da Coreia',
    metaDescription:
      'Guerra da Coreia: da divisão da península à invasão de 1950, à intervenção da ONU e da China, ao armistício de 1953 e à divisão que dura até hoje.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'Por que a Coreia foi o primeiro campo de batalha da Guerra Fria?',
        reason: 'Situa a guerra no confronto global entre os blocos.',
      },
      {
        slug: 'juche',
        relation: 'aprofundamento',
        question: 'Como a guerra moldou o regime norte-coreano?',
        reason: 'Aprofunda a origem do Estado e da ideologia do Norte.',
      },
      {
        slug: 'guerra-do-vietna',
        relation: 'contraste',
        question: 'Por que a Coreia terminou dividida e o Vietnã reunificado?',
        reason: 'Compara as duas guerras quentes da Guerra Fria na Ásia.',
      },
    ],
  },
  {
    slug: 'revolucao-iraniana',
    label: 'Revolução Iraniana',
    metaDescription:
      'Revolução Iraniana: do golpe de 1953 e do xá Pahlavi a Khomeini, à república islâmica, à crise dos reféns e aos protestos que desafiam o regime.',
    palette: 'atlas',
    connections: [
      {
        slug: 'islamismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a revolução de 1979 transformou o islamismo político?',
        reason: 'Liga a revolução ao islamismo político que ela consagrou no poder.',
      },
      {
        slug: 'revolucao',
        relation: 'aprofundamento',
        question: 'Uma revolução religiosa é uma revolução como as outras?',
        reason: 'Aprofunda o conceito de revolução com um caso não ocidental e não marxista.',
      },
      {
        slug: 'kemalismo',
        relation: 'contraste',
        question: 'Por que o Irã seguiu o caminho inverso da Turquia laica?',
        reason: 'Contrasta modernização laica e revolução religiosa no mundo muçulmano.',
      },
    ],
  },
  {
    slug: 'revolucao-constitucionalista-de-1932',
    label: 'Revolução Constitucionalista de 1932',
    metaDescription:
      'Revolução Constitucionalista de 1932: de São Paulo contra o Governo Provisório ao MMDC, aos 87 dias de combate e à Constituinte de 1934.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-de-1930',
        relation: 'continuidade',
        lead: true,
        question: 'Por que São Paulo se levantou contra a revolução de 1930?',
        reason: 'Liga o movimento paulista aos desdobramentos da revolução anterior.',
      },
      {
        slug: 'federalismo',
        relation: 'aprofundamento',
        question: 'O que a guerra de 1932 revela sobre o federalismo brasileiro?',
        reason: 'Aprofunda a tensão entre autonomia estadual e centralização.',
      },
      {
        slug: 'tenentismo',
        relation: 'contraste',
        question: 'Por que os paulistas rejeitavam os interventores tenentistas?',
        reason:
          'Contrasta o constitucionalismo liberal paulista com o reformismo autoritário dos tenentes.',
      },
    ],
  },
  {
    slug: 'nova-esquerda',
    label: 'Nova Esquerda',
    metaDescription:
      'Nova Esquerda: da crise de 1956 aos movimentos estudantis, a Marcuse, aos protestos contra a Guerra do Vietnã, ao maio de 1968 e aos novos movimentos sociais.',
    palette: 'atlas',
    connections: [
      {
        slug: 'marxismo',
        relation: 'continuidade',
        lead: true,
        question: 'A Nova Esquerda rompeu com o marxismo ou o renovou?',
        reason: 'Situa o movimento em relação à tradição marxista.',
      },
      {
        slug: 'guerra-do-vietna',
        relation: 'aprofundamento',
        question: 'Como a Guerra do Vietnã mobilizou os estudantes?',
        reason: 'Aprofunda o conflito que deu unidade ao movimento nos Estados Unidos.',
      },
      {
        slug: 'neoconservadorismo',
        relation: 'contraste',
        question: 'Por que a Nova Esquerda produziu, como reação, os neoconservadores?',
        reason: 'Contrasta o movimento com a corrente que nasceu para combatê-lo.',
      },
    ],
  },
  {
    slug: 'escola-austriaca',
    label: 'Escola Austríaca',
    metaDescription:
      'Escola Austríaca: de Carl Menger a Mises e Hayek, o valor subjetivo, o debate do cálculo socialista, a disputa com Keynes e as críticas da economia dominante.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Que liberalismo a Escola Austríaca defende?',
        reason: 'Liga a escola à tradição liberal clássica que ela renovou.',
      },
      {
        slug: 'anarcocapitalismo',
        relation: 'aprofundamento',
        question: 'Como a economia austríaca virou base do anarcocapitalismo?',
        reason: 'Aprofunda a ponte entre a teoria econômica e a política libertária.',
      },
      {
        slug: 'escola-keynesiana',
        relation: 'contraste',
        question: 'Por que Hayek e Keynes discordavam sobre as crises?',
        reason: 'Contrasta duas explicações opostas dos ciclos econômicos.',
      },
    ],
  },
  {
    slug: 'guerra-civil-espanhola',
    label: 'Guerra Civil Espanhola',
    metaDescription:
      'Guerra Civil Espanhola: do golpe de 1936 à revolução anarquista, às Brigadas Internacionais, a Guernica, à vitória de Franco e à memória da guerra.',
    palette: 'atlas',
    connections: [
      {
        slug: 'falangismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a guerra levou a Falange ao poder?',
        reason: 'Liga a guerra ao partido único do regime franquista.',
      },
      {
        slug: 'anarcossindicalismo',
        relation: 'aprofundamento',
        question: 'O que foi a revolução anarquista dentro da guerra?',
        reason: 'Aprofunda a experiência revolucionária da CNT na Catalunha e em Aragão.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question: 'Por que as democracias europeias não ajudaram a República?',
        reason: 'Contrasta a política de não intervenção com a ajuda das ditaduras aos rebeldes.',
      },
    ],
  },
  {
    slug: 'diretas-ja',
    label: 'Diretas Já',
    metaDescription:
      'Diretas Já: da emenda Dante de Oliveira aos grandes comícios de 1984, à derrota no Congresso, à eleição de Tancredo e à redemocratização.',
    palette: 'atlas',
    connections: [
      {
        slug: 'redemocratizacao-do-brasil',
        relation: 'continuidade',
        lead: true,
        question: 'Que papel as Diretas Já tiveram na redemocratização?',
        reason: 'Liga a campanha ao processo de transição democrática.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'contraste',
        question: 'Por que o regime resistiu às eleições diretas?',
        reason: 'Contrasta a mobilização popular com a transição controlada pelos militares.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'aprofundamento',
        question: 'O que as Diretas Já deixaram para a Constituição de 1988?',
        reason: 'Aprofunda o caminho da mobilização à nova ordem constitucional.',
      },
    ],
  },
  {
    slug: 'dissolucao-da-uniao-sovietica',
    label: 'Dissolução da União Soviética',
    metaDescription:
      'Dissolução da União Soviética: da perestroika de Gorbatchov à queda do Muro de Berlim, ao golpe de 1991 e ao fim do Estado soviético em dezembro de 1991.',
    palette: 'atlas',
    connections: [
      {
        slug: 'uniao-sovietica',
        relation: 'continuidade',
        lead: true,
        question: 'Por que o Estado soviético não sobreviveu às reformas?',
        reason: 'Liga o colapso à história da União Soviética.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Quem venceu a Guerra Fria, e como?',
        reason: 'Aprofunda o fim do confronto entre blocos.',
      },
      {
        slug: 'eurasianismo',
        relation: 'contraste',
        question: 'Como o colapso alimentou ideologias de restauração imperial?',
        reason: 'Contrasta a dissolução com as reações nacionalistas que ela provocou.',
      },
    ],
  },
  {
    slug: 'estado-novo',
    label: 'Estado Novo',
    metaDescription:
      'Estado Novo: do golpe de 1937 e da Constituição Polaca ao DIP, à CLT, à entrada do Brasil na Segunda Guerra e à deposição de Getúlio Vargas em 1945.',
    palette: 'atlas',
    connections: [
      {
        slug: 'era-vargas',
        relation: 'continuidade',
        lead: true,
        question: 'Como o Estado Novo se encaixa nos quinze anos de Vargas?',
        reason: 'Situa a ditadura no período mais amplo da Era Vargas.',
      },
      {
        slug: 'fascismo',
        relation: 'contraste',
        question: 'O Estado Novo foi um regime fascista?',
        reason: 'Contrasta o autoritarismo varguista com os fascismos europeus contemporâneos.',
      },
      {
        slug: 'trabalhismo',
        relation: 'aprofundamento',
        question: 'Por que a legislação trabalhista nasceu numa ditadura?',
        reason: 'Aprofunda a origem autoritária dos direitos trabalhistas brasileiros.',
      },
    ],
  },
  {
    slug: 'plano-real',
    label: 'Plano Real',
    metaDescription:
      'Plano Real: da hiperinflação e dos planos fracassados à URV, ao lançamento do real em 1994, às crises cambiais e ao tripé macroeconômico.',
    palette: 'atlas',
    connections: [
      {
        slug: 'redemocratizacao-do-brasil',
        relation: 'continuidade',
        lead: true,
        question: 'Por que a inflação desafiou os primeiros governos democráticos?',
        reason: 'Liga a estabilização à história da Nova República.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'aprofundamento',
        question: 'O Plano Real foi neoliberal?',
        reason: 'Aprofunda o debate sobre as reformas econômicas dos anos 1990.',
      },
      {
        slug: 'desenvolvimentismo',
        relation: 'contraste',
        question: 'Por que a estabilização substituiu o crescimento como prioridade?',
        reason: 'Contrasta a agenda da estabilidade com o projeto desenvolvimentista anterior.',
      },
    ],
  },
  {
    slug: 'lei-da-anistia',
    label: 'Lei da Anistia',
    metaDescription:
      'Lei da Anistia: da campanha de 1978 à lei de 1979, à volta dos exilados, ao debate sobre punição de torturadores, ao STF e à Comissão Nacional da Verdade.',
    palette: 'atlas',
    connections: [
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'continuidade',
        lead: true,
        question: 'Por que o regime concedeu anistia durante a abertura?',
        reason: 'Liga a lei ao processo de abertura conduzido pelos militares.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'aprofundamento',
        question: 'Graves violações de direitos humanos podem ser anistiadas?',
        reason: 'Aprofunda o debate jurídico internacional sobre impunidade.',
      },
      {
        slug: 'diretas-ja',
        relation: 'contraste',
        question: 'Anistia negociada e mobilização popular: dois caminhos da transição?',
        reason: 'Contrasta a transição pelo alto com a pressão das ruas.',
      },
    ],
  },
  {
    slug: 'golpe-no-chile-1973',
    label: 'Golpe no Chile de 1973',
    metaDescription:
      'Golpe no Chile de 1973: do governo de Salvador Allende ao bombardeio do La Moneda, à ditadura de Pinochet, aos Chicago Boys e ao plebiscito de 1988.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'Como a Guerra Fria chegou ao Chile?',
        reason: 'Situa o golpe no confronto entre blocos na América Latina.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'aprofundamento',
        question: 'Por que o Chile de Pinochet foi laboratório do neoliberalismo?',
        reason: 'Aprofunda as reformas de mercado aplicadas sob a ditadura.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'contraste',
        question: 'O que separa as ditaduras do Brasil e do Chile?',
        reason: 'Compara duas ditaduras militares do Cone Sul.',
      },
    ],
  },
  {
    slug: 'primavera-de-praga',
    label: 'Primavera de Praga',
    metaDescription:
      'Primavera de Praga: das reformas de Dubček e do socialismo com rosto humano à invasão do Pacto de Varsóvia em 1968 e à normalização.',
    palette: 'atlas',
    connections: [
      {
        slug: 'uniao-sovietica',
        relation: 'continuidade',
        lead: true,
        question: 'Por que Moscou não tolerou um socialismo reformado?',
        reason: 'Liga a invasão à lógica de controle soviético sobre o bloco.',
      },
      {
        slug: 'revolucao-hungara-de-1956',
        relation: 'aprofundamento',
        question: 'O que mudou entre Budapeste em 1956 e Praga em 1968?',
        reason: 'Compara duas intervenções soviéticas contra reformas no Leste.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'O socialismo com rosto humano era uma social-democracia?',
        reason: 'Contrasta as reformas tchecas com a social-democracia ocidental.',
      },
    ],
  },
  {
    slug: 'revolucao-hungara-de-1956',
    label: 'Revolução Húngara de 1956',
    metaDescription:
      'Revolução Húngara de 1956: da manifestação estudantil aos conselhos operários, ao governo de Imre Nagy, à invasão soviética e ao impacto sobre a esquerda mundial.',
    palette: 'atlas',
    connections: [
      {
        slug: 'stalinismo',
        relation: 'contraste',
        lead: true,
        question: 'Como a desestalinização provocou a revolta?',
        reason: 'Contrasta a revolução com o regime stalinista que ela combateu.',
      },
      {
        slug: 'comunismo-de-conselhos',
        relation: 'aprofundamento',
        question: 'Os conselhos operários húngaros realizaram o ideal conselhista?',
        reason: 'Aprofunda a experiência dos conselhos durante a revolução.',
      },
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        question: 'Por que o Ocidente não interveio?',
        reason: 'Situa a revolução no equilíbrio entre os blocos.',
      },
    ],
  },
  {
    slug: 'bretton-woods',
    label: 'Bretton Woods',
    metaDescription:
      'Bretton Woods: a conferência de 1944, Keynes e White, o FMI e o Banco Mundial, o câmbio fixo ancorado no dólar e o fim do sistema em 1971.',
    palette: 'atlas',
    connections: [
      {
        slug: 'escola-keynesiana',
        relation: 'continuidade',
        lead: true,
        question: 'Que papel Keynes teve na ordem do pós-guerra?',
        reason: 'Liga o sistema às ideias de Keynes, um de seus arquitetos.',
      },
      {
        slug: 'globalizacao',
        relation: 'aprofundamento',
        question: 'Como Bretton Woods preparou a globalização?',
        reason: 'Aprofunda as instituições que organizaram a economia mundial.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'contraste',
        question: 'O fim de Bretton Woods abriu caminho ao neoliberalismo?',
        reason: 'Contrasta a ordem regulada do pós-guerra com a liberalização posterior.',
      },
    ],
  },
  {
    slug: 'plano-marshall',
    label: 'Plano Marshall',
    metaDescription:
      'Plano Marshall: do discurso de George Marshall em 1947 à reconstrução da Europa, à recusa soviética, à integração europeia e ao debate sobre seus efeitos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'O Plano Marshall foi ajuda econômica ou arma da Guerra Fria?',
        reason: 'Situa o plano na divisão da Europa entre blocos.',
      },
      {
        slug: 'uniao-europeia',
        relation: 'aprofundamento',
        question: 'Como o Plano Marshall preparou a integração europeia?',
        reason: 'Aprofunda a cooperação econômica que antecedeu a Comunidade Europeia.',
      },
      {
        slug: 'desenvolvimentismo',
        relation: 'contraste',
        question: 'Por que a América Latina não teve um Plano Marshall?',
        reason: 'Contrasta a ajuda à Europa com as demandas de desenvolvimento latino-americanas.',
      },
    ],
  },
  {
    slug: 'guerra-civil-chinesa',
    label: 'Guerra Civil Chinesa',
    metaDescription:
      'Guerra Civil Chinesa: da ruptura entre comunistas e nacionalistas em 1927 à Longa Marcha, à guerra contra o Japão, à vitória de Mao em 1949 e à questão de Taiwan.',
    palette: 'atlas',
    connections: [
      {
        slug: 'maoismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a guerra moldou o maoísmo?',
        reason: 'Liga a guerra à formação das ideias e da liderança de Mao.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Por que a vitória comunista na China assustou o Ocidente?',
        reason: 'Aprofunda o impacto de 1949 sobre a Guerra Fria na Ásia.',
      },
      {
        slug: 'nacionalismo',
        relation: 'contraste',
        question: 'Comunistas e nacionalistas disputavam a mesma nação?',
        reason: 'Contrasta os projetos nacionais rivais do Kuomintang e do Partido Comunista.',
      },
    ],
  },
  {
    slug: 'constituinte-de-1987',
    label: 'Assembleia Nacional Constituinte de 1987',
    metaDescription:
      'Constituinte de 1987: da convocação às emendas populares, à Carta das Mulheres, ao discurso de Ailton Krenak, ao Centrão e à Constituição Cidadã de 1988.',
    palette: 'atlas',
    connections: [
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        lead: true,
        question: 'Como a Constituinte produziu a Constituição de 1988?',
        reason: 'Liga a assembleia ao texto que ela elaborou.',
      },
      {
        slug: 'diretas-ja',
        relation: 'aprofundamento',
        question: 'O que a mobilização das Diretas deixou para a Constituinte?',
        reason: 'Aprofunda a participação popular que marcou a elaboração da Carta.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'contraste',
        question: 'O que a Constituinte quis desfazer da ditadura?',
        reason: 'Contrasta a nova ordem democrática com o regime anterior.',
      },
    ],
  },
  {
    slug: 'republica-de-weimar',
    label: 'República de Weimar',
    metaDescription:
      'República de Weimar: da revolução de 1918 e da Constituição de 1919 à hiperinflação, aos anos dourados, à Grande Depressão e à chegada de Hitler ao poder.',
    palette: 'atlas',
    connections: [
      {
        slug: 'nazismo',
        relation: 'contraste',
        lead: true,
        question: 'Por que a democracia de Weimar não resistiu ao nazismo?',
        reason: 'Contrasta a república com o regime que a destruiu.',
      },
      {
        slug: 'luxemburguismo',
        relation: 'continuidade',
        question: 'Como a revolução de 1918 moldou a república?',
        reason: 'Liga Weimar à revolução e à divisão da esquerda alemã.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question: 'O que Weimar ensina sobre a fragilidade das democracias?',
        reason: 'Aprofunda o debate sobre como democracias morrem.',
      },
    ],
  },
  {
    slug: 'partido-comunista-brasileiro',
    label: 'Partido Comunista Brasileiro',
    metaDescription:
      'Partido Comunista Brasileiro: da fundação em 1922 e de Prestes à Intentona, à legalidade de 1945, às cisões, à ditadura e à transformação de 1992.',
    palette: 'atlas',
    connections: [
      {
        slug: 'leninismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como o modelo leninista de partido chegou ao Brasil?',
        reason: 'Liga o PCB à matriz leninista e à Internacional Comunista.',
      },
      {
        slug: 'anarcossindicalismo',
        relation: 'contraste',
        question: 'Por que anarquistas fundaram um partido comunista?',
        reason: 'Contrasta o sindicalismo libertário com o partido de vanguarda.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Como a ditadura dividiu os comunistas?',
        reason: 'Aprofunda a resistência e as cisões do partido depois de 1964.',
      },
    ],
  },
  {
    slug: 'nao-alinhados',
    label: 'Movimento dos Países Não Alinhados',
    metaDescription:
      'Movimento dos Países Não Alinhados: de Bandung e Brijuni a Nehru, Nasser e Tito, à nova ordem econômica internacional e aos dilemas do movimento depois da Guerra Fria.',
    palette: 'atlas',
    connections: [
      {
        slug: 'descolonizacao',
        relation: 'continuidade',
        lead: true,
        question: 'Como os novos Estados buscaram voz própria na política mundial?',
        reason: 'Liga o movimento às independências que multiplicaram os Estados do Sul.',
      },
      {
        slug: 'titoismo',
        relation: 'aprofundamento',
        question: 'Por que a Iugoslávia liderou um movimento de países pobres?',
        reason: 'Aprofunda o papel de Tito na fundação do não alinhamento.',
      },
      {
        slug: 'guerra-fria',
        relation: 'contraste',
        question: 'É possível ficar fora de uma guerra fria?',
        reason: 'Contrasta o não alinhamento com a lógica dos blocos.',
      },
    ],
  },
  {
    slug: 'imperio-otomano',
    label: 'Império Otomano',
    metaDescription:
      'Império Otomano: de Osmã I e da conquista de Constantinopla a Solimão, às reformas do século XIX, aos Jovens Turcos, à Primeira Guerra Mundial e ao fim do império.',
    palette: 'atlas',
    connections: [
      {
        slug: 'kemalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a Turquia republicana nasceu das ruínas otomanas?',
        reason: 'Liga o fim do império à fundação da república de Atatürk.',
      },
      {
        slug: 'pan-islamismo',
        relation: 'aprofundamento',
        question: 'Que papel o califado otomano teve no mundo muçulmano?',
        reason: 'Aprofunda o vínculo entre o sultão-califa e o pan-islamismo.',
      },
      {
        slug: 'nacionalismo',
        relation: 'contraste',
        question: 'Por que os nacionalismos dissolveram um império multiétnico?',
        reason: 'Contrasta o império plural com os Estados-nação que o sucederam.',
      },
    ],
  },
  {
    slug: 'ai-5',
    label: 'Ato Institucional nº 5',
    metaDescription:
      'AI-5: do ano de 1968 ao decreto de 13 de dezembro, ao fechamento do Congresso, à censura, à tortura nos anos de chumbo e à revogação em 1978.',
    palette: 'atlas',
    connections: [
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'continuidade',
        lead: true,
        question: 'Por que o AI-5 é chamado de golpe dentro do golpe?',
        reason: 'Situa o ato na trajetória da ditadura iniciada em 1964.',
      },
      {
        slug: 'lei-da-anistia',
        relation: 'aprofundamento',
        question: 'Como os crimes cometidos sob o AI-5 foram tratados depois?',
        reason: 'Aprofunda a ligação entre a repressão e a anistia de 1979.',
      },
      {
        slug: 'direitos-civis',
        relation: 'contraste',
        question: 'O que acontece quando o habeas corpus é suspenso?',
        reason: 'Contrasta o regime de exceção com as garantias civis.',
      },
    ],
  },
  {
    slug: 'guerra-do-iraque',
    label: 'Guerra do Iraque',
    metaDescription:
      'Guerra do Iraque: da justificativa das armas de destruição em massa à invasão de 2003, à ocupação, à guerra civil, à retirada de 2011 e ao surgimento do Estado Islâmico.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoconservadorismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como as ideias neoconservadoras levaram à invasão?',
        reason: 'Liga a guerra à corrente que a promoveu em Washington.',
      },
      {
        slug: 'islamismo',
        relation: 'aprofundamento',
        question: 'Como a guerra alimentou o jihadismo?',
        reason: 'Aprofunda o surgimento de grupos islamistas armados depois da invasão.',
      },
      {
        slug: 'guerra-do-vietna',
        relation: 'contraste',
        question: 'O Iraque foi o novo Vietnã?',
        reason: 'Compara duas guerras americanas que dividiram o país e o mundo.',
      },
    ],
  },
  {
    slug: 'estado-de-direito',
    label: 'Estado de direito',
    metaDescription:
      'Estado de direito: da contenção do poder absoluto à separação de poderes, ao rule of law de Dicey, ao Rechtsstaat e aos debates sobre democracia e legalidade.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que o Estado de direito é central para o liberalismo?',
        reason: 'Liga o conceito à tradição liberal de limitação do poder.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question: 'Pode haver democracia sem Estado de direito?',
        reason: 'Aprofunda a relação entre governo da maioria e limites legais ao poder.',
      },
      {
        slug: 'ai-5',
        relation: 'contraste',
        question: 'O que acontece quando o governo se coloca acima da lei?',
        reason: 'Contrasta o Estado de direito com o regime de exceção da ditadura.',
      },
    ],
  },
  {
    slug: 'sociedade-das-nacoes',
    label: 'Sociedade das Nações',
    metaDescription:
      'Sociedade das Nações: dos Quatorze Pontos de Wilson ao Pacto de 1919, à segurança coletiva, aos fracassos diante do Japão e da Itália, à saída do Brasil e à herança para a ONU.',
    palette: 'atlas',
    connections: [
      {
        slug: 'primeira-guerra-mundial',
        relation: 'continuidade',
        lead: true,
        question: 'Como a Grande Guerra levou à primeira organização de paz?',
        reason: 'Liga a criação da Sociedade ao trauma da guerra de 1914 a 1918.',
      },
      {
        slug: 'internacionalismo',
        relation: 'aprofundamento',
        question: 'O que a Sociedade revela sobre os limites do internacionalismo liberal?',
        reason: 'Aprofunda a ideia de cooperação entre nações que inspirou a organização.',
      },
      {
        slug: 'fascismo',
        relation: 'contraste',
        question: 'Por que a Sociedade não deteve Mussolini?',
        reason: 'Contrasta a segurança coletiva com as agressões fascistas dos anos 1930.',
      },
    ],
  },
  {
    slug: 'otan',
    label: 'OTAN',
    metaDescription:
      'OTAN: do Tratado de 1949 e do artigo 5º à Guerra Fria, à expansão para o leste depois de 1991, às intervenções fora da Europa e à guerra na Ucrânia.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'Por que a OTAN nasceu com a Guerra Fria?',
        reason: 'Liga a aliança ao confronto entre blocos.',
      },
      {
        slug: 'dissolucao-da-uniao-sovietica',
        relation: 'aprofundamento',
        question: 'Por que a OTAN sobreviveu ao fim do inimigo?',
        reason: 'Aprofunda a transformação da aliança depois de 1991.',
      },
      {
        slug: 'nao-alinhados',
        relation: 'contraste',
        question: 'Alianças ou não alinhamento: dois caminhos na Guerra Fria?',
        reason: 'Contrasta a aliança militar com a recusa dos blocos.',
      },
    ],
  },
  {
    slug: 'oea',
    label: 'Organização dos Estados Americanos',
    metaDescription:
      'OEA: da Conferência de Bogotá de 1948 à Guerra Fria, à suspensão de Cuba, ao sistema interamericano de direitos humanos, à Carta Democrática e às crises recentes.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'Como a Guerra Fria moldou a OEA?',
        reason: 'Situa a organização no confronto entre blocos nas Américas.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'aprofundamento',
        question: 'Que papel o sistema interamericano teve contra as ditaduras?',
        reason: 'Aprofunda a atuação da Comissão e da Corte Interamericana.',
      },
      {
        slug: 'revolucao-cubana',
        relation: 'contraste',
        question: 'Por que Cuba foi suspensa da OEA?',
        reason: 'Contrasta a organização com a revolução que ela excluiu.',
      },
    ],
  },
  {
    slug: 'sociedade-fabiana',
    label: 'Sociedade Fabiana',
    metaDescription:
      'Sociedade Fabiana: do socialismo gradual de 1884 ao Partido Trabalhista, à London School of Economics, ao Estado de bem-estar britânico e às críticas ao reformismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'O fabianismo foi a versão britânica da social-democracia?',
        reason: 'Liga o reformismo fabiano à tradição social-democrata europeia.',
      },
      {
        slug: 'escola-keynesiana',
        relation: 'aprofundamento',
        question: 'Como o planejamento fabiano encontrou a economia de Keynes?',
        reason: 'Aprofunda as bases econômicas do Estado de bem-estar britânico.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Reforma gradual ou revolução?',
        reason: 'Contrasta o gradualismo fabiano com a teoria revolucionária marxista.',
      },
    ],
  },
  {
    slug: 'reforma-protestante',
    label: 'Reforma Protestante',
    metaDescription:
      'Reforma Protestante: das 95 teses de Lutero à divisão da cristandade, à Contrarreforma, às guerras de religião, à tese de Weber e ao protestantismo no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'estado',
        relation: 'continuidade',
        lead: true,
        question: 'Como as guerras de religião ajudaram a formar o Estado moderno?',
        reason: 'Liga a Reforma à formação do sistema de Estados soberanos.',
      },
      {
        slug: 'capitalismo',
        relation: 'aprofundamento',
        question: 'A ética protestante ajudou a criar o capitalismo?',
        reason: 'Aprofunda a tese de Weber sobre religião e economia.',
      },
      {
        slug: 'iluminismo',
        relation: 'contraste',
        question: 'Da fé reformada à razão ilustrada: continuidade ou ruptura?',
        reason: 'Contrasta a renovação religiosa com a crítica secular do século XVIII.',
      },
    ],
  },
  {
    slug: 'colonizacao-espanhola-da-america',
    label: 'Colonização espanhola da América',
    metaDescription:
      'Colonização espanhola da América: de Colombo à conquista dos astecas e incas, ao colapso demográfico, aos vice-reinos, à prata de Potosí e às independências.',
    palette: 'atlas',
    connections: [
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que a colonização espanhola revela sobre o colonialismo europeu?',
        reason: 'Liga a experiência espanhola ao colonialismo em escala mundial.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'aprofundamento',
        question: 'Como o trabalho forçado sustentou a economia colonial?',
        reason: 'Aprofunda as formas de trabalho forçado indígena e africano.',
      },
      {
        slug: 'independencia-do-brasil',
        relation: 'contraste',
        question: 'Por que a América espanhola se fragmentou e o Brasil não?',
        reason: 'Contrasta as independências hispânicas com a brasileira.',
      },
    ],
  },
  {
    slug: 'internacional-comunista',
    label: 'Internacional Comunista',
    metaDescription:
      'Internacional Comunista: da fundação em 1919 às 21 condições, às mudanças de linha, ao controle de Stalin, à Frente Popular, à Intentona de 1935 no Brasil e à dissolução em 1943.',
    palette: 'atlas',
    connections: [
      {
        slug: 'leninismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que Lenin quis uma nova Internacional?',
        reason: 'Liga a organização ao projeto leninista de revolução mundial.',
      },
      {
        slug: 'stalinismo',
        relation: 'aprofundamento',
        question: 'Como Stalin transformou a Internacional?',
        reason: 'Aprofunda a subordinação dos partidos comunistas à política soviética.',
      },
      {
        slug: 'trotskismo',
        relation: 'contraste',
        question: 'Por que Trotsky fundou uma Quarta Internacional?',
        reason: 'Contrasta o Comintern com a oposição de esquerda.',
      },
    ],
  },
  {
    slug: 'antissemitismo',
    label: 'Antissemitismo',
    metaDescription:
      'Antissemitismo: do antijudaísmo religioso às Cruzadas, ao antissemitismo racial do século XIX, ao nazismo e ao Holocausto, ao Brasil do Estado Novo e aos debates atuais.',
    palette: 'atlas',
    connections: [
      {
        slug: 'holocausto',
        relation: 'continuidade',
        lead: true,
        question: 'Como o preconceito levou ao extermínio?',
        reason: 'Liga a história do antissemitismo ao genocídio dos judeus europeus.',
      },
      {
        slug: 'nazismo',
        relation: 'aprofundamento',
        question: 'Por que o antissemitismo era central para o nazismo?',
        reason: 'Aprofunda o antissemitismo racial como núcleo da ideologia nazista.',
      },
      {
        slug: 'sionismo',
        relation: 'contraste',
        question: 'O sionismo foi uma resposta ao antissemitismo?',
        reason: 'Contrasta o preconceito com o projeto nacional judaico que reagiu a ele.',
      },
    ],
  },
  {
    slug: 'pandemia-de-covid-19',
    label: 'Pandemia de covid-19',
    metaDescription:
      'Pandemia de covid-19: do surto em Wuhan à declaração da OMS, às quarentenas, às vacinas e à recessão global, à crise no Brasil, à CPI e aos debates sobre a resposta dos governos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'globalizacao',
        relation: 'continuidade',
        lead: true,
        question: 'Por que um vírus se espalhou tão rápido pelo mundo?',
        reason: 'Liga a pandemia à intensa circulação de pessoas e mercadorias.',
      },
      {
        slug: 'estado',
        relation: 'aprofundamento',
        question: 'O que a pandemia revelou sobre o papel do Estado?',
        reason: 'Aprofunda a discussão sobre saúde pública, quarentenas e capacidade estatal.',
      },
      {
        slug: 'populismo-de-direita',
        relation: 'contraste',
        question: 'Por que a pandemia foi politizada?',
        reason: 'Contrasta as recomendações científicas com a resposta de líderes populistas.',
      },
    ],
  },
  {
    slug: 'escandalo-do-mensalao',
    label: 'Escândalo do mensalão',
    metaDescription:
      'Escândalo do mensalão: da entrevista de Roberto Jefferson em 2005 às cassações, à denúncia ao STF, ao julgamento de 2012 e aos debates sobre corrupção e financiamento de campanhas.',
    palette: 'atlas',
    connections: [
      {
        slug: 'redemocratizacao-do-brasil',
        relation: 'continuidade',
        lead: true,
        question: 'O que o mensalão revelou sobre a Nova República?',
        reason: 'Liga o escândalo às práticas políticas do Brasil redemocratizado.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'aprofundamento',
        question: 'Como as instituições de 1988 reagiram ao escândalo?',
        reason:
          'Aprofunda o papel do Ministério Público e do STF criados ou fortalecidos pela Constituição.',
      },
      {
        slug: 'democracia',
        relation: 'contraste',
        question: 'Comprar votos no Congresso corrompe a democracia?',
        reason: 'Contrasta a representação democrática com a compra de apoio parlamentar.',
      },
    ],
  },
  {
    slug: 'partido-comunista-da-china',
    label: 'Partido Comunista da China',
    metaDescription:
      'Partido Comunista da China: da fundação em 1921 à vitória de 1949, ao maoismo, às reformas de Deng Xiaoping, a Tiananmen e ao poder de Xi Jinping.',
    palette: 'atlas',
    connections: [
      {
        slug: 'maoismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que restou do maoismo no partido atual?',
        reason: 'Liga o partido à doutrina de seu principal fundador.',
      },
      {
        slug: 'guerra-civil-chinesa',
        relation: 'aprofundamento',
        question: 'Como o partido chegou ao poder?',
        reason: 'Aprofunda a guerra contra o Kuomintang que levou à vitória de 1949.',
      },
      {
        slug: 'dissolucao-da-uniao-sovietica',
        relation: 'contraste',
        question: 'Por que o partido chinês sobreviveu e o soviético não?',
        reason: 'Contrasta a permanência do PCC com o colapso do comunismo soviético.',
      },
    ],
  },
  {
    slug: 'salario-minimo',
    label: 'Salário mínimo',
    metaDescription:
      'Salário mínimo: das primeiras leis na Oceania ao New Deal, à criação no Brasil por Vargas, à Constituição de 1988, à política de valorização e ao debate sobre emprego e pobreza.',
    palette: 'atlas',
    connections: [
      {
        slug: 'trabalhismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que o salário mínimo é símbolo do trabalhismo?',
        reason: 'Liga o piso salarial à legislação trabalhista da era Vargas.',
      },
      {
        slug: 'escola-keynesiana',
        relation: 'aprofundamento',
        question: 'O salário mínimo estimula a economia?',
        reason: 'Aprofunda a defesa keynesiana da demanda e da estabilidade.',
      },
      {
        slug: 'escola-austriaca',
        relation: 'contraste',
        question: 'O salário mínimo causa desemprego?',
        reason: 'Contrasta a regulação salarial com a crítica liberal à intervenção nos preços.',
      },
    ],
  },
  {
    slug: 'mahatma-gandhi',
    label: 'Mahatma Gandhi',
    metaDescription:
      'Mahatma Gandhi: da desobediência civil na África do Sul à Marcha do Sal, à independência e à partilha da Índia, ao assassinato em 1948 e à herança da não violência.',
    palette: 'atlas',
    connections: [
      {
        slug: 'descolonizacao',
        relation: 'continuidade',
        lead: true,
        question: 'Como a independência indiana inspirou a descolonização?',
        reason: 'Liga Gandhi ao fim dos impérios coloniais depois de 1945.',
      },
      {
        slug: 'direitos-civis',
        relation: 'aprofundamento',
        question: 'Como a não violência chegou aos Estados Unidos?',
        reason: 'Aprofunda a influência de Gandhi sobre Martin Luther King.',
      },
      {
        slug: 'revolucao',
        relation: 'contraste',
        question: 'A mudança social exige violência?',
        reason: 'Contrasta a não violência com as tradições revolucionárias armadas.',
      },
    ],
  },
  {
    slug: 'margaret-thatcher',
    label: 'Margaret Thatcher',
    metaDescription:
      'Margaret Thatcher: da eleição de 1979 às privatizações, ao confronto com os sindicatos, à Guerra das Malvinas, à aliança com Reagan e aos debates sobre o thatcherismo e o neoliberalismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoliberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que Thatcher se tornou símbolo do neoliberalismo?',
        reason: 'Liga o thatcherismo à virada liberal das décadas de 1980 e 1990.',
      },
      {
        slug: 'neoconservadorismo',
        relation: 'aprofundamento',
        question: 'Como Thatcher e Reagan uniram mercado e Guerra Fria?',
        reason: 'Aprofunda a aliança anglo-americana contra a União Soviética.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'O que Thatcher desmontou do consenso do pós-guerra?',
        reason: 'Contrasta o thatcherismo com o Estado de bem-estar social-democrata.',
      },
    ],
  },
  {
    slug: 'democracia-direta',
    label: 'Democracia direta',
    metaDescription:
      'Democracia direta: da assembleia ateniense a Rousseau, aos referendos suíços, aos plebiscitos e à iniciativa popular no Brasil e aos debates sobre participação e tirania da maioria.',
    palette: 'atlas',
    connections: [
      {
        slug: 'democracia',
        relation: 'continuidade',
        lead: true,
        question: 'O que a democracia direta ensina sobre a democracia em geral?',
        reason: 'Liga a participação direta à história mais ampla da democracia.',
      },
      {
        slug: 'anarquismo',
        relation: 'aprofundamento',
        question: 'Por que anarquistas defendem assembleias?',
        reason: 'Aprofunda a tradição de autogoverno sem representantes.',
      },
      {
        slug: 'republicanismo',
        relation: 'contraste',
        question: 'Representação ou participação direta?',
        reason: 'Contrasta o governo do povo com o governo por representantes.',
      },
    ],
  },
  {
    slug: 'nikita-khrushchov',
    label: 'Nikita Khrushchov',
    metaDescription:
      'Nikita Khrushchov: da carreira sob Stalin ao Discurso Secreto de 1956, ao degelo, à repressão na Hungria, à crise dos mísseis de Cuba e à deposição em 1964.',
    palette: 'atlas',
    connections: [
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        lead: true,
        question: 'Como Khrushchov mudou a Guerra Fria?',
        reason: 'Liga o dirigente ao período mais tenso do confronto entre blocos.',
      },
      {
        slug: 'revolucao-hungara-de-1956',
        relation: 'aprofundamento',
        question: 'Por que o degelo não chegou à Hungria?',
        reason: 'Aprofunda os limites da desestalinização no bloco soviético.',
      },
      {
        slug: 'stalinismo',
        relation: 'contraste',
        question: 'Khrushchov rompeu com o stalinismo ou apenas com Stalin?',
        reason: 'Contrasta a desestalinização com o sistema que ela manteve.',
      },
    ],
  },
  {
    slug: 'ronald-reagan',
    label: 'Ronald Reagan',
    metaDescription:
      'Ronald Reagan: de Hollywood à presidência dos Estados Unidos, aos cortes de impostos, à corrida armamentista, aos Contras, à negociação com Gorbachev e à herança conservadora.',
    palette: 'atlas',
    connections: [
      {
        slug: 'margaret-thatcher',
        relation: 'continuidade',
        lead: true,
        question: 'O que unia Reagan e Thatcher?',
        reason: 'Liga os dois governos da virada liberal e anticomunista dos anos 1980.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Reagan apressou o fim da Guerra Fria?',
        reason: 'Aprofunda o confronto e a negociação com a União Soviética.',
      },
      {
        slug: 'nova-esquerda',
        relation: 'contraste',
        question: 'Por que o reaganismo reagiu aos anos 1960?',
        reason: 'Contrasta o conservadorismo de Reagan com os movimentos contestatórios.',
      },
    ],
  },
  {
    slug: 'janio-quadros',
    label: 'Jânio Quadros',
    metaDescription:
      'Jânio Quadros: da vassoura contra a corrupção à presidência em 1961, à política externa independente, à renúncia, à crise da legalidade e à volta à prefeitura de São Paulo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'populismos',
        relation: 'continuidade',
        lead: true,
        question: 'Jânio foi um populista?',
        reason: 'Liga seu estilo político ao debate sobre populismo no Brasil.',
      },
      {
        slug: 'golpe-de-1964',
        relation: 'aprofundamento',
        question: 'Como a renúncia de 1961 levou a 1964?',
        reason: 'Aprofunda a crise que desestabilizou a democracia de 1946.',
      },
      {
        slug: 'trabalhismo',
        relation: 'contraste',
        question: 'Por que Jânio e Jango representavam projetos diferentes?',
        reason: 'Contrasta o moralismo janista com o trabalhismo de Goulart.',
      },
    ],
  },
  {
    slug: 'raul-prebisch',
    label: 'Raúl Prebisch',
    metaDescription:
      'Raúl Prebisch: do Banco Central argentino à CEPAL, ao manifesto de 1949, à teoria centro-periferia, à substituição de importações, à UNCTAD e à influência no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'desenvolvimentismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como as ideias da CEPAL chegaram ao Brasil?',
        reason: 'Liga Prebisch ao projeto desenvolvimentista latino-americano.',
      },
      {
        slug: 'escola-keynesiana',
        relation: 'aprofundamento',
        question: 'O que Prebisch partilhava com Keynes?',
        reason: 'Aprofunda o papel do Estado na economia defendido por ambos.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'contraste',
        question: 'Por que os neoliberais criticaram a substituição de importações?',
        reason: 'Contrasta o estruturalismo com a abertura econômica dos anos 1990.',
      },
    ],
  },
  {
    slug: 'milton-friedman',
    label: 'Milton Friedman',
    metaDescription:
      'Milton Friedman: da escola de Chicago ao monetarismo, a Capitalismo e liberdade, à crítica da curva de Phillips, ao Nobel de 1976, ao Chile de Pinochet e ao debate com os keynesianos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoliberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Friedman foi o principal economista do neoliberalismo?',
        reason: 'Liga sua obra à virada liberal das décadas de 1970 e 1980.',
      },
      {
        slug: 'golpe-no-chile-1973',
        relation: 'aprofundamento',
        question: 'Qual foi o papel de Chicago no Chile de Pinochet?',
        reason: 'Aprofunda a relação entre a escola de Chicago e a ditadura chilena.',
      },
      {
        slug: 'escola-keynesiana',
        relation: 'contraste',
        question: 'Moeda ou demanda: quem explica a economia?',
        reason: 'Contrasta o monetarismo com a economia keynesiana.',
      },
    ],
  },
  {
    slug: 'aquecimento-global',
    label: 'Aquecimento global',
    metaDescription:
      'Aquecimento global: da descoberta do efeito estufa ao consenso científico, ao IPCC, aos acordos de Quioto e Paris, aos impactos, ao negacionismo e ao papel do Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'meio-ambiente-e-justica-climatica',
        relation: 'continuidade',
        lead: true,
        question: 'Quem paga o preço do aquecimento global?',
        reason: 'Liga a ciência do clima ao debate sobre justiça climática.',
      },
      {
        slug: 'ambientalismo',
        relation: 'aprofundamento',
        question: 'Como o clima se tornou a principal causa ambiental?',
        reason: 'Aprofunda a trajetória do movimento ambientalista.',
      },
      {
        slug: 'revolucao-industrial',
        relation: 'contraste',
        question: 'O progresso movido a carvão criou o problema?',
        reason:
          'Contrasta o crescimento baseado em combustíveis fósseis com seus custos climáticos.',
      },
    ],
  },
  {
    slug: 'eurico-gaspar-dutra',
    label: 'Eurico Gaspar Dutra',
    metaDescription:
      'Eurico Gaspar Dutra: do Estado Novo à deposição de Vargas, à eleição de 1945, à Constituição de 1946, à cassação do PCB e ao alinhamento com os Estados Unidos na Guerra Fria.',
    palette: 'atlas',
    connections: [
      {
        slug: 'estado-novo',
        relation: 'continuidade',
        lead: true,
        question: 'Como um ministro do Estado Novo se tornou presidente democrático?',
        reason: 'Liga Dutra à ditadura de que foi um dos pilares.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Por que o Brasil rompeu com a União Soviética em 1947?',
        reason: 'Aprofunda o alinhamento brasileiro aos Estados Unidos.',
      },
      {
        slug: 'getulio-vargas',
        relation: 'contraste',
        question: 'Dutra continuou ou rompeu com Vargas?',
        reason: 'Contrasta o governo conservador de Dutra com o varguismo.',
      },
    ],
  },
  {
    slug: 'norberto-bobbio',
    label: 'Norberto Bobbio',
    metaDescription:
      'Norberto Bobbio: do antifascismo em Turim à teoria da democracia como regras do jogo, ao socialismo liberal, aos direitos humanos, a Direita e esquerda e à influência no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'democracia',
        relation: 'continuidade',
        lead: true,
        question: 'O que são as regras do jogo democrático?',
        reason: 'Liga Bobbio à teoria contemporânea da democracia.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'aprofundamento',
        question: 'Os direitos humanos são históricos ou naturais?',
        reason: 'Aprofunda a tese de Bobbio sobre a era dos direitos.',
      },
      {
        slug: 'fascismo',
        relation: 'contraste',
        question: 'Como Bobbio passou da adesão formal ao antifascismo?',
        reason: 'Contrasta sua obra democrática com o regime sob o qual se formou.',
      },
    ],
  },
  {
    slug: 'thomas-paine',
    label: 'Thomas Paine',
    metaDescription:
      'Thomas Paine: de Senso comum e da independência americana aos Direitos do homem, à Revolução Francesa, à crítica religiosa de A idade da razão e à proposta de renda mínima de Justiça agrária.',
    palette: 'atlas',
    connections: [
      {
        slug: 'iluminismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como Paine levou o Iluminismo às ruas?',
        reason: 'Liga o panfletário à difusão popular das ideias ilustradas.',
      },
      {
        slug: 'revolucao-francesa',
        relation: 'aprofundamento',
        question: 'Por que Paine foi preso pela revolução que defendia?',
        reason: 'Aprofunda sua participação na Convenção e no Terror.',
      },
      {
        slug: 'tradicionalismo',
        relation: 'contraste',
        question: 'Paine ou Burke: razão ou tradição?',
        reason: 'Contrasta sua defesa dos direitos com a crítica conservadora da revolução.',
      },
    ],
  },
  {
    slug: 'joseph-schumpeter',
    label: 'Joseph Schumpeter',
    metaDescription:
      'Joseph Schumpeter: da inovação e do empreendedor à destruição criadora, aos ciclos econômicos, a Capitalismo, socialismo e democracia e à economia da inovação.',
    palette: 'atlas',
    connections: [
      {
        slug: 'capitalismo',
        relation: 'continuidade',
        lead: true,
        question: 'O que move o capitalismo?',
        reason: 'Liga Schumpeter à análise da dinâmica capitalista.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question: 'A democracia é só a escolha de quem governa?',
        reason: 'Aprofunda a concepção competitiva e elitista da democracia.',
      },
      {
        slug: 'marxismo',
        relation: 'contraste',
        question: 'Por que Schumpeter previu o fim do capitalismo sem ser marxista?',
        reason: 'Contrasta sua teoria com a de Marx, que admirava e criticava.',
      },
    ],
  },
  {
    slug: 'robert-owen',
    label: 'Robert Owen',
    metaDescription:
      'Robert Owen: da fábrica-modelo de New Lanark às comunidades cooperativas de New Harmony, ao sindicalismo, ao cooperativismo e à crítica do socialismo utópico.',
    palette: 'atlas',
    connections: [
      {
        slug: 'socialismo-utopico',
        relation: 'continuidade',
        lead: true,
        question: 'O que torna Owen um socialista utópico?',
        reason: 'Liga Owen à primeira geração do socialismo.',
      },
      {
        slug: 'sindicalismo',
        relation: 'aprofundamento',
        question: 'Como Owen se aproximou do movimento operário?',
        reason: 'Aprofunda sua participação no sindicalismo britânico dos anos 1830.',
      },
      {
        slug: 'revolucao-industrial',
        relation: 'contraste',
        question: 'Pode haver uma fábrica humana?',
        reason: 'Contrasta a fábrica-modelo de Owen com as condições da Revolução Industrial.',
      },
    ],
  },
  {
    slug: 'charles-fourier',
    label: 'Charles Fourier',
    metaDescription:
      'Charles Fourier: da crítica da civilização comercial à teoria das paixões, aos falanstérios, à defesa da igualdade das mulheres e às comunidades fourieristas, inclusive no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'socialismo-utopico',
        relation: 'continuidade',
        lead: true,
        question: 'O que Fourier acrescentou ao socialismo utópico?',
        reason: 'Liga Fourier à primeira geração socialista.',
      },
      {
        slug: 'feminismo',
        relation: 'aprofundamento',
        question: 'Por que Fourier defendeu a igualdade das mulheres em 1808?',
        reason: 'Aprofunda sua crítica da família e da condição feminina.',
      },
      {
        slug: 'anarquismo',
        relation: 'contraste',
        question: 'Falanstério ou associação livre?',
        reason: 'Contrasta o plano detalhado de Fourier com a recusa anarquista de modelos.',
      },
    ],
  },
  {
    slug: 'george-washington',
    label: 'George Washington',
    metaDescription:
      'George Washington: da guerra de independência dos Estados Unidos à Convenção Constitucional, à presidência, ao discurso de despedida e à contradição entre república e escravidão.',
    palette: 'atlas',
    connections: [
      {
        slug: 'republicanismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que renunciar ao poder fez de Washington um símbolo republicano?',
        reason: 'Liga Washington à tradição republicana da virtude cívica.',
      },
      {
        slug: 'federalismo',
        relation: 'aprofundamento',
        question: 'Como a Constituição americana organizou o poder entre União e estados?',
        reason: 'Aprofunda o federalismo que Washington ajudou a instituir.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'contraste',
        question: 'Como conciliar liberdade e escravidão na fundação dos Estados Unidos?',
        reason: 'Contrasta o ideal republicano com a escravidão que Washington manteve.',
      },
    ],
  },
  {
    slug: 'partido-da-social-democracia-brasileira',
    label: 'Partido da Social Democracia Brasileira',
    metaDescription:
      'PSDB: da fundação por dissidentes do PMDB em 1988 ao Plano Real, aos governos Fernando Henrique, às privatizações, à polarização com o PT e ao declínio depois de 2016.',
    palette: 'atlas',
    connections: [
      {
        slug: 'redemocratizacao-do-brasil',
        relation: 'continuidade',
        lead: true,
        question: 'Como o PSDB nasceu da redemocratização?',
        reason: 'Liga o partido à transição democrática e à Constituinte.',
      },
      {
        slug: 'plano-real',
        relation: 'aprofundamento',
        question: 'Como o Plano Real levou o PSDB ao poder?',
        reason: 'Aprofunda a estabilização que elegeu Fernando Henrique.',
      },
      {
        slug: 'social-democracia',
        relation: 'contraste',
        question: 'O PSDB foi de fato social-democrata?',
        reason: 'Contrasta o nome do partido com as políticas que adotou.',
      },
    ],
  },
  {
    slug: 'movimento-democratico-brasileiro',
    label: 'Movimento Democrático Brasileiro',
    metaDescription:
      'MDB: da oposição legal à ditadura em 1966 às vitórias de 1974, às Diretas Já, à Constituinte de Ulysses Guimarães, ao PMDB da Nova República e ao governo Temer.',
    palette: 'atlas',
    connections: [
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'continuidade',
        lead: true,
        question: 'Como fazer oposição dentro de uma ditadura?',
        reason: 'Liga o MDB à oposição legal ao regime militar.',
      },
      {
        slug: 'diretas-ja',
        relation: 'aprofundamento',
        question: 'Qual foi o papel do PMDB nas Diretas Já?',
        reason: 'Aprofunda a liderança do partido na campanha pelas eleições diretas.',
      },
      {
        slug: 'ai-5',
        relation: 'contraste',
        question: 'Por que o regime fechou o Congresso para conter o MDB?',
        reason: 'Contrasta a oposição parlamentar com o arbítrio do regime.',
      },
    ],
  },
  {
    slug: 'congresso-nacional-do-brasil',
    label: 'Congresso Nacional do Brasil',
    metaDescription:
      'Congresso Nacional do Brasil: da Assembleia Geral do Império aos fechamentos da Primeira República, do Estado Novo e da ditadura, à Constituição de 1988, aos impeachments e às CPIs.',
    palette: 'atlas',
    connections: [
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        lead: true,
        question: 'Que poderes a Constituição de 1988 deu ao Congresso?',
        reason: 'Liga o Congresso atual à Constituição que o redefiniu.',
      },
      {
        slug: 'imperio-do-brasil',
        relation: 'aprofundamento',
        question: 'Como funcionava o parlamento do Império?',
        reason: 'Aprofunda as origens do Legislativo brasileiro.',
      },
      {
        slug: 'ai-5',
        relation: 'contraste',
        question: 'Por que regimes autoritários fecham o parlamento?',
        reason: 'Contrasta o Legislativo com os fechamentos impostos pela ditadura.',
      },
    ],
  },
  {
    slug: 'luiz-inacio-lula-da-silva',
    label: 'Luiz Inácio Lula da Silva',
    metaDescription:
      'Lula: do sindicato dos metalúrgicos à fundação do PT, aos governos de 2003 a 2010, ao Bolsa Família, à prisão na Lava Jato, à anulação das condenações e ao terceiro mandato.',
    palette: 'atlas',
    connections: [
      {
        slug: 'sindicalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como o novo sindicalismo levou um operário à presidência?',
        reason: 'Liga Lula às greves do ABC e ao sindicalismo dos anos 1970.',
      },
      {
        slug: 'escandalo-do-mensalao',
        relation: 'aprofundamento',
        question: 'Como o mensalão afetou o governo Lula?',
        reason: 'Aprofunda a principal crise política de seu primeiro mandato.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'contraste',
        question: 'O governo Lula rompeu com a política econômica anterior?',
        reason: 'Contrasta seus programas sociais com a agenda liberal dos anos 1990.',
      },
    ],
  },
  {
    slug: 'joao-goulart',
    label: 'João Goulart',
    metaDescription:
      'João Goulart: do trabalhismo de Vargas à posse sob o parlamentarismo, ao plebiscito de 1963, às Reformas de Base, ao golpe de 1964, ao exílio e às suspeitas sobre sua morte.',
    palette: 'atlas',
    connections: [
      {
        slug: 'trabalhismo',
        relation: 'continuidade',
        lead: true,
        question: 'Jango foi o herdeiro do trabalhismo de Vargas?',
        reason: 'Liga Goulart à tradição trabalhista do PTB.',
      },
      {
        slug: 'golpe-de-1964',
        relation: 'aprofundamento',
        question: 'Por que Jango foi deposto?',
        reason: 'Aprofunda a crise que levou ao golpe militar.',
      },
      {
        slug: 'janio-quadros',
        relation: 'contraste',
        question: 'Por que Jânio e Jango representavam projetos opostos?',
        reason: 'Contrasta o trabalhismo de Goulart com o moralismo janista.',
      },
    ],
  },
  {
    slug: 'fernando-henrique-cardoso',
    label: 'Fernando Henrique Cardoso',
    metaDescription:
      'Fernando Henrique Cardoso: da sociologia e da teoria da dependência ao exílio, ao PSDB, ao Plano Real, aos dois mandatos presidenciais, às privatizações e à transição para Lula.',
    palette: 'atlas',
    connections: [
      {
        slug: 'plano-real',
        relation: 'continuidade',
        lead: true,
        question: 'Qual foi o papel de Fernando Henrique no Plano Real?',
        reason: 'Liga sua trajetória ao plano que o levou à presidência.',
      },
      {
        slug: 'partido-da-social-democracia-brasileira',
        relation: 'aprofundamento',
        question: 'Como Fernando Henrique moldou o PSDB?',
        reason: 'Aprofunda sua liderança no partido que fundou.',
      },
      {
        slug: 'desenvolvimentismo',
        relation: 'contraste',
        question: 'Por que o teórico da dependência abandonou o desenvolvimentismo?',
        reason: 'Contrasta suas reformas com o modelo de Estado desenvolvimentista.',
      },
    ],
  },
  {
    slug: 'jose-marti',
    label: 'José Martí',
    metaDescription:
      'José Martí: da prisão e do exílio à poesia modernista, ao ensaio Nossa América, ao Partido Revolucionário Cubano, à morte em Dos Ríos e às disputas por sua memória.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-cubana',
        relation: 'continuidade',
        lead: true,
        question: 'Por que a Revolução Cubana se disse herdeira de Martí?',
        reason: 'Liga Martí à revolução que o reivindicou como precursor.',
      },
      {
        slug: 'colonizacao-espanhola-da-america',
        relation: 'aprofundamento',
        question: 'Por que Cuba foi uma das últimas colônias espanholas?',
        reason: 'Aprofunda o fim do império espanhol nas Américas.',
      },
      {
        slug: 'colonialismo-e-imperialismo',
        relation: 'contraste',
        question: 'Martí temia mais a Espanha ou os Estados Unidos?',
        reason: 'Contrasta a luta anticolonial com o novo imperialismo americano.',
      },
    ],
  },
  {
    slug: 'juan-domingo-peron',
    label: 'Juan Domingo Perón',
    metaDescription:
      'Juan Domingo Perón: da Secretaria do Trabalho ao 17 de outubro de 1945, aos governos de 1946 a 1955, a Eva Perón, ao exílio, à volta ao poder em 1973 e à herança do peronismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'peronismo',
        relation: 'continuidade',
        lead: true,
        question: 'O peronismo sobreviveu a Perón?',
        reason: 'Liga o líder ao movimento que leva seu nome.',
      },
      {
        slug: 'getulio-vargas',
        relation: 'aprofundamento',
        question: 'O que Perón e Vargas tinham em comum?',
        reason: 'Aprofunda a comparação entre os dois líderes trabalhistas sul-americanos.',
      },
      {
        slug: 'fascismo',
        relation: 'contraste',
        question: 'O peronismo foi um fascismo?',
        reason: 'Contrasta o justicialismo com o fascismo italiano que Perón conheceu.',
      },
    ],
  },
  {
    slug: 'tortura',
    label: 'Tortura',
    metaDescription:
      'Tortura: das penas cruéis e da tortura judicial à crítica iluminista, à proibição internacional, ao uso pelas ditaduras, ao caso brasileiro e aos debates sobre segurança e direitos humanos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'direitos-humanos',
        relation: 'continuidade',
        lead: true,
        question: 'Por que a proibição da tortura é absoluta?',
        reason: 'Liga a tortura ao núcleo dos direitos humanos.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Como a tortura funcionou na ditadura brasileira?',
        reason: 'Aprofunda a repressão política no Brasil entre 1964 e 1985.',
      },
      {
        slug: 'estado-de-direito',
        relation: 'contraste',
        question: 'Pode um Estado de direito torturar?',
        reason: 'Contrasta a legalidade com a violência estatal clandestina.',
      },
    ],
  },
  {
    slug: 'partido-comunista-da-uniao-sovietica',
    label: 'Partido Comunista da União Soviética',
    metaDescription:
      'Partido Comunista da União Soviética: dos bolcheviques à revolução de 1917, a Stalin e aos expurgos, à desestalinização, à estagnação, a Gorbachev e ao fim do partido em 1991.',
    palette: 'atlas',
    connections: [
      {
        slug: 'leninismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como o modelo de partido de Lenin moldou a União Soviética?',
        reason: 'Liga o partido à teoria leninista da vanguarda.',
      },
      {
        slug: 'nikita-khrushchov',
        relation: 'aprofundamento',
        question: 'O que mudou no partido depois do Discurso Secreto?',
        reason: 'Aprofunda a desestalinização dentro do partido.',
      },
      {
        slug: 'partido-comunista-da-china',
        relation: 'contraste',
        question: 'Por que o partido chinês sobreviveu e o soviético não?',
        reason: 'Contrasta os destinos dos dois grandes partidos comunistas.',
      },
    ],
  },
  {
    slug: 'joseph-de-maistre',
    label: 'Joseph de Maistre',
    metaDescription:
      'Joseph de Maistre: da Saboia ao exílio, às Considerações sobre a França, à defesa da monarquia e do papa, às Noites de São Petersburgo e à herança do pensamento contrarrevolucionário.',
    palette: 'atlas',
    connections: [
      {
        slug: 'tradicionalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que Maistre é um fundador do tradicionalismo?',
        reason: 'Liga Maistre à tradição contrarrevolucionária.',
      },
      {
        slug: 'revolucao-francesa',
        relation: 'aprofundamento',
        question: 'Como Maistre interpretou a Revolução Francesa?',
        reason: 'Aprofunda a leitura providencialista da revolução.',
      },
      {
        slug: 'thomas-paine',
        relation: 'contraste',
        question: 'Direitos do homem ou ordem divina?',
        reason: 'Contrasta Maistre com o defensor dos direitos universais.',
      },
    ],
  },
  {
    slug: 'deodoro-da-fonseca',
    label: 'Deodoro da Fonseca',
    metaDescription:
      'Deodoro da Fonseca: o militar que proclamou a República em 1889, chefiou o Governo Provisório, foi eleito pelo Congresso Constituinte, fechou o Congresso e renunciou em 1891.',
    palette: 'atlas',
    connections: [
      {
        slug: 'primeira-republica',
        relation: 'continuidade',
        lead: true,
        question: 'Que República nasceu do golpe de 1889?',
        reason: 'Acompanha o regime inaugurado por Deodoro até 1930.',
      },
      {
        slug: 'positivismo',
        relation: 'aprofundamento',
        question: 'Qual foi o peso do positivismo entre os militares republicanos?',
        reason: 'Aprofunda a doutrina de Benjamin Constant e dos jovens oficiais.',
      },
      {
        slug: 'imperio-do-brasil',
        relation: 'contraste',
        question: 'Por que a monarquia caiu sem resistência?',
        reason: 'Contrasta o regime derrubado com a República proclamada.',
      },
    ],
  },
  {
    slug: 'dilma-rousseff',
    label: 'Dilma Rousseff',
    metaDescription:
      'Dilma Rousseff: militância contra a ditadura, prisão e tortura, ministérios no governo Lula, primeira presidenta do Brasil, crise econômica, impeachment de 2016 e o debate sobre golpe.',
    palette: 'atlas',
    connections: [
      {
        slug: 'luiz-inacio-lula-da-silva',
        relation: 'continuidade',
        lead: true,
        question: 'Dilma foi continuidade ou ruptura em relação a Lula?',
        reason: 'Liga a presidenta ao líder que a escolheu como sucessora.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Como a ditadura marcou a geração de Dilma?',
        reason: 'Aprofunda o regime contra o qual ela militou e que a prendeu.',
      },
      {
        slug: 'tortura',
        relation: 'aprofundamento',
        question: 'Como o Estado brasileiro reconheceu a tortura?',
        reason: 'Aprofunda a experiência de presa política e a Comissão Nacional da Verdade.',
      },
    ],
  },
  {
    slug: 'evo-morales',
    label: 'Evo Morales',
    metaDescription:
      'Evo Morales: o líder cocalero que se tornou o primeiro presidente indígena da Bolívia, nacionalizou o gás, criou o Estado Plurinacional e renunciou em 2019 entre acusações de fraude e de golpe.',
    palette: 'atlas',
    connections: [
      {
        slug: 'populismo-de-esquerda',
        relation: 'continuidade',
        lead: true,
        question: 'Evo fez parte da onda rosa latino-americana?',
        reason: 'Situa seu governo entre as esquerdas sul-americanas dos anos 2000.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'contraste',
        question: 'Por que a Bolívia rejeitou as privatizações dos anos 1990?',
        reason: 'Contrasta as nacionalizações com as reformas de mercado anteriores.',
      },
      {
        slug: 'colonizacao-espanhola-da-america',
        relation: 'aprofundamento',
        question: 'Como a herança colonial marcou os povos indígenas andinos?',
        reason: 'Aprofunda a exclusão histórica que seu governo pretendeu reparar.',
      },
    ],
  },
  {
    slug: 'greve',
    label: 'Greve',
    metaDescription:
      'Greve: a paralisação coletiva do trabalho, da criminalização à legalização, a greve geral, os grandes movimentos da história mundial e brasileira e o debate sobre serviços essenciais.',
    palette: 'atlas',
    connections: [
      {
        slug: 'sindicalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que a greve é a principal arma dos sindicatos?',
        reason: 'Liga a greve à organização sindical que a convoca.',
      },
      {
        slug: 'sindicalismo-revolucionario',
        relation: 'aprofundamento',
        question: 'A greve geral pode derrubar o capitalismo?',
        reason: 'Aprofunda a teoria da greve geral revolucionária.',
      },
      {
        slug: 'corporativismo',
        relation: 'contraste',
        question: 'Por que os regimes corporativos proibiram a greve?',
        reason: 'Contrasta o conflito aberto com a conciliação imposta pelo Estado.',
      },
    ],
  },
  {
    slug: 'jean-jaures',
    label: 'Jean Jaurès',
    metaDescription:
      'Jean Jaurès: o filósofo que se tornou líder socialista francês, defendeu Dreyfus, fundou L’Humanité, unificou os socialistas e foi assassinado às vésperas da Primeira Guerra Mundial.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'Jaurès antecipou a social-democracia do século XX?',
        reason: 'Liga seu socialismo democrático às tradições reformistas.',
      },
      {
        slug: 'primeira-guerra-mundial',
        relation: 'aprofundamento',
        question: 'Por que o socialismo não conseguiu impedir a guerra?',
        reason: 'Aprofunda o conflito que ele tentou evitar até a morte.',
      },
      {
        slug: 'internacionalismo',
        relation: 'aprofundamento',
        question: 'O internacionalismo operário resistiu ao nacionalismo?',
        reason: 'Aprofunda sua aposta na solidariedade entre os trabalhadores europeus.',
      },
    ],
  },
  {
    slug: 'henri-de-saint-simon',
    label: 'Henri de Saint-Simon',
    metaDescription:
      'Henri de Saint-Simon: o pensador francês da sociedade industrial, da meritocracia e do governo dos produtores, fundador do sansimonismo e precursor do socialismo e do positivismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'socialismo-utopico',
        relation: 'continuidade',
        lead: true,
        question: 'Saint-Simon foi mesmo um socialista utópico?',
        reason: 'Situa-o entre os pioneiros do socialismo, ao lado de Fourier e Owen.',
      },
      {
        slug: 'positivismo',
        relation: 'aprofundamento',
        question: 'Quanto Comte deve a Saint-Simon?',
        reason: 'Aprofunda a parceria e a ruptura com seu antigo secretário.',
      },
      {
        slug: 'tecnocracia',
        relation: 'aprofundamento',
        question: 'O governo dos especialistas começa com Saint-Simon?',
        reason: 'Aprofunda a ideia de uma sociedade administrada por cientistas e industriais.',
      },
    ],
  },
  {
    slug: 'paul-von-hindenburg',
    label: 'Paul von Hindenburg',
    metaDescription:
      'Paul von Hindenburg: o marechal da Primeira Guerra Mundial que presidiu a República de Weimar, governou por decretos de emergência e nomeou Adolf Hitler chanceler em 1933.',
    palette: 'atlas',
    connections: [
      {
        slug: 'republica-de-weimar',
        relation: 'continuidade',
        lead: true,
        question: 'Como um monarquista presidiu uma república?',
        reason: 'Liga Hindenburg ao regime que presidiu de 1925 a 1934.',
      },
      {
        slug: 'nazismo',
        relation: 'aprofundamento',
        question: 'Por que as elites conservadoras entregaram o poder a Hitler?',
        reason: 'Aprofunda a decisão de 30 de janeiro de 1933.',
      },
      {
        slug: 'militarismo',
        relation: 'aprofundamento',
        question: 'O Alto Comando governou a Alemanha durante a guerra?',
        reason: 'Aprofunda o peso do Exército na política alemã.',
      },
    ],
  },
  {
    slug: 'ferdinand-lassalle',
    label: 'Ferdinand Lassalle',
    metaDescription:
      'Ferdinand Lassalle: o pensador e agitador que fundou o primeiro partido operário alemão, defendeu o sufrágio universal e cooperativas estatais, negociou com Bismarck e rivalizou com Marx.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'Lassalle foi o pai da social-democracia alemã?',
        reason: 'Liga a ADAV ao partido social-democrata nascido em Gotha.',
      },
      {
        slug: 'karl-marx',
        relation: 'divergencia',
        question: 'Por que Marx desconfiava de Lassalle?',
        reason: 'Contrapõe o socialismo de Estado lassalliano à crítica marxista.',
      },
      {
        slug: 'estado',
        relation: 'aprofundamento',
        question: 'O Estado pode ser instrumento da emancipação operária?',
        reason: 'Aprofunda sua visão do Estado como agente do progresso social.',
      },
    ],
  },
  {
    slug: 'juscelino-kubitschek',
    label: 'Juscelino Kubitschek',
    metaDescription:
      'Juscelino Kubitschek: o presidente do Plano de Metas e de Brasília, do desenvolvimentismo e da indústria automobilística, cassado pela ditadura em 1964 e morto num acidente em 1976.',
    palette: 'atlas',
    connections: [
      {
        slug: 'desenvolvimentismo',
        relation: 'continuidade',
        lead: true,
        question: 'O Plano de Metas foi o auge do desenvolvimentismo?',
        reason: 'Liga JK à doutrina da industrialização planejada.',
      },
      {
        slug: 'getulio-vargas',
        relation: 'continuidade',
        question: 'JK foi herdeiro político de Vargas?',
        reason: 'Situa seu governo na aliança entre PSD e PTB criada por Vargas.',
      },
      {
        slug: 'janio-quadros',
        relation: 'contraste',
        question: 'Por que o sucessor de JK fez campanha contra ele?',
        reason: 'Contrasta o otimismo de JK com a vassoura moralizadora de Jânio.',
      },
    ],
  },
  {
    slug: 'fernando-collor',
    label: 'Fernando Collor',
    metaDescription:
      'Fernando Collor: o primeiro presidente eleito diretamente após a ditadura, o confisco da poupança, a abertura comercial, o impeachment e a renúncia de 1992 e a condenação de 2023.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoliberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Collor inaugurou o neoliberalismo no Brasil?',
        reason: 'Liga a abertura e as privatizações às reformas de mercado dos anos 1990.',
      },
      {
        slug: 'redemocratizacao-do-brasil',
        relation: 'aprofundamento',
        question: 'O impeachment testou a nova democracia?',
        reason: 'Aprofunda a primeira crise presidencial da Nova República.',
      },
      {
        slug: 'plano-real',
        relation: 'contraste',
        question: 'Por que o Plano Real deu certo onde o Plano Collor falhou?',
        reason: 'Contrasta o choque de 1990 com a estabilização de 1994.',
      },
    ],
  },
  {
    slug: 'chico-mendes',
    label: 'Chico Mendes',
    metaDescription:
      'Chico Mendes: o seringueiro e sindicalista do Acre que liderou os empates, defendeu as reservas extrativistas e se tornou símbolo mundial da defesa da Amazônia, assassinado em 1988.',
    palette: 'atlas',
    connections: [
      {
        slug: 'ambientalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Chico Mendes foi ambientalista ou sindicalista?',
        reason: 'Liga sua luta ao movimento ambiental internacional.',
      },
      {
        slug: 'meio-ambiente-e-justica-climatica',
        relation: 'aprofundamento',
        question: 'Quem defende a floresta são os que vivem dela?',
        reason: 'Aprofunda a relação entre justiça social e proteção ambiental.',
      },
      {
        slug: 'sindicalismo',
        relation: 'continuidade',
        question: 'Como o sindicalismo rural chegou à Amazônia?',
        reason: 'Situa os sindicatos de seringueiros no movimento operário brasileiro.',
      },
    ],
  },
  {
    slug: 'abdias-do-nascimento',
    label: 'Abdias do Nascimento',
    metaDescription:
      'Abdias do Nascimento: fundador do Teatro Experimental do Negro, formulador do quilombismo, exilado pela ditadura, deputado e senador, uma das principais referências do movimento negro no Brasil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'quilombismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'O que é o quilombismo de Abdias?',
        reason: 'Aprofunda a proposta política formulada por ele em 1980.',
      },
      {
        slug: 'pan-africanismo',
        relation: 'continuidade',
        question: 'Como o movimento negro brasileiro se ligou à diáspora africana?',
        reason: 'Liga sua trajetória ao pan-africanismo e à negritude.',
      },
      {
        slug: 'integralismo-brasileiro',
        relation: 'contraste',
        question: 'Por que um jovem negro deixou o integralismo?',
        reason: 'Contrasta sua militância antirracista com o movimento que abandonou.',
      },
    ],
  },
  {
    slug: 'daniel-ortega',
    label: 'Daniel Ortega',
    metaDescription:
      'Daniel Ortega: o guerrilheiro sandinista que derrubou Somoza, governou a Nicarágua nos anos 1980, voltou ao poder em 2007 e chefia um regime acusado de ditadura e de violações de direitos humanos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-cubana',
        relation: 'continuidade',
        lead: true,
        question: 'A Revolução Sandinista seguiu o modelo cubano?',
        reason: 'Liga os sandinistas à inspiração e ao apoio de Cuba.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Por que a Nicarágua virou campo de batalha da Guerra Fria?',
        reason: 'Aprofunda a guerra dos Contras e a intervenção dos Estados Unidos.',
      },
      {
        slug: 'populismo-de-esquerda',
        relation: 'divergencia',
        question: 'Um governo de esquerda pode se tornar ditadura?',
        reason: 'Contrapõe a origem revolucionária ao autoritarismo do regime atual.',
      },
    ],
  },
  {
    slug: 'noam-chomsky',
    label: 'Noam Chomsky',
    metaDescription:
      'Noam Chomsky: o linguista da gramática gerativa e da faculdade inata da linguagem, crítico da política externa americana e da mídia, socialista libertário e personagem de grandes polêmicas.',
    palette: 'atlas',
    connections: [
      {
        slug: 'socialismo-libertario',
        relation: 'continuidade',
        lead: true,
        question: 'O que é ser socialista libertário?',
        reason: 'Liga Chomsky à tradição que ele reivindica.',
      },
      {
        slug: 'guerra-do-vietna',
        relation: 'aprofundamento',
        question: 'Como a Guerra do Vietnã transformou um linguista em dissidente?',
        reason: 'Aprofunda o conflito que o levou à militância.',
      },
      {
        slug: 'anarquismo',
        relation: 'aprofundamento',
        question: 'Chomsky é anarquista?',
        reason: 'Aprofunda sua simpatia pelo anarcossindicalismo e pela crítica às hierarquias.',
      },
    ],
  },
  {
    slug: 'oswald-mosley',
    label: 'Oswald Mosley',
    metaDescription:
      'Oswald Mosley: o político britânico que deixou o trabalhismo para fundar a União Britânica de Fascistas, com camisas negras e antissemitismo, foi internado na guerra e morreu exilado na França.',
    palette: 'atlas',
    connections: [
      {
        slug: 'fascismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que o fascismo atraiu um aristocrata britânico?',
        reason: 'Liga Mosley ao modelo italiano que ele imitou.',
      },
      {
        slug: 'antissemitismo',
        relation: 'aprofundamento',
        question: 'Como o antissemitismo se tornou bandeira dos camisas negras?',
        reason: 'Aprofunda a campanha contra os judeus do East End.',
      },
      {
        slug: 'nazismo',
        relation: 'aprofundamento',
        question: 'Qual era a relação entre Mosley e o regime de Hitler?',
        reason: 'Aprofunda a aproximação da UBF com a Alemanha nazista.',
      },
    ],
  },
  {
    slug: 'papa-francisco',
    label: 'Papa Francisco',
    metaDescription:
      'Papa Francisco: o jesuíta argentino que se tornou o primeiro papa das Américas, defendeu os pobres e o meio ambiente com a Laudato si’, enfrentou conservadores e morreu em 2025.',
    palette: 'atlas',
    connections: [
      {
        slug: 'democracia-crista',
        relation: 'continuidade',
        lead: true,
        question: 'Como a doutrina social da Igreja chegou a Francisco?',
        reason: 'Liga seu pontificado à tradição social católica.',
      },
      {
        slug: 'meio-ambiente-e-justica-climatica',
        relation: 'aprofundamento',
        question: 'Por que um papa escreveu sobre o clima?',
        reason: 'Aprofunda a ecologia integral da Laudato si’.',
      },
      {
        slug: 'tradicionalismo',
        relation: 'contraste',
        question: 'Por que conservadores católicos se opuseram a Francisco?',
        reason: 'Contrasta suas reformas com a resistência tradicionalista.',
      },
    ],
  },
  {
    slug: 'bernie-sanders',
    label: 'Bernie Sanders',
    metaDescription:
      'Bernie Sanders: o senador independente que se declara socialista democrático, defende o modelo nórdico e disputou as primárias democratas de 2016 e 2020 nos Estados Unidos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'Sanders é socialista ou social-democrata?',
        reason: 'Liga suas propostas ao modelo nórdico de Estado social.',
      },
      {
        slug: 'populismo-de-esquerda',
        relation: 'aprofundamento',
        question: 'Por que a imprensa americana chamou Sanders de populista?',
        reason: 'Aprofunda o discurso contra a elite econômica e o comparativo com o New Deal.',
      },
      {
        slug: 'ronald-reagan',
        relation: 'contraste',
        question: 'Sanders é a resposta à era Reagan?',
        reason: 'Contrasta seu programa com a agenda de mercado dos anos 1980.',
      },
    ],
  },
  {
    slug: 'jeremy-corbyn',
    label: 'Jeremy Corbyn',
    metaDescription:
      'Jeremy Corbyn: o socialista que liderou o Partido Trabalhista britânico entre 2015 e 2020, com renacionalizações, 40% dos votos em 2017, derrota em 2019 e a crise do antissemitismo.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'divergencia',
        lead: true,
        question: 'Corbyn rompeu com a Terceira Via?',
        reason: 'Contrapõe seu socialismo à social-democracia de Tony Blair.',
      },
      {
        slug: 'margaret-thatcher',
        relation: 'contraste',
        question: 'Corbyn queria desfazer o legado de Thatcher?',
        reason: 'Contrasta as renacionalizações com as privatizações dos anos 1980.',
      },
      {
        slug: 'antissemitismo',
        relation: 'aprofundamento',
        question: 'Como o antissemitismo virou crise no trabalhismo?',
        reason: 'Aprofunda a controvérsia que levou à sua suspensão.',
      },
    ],
  },
  {
    slug: 'carlos-andres-perez',
    label: 'Carlos Andrés Pérez',
    metaDescription:
      'Carlos Andrés Pérez: o presidente venezuelano das nacionalizações do petróleo nos anos 1970 e do ajuste neoliberal de 1989, que levou ao Caracazo, aos golpes de 1992 e à sua destituição.',
    palette: 'atlas',
    connections: [
      {
        slug: 'neoliberalismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Por que o ajuste de 1989 provocou uma revolta?',
        reason: 'Aprofunda o programa do FMI aplicado por Pérez.',
      },
      {
        slug: 'populismo-de-esquerda',
        relation: 'contraste',
        question: 'O Caracazo abriu caminho para Chávez?',
        reason: 'Contrasta a democracia pactuada com o chavismo que a sucedeu.',
      },
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        question: 'O que era a social-democracia na Venezuela?',
        reason: 'Situa a Ação Democrática na tradição social-democrata latino-americana.',
      },
    ],
  },
  {
    slug: 'zumbi-dos-palmares',
    label: 'Zumbi dos Palmares',
    metaDescription:
      'Zumbi dos Palmares: o líder do maior quilombo da América portuguesa, morto em 20 de novembro de 1695, e a construção de sua memória pelo movimento negro até o feriado nacional.',
    palette: 'atlas',
    connections: [
      {
        slug: 'quilombismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como Palmares inspirou um projeto político?',
        reason: 'Liga o quilombo histórico ao quilombismo de Abdias do Nascimento.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'aprofundamento',
        question: 'Como os escravizados resistiram ao sistema?',
        reason: 'Aprofunda a resistência quilombola dentro da história da escravidão.',
      },
      {
        slug: 'abdias-do-nascimento',
        relation: 'continuidade',
        question: 'Quem transformou Zumbi em herói nacional?',
        reason: 'Liga a memória de Zumbi à militância do movimento negro.',
      },
    ],
  },
  {
    slug: 'divorcio',
    label: 'Divórcio',
    metaDescription:
      'Divórcio: o rompimento legal do casamento civil, a proibição religiosa, as conquistas legais no Brasil de 1977 a 2010, os casos de Portugal, Itália, Irlanda e Malta e os debates atuais.',
    palette: 'atlas',
    connections: [
      {
        slug: 'feminismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'O divórcio foi uma conquista feminista?',
        reason: 'Aprofunda a relação entre autonomia das mulheres e direito ao divórcio.',
      },
      {
        slug: 'reforma-protestante',
        relation: 'continuidade',
        question: 'Por que os protestantes aceitaram o divórcio?',
        reason: 'Liga a negação do casamento como sacramento à sua dissolução legal.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'aprofundamento',
        question: 'O que a Constituição de 1988 mudou na família?',
        reason: 'Aprofunda a simplificação do divórcio e o reconhecimento de novas famílias.',
      },
    ],
  },
  {
    slug: 'jose-ortega-y-gasset',
    label: 'José Ortega y Gasset',
    metaDescription:
      'José Ortega y Gasset: o filósofo espanhol do raciovitalismo e de A rebelião das massas, fundador da Revista de Occidente, deputado na Segunda República e exilado durante a Guerra Civil.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Ortega era liberal?',
        reason: 'Liga seu pensamento ao liberalismo europeu e à defesa das minorias qualificadas.',
      },
      {
        slug: 'guerra-civil-espanhola',
        relation: 'aprofundamento',
        question: 'Por que Ortega se calou durante a Guerra Civil?',
        reason: 'Aprofunda o conflito que o levou ao exílio.',
      },
      {
        slug: 'democracia',
        relation: 'divergencia',
        question: 'A crítica ao homem-massa é antidemocrática?',
        reason: 'Contrapõe seu elitismo à defesa da democracia de massas.',
      },
    ],
  },
  {
    slug: 'louis-blanc',
    label: 'Louis Blanc',
    metaDescription:
      'Louis Blanc: o socialista francês das oficinas sociais e da economia da fraternidade, membro do governo de 1848, exilado no Segundo Império e deputado da Terceira República.',
    palette: 'atlas',
    connections: [
      {
        slug: 'socialismo-utopico',
        relation: 'continuidade',
        lead: true,
        question: 'Louis Blanc foi um socialista utópico?',
        reason: 'Situa suas oficinas sociais entre os primeiros projetos socialistas.',
      },
      {
        slug: 'revolucao-francesa',
        relation: 'aprofundamento',
        question: 'Como a Revolução de 1789 inspirou os socialistas?',
        reason: 'Aprofunda sua história da Revolução e a herança republicana.',
      },
      {
        slug: 'ferdinand-lassalle',
        relation: 'continuidade',
        question: 'De onde vem a ideia de cooperativas apoiadas pelo Estado?',
        reason: 'Liga as oficinas sociais às cooperativas propostas por Lassalle.',
      },
    ],
  },
  {
    slug: 'internacional-socialista',
    label: 'Internacional Socialista',
    metaDescription:
      'Internacional Socialista: a organização mundial de partidos social-democratas fundada em 1951, seu papel na Guerra Fria, nas transições democráticas e na América Latina e sua crise recente.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'O que une os partidos da Internacional Socialista?',
        reason: 'Liga a organização à tradição social-democrata que ela representa.',
      },
      {
        slug: 'internacional-comunista',
        relation: 'contraste',
        question: 'Por que socialistas e comunistas tiveram internacionais rivais?',
        reason: 'Contrasta a internacional democrática com a criada por Lenin.',
      },
      {
        slug: 'internacionalismo',
        relation: 'aprofundamento',
        question: 'O internacionalismo operário sobreviveu ao século XX?',
        reason: 'Aprofunda a organização transnacional dos partidos de trabalhadores.',
      },
    ],
  },
  {
    slug: 'salvador-allende',
    label: 'Salvador Allende',
    metaDescription:
      'Salvador Allende: o primeiro socialista marxista eleito presidente nas Américas, a Unidade Popular, a nacionalização do cobre, a crise de 1972 e o golpe militar de 11 de setembro de 1973.',
    palette: 'atlas',
    connections: [
      {
        slug: 'golpe-no-chile-1973',
        relation: 'continuidade',
        lead: true,
        question: 'Como caiu o governo de Allende?',
        reason: 'Liga a Unidade Popular ao golpe que a encerrou.',
      },
      {
        slug: 'revolucao-cubana',
        relation: 'contraste',
        question: 'Via eleitoral ou luta armada?',
        reason: 'Contrasta a via chilena com a revolução cubana.',
      },
      {
        slug: 'democracia',
        relation: 'aprofundamento',
        question: 'É possível construir o socialismo pela democracia representativa?',
        reason: 'Aprofunda a aposta de Allende nas instituições.',
      },
    ],
  },
  {
    slug: 'che-guevara',
    label: 'Che Guevara',
    metaDescription:
      'Che Guevara: o médico argentino que se tornou comandante da Revolução Cubana, ministro em Cuba, teórico do foco guerrilheiro e ícone mundial, executado na Bolívia em 1967.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-cubana',
        relation: 'continuidade',
        lead: true,
        question: 'Qual foi o papel de Che na Revolução Cubana?',
        reason: 'Liga Guevara à revolução que ajudou a vencer e a governar.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Como a Guerra Fria moldou a revolução latino-americana?',
        reason: 'Aprofunda o contexto da Baía dos Porcos e da exportação da revolução.',
      },
      {
        slug: 'marxismo',
        relation: 'aprofundamento',
        question: 'Que marxismo Guevara defendia?',
        reason: 'Aprofunda sua leitura do marxismo e do homem novo.',
      },
    ],
  },
  {
    slug: 'fidel-castro',
    label: 'Fidel Castro',
    metaDescription:
      'Fidel Castro: o líder da Revolução Cubana que governou Cuba de 1959 a 2008, aliado da União Soviética, defensor do socialismo e do anti-imperialismo e acusado de violações de direitos humanos.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-cubana',
        relation: 'continuidade',
        lead: true,
        question: 'Como a revolução se tornou regime?',
        reason: 'Liga Fidel à revolução que liderou e governou.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'Por que Cuba esteve no centro da Guerra Fria?',
        reason: 'Aprofunda a Baía dos Porcos e a Crise dos Mísseis.',
      },
      {
        slug: 'uniao-sovietica',
        relation: 'aprofundamento',
        question: 'Cuba dependia da União Soviética?',
        reason: 'Aprofunda a aliança com Moscou e o Período Especial.',
      },
    ],
  },
  {
    slug: 'augusto-pinochet',
    label: 'Augusto Pinochet',
    metaDescription:
      'Augusto Pinochet: o general que liderou o golpe de 1973, a ditadura chilena e suas violações de direitos humanos, as reformas dos Chicago Boys, o plebiscito de 1988 e a prisão em Londres.',
    palette: 'atlas',
    connections: [
      {
        slug: 'golpe-no-chile-1973',
        relation: 'continuidade',
        lead: true,
        question: 'Como o golpe se tornou uma ditadura de dezessete anos?',
        reason: 'Liga Pinochet ao golpe que liderou.',
      },
      {
        slug: 'neoliberalismo',
        relation: 'aprofundamento',
        question: 'O Chile foi o laboratório do neoliberalismo?',
        reason: 'Aprofunda as reformas dos Chicago Boys.',
      },
      {
        slug: 'milton-friedman',
        relation: 'aprofundamento',
        question: 'Qual foi a relação de Friedman com o Chile?',
        reason: 'Aprofunda a influência da Escola de Chicago sobre a ditadura.',
      },
    ],
  },
  {
    slug: 'carlos-lacerda',
    label: 'Carlos Lacerda',
    metaDescription:
      'Carlos Lacerda: o jornalista e governador da Guanabara que liderou a oposição a Vargas, sobreviveu ao atentado da Tonelero, apoiou o golpe de 1964 e foi cassado pela ditadura em 1968.',
    palette: 'atlas',
    connections: [
      {
        slug: 'getulio-vargas',
        relation: 'contraste',
        lead: true,
        question: 'Por que Lacerda foi o maior inimigo de Vargas?',
        reason: 'Contrasta o udenismo com o varguismo que ele combateu.',
      },
      {
        slug: 'juscelino-kubitschek',
        relation: 'contraste',
        question: 'Por que Lacerda tentou impedir a posse de JK?',
        reason: 'Contrasta o golpismo de 1955 com o governo que se seguiu.',
      },
      {
        slug: 'ditadura-militar-brasileira',
        relation: 'aprofundamento',
        question: 'Por que a ditadura cassou um de seus apoiadores?',
        reason: 'Aprofunda a relação de Lacerda com o regime que ajudou a instalar.',
      },
    ],
  },
  {
    slug: 'nelson-mandela',
    label: 'Nelson Mandela',
    metaDescription:
      'Nelson Mandela: o líder do Congresso Nacional Africano que passou 27 anos preso, negociou o fim do apartheid, recebeu o Nobel da Paz e presidiu a África do Sul de 1994 a 1999.',
    palette: 'atlas',
    connections: [
      {
        slug: 'apartheid',
        relation: 'continuidade',
        lead: true,
        question: 'Como Mandela derrotou o apartheid?',
        reason: 'Liga Mandela ao regime de segregação que combateu.',
      },
      {
        slug: 'mahatma-gandhi',
        relation: 'divergencia',
        question: 'Por que Mandela abandonou a não violência?',
        reason: 'Contrapõe a luta armada à resistência pacífica de Gandhi na África do Sul.',
      },
      {
        slug: 'descolonizacao',
        relation: 'aprofundamento',
        question: 'O fim do apartheid foi o último capítulo da descolonização?',
        reason: 'Aprofunda a luta africana contra a dominação branca.',
      },
    ],
  },
  {
    slug: 'martin-luther-king-jr',
    label: 'Martin Luther King Jr.',
    metaDescription:
      'Martin Luther King Jr.: o pastor que liderou o movimento pelos direitos civis com não violência, discursou na Marcha sobre Washington, recebeu o Nobel da Paz e foi assassinado em 1968.',
    palette: 'atlas',
    connections: [
      {
        slug: 'direitos-civis',
        relation: 'continuidade',
        lead: true,
        question: 'Como o movimento dos direitos civis derrubou a segregação legal?',
        reason: 'Liga King ao movimento que liderou.',
      },
      {
        slug: 'mahatma-gandhi',
        relation: 'continuidade',
        question: 'O que King aprendeu com Gandhi?',
        reason: 'Liga a não violência americana à indiana.',
      },
      {
        slug: 'guerra-do-vietna',
        relation: 'aprofundamento',
        question: 'Por que King se opôs à Guerra do Vietnã?',
        reason: 'Aprofunda a ligação entre racismo, pobreza e guerra em seus últimos anos.',
      },
    ],
  },
  {
    slug: 'willy-brandt',
    label: 'Willy Brandt',
    metaDescription:
      'Willy Brandt: o chanceler social-democrata da Ostpolitik, Nobel da Paz de 1971, prefeito de Berlim na época do Muro, presidente da Internacional Socialista e autor do relatório Norte-Sul.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'O que Brandt representou para a social-democracia?',
        reason: 'Liga Brandt à tradição social-democrata alemã.',
      },
      {
        slug: 'internacional-socialista',
        relation: 'continuidade',
        question: 'Como Brandt abriu a Internacional Socialista ao Sul?',
        reason: 'Liga sua presidência da organização à agenda Norte-Sul.',
      },
      {
        slug: 'guerra-fria',
        relation: 'aprofundamento',
        question: 'A Ostpolitik ajudou a acabar com a Guerra Fria?',
        reason: 'Aprofunda a política de distensão com o bloco soviético.',
      },
    ],
  },
  {
    slug: 'olof-palme',
    label: 'Olof Palme',
    metaDescription:
      'Olof Palme: o primeiro-ministro sueco da social-democracia escandinava, crítico da Guerra do Vietnã e do apartheid, assassinado em Estocolmo em 1986 num crime até hoje discutido.',
    palette: 'atlas',
    connections: [
      {
        slug: 'social-democracia',
        relation: 'continuidade',
        lead: true,
        question: 'O que era o modelo sueco?',
        reason: 'Liga Palme ao Estado social escandinavo.',
      },
      {
        slug: 'guerra-do-vietna',
        relation: 'aprofundamento',
        question: 'Por que a Suécia rompeu com Washington por causa do Vietnã?',
        reason: 'Aprofunda o discurso de 1972 e o congelamento das relações.',
      },
      {
        slug: 'internacional-socialista',
        relation: 'continuidade',
        question: 'Como os social-democratas nórdicos agiam no mundo?',
        reason: 'Liga Palme à rede social-democrata internacional.',
      },
    ],
  },
  {
    slug: 'antonio-gramsci',
    label: 'Antonio Gramsci',
    metaDescription:
      'Antonio Gramsci: o fundador do Partido Comunista Italiano preso pelo fascismo, autor dos Cadernos do cárcere e da teoria da hegemonia cultural, do intelectual orgânico e da guerra de posição.',
    palette: 'atlas',
    connections: [
      {
        slug: 'marxismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'O que Gramsci acrescentou ao marxismo?',
        reason: 'Aprofunda a teoria marxista da cultura e do Estado.',
      },
      {
        slug: 'fascismo',
        relation: 'contraste',
        question: 'Por que o fascismo quis calar Gramsci?',
        reason: 'Contrasta o pensador preso com o regime que o prendeu.',
      },
      {
        slug: 'internacional-comunista',
        relation: 'continuidade',
        question: 'Qual era a relação de Gramsci com Moscou?',
        reason: 'Liga Gramsci ao movimento comunista internacional.',
      },
    ],
  },
  {
    slug: 'malcolm-x',
    label: 'Malcolm X',
    metaDescription:
      'Malcolm X: o ministro muçulmano e nacionalista negro que defendeu a autodefesa contra o racismo, divergiu de Martin Luther King, rompeu com a Nação do Islã e foi assassinado em 1965.',
    palette: 'atlas',
    connections: [
      {
        slug: 'martin-luther-king-jr',
        relation: 'divergencia',
        lead: true,
        question: 'Malcolm X e King eram opostos?',
        reason: 'Contrapõe a autodefesa à não violência.',
      },
      {
        slug: 'pan-africanismo',
        relation: 'continuidade',
        question: 'Como Malcolm X ligou a luta americana à África?',
        reason: 'Liga seu nacionalismo negro ao pan-africanismo.',
      },
      {
        slug: 'islamismo',
        relation: 'aprofundamento',
        question: 'Qual o lugar do islã no movimento negro americano?',
        reason: 'Aprofunda a conversão e a trajetória religiosa de Malcolm X.',
      },
    ],
  },
  {
    slug: 'simon-bolivar',
    label: 'Simón Bolívar',
    metaDescription:
      'Simón Bolívar: o Libertador das independências sul-americanas, a Carta da Jamaica, a Grã-Colômbia, o Congresso do Panamá, sua morte em 1830 e o bolivarianismo como símbolo disputado.',
    palette: 'atlas',
    connections: [
      {
        slug: 'colonizacao-espanhola-da-america',
        relation: 'contraste',
        lead: true,
        question: 'Contra que ordem colonial Bolívar lutou?',
        reason: 'Contrasta as independências com o domínio espanhol.',
      },
      {
        slug: 'republicanismo',
        relation: 'continuidade',
        question: 'Que república Bolívar queria?',
        reason: 'Liga suas constituições ao republicanismo do século XIX.',
      },
      {
        slug: 'populismo-de-esquerda',
        relation: 'aprofundamento',
        question: 'Por que Chávez se dizia bolivariano?',
        reason: 'Aprofunda o uso político da figura de Bolívar no século XXI.',
      },
    ],
  },
  {
    slug: 'oswaldo-aranha',
    label: 'Oswaldo Aranha',
    metaDescription:
      'Oswaldo Aranha: o articulador da Revolução de 1930 e chanceler de Vargas que levou o Brasil ao lado dos Aliados na Segunda Guerra e presidiu a Assembleia da ONU que votou a partilha da Palestina.',
    palette: 'atlas',
    connections: [
      {
        slug: 'getulio-vargas',
        relation: 'continuidade',
        lead: true,
        question: 'Qual foi o papel de Aranha ao lado de Vargas?',
        reason: 'Liga Aranha ao líder que acompanhou por duas décadas.',
      },
      {
        slug: 'segunda-guerra-mundial',
        relation: 'aprofundamento',
        question: 'Como o Brasil escolheu o lado dos Aliados?',
        reason: 'Aprofunda a ruptura com o Eixo em 1942.',
      },
      {
        slug: 'revolucao-de-1930',
        relation: 'aprofundamento',
        question: 'Quem organizou a Revolução de 1930?',
        reason: 'Aprofunda o papel de Aranha na conspiração.',
      },
    ],
  },
  {
    slug: 'julio-prestes',
    label: 'Júlio Prestes',
    metaDescription:
      'Júlio Prestes: o paulista eleito presidente em 1930 e impedido de tomar posse pela Revolução de 1930, último presidente eleito da Primeira República.',
    palette: 'atlas',
    connections: [
      {
        slug: 'primeira-republica',
        relation: 'continuidade',
        lead: true,
        question: 'Como funcionava a política dos governadores?',
        reason: 'Liga Prestes ao sistema que representava.',
      },
      {
        slug: 'revolucao-de-1930',
        relation: 'contraste',
        question: 'A Revolução de 1930 derrubou um presidente eleito?',
        reason: 'Contrasta o resultado das urnas com o movimento armado.',
      },
      {
        slug: 'getulio-vargas',
        relation: 'contraste',
        question: 'Por que Vargas perdeu a eleição e ganhou o poder?',
        reason: 'Contrasta os dois candidatos de 1930.',
      },
    ],
  },
  {
    slug: 'tancredo-neves',
    label: 'Tancredo Neves',
    metaDescription:
      'Tancredo Neves: o político mineiro que foi ministro de Vargas, primeiro-ministro em 1961, líder da oposição moderada e presidente eleito em 1985, morto antes de tomar posse.',
    palette: 'atlas',
    connections: [
      {
        slug: 'redemocratizacao-do-brasil',
        relation: 'continuidade',
        lead: true,
        question: 'Como a transição foi negociada?',
        reason: 'Liga Tancredo à saída negociada da ditadura.',
      },
      {
        slug: 'diretas-ja',
        relation: 'aprofundamento',
        question: 'Por que as Diretas Já não venceram?',
        reason: 'Aprofunda a campanha derrotada que levou à eleição indireta.',
      },
      {
        slug: 'movimento-democratico-brasileiro',
        relation: 'continuidade',
        question: 'Qual foi o papel do MDB na abertura?',
        reason: 'Liga Tancredo ao partido da oposição consentida.',
      },
    ],
  },
  {
    slug: 'papado',
    label: 'Papado',
    metaDescription:
      'Papado: o ofício do bispo de Roma, sua história da Antiguidade ao Vaticano II, o poder temporal, a infalibilidade, a doutrina social, os conclaves e a eleição de Leão XIV em 2025.',
    palette: 'atlas',
    connections: [
      {
        slug: 'papa-francisco',
        relation: 'aprofundamento',
        lead: true,
        question: 'O que Francisco mudou no papado?',
        reason: 'Aprofunda o pontificado recente mais estudado.',
      },
      {
        slug: 'reforma-protestante',
        relation: 'contraste',
        question: 'Por que os reformadores rejeitaram o papa?',
        reason: 'Contrasta o primado romano com a ruptura protestante.',
      },
      {
        slug: 'democracia-crista',
        relation: 'continuidade',
        question: 'Como a doutrina social da Igreja inspirou partidos?',
        reason: 'Liga as encíclicas sociais à democracia cristã.',
      },
    ],
  },
  {
    slug: 'rui-barbosa',
    label: 'Rui Barbosa',
    metaDescription:
      'Rui Barbosa: abolicionismo, Constituição de 1891, Encilhamento, Conferência de Haia de 1907 e Campanha Civilista na Primeira República.',
    palette: 'atlas',
    connections: [
      {
        slug: 'primeira-republica',
        relation: 'aprofundamento',
        lead: true,
        question: 'Em que sistema político atuou o civilismo de Rui Barbosa?',
        reason: 'Situa a Campanha Civilista e a Constituição de 1891 na Primeira República.',
      },
      {
        slug: 'floriano-peixoto',
        relation: 'contraste',
        question: 'Por que Rui Barbosa se opôs ao governo de Floriano Peixoto?',
        reason: 'Contrasta o liberalismo constitucional com a centralização militar.',
      },
      {
        slug: 'deodoro-da-fonseca',
        relation: 'continuidade',
        question: 'Qual foi o papel de Rui Barbosa no Governo Provisório de 1889?',
        reason: 'Conecta o ministro da Fazenda ao primeiro presidente da República.',
      },
    ],
  },
  {
    slug: 'floriano-peixoto',
    label: 'Floriano Peixoto',
    metaDescription:
      'Floriano Peixoto: o Marechal de Ferro, consolidação da República, Revolta da Armada e Revolução Federalista.',
    palette: 'atlas',
    connections: [
      {
        slug: 'deodoro-da-fonseca',
        relation: 'continuidade',
        lead: true,
        question: 'Como Floriano assumiu a Presidência após a renúncia de Deodoro?',
        reason: 'Explica a transição na República da Espada.',
      },
      {
        slug: 'primeira-republica',
        relation: 'aprofundamento',
        question: 'Como a vitória florianista abriu caminho para a política dos governadores?',
        reason: 'Situa o mandato de 1891–1894 na consolidação republicana.',
      },
      {
        slug: 'rui-barbosa',
        relation: 'contraste',
        question: 'Quais foram as críticas constitucionais ao governo de Floriano?',
        reason: 'Contrasta o estado de sítio com a defesa do habeas corpus.',
      },
    ],
  },
  {
    slug: 'leonel-brizola',
    label: 'Leonel Brizola',
    metaDescription:
      'Leonel Brizola: trabalhismo, Campanha da Legalidade de 1961, exílio, fundação do PDT e os CIEPs no Rio de Janeiro.',
    palette: 'atlas',
    connections: [
      {
        slug: 'trabalhismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como Brizola manteve o trabalhismo vivo após 1964?',
        reason: 'Liga o PDT e a Campanha da Legalidade à tradição trabalhista.',
      },
      {
        slug: 'joao-goulart',
        relation: 'aprofundamento',
        question: 'Qual foi a relação política entre Brizola e João Goulart?',
        reason: 'Aprofunda a crise de 1961 e as reformas de base.',
      },
      {
        slug: 'darcy-ribeiro',
        relation: 'continuidade',
        question: 'Como Brizola e Darcy Ribeiro conceberam os CIEPs?',
        reason: 'Conecta o projeto educacional de tempo integral no Rio de Janeiro.',
      },
    ],
  },
  {
    slug: 'darcy-ribeiro',
    label: 'Darcy Ribeiro',
    metaDescription:
      'Darcy Ribeiro: antropologia, fundação da UnB, exílio, CIEPs, LDB de 1996 e O Povo Brasileiro.',
    palette: 'atlas',
    connections: [
      {
        slug: 'leonel-brizola',
        relation: 'continuidade',
        lead: true,
        question: 'Como a parceria com Brizola resultou nos CIEPs?',
        reason: 'Conecta a política educacional à gestão no Rio de Janeiro.',
      },
      {
        slug: 'joao-goulart',
        relation: 'aprofundamento',
        question: 'Qual foi o papel de Darcy Ribeiro no governo João Goulart?',
        reason: 'Situa sua passagem pelo Ministério da Educação e pela Casa Civil.',
      },
      {
        slug: 'golpe-de-1964',
        relation: 'divergencia',
        question: 'Como o golpe de 1964 interrompeu o projeto original da UnB?',
        reason: 'Mostra o impacto da cassação e do exílio latino-americano.',
      },
    ],
  },
  {
    slug: 'john-maynard-keynes',
    label: 'John Maynard Keynes',
    metaDescription:
      'John Maynard Keynes: A Teoria Geral, demanda agregada, política anticíclica e Conferência de Bretton Woods.',
    palette: 'atlas',
    connections: [
      {
        slug: 'escola-keynesiana',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como as ideias de Keynes se desdobraram na escola keynesiana?',
        reason: 'Aprofunda a teoria macroeconômica e suas correntes.',
      },
      {
        slug: 'bretton-woods',
        relation: 'aprofundamento',
        question: 'O que Keynes propôs na Conferência de Bretton Woods?',
        reason: 'Situa o debate sobre o sistema monetário do pós-guerra.',
      },
      {
        slug: 'milton-friedman',
        relation: 'contraste',
        question: 'Por que o monetarismo contestou o consenso keynesiano nos anos 1970?',
        reason: 'Contrasta intervenção fiscal e controle monetário.',
      },
    ],
  },
  {
    slug: 'hannah-arendt',
    label: 'Hannah Arendt',
    metaDescription:
      'Hannah Arendt: As Origens do Totalitarismo, A Condição Humana, espaço público e banalidade do mal.',
    palette: 'atlas',
    connections: [
      {
        slug: 'nazismo',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como a perseguição nazista moldou a análise de Arendt sobre o totalitarismo?',
        reason: 'Situa a experiência do refúgio e o estudo do regime nazista.',
      },
      {
        slug: 'stalinismo',
        relation: 'contraste',
        question: 'Por que Arendt comparou nazismo e stalinismo como regimes totalitários?',
        reason: 'Examina o conceito de totalitarismo em sua obra de 1951.',
      },
      {
        slug: 'direitos-humanos',
        relation: 'aprofundamento',
        question: 'O que significa o direito a ter direitos na teoria arendtiana?',
        reason: 'Aprofunda a crítica aos limites dos direitos sem cidadania.',
      },
    ],
  },
  {
    slug: 'frantz-fanon',
    label: 'Frantz Fanon',
    metaDescription:
      'Frantz Fanon: Pele Negra, Máscaras Brancas, Os Condenados da Terra, psiquiatria e descolonização na Argélia.',
    palette: 'atlas',
    connections: [
      {
        slug: 'descolonizacao',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como Fanon analisou as contradições da descolonização?',
        reason: 'Aprofunda o papel da cultura, da classe e do Estado pós-colonial.',
      },
      {
        slug: 'pan-africanismo',
        relation: 'continuidade',
        question: 'Qual foi o diálogo de Fanon com os movimentos pan-africanos?',
        reason: 'Conecta sua atuação diplomática em Gana às lutas africanas.',
      },
      {
        slug: 'abdias-do-nascimento',
        relation: 'continuidade',
        question: 'Como a crítica ao racismo estrutural aproxima Fanon e Abdias do Nascimento?',
        reason: 'Liga a diáspora africana no Caribe ao pensamento negro brasileiro.',
      },
    ],
  },
  {
    slug: 'emiliano-zapata',
    label: 'Emiliano Zapata',
    metaDescription:
      'Emiliano Zapata: Revolução Mexicana, Plano de Ayala de 1911, Exército Libertador do Sul e reforma agrária.',
    palette: 'atlas',
    connections: [
      {
        slug: 'movimento-zapatista',
        relation: 'continuidade',
        lead: true,
        question: 'Como o legado de 1911 inspirou o EZLN em Chiapas em 1994?',
        reason: 'Conecta o zapatismo histórico ao movimento contemporâneo.',
      },
      {
        slug: 'revolucao',
        relation: 'aprofundamento',
        question: 'Qual foi o lugar da questão agrária na Revolução Mexicana?',
        reason: 'Situa o Exército Libertador do Sul no ciclo revolucionário.',
      },
      {
        slug: 'colonizacao-espanhola-da-america',
        relation: 'continuidade',
        question: 'Como a disputa pelas terras comunais remonta ao período colonial?',
        reason: 'Explica as raízes históricas da expropriação camponesa e indígena.',
      },
    ],
  },
  {
    slug: 'luis-carlos-prestes',
    label: 'Luís Carlos Prestes',
    metaDescription:
      'Luís Carlos Prestes: Coluna Prestes, tenentismo, Partido Comunista Brasileiro, Estado Novo e anistia de 1979.',
    palette: 'atlas',
    connections: [
      {
        slug: 'tenentismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como a rebeldia dos jovens oficiais nos anos 1920 originou a Coluna Prestes?',
        reason: 'Conecta o início da trajetória militar de Prestes ao movimento tenentista.',
      },
      {
        slug: 'partido-comunista-brasileiro',
        relation: 'continuidade',
        question: 'Qual foi o papel de Prestes como secretário-geral do PCB?',
        reason: 'Explica a condução partidária do comunismo brasileiro sob sua liderança.',
      },
      {
        slug: 'estado-novo',
        relation: 'contraste',
        question: 'Como o levante de 1935 e a prisão de Prestes se ligam ao Estado Novo?',
        reason: 'Situa a repressão anticomunista no fechamento do regime varguista.',
      },
    ],
  },
  {
    slug: 'joaquim-nabuco',
    label: 'Joaquim Nabuco',
    metaDescription:
      'Joaquim Nabuco: O Abolicionismo (1883), campanha pela Lei Áurea, monarquia constitucional e diplomacia republicana.',
    palette: 'atlas',
    connections: [
      {
        slug: 'escravidao-e-abolicao',
        relation: 'aprofundamento',
        lead: true,
        question: 'Qual foi o lugar de Joaquim Nabuco na campanha abolicionista?',
        reason: 'Conecta sua atuação parlamentar e ensaística ao fim jurídico da escravidão.',
      },
      {
        slug: 'imperio-do-brasil',
        relation: 'continuidade',
        question: 'Por que Nabuco defendia a monarquia parlamentar como via de reforma?',
        reason: 'Situa seu pensamento político nas instituições do Segundo Reinado.',
      },
      {
        slug: 'rui-barbosa',
        relation: 'continuidade',
        question: 'O que aproximava e distinguia Nabuco e Rui Barbosa na geração reformista?',
        reason:
          'Compara duas trajetórias liberais e abolicionistas na passagem do Império à República.',
      },
    ],
  },
  {
    slug: 'celso-furtado',
    label: 'Celso Furtado',
    metaDescription:
      'Celso Furtado: Formação Econômica do Brasil, CEPAL, criação da SUDENE e pensamento desenvolvimentista.',
    palette: 'atlas',
    connections: [
      {
        slug: 'desenvolvimentismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como Celso Furtado formulou as bases do desenvolvimentismo brasileiro?',
        reason: 'Conecta sua obra teórica e atuação na SUDENE ao projeto industrializante.',
      },
      {
        slug: 'raul-prebisch',
        relation: 'continuidade',
        question: 'Como o trabalho na CEPAL aproximou Furtado e Raúl Prebisch?',
        reason: 'Explica a escola estruturalista latino-americana de centro e periferia.',
      },
      {
        slug: 'joao-goulart',
        relation: 'aprofundamento',
        question: 'Qual foi o papel do Plano Trienal de Furtado no governo Goulart?',
        reason: 'Situa sua passagem pelo Ministério do Planejamento antes de 1964.',
      },
    ],
  },
  {
    slug: 'ulysses-guimaraes',
    label: 'Ulysses Guimarães',
    metaDescription:
      'Ulysses Guimarães: presidência do MDB, Diretas Já, Assembleia Nacional Constituinte de 1987–1988 e Constituição Cidadã.',
    palette: 'atlas',
    connections: [
      {
        slug: 'diretas-ja',
        relation: 'continuidade',
        lead: true,
        question: 'Como Ulysses Guimarães liderou a campanha das Diretas Já?',
        reason: 'Conecta o ' + "'Senhor Diretas'" + ' à mobilização popular pelo voto direto.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question: 'Qual foi o papel de Ulysses na promulgação da Constituição de 1988?',
        reason: 'Explica sua presidência na Assembleia Nacional Constituinte.',
      },
      {
        slug: 'movimento-democratico-brasileiro',
        relation: 'aprofundamento',
        question: 'Como o MDB funcionou como frente de oposição sob sua presidência?',
        reason: 'Situa a resistência institucional durante a ditadura militar.',
      },
    ],
  },
  {
    slug: 'rosa-luxemburgo',
    label: 'Rosa Luxemburgo',
    metaDescription:
      'Rosa Luxemburgo: Reforma ou Revolução, greve de massas, Liga Espartaquista e defesa da democracia socialista.',
    palette: 'atlas',
    connections: [
      {
        slug: 'luxemburguismo',
        relation: 'continuidade',
        lead: true,
        question: 'Quais são os pilares teóricos do luxemburguismo?',
        reason: 'Conecta a obra de Rosa Luxemburgo à corrente que leva seu nome.',
      },
      {
        slug: 'republica-de-weimar',
        relation: 'aprofundamento',
        question: 'Como a Revolução Alemã de 1918–1919 marcou o início de Weimar?',
        reason: 'Situa o Levante Espartaquista e o assassinato de Luxemburgo em 1919.',
      },
      {
        slug: 'marxismo',
        relation: 'continuidade',
        question: 'Como Rosa Luxemburgo debateu imperialismo e democracia dentro do marxismo?',
        reason: 'Explica sua contribuição original à economia política e à teoria revolucionária.',
      },
    ],
  },
  {
    slug: 'thomas-hobbes',
    label: 'Thomas Hobbes',
    metaDescription:
      'Thomas Hobbes: Leviatã (1651), estado de natureza, contrato social e teoria moderna da soberania.',
    palette: 'atlas',
    connections: [
      {
        slug: 'estado',
        relation: 'continuidade',
        lead: true,
        question: 'Como Hobbes fundamentou o conceito moderno de Estado soberano?',
        reason: 'Conecta Leviatã à teoria da legitimidade e do monopólio da força.',
      },
      {
        slug: 'john-locke',
        relation: 'contraste',
        question: 'Em que o contrato social de Hobbes diverge do de John Locke?',
        reason: 'Contrasta soberania absoluta e governo limitado por direitos naturais.',
      },
      {
        slug: 'iluminismo',
        relation: 'continuidade',
        question: 'De que modo o racionalismo hobbesiano antecipou debates iluministas?',
        reason: 'Situa a ruptura com a política teológica no século XVII.',
      },
    ],
  },
  {
    slug: 'john-locke',
    label: 'John Locke',
    metaDescription:
      'John Locke: Dois Tratados sobre o Governo (1689), direitos naturais, separação de poderes e liberalismo político.',
    palette: 'atlas',
    connections: [
      {
        slug: 'liberalismo',
        relation: 'continuidade',
        lead: true,
        question: 'Por que John Locke é considerado fundador do liberalismo político?',
        reason: 'Conecta sua teoria do consentimento e da propriedade à tradição liberal.',
      },
      {
        slug: 'thomas-hobbes',
        relation: 'contraste',
        question: 'Como Locke respondeu ao absolutismo contratualista de Hobbes?',
        reason: 'Contrasta o direito de resistência com a obediência ao Leviatã.',
      },
      {
        slug: 'estado-de-direito',
        relation: 'continuidade',
        question: 'Como a separação de poderes em Locke moldou o Estado de direito?',
        reason: 'Explica os limites constitucionais ao poder Executivo.',
      },
    ],
  },
  {
    slug: 'deng-xiaoping',
    label: 'Deng Xiaoping',
    metaDescription:
      'Deng Xiaoping: Reforma e Abertura na China (1978), Zonas Econômicas Especiais e socialismo com características chinesas.',
    palette: 'atlas',
    connections: [
      {
        slug: 'partido-comunista-da-china',
        relation: 'aprofundamento',
        lead: true,
        question: 'Como Deng Xiaoping reorientou o PCC após a era Mao?',
        reason: 'Situa a Reforma e Abertura dentro da continuidade do partido-Estado.',
      },
      {
        slug: 'maoismo',
        relation: 'contraste',
        question: 'O que mudou na economia chinesa entre Mao Tsé-Tung e Deng Xiaoping?',
        reason: 'Contrasta as comunas populares com a abertura ao mercado e ao capital externo.',
      },
      {
        slug: 'globalizacao',
        relation: 'continuidade',
        question: 'Como a abertura chinesa reconfigurou a globalização industrial?',
        reason: 'Explica a inserção da China nas cadeias globais de produção.',
      },
    ],
  },
  {
    slug: 'dom-pedro-ii',
    label: 'Dom Pedro II',
    metaDescription:
      'Dom Pedro II: Segundo Reinado, Poder Moderador, parlamentarismo às avessas, Guerra do Paraguai, abolição e Proclamação da República.',
    palette: 'atlas',
    connections: [
      {
        slug: 'imperio-do-brasil',
        relation: 'continuidade',
        lead: true,
        question: 'Como o Segundo Reinado estruturou a monarquia constitucional brasileira?',
        reason: 'Situa o governo de Dom Pedro II no quadro institucional do Império.',
      },
      {
        slug: 'guerra-do-paraguai',
        relation: 'continuidade',
        question: 'De que modo a Guerra do Paraguai alterou o equilíbrio político do Império?',
        reason: 'Mostra como o conflito fortaleceu o Exército e desgastou a monarquia.',
      },
      {
        slug: 'escravidao-e-abolicao',
        relation: 'contraste',
        question: 'Por que o Segundo Reinado manteve a escravidão até 1888?',
        reason: 'Explica a tensão entre modernização cultural e base escravista.',
      },
    ],
  },
  {
    slug: 'florestan-fernandes',
    label: 'Florestan Fernandes',
    metaDescription:
      'Florestan Fernandes: sociologia crítica, mito da democracia racial, revolução burguesa no Brasil e defesa da escola pública.',
    palette: 'atlas',
    connections: [
      {
        slug: 'escravidao-e-abolicao',
        relation: 'continuidade',
        lead: true,
        question: 'Como a abolição sem reparação estruturou a desigualdade racial no Brasil?',
        reason: 'Retoma a tese central de A Integração do Negro na Sociedade de Classes.',
      },
      {
        slug: 'abdias-do-nascimento',
        relation: 'continuidade',
        question:
          'Como Florestan Fernandes e Abdias do Nascimento contestaram a democracia racial?',
        reason: 'Aproxima a sociologia crítica uspiana da militância e do pensamento negro.',
      },
      {
        slug: 'constituinte-de-1987',
        relation: 'continuidade',
        question: 'Qual foi a atuação de Florestan Fernandes na Constituinte de 1987–1988?',
        reason: 'Conecta sua obra acadêmica à defesa constitucional da escola pública.',
      },
    ],
  },
  {
    slug: 'milton-santos',
    label: 'Milton Santos',
    metaDescription:
      'Milton Santos: geografia crítica, espaço geográfico, urbanização desigual, circuitos da economia urbana e crítica à globalização.',
    palette: 'atlas',
    connections: [
      {
        slug: 'globalizacao',
        relation: 'contraste',
        lead: true,
        question:
          'Por que Milton Santos distinguia globalização como fábula, perversidade e possibilidade?',
        reason: 'Apresenta sua crítica territorial ao modelo neoliberal de integração global.',
      },
      {
        slug: 'celso-furtado',
        relation: 'continuidade',
        question:
          'Como o pensamento espacial de Milton Santos dialoga com o estruturalismo de Celso Furtado?',
        reason: 'Relaciona desigualdade regional, subdesenvolvimento e soberania nacional.',
      },
      {
        slug: 'tecnologia-e-poder',
        relation: 'continuidade',
        question: 'O que caracteriza o meio técnico-científico-informacional?',
        reason: 'Explica como técnica e informação reorganizam o território e o trabalho.',
      },
    ],
  },
  {
    slug: 'paulo-freire',
    label: 'Paulo Freire',
    metaDescription:
      'Paulo Freire: pedagogia do oprimido, alfabetização de adultos, crítica à educação bancária e educação popular.',
    palette: 'atlas',
    connections: [
      {
        slug: 'golpe-de-1964',
        relation: 'contraste',
        lead: true,
        question: 'Por que o Plano Nacional de Alfabetização foi interrompido pelo golpe de 1964?',
        reason: 'Situa a perseguição a Paulo Freire no contexto da ruptura democrática.',
      },
      {
        slug: 'darcy-ribeiro',
        relation: 'continuidade',
        question: 'O que aproxima os projetos educacionais de Paulo Freire e Darcy Ribeiro?',
        reason: 'Conecta a pedagogia dialógica à defesa da escola pública universal.',
      },
      {
        slug: 'frantz-fanon',
        relation: 'continuidade',
        question: 'Como a leitura de Frantz Fanon dialoga com Pedagogia do Oprimido?',
        reason: 'Mostra a convergência entre descolonização e emancipação pedagógica.',
      },
    ],
  },
  {
    slug: 'jean-jacques-rousseau',
    label: 'Jean-Jacques Rousseau',
    metaDescription:
      'Jean-Jacques Rousseau: Iluminismo, Contrato Social, vontade geral, soberania popular e crítica à desigualdade.',
    palette: 'atlas',
    connections: [
      {
        slug: 'iluminismo',
        relation: 'continuidade',
        lead: true,
        question: 'Qual foi o lugar singular de Rousseau dentro do Iluminismo europeu?',
        reason: 'Situa sua crítica à desigualdade e ao progresso técnico no século XVIII.',
      },
      {
        slug: 'revolucao-francesa',
        relation: 'continuidade',
        question: 'Como o conceito de soberania popular de Rousseau inspirou a Revolução Francesa?',
        reason: 'Conecta O Contrato Social ao ideário republicano e jacobino.',
      },
      {
        slug: 'john-locke',
        relation: 'contraste',
        question: 'Em que o contrato social de Rousseau diverge do liberalismo de Locke?',
        reason: 'Contrasta propriedade privada e governo limitado com vontade geral.',
      },
    ],
  },
  {
    slug: 'montesquieu',
    label: 'Montesquieu',
    metaDescription:
      'Montesquieu: O Espírito das Leis, separação dos poderes, freios e contrapesos e constitucionalismo moderno.',
    palette: 'atlas',
    connections: [
      {
        slug: 'iluminismo',
        relation: 'continuidade',
        lead: true,
        question: 'Como Montesquieu aplicou o método iluminista ao estudo comparado das leis?',
        reason: 'Situa O Espírito das Leis na filosofia política do século XVIII.',
      },
      {
        slug: 'estado-de-direito',
        relation: 'continuidade',
        question: 'Por que a tripartição dos poderes é pilar do Estado de Direito?',
        reason: 'Explica o princípio de que o poder deve conter o poder.',
      },
      {
        slug: 'constituicao-brasileira-de-1988',
        relation: 'continuidade',
        question: 'Como a separação dos poderes aparece na Constituição de 1988?',
        reason: 'Conecta a teoria clássica à arquitetura institucional brasileira.',
      },
    ],
  },
  {
    slug: 'mikhail-gorbachev',
    label: 'Mikhail Gorbachev',
    metaDescription:
      'Mikhail Gorbachev: perestroika, glasnost, fim da Guerra Fria e dissolução da União Soviética.',
    palette: 'atlas',
    connections: [
      {
        slug: 'dissolucao-da-uniao-sovietica',
        relation: 'continuidade',
        lead: true,
        question: 'Como a perestroika e a glasnost aceleraram a dissolução da URSS?',
        reason: 'Analisa a crise terminal do sistema soviético entre 1985 e 1991.',
      },
      {
        slug: 'guerra-fria',
        relation: 'continuidade',
        question: 'Qual foi o papel de Gorbachev no encerramento da Guerra Fria?',
        reason: 'Destaca os tratados de desarmamento e a não intervenção no Leste Europeu.',
      },
      {
        slug: 'ronald-reagan',
        relation: 'contraste',
        question: 'Como as negociações entre Gorbachev e Reagan redefiniram a ordem mundial?',
        reason: 'Situa a diplomacia bilateral que reduziu a tensão nuclear nos anos 1980.',
      },
    ],
  },
  {
    slug: 'vladimir-lenin',
    label: 'Vladimir Lenin',
    metaDescription:
      'Vladimir Lenin: Revolução Russa de 1917, partido de vanguarda, imperialismo, NEP e fundação da União Soviética.',
    palette: 'atlas',
    connections: [
      {
        slug: 'revolucao-russa',
        relation: 'continuidade',
        lead: true,
        question: 'Como Lenin conduziu os bolcheviques ao poder em outubro de 1917?',
        reason: 'Relaciona as Teses de Abril à tomada do poder pelos sovietes.',
      },
      {
        slug: 'leninismo',
        relation: 'continuidade',
        question: 'Quais são os princípios organizativos do partido de vanguarda leninista?',
        reason: 'Conecta a atuação histórica de Lenin à codificação do leninismo.',
      },
      {
        slug: 'rosa-luxemburgo',
        relation: 'contraste',
        question: 'Quais críticas Rosa Luxemburgo fez à concepção bolchevique de partido e poder?',
        reason: 'Contrasta centralismo democrático e democracia dos conselhos operários.',
      },
    ],
  },
];

const readingBySlug = new Map(ideologyReadings.map((reading) => [reading.slug, reading]));

export function readingOf(slug: string): IdeologyReading | undefined {
  return readingBySlug.get(slug);
}

/** Palette of a published reading, used by the closing cards before the target dossier loads. */
export function readingPalette(slug: string): MosaicPalette {
  return readingBySlug.get(slug)?.palette ?? 'atlas';
}

/**
 * Resolves only listed published targets: the curated paths in their order (at most five), then
 * derived paths from the graph and chapters only while the reading has fewer than three.
 */
export function connectionsOf(
  slug: string,
  isUnlisted: (targetSlug: string) => boolean = isUnlistedReading,
): ResolvedReadingConnection[] {
  const reading = readingBySlug.get(slug);
  if (!reading) return [];
  const seen = new Set<string>([slug]);
  const derived: ReadingConnection[] = (DERIVED_READING_CONNECTIONS[slug] ?? []).map((c) => ({
    ...c,
  }));
  const resolve = (connection: ReadingConnection): ResolvedReadingConnection | null => {
    if (seen.has(connection.slug) || isUnlisted(connection.slug)) return null;
    const target = readingBySlug.get(connection.slug);
    if (!target) return null;
    seen.add(connection.slug);
    return { ...connection, label: target.label };
  };
  const curated = reading.connections
    .map(resolve)
    .filter((c): c is ResolvedReadingConnection => c !== null)
    .slice(0, MAX_READING_CONNECTIONS);
  const topUp: ResolvedReadingConnection[] = [];
  for (const connection of derived) {
    if (curated.length + topUp.length >= MIN_READING_CONNECTIONS) break;
    const resolved = resolve(connection);
    if (resolved) topUp.push({ ...resolved, derived: true });
  }
  return [...curated, ...topUp];
}

/** Palette of snapshots released before `identity.palette` existed. */
export function paletteOf(page: IdeologyPage): MosaicPalette {
  return page.identity.palette ?? readingPalette(page.slug);
}

/**
 * The reading that leads the closing composition: selected by the curated `lead` flag, never by
 * the position of the target in `ideologyReadings`.
 */
export function companionOf(slug: string): ResolvedReadingConnection | null {
  const connections = connectionsOf(slug);
  return connections.find((connection) => connection.lead) ?? connections[0] ?? null;
}
