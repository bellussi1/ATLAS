/**
 * Text of the /como-usar guide, in both interface languages. It only describes what the public
 * site already does; when a feature changes, this file changes with it.
 */
export type GuideLocale = 'pt-BR' | 'en';

export interface GuideStep {
  readonly title: string;
  readonly text: string;
  /** Entry steps open the area they describe. */
  readonly path?: string;
  /** Review steps show the real seal the site prints. */
  readonly seal?: { readonly label: string; readonly tone: 'accent' | 'mata' | 'neutral' };
}

/** Pigment of the section swatch, from the stamp surfaces of the design tokens. */
export type GuideTone = 'vermelho' | 'jenipapo' | 'ocre' | 'mata' | 'rosa' | 'urucum';
export type GuideGlyph = 'square' | 'circle' | 'ring' | 'half';

export interface GuideSection {
  readonly id: string;
  readonly glyph: GuideGlyph;
  readonly tone: GuideTone;
  readonly title: string;
  readonly lead: string;
  readonly steps: readonly GuideStep[];
  readonly link?: { readonly path: string; readonly label: string };
}

export interface HowtoGuide {
  readonly kicker: string;
  readonly title: string;
  readonly deck: string;
  readonly indexLabel: string;
  readonly stepsLabel: string;
  readonly sections: readonly GuideSection[];
  readonly closing: string;
}

const pt: HowtoGuide = {
  kicker: 'Guia de uso',
  title: 'Como usar o ATLAS',
  deck: 'Quatro portas de entrada (leituras, itinerários, acervo e mapas) levam ao mesmo conjunto de registros e fontes. Este guia mostra o que cada uma faz, como passar de uma para outra e como ler os selos de revisão.',
  indexLabel: 'Nesta página',
  stepsLabel: 'Passo a passo',
  closing:
    'Encontrou um erro, uma fonte faltando ou uma explicação confusa? Abra uma issue no repositório público do projeto.',
  sections: [
    {
      id: 'comecar',
      glyph: 'square',
      tone: 'vermelho',
      title: 'Por onde começar',
      lead: 'Escolha a porta pelo tipo de pergunta que você tem.',
      steps: [
        {
          title: 'Quer entender um tema do começo ao fim',
          path: '/leituras',
          text: 'Abra uma leitura contínua: um texto em capítulos, com conceitos, pessoas, obras, cronologia e divergências.',
        },
        {
          title: 'Quer seguir uma pergunta',
          path: '/itinerarios',
          text: 'Abra um itinerário: uma sequência de paradas que passa por leituras, verbetes e pelo grafo para responder uma pergunta.',
        },
        {
          title: 'Procura um nome, conceito ou acontecimento',
          path: '/acervo',
          text: 'Use a busca do cabeçalho ou o acervo. Ela encontra títulos e nomes alternativos, mesmo sem acento.',
        },
        {
          title: 'Quer ver relações ou territórios',
          path: '/grafos',
          text: 'O grafo mostra como os registros se ligam; o mapa situa países e regimes no espaço.',
        },
      ],
    },
    {
      id: 'leituras',
      glyph: 'square',
      tone: 'vermelho',
      title: 'Leituras contínuas',
      lead: 'Cada leitura organiza um tema em capítulos e liga o texto aos registros do acervo.',
      steps: [
        {
          title: 'Encontre a leitura',
          text: 'Em Leituras, filtre por texto ou por situação de revisão e navegue pelas páginas com os paginadores do topo ou do fim da lista.',
        },
        {
          title: 'Leia por capítulos',
          text: 'O índice da leitura leva direto a cada capítulo. Nomes destacados levam ao verbete correspondente no acervo.',
        },
        {
          title: 'Siga para outra leitura',
          text: 'No fim, as conexões indicam leituras que continuam, aprofundam ou divergem do tema, cada uma com o motivo da ligação.',
        },
        {
          title: 'Confira as fontes',
          text: 'Atribuição, licença e referências ficam na área de fontes e nos selos, separadas do texto corrido.',
        },
      ],
      link: { path: '/leituras', label: 'Ver todas as leituras' },
    },
    {
      id: 'itinerarios',
      glyph: 'half',
      tone: 'mata',
      title: 'Itinerários',
      lead: 'Um itinerário funciona como um roteiro: paradas em ordem, desvios opcionais e o seu progresso guardado.',
      steps: [
        {
          title: 'Escolha um percurso',
          text: 'Filtre por tipo (histórico, comparativo, conceitual ou institucional) ou use “Surpreenda-me”. Cada card mostra a rota de paradas e por onde ela começa.',
        },
        {
          title: 'Abra cada parada',
          text: 'Uma parada leva a uma leitura, a um verbete ou a um ponto do grafo. Os ramos são desvios opcionais que voltam ao eixo principal.',
        },
        {
          title: 'Marque o que leu',
          text: 'Use “Marcar como lida” em cada parada. A faixa de progresso enche, e o card na lista passa a mostrar a próxima parada.',
        },
        {
          title: 'Retome ou recomece',
          text: '“Continuar de onde parou” leva à primeira parada não lida; “Recomeçar” apaga as marcas daquele itinerário.',
        },
      ],
      link: { path: '/itinerarios', label: 'Ver os itinerários' },
    },
    {
      id: 'acervo',
      glyph: 'ring',
      tone: 'ocre',
      title: 'Acervo',
      lead: 'Todos os registros, leituras e fontes em uma grade, com busca, filtros e ordenação.',
      steps: [
        {
          title: 'Busque',
          text: 'Nomes vêm antes de trechos: um registro cujo título casa com a busca aparece antes de outro que só menciona o termo no texto.',
        },
        {
          title: 'Filtre',
          text: 'Escolha a camada (registros, leituras ou fontes), o tipo de registro, a situação de revisão e o escopo. Os filtros ativos aparecem como etiquetas removíveis.',
        },
        {
          title: 'Ordene',
          text: 'Relevância põe o núcleo do acervo e os registros mais citados primeiro; há também A–Z, Z–A, Mais citados e Por tipo. A ordem fica no endereço da página, então o link compartilhado abre igual.',
        },
        {
          title: 'Abra um registro',
          text: 'O verbete reúne resumo, relações documentadas, leituras que tratam dele e as fontes. Dele é possível abrir o mesmo registro no grafo.',
        },
      ],
      link: { path: '/acervo', label: 'Explorar o acervo' },
    },
    {
      id: 'grafo-e-mapa',
      glyph: 'circle',
      tone: 'jenipapo',
      title: 'Grafo e mapa',
      lead: 'Duas formas de ver o acervo fora da ordem do texto.',
      steps: [
        {
          title: 'Grafo',
          text: 'Cada nó é um registro e cada linha, uma relação documentada (influência, reação, desenvolvimento). Selecione um nó para ver suas ligações; o endereço guarda a seleção.',
        },
        {
          title: 'Mapa',
          text: 'Situa países e regimes no espaço e liga cada território aos registros do acervo.',
        },
      ],
      link: { path: '/grafos', label: 'Abrir o grafo' },
    },
    {
      id: 'revisao',
      glyph: 'ring',
      tone: 'rosa',
      title: 'Como ler os selos de revisão',
      lead: 'O ATLAS separa fato, interpretação, hipótese e controvérsia, e diz quem conferiu cada texto.',
      steps: [
        {
          title: 'Revisão editorial pendente',
          seal: { label: 'Revisão editorial pendente', tone: 'neutral' },
          text: 'O registro existe e tem fontes, mas ainda não passou por revisão humana. Um registro cadastrado não equivale a conteúdo verificado.',
        },
        {
          title: 'Conferido por IA',
          seal: { label: 'Conferido por IA', tone: 'neutral' },
          text: 'Um modelo de linguagem conferiu o texto contra as fontes. Não é revisão humana, e a página diz isso.',
        },
        {
          title: 'Divergências',
          text: 'Quando historiadores discordam, as posições aparecem lado a lado, em vez de uma única versão apresentada como fato.',
        },
      ],
    },
    {
      id: 'preferencias',
      glyph: 'half',
      tone: 'urucum',
      title: 'Preferências e privacidade',
      lead: 'Os ajustes ficam no seu navegador.',
      steps: [
        {
          title: 'Idioma e tema',
          text: 'No cabeçalho, alterne entre português e inglês e entre os modos claro e escuro.',
        },
        {
          title: 'Tour guiado',
          text: 'O botão “Tour guiado”, no canto da tela, apresenta as áreas principais em poucos passos.',
        },
        {
          title: 'Progresso dos itinerários',
          text: 'As paradas marcadas ficam só nesta sessão do navegador e não saem do seu dispositivo.',
        },
        {
          title: 'Cookies',
          text: 'Cookies opcionais podem ser recusados a qualquer momento na página de cookies.',
        },
      ],
      link: { path: '/cookies', label: 'Preferências de cookies' },
    },
  ],
};

const en: HowtoGuide = {
  kicker: 'User guide',
  title: 'How to use ATLAS',
  deck: 'Four ways in (readings, itineraries, archive and maps) lead to the same set of records and sources. This guide shows what each one does, how to move between them and how to read the review seals.',
  indexLabel: 'On this page',
  stepsLabel: 'Step by step',
  closing:
    'Found an error, a missing source or a confusing explanation? Open an issue in the project’s public repository.',
  sections: [
    {
      id: 'comecar',
      glyph: 'square',
      tone: 'vermelho',
      title: 'Where to start',
      lead: 'Pick the way in by the kind of question you have.',
      steps: [
        {
          title: 'You want a topic from start to finish',
          path: '/leituras',
          text: 'Open a continuous reading: a text in chapters, with concepts, people, works, chronology and disagreements.',
        },
        {
          title: 'You want to follow a question',
          path: '/itinerarios',
          text: 'Open an itinerary: a sequence of stops through readings, entries and the graph that answers one question.',
        },
        {
          title: 'You are looking for a name, concept or event',
          path: '/acervo',
          text: 'Use the header search or the archive. It finds titles and alternative names, even without accents.',
        },
        {
          title: 'You want to see relations or territories',
          path: '/grafos',
          text: 'The graph shows how records connect; the map places countries and regimes in space.',
        },
      ],
    },
    {
      id: 'leituras',
      glyph: 'square',
      tone: 'vermelho',
      title: 'Continuous readings',
      lead: 'Each reading organises a topic in chapters and links the text to archive records.',
      steps: [
        {
          title: 'Find the reading',
          text: 'In Readings, filter by text or review status and move through pages with the pagers above or below the list.',
        },
        {
          title: 'Read by chapter',
          text: 'The reading’s index jumps to each chapter. Highlighted names lead to the matching archive entry.',
        },
        {
          title: 'Move on to another reading',
          text: 'At the end, connections point to readings that continue, deepen or diverge from the topic, each with the reason for the link.',
        },
        {
          title: 'Check the sources',
          text: 'Attribution, licence and references sit in the sources area and seals, apart from the running text.',
        },
      ],
      link: { path: '/leituras', label: 'See all readings' },
    },
    {
      id: 'itinerarios',
      glyph: 'half',
      tone: 'mata',
      title: 'Itineraries',
      lead: 'An itinerary works as a roadmap: stops in order, optional branches and your progress kept.',
      steps: [
        {
          title: 'Pick a path',
          text: 'Filter by kind (historical, comparative, conceptual or institutional) or use “Surprise me”. Each card shows the route of stops and where it starts.',
        },
        {
          title: 'Open each stop',
          text: 'A stop leads to a reading, an entry or a point in the graph. Branches are optional detours that return to the main path.',
        },
        {
          title: 'Mark what you read',
          text: 'Use “Mark as read” on each stop. The progress strip fills in, and the card in the list shows the next stop.',
        },
        {
          title: 'Resume or start over',
          text: '“Continue where you left off” goes to the first unread stop; “Start over” clears that itinerary’s marks.',
        },
      ],
      link: { path: '/itinerarios', label: 'See the itineraries' },
    },
    {
      id: 'acervo',
      glyph: 'ring',
      tone: 'ocre',
      title: 'Archive',
      lead: 'Every record, reading and source in one grid, with search, filters and ordering.',
      steps: [
        {
          title: 'Search',
          text: 'Names come before passages: a record whose title matches the search appears before one that only mentions the term.',
        },
        {
          title: 'Filter',
          text: 'Choose the layer (records, readings or sources), record type, review status and scope. Active filters show as removable tags.',
        },
        {
          title: 'Order',
          text: 'Relevance puts the archive’s core and the most cited records first; there is also A–Z, Z–A, Most cited and By type. The order is kept in the page address, so a shared link opens the same way.',
        },
        {
          title: 'Open a record',
          text: 'The entry gathers a summary, documented relations, readings that discuss it and its sources. From there you can open the same record in the graph.',
        },
      ],
      link: { path: '/acervo', label: 'Explore the archive' },
    },
    {
      id: 'grafo-e-mapa',
      glyph: 'circle',
      tone: 'jenipapo',
      title: 'Graph and map',
      lead: 'Two ways to see the archive outside the order of the text.',
      steps: [
        {
          title: 'Graph',
          text: 'Each node is a record and each line a documented relation (influence, reaction, development). Select a node to see its links; the address keeps the selection.',
        },
        {
          title: 'Map',
          text: 'Places countries and regimes in space and links each territory to archive records.',
        },
      ],
      link: { path: '/grafos', label: 'Open the graph' },
    },
    {
      id: 'revisao',
      glyph: 'ring',
      tone: 'rosa',
      title: 'Reading the review seals',
      lead: 'ATLAS separates fact, interpretation, hypothesis and controversy, and says who checked each text.',
      steps: [
        {
          title: 'Editorial review pending',
          seal: { label: 'Editorial review pending', tone: 'neutral' },
          text: 'The record exists and has sources but has not been reviewed by a person yet. A listed record is not the same as verified content.',
        },
        {
          title: 'Checked by AI',
          seal: { label: 'Checked by AI', tone: 'neutral' },
          text: 'A language model checked the text against its sources. It is not a human review, and the page says so.',
        },
        {
          title: 'Disagreements',
          text: 'When historians disagree, the positions appear side by side rather than one version presented as fact.',
        },
      ],
    },
    {
      id: 'preferencias',
      glyph: 'half',
      tone: 'urucum',
      title: 'Preferences and privacy',
      lead: 'Settings stay in your browser.',
      steps: [
        {
          title: 'Language and theme',
          text: 'In the header, switch between Portuguese and English and between light and dark mode.',
        },
        {
          title: 'Guided tour',
          text: 'The “Guided tour” button, in the corner of the screen, walks through the main areas in a few steps.',
        },
        {
          title: 'Itinerary progress',
          text: 'Marked stops are kept only for this browser session and never leave your device.',
        },
        {
          title: 'Cookies',
          text: 'Optional cookies can be declined at any time on the cookies page.',
        },
      ],
      link: { path: '/cookies', label: 'Cookie preferences' },
    },
  ],
};

export const HOWTO_GUIDE: Readonly<Record<GuideLocale, HowtoGuide>> = { 'pt-BR': pt, en };
