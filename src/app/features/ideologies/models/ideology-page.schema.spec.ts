import { routes } from '@app/app.routes';
import { safeDiscoveryOrigin } from '@core/content/queries/discovery-index';
import { estimateAxis, estimateEntity } from '@ideologies/utils/positions';
import { methodologyKnowledgeGraph } from '@testing/content-fixture';

import liberalismoSupplement from '../../../../../content/graph/liberalismo.json';
import supplement from '../../../../../content/graph/marxismo.json';
import anarquismo from '../../../../../content/ideologies/examples/anarquismo.json';
import liberalismo from '../../../../../content/ideologies/examples/liberalismo.json';
import socialDemocracia from '../../../../../content/ideologies/examples/social-democracia.json';
import publishedLiberalismo from '../../../../../content/ideologies/liberalismo/page.json';
import marxismo from '../../../../../content/ideologies/marxismo/page.json';
import { canonicalChapters, legacyChapterAnchors } from './ideology-chapters';
import {
  ideologyGraphSchema,
  ideologyPageSchema,
  type PageBlock,
  validateIdeologyDossier,
} from './ideology-page.schema';

describe('Public pages', () => {
  it('keeps readings and exposes the knowledge explorer with permanent records', async () => {
    const loaded = [];
    for (const route of routes) {
      if (route.loadChildren) {
        const children = await route.loadChildren();
        if (Array.isArray(children)) loaded.push(...children);
      } else {
        loaded.push(route);
      }
    }
    expect(loaded.filter((r) => r.loadComponent && r.path !== '**').map((r) => r.path)).toEqual([
      '',
      'leituras',
      'leitura/marxismo',
      'leitura/liberalismo',
      'leitura/social-democracia',
      'leitura/anarquismo',
      'leitura/nazismo',
      'leitura/stalinismo',
      'leitura/trabalhismo',
      'leitura/era-vargas',
      'leitura/golpe-de-1964',
      'leitura/estado',
      'leitura/revolucao',
      'leitura/karl-marx',
      'leitura/adam-smith',
      'leitura/segunda-guerra-mundial',
      'leitura/ditadura-militar-brasileira',
      'leitura/capitalismo',
      'leitura/feminismo',
      'leitura/constituicao-brasileira-de-1988',
      'leitura/democracia',
      'leitura/fascismo',
      'leitura/guerra-fria',
      'leitura/iluminismo',
      'leitura/escravidao-e-abolicao',
      'leitura/revolucao-francesa',
      'leitura/direitos-humanos',
      'leitura/nacionalismo',
      'leitura/colonialismo-e-imperialismo',
      'leitura/populismos',
      'leitura/primeira-republica',
      'leitura/getulio-vargas',
      'leitura/meio-ambiente-e-justica-climatica',
      'leitura/tecnologia-e-poder',
      'leitura/revolucao-russa',
      'leitura/revolucao-cubana',
      'leitura/guerra-do-paraguai',
      'leitura/independencia-do-brasil',
      'leitura/revolucao-industrial',
      'leitura/primeira-guerra-mundial',
      'leitura/uniao-sovietica',
      'leitura/uniao-europeia',
      'leitura/imperio-do-brasil',
      'leitura/sindicalismo',
      'leitura/globalizacao',
      'leitura/neoliberalismo',
      'leitura/redemocratizacao-do-brasil',
      'leitura/democracia-crista',
      'leitura/federalismo',
      'leitura/descolonizacao',
      'leitura/republicanismo',
      'leitura/anarcossindicalismo',
      'leitura/tecnocracia',
      'leitura/escola-keynesiana',
      'leitura/quilombismo',
      'leitura/socialismo-libertario',
      'leitura/ambientalismo',
      'leitura/ecossocialismo',
      'leitura/ecologia-profunda',
      'leitura/islamismo',
      'leitura/peronismo',
      'leitura/desenvolvimentismo',
      'leitura/positivismo',
      'leitura/integralismo-brasileiro',
      'leitura/sionismo',
      'leitura/kemalismo',
      'leitura/titoismo',
      'leitura/apartheid',
      'leitura/direitos-civis',
      'leitura/movimento-zapatista',
      'leitura/corporativismo',
      'leitura/progressismo',
      'leitura/populismo-de-esquerda',
      'leitura/populismo-de-direita',
      'leitura/socialismo-utopico',
      'leitura/luxemburguismo',
      'leitura/sindicalismo-revolucionario',
      'leitura/neoconservadorismo',
      'leitura/falangismo',
      'leitura/juche',
      'leitura/guerra-civil-americana',
      'leitura/bonapartismo',
      'leitura/militarismo',
      'leitura/comunismo-de-conselhos',
      'leitura/anarcocomunismo',
      'leitura/anarcocapitalismo',
      'leitura/pan-islamismo',
      'leitura/internacionalismo',
      'leitura/georgismo',
      'leitura/distributismo',
      'leitura/comunitarismo',
      'leitura/tradicionalismo',
      'leitura/paleoconservadorismo',
      'leitura/objetivismo',
      'leitura/mutualismo-movimento',
      'leitura/carlismo',
      'leitura/austrofascismo',
      'leitura/eurasianismo',
      'leitura/nacional-bolchevismo',
      'leitura/aceleracionismo',
      'leitura/anarcoprimitivismo',
      'leitura/leninismo',
      'leitura/trotskismo',
      'leitura/maoismo',
      'leitura/tenentismo',
      'leitura/holocausto',
      'leitura/pan-africanismo',
      'leitura/revolucao-de-1930',
      'leitura/guerra-do-vietna',
      'leitura/guerra-da-coreia',
      'leitura/revolucao-iraniana',
      'leitura/revolucao-constitucionalista-de-1932',
      'leitura/nova-esquerda',
      'leitura/escola-austriaca',
      'leitura/guerra-civil-espanhola',
      'leitura/diretas-ja',
      'leitura/dissolucao-da-uniao-sovietica',
      'leitura/estado-novo',
      'leitura/plano-real',
      'leitura/lei-da-anistia',
      'leitura/golpe-no-chile-1973',
      'leitura/primavera-de-praga',
      'leitura/revolucao-hungara-de-1956',
      'leitura/bretton-woods',
      'leitura/plano-marshall',
      'leitura/guerra-civil-chinesa',
      'leitura/constituinte-de-1987',
      'leitura/republica-de-weimar',
      'leitura/partido-comunista-brasileiro',
      'leitura/nao-alinhados',
      'leitura/imperio-otomano',
      'leitura/ai-5',
      'leitura/guerra-do-iraque',
      'leitura/estado-de-direito',
      'leitura/sociedade-das-nacoes',
      'leitura/otan',
      'leitura/oea',
      'leitura/sociedade-fabiana',
      'leitura/reforma-protestante',
      'leitura/colonizacao-espanhola-da-america',
      'leitura/internacional-comunista',
      'leitura/antissemitismo',
      'leitura/pandemia-de-covid-19',
      'leitura/escandalo-do-mensalao',
      'leitura/partido-comunista-da-china',
      'leitura/salario-minimo',
      'leitura/mahatma-gandhi',
      'leitura/margaret-thatcher',
      'leitura/democracia-direta',
      'leitura/nikita-khrushchov',
      'leitura/ronald-reagan',
      'leitura/janio-quadros',
      'leitura/raul-prebisch',
      'leitura/milton-friedman',
      'leitura/aquecimento-global',
      'leitura/eurico-gaspar-dutra',
      'leitura/norberto-bobbio',
      'leitura/thomas-paine',
      'leitura/joseph-schumpeter',
      'leitura/robert-owen',
      'leitura/charles-fourier',
      'leitura/george-washington',
      'leitura/partido-da-social-democracia-brasileira',
      'leitura/movimento-democratico-brasileiro',
      'leitura/congresso-nacional-do-brasil',
      'leitura/luiz-inacio-lula-da-silva',
      'leitura/joao-goulart',
      'leitura/fernando-henrique-cardoso',
      'leitura/jose-marti',
      'leitura/juan-domingo-peron',
      'leitura/tortura',
      'leitura/partido-comunista-da-uniao-sovietica',
      'leitura/joseph-de-maistre',
      'leitura/deodoro-da-fonseca',
      'leitura/dilma-rousseff',
      'leitura/evo-morales',
      'leitura/greve',
      'leitura/jean-jaures',
      'leitura/henri-de-saint-simon',
      'leitura/paul-von-hindenburg',
      'leitura/ferdinand-lassalle',
      'leitura/juscelino-kubitschek',
      'leitura/fernando-collor',
      'leitura/chico-mendes',
      'leitura/abdias-do-nascimento',
      'leitura/daniel-ortega',
      'leitura/noam-chomsky',
      'leitura/oswald-mosley',
      'leitura/papa-francisco',
      'leitura/bernie-sanders',
      'leitura/jeremy-corbyn',
      'leitura/carlos-andres-perez',
      'leitura/zumbi-dos-palmares',
      'leitura/divorcio',
      'leitura/jose-ortega-y-gasset',
      'leitura/louis-blanc',
      'leitura/internacional-socialista',
      'leitura/salvador-allende',
      'leitura/che-guevara',
      'leitura/fidel-castro',
      'leitura/augusto-pinochet',
      'leitura/carlos-lacerda',
      'leitura/nelson-mandela',
      'leitura/martin-luther-king-jr',
      'leitura/willy-brandt',
      'leitura/olof-palme',
      'leitura/antonio-gramsci',
      'leitura/malcolm-x',
      'leitura/simon-bolivar',
      'leitura/oswaldo-aranha',
      'leitura/julio-prestes',
      'leitura/tancredo-neves',
      'leitura/papado',
      'leitura/rui-barbosa',
      'leitura/floriano-peixoto',
      'leitura/leonel-brizola',
      'leitura/darcy-ribeiro',
      'leitura/john-maynard-keynes',
      'leitura/hannah-arendt',
      'leitura/frantz-fanon',
      'leitura/emiliano-zapata',
      'leitura/luis-carlos-prestes',
      'leitura/joaquim-nabuco',
      'leitura/celso-furtado',
      'leitura/ulysses-guimaraes',
      'leitura/rosa-luxemburgo',
      'leitura/thomas-hobbes',
      'leitura/john-locke',
      'leitura/deng-xiaoping',
      'leitura/dom-pedro-ii',
      'leitura/florestan-fernandes',
      'leitura/milton-santos',
      'leitura/paulo-freire',
      'leitura/jean-jacques-rousseau',
      'leitura/montesquieu',
      'leitura/mikhail-gorbachev',
      'leitura/vladimir-lenin',
      'grafos',
      'acervo',
      'acervo/entidades',
      'acervo/ideologias',
      'acervo/pessoas',
      'acervo/obras',
      'acervo/paises',
      'acervo/estados',
      'acervo/cidades',
      'acervo/locais',
      'acervo/regimes',
      'acervo/partidos',
      'acervo/instituicoes',
      'acervo/acontecimentos',
      'acervo/conceitos',
      'acervo/lugares',
      'acervo/fontes',
      'verbete/:slug',
      'itinerarios',
      'itinerario/:slug',
      'mapa',
      'como-usar',
      'privacidade',
      'cookies',
      'changelog',
    ]);
    expect(routes.find((r) => r.path === '**')?.title).toBe('Página não encontrada — ATLAS');
  });
});

describe('V4 page contract and editorial integrity', () => {
  it('resolves all published chapter, entity, edge and source references', () => {
    const dossier = validateIdeologyDossier(marxismo, supplement, methodologyKnowledgeGraph);
    expect(dossier.page.chapters.map((c) => c.anchor)).toEqual(canonicalChapters.map((c) => c.id));
    expect(dossier.supplement.edges.every((e) => e.sources.length > 0)).toBe(true);
    expect(dossier.page.review.reviewer).toBeNull();
  });
  it('rejects broken references and unsupported historical edges', () => {
    const bad = structuredClone(marxismo);
    bad.chapters[0].sourceIds = ['source-does-not-exist'];
    expect(() => validateIdeologyDossier(bad, supplement, methodologyKnowledgeGraph)).toThrow();
    const broken = structuredClone(supplement);
    broken.edges[0].sources = [];
    expect(() => validateIdeologyDossier(marxismo, broken, methodologyKnowledgeGraph)).toThrow();
  });
  it('rejects fake human review and duplicate chapter anchors', () => {
    const bad = structuredClone(marxismo);
    bad.review.status = 'revisado';
    expect(ideologyPageSchema.safeParse(bad).success).toBe(false);
    bad.review.status = 'com-fontes';
    bad.chapters[1].anchor = bad.chapters[0].anchor;
    expect(ideologyPageSchema.safeParse(bad).success).toBe(false);
  });
  it('holds both published readings to the same twelve canonical chapters', () => {
    for (const page of [marxismo, publishedLiberalismo]) {
      const parsed = ideologyPageSchema.parse(page);
      expect(parsed.chapters.map((c) => c.id)).toEqual(canonicalChapters.map((c) => c.id));
      expect(parsed.chapters.map((c) => c.kicker)).toEqual(canonicalChapters.map((c) => c.label));
      expect(parsed.chapters.filter((c) => !c.question).map((c) => c.id)).toEqual([]);
    }
    expect(
      Object.values(legacyChapterAnchors).every((id) => canonicalChapters.some((c) => c.id === id)),
    ).toBe(true);
  });
  it('gives both readings a structured debate and marks declared gaps as partial coverage', () => {
    for (const page of [marxismo, publishedLiberalismo].map((p) => ideologyPageSchema.parse(p))) {
      const debates = page.chapters.find((c) => c.id === 'debates')!;
      expect(debates.blocks.some((b) => b.type === 'debate')).toBe(true);
      for (const chapter of page.chapters.filter((c) => c.gap && c.layout !== 'introduction'))
        expect.soft(chapter.coverage, chapter.id).not.toBe('complete');
    }
  });
  it('rejects out-of-order chapters and pending coverage without a reason', () => {
    const swapped = structuredClone(marxismo);
    [swapped.chapters[2], swapped.chapters[3]] = [swapped.chapters[3], swapped.chapters[2]];
    expect(ideologyPageSchema.safeParse(swapped).success).toBe(false);
    const pending = structuredClone(marxismo) as typeof marxismo & {
      chapters: { coverage?: string; gap: string | null; blocks: unknown[] }[];
    };
    pending.chapters[9].coverage = 'pending';
    expect(ideologyPageSchema.safeParse(pending).success).toBe(false);
    pending.chapters[9].blocks = [];
    pending.chapters[9].gap = null;
    expect(ideologyPageSchema.safeParse(pending).success).toBe(false);
  });
  it.each([anarquismo, socialDemocracia, liberalismo])(
    'accepts unpublished configuration for $title without a new renderer',
    (example) => {
      const page = ideologyPageSchema.parse(example);
      expect(page.published).toBe(false);
      expect(page.chapters[0].blocks.length).toBeGreaterThan(0);
      expect(() =>
        validateIdeologyDossier(example, { sources: [], edges: [] }, methodologyKnowledgeGraph),
      ).not.toThrow();
    },
  );
  it('keeps a local chapter context and refuses external origins or injected parameters', () => {
    expect(
      safeDiscoveryOrigin('/ideologias/marxismo?argumento=marx&vinculo=critica#conceitos'),
    ).toBe('/ideologias/marxismo?argumento=marx&vinculo=critica#conceitos');
    expect(safeDiscoveryOrigin('https://evil.example/ideologias/marxismo#conceitos')).toBeNull();
    expect(safeDiscoveryOrigin('/ideologias/marxismo?redirect=https://evil.example')).toBeNull();
  });
});

describe('positions layer', () => {
  const claim = {
    id: 'claim-test',
    entityId: 'person-karl-marx',
    axisId: 'propriedade',
    value: -0.5,
    confidence: 'média',
    classification: 'tese atribuída',
    statement: 'afirmação de teste',
    sourceIds: ['source-marx-manifesto-1848'],
    editorialStatus: 'pending',
  };
  it('accepts sourced, pending claims on known axes and entities', () => {
    const graph = structuredClone(supplement);
    graph.positions = [claim];
    expect(() => validateIdeologyDossier(marxismo, graph, methodologyKnowledgeGraph)).not.toThrow();
  });
  it('refuses claims without a source, outside the scale, on unknown axes or already reviewed', () => {
    for (const bad of [
      { ...claim, sourceIds: [] },
      { ...claim, value: -1.5 },
      { ...claim, axisId: 'fé' },
      { ...claim, editorialStatus: 'revisado' },
    ]) {
      const graph = structuredClone(supplement);
      graph.positions = [bad as never];
      expect(() => validateIdeologyDossier(marxismo, graph, methodologyKnowledgeGraph)).toThrow();
    }
  });
  it('refuses a claim whose source does not exist', () => {
    const graph = structuredClone(supplement);
    graph.positions = [{ ...claim, sourceIds: ['source-inexistente'] }];
    expect(() => validateIdeologyDossier(marxismo, graph, methodologyKnowledgeGraph)).toThrow(
      'Referência editorial inexistente.',
    );
  });
  it('publishes the seeded Marxism claims with resolvable sources and pending review', () => {
    const page = validateIdeologyDossier(marxismo, supplement, methodologyKnowledgeGraph);
    expect(page.supplement.positions.length).toBeGreaterThan(0);
    expect(page.supplement.positions.every((c) => c.editorialStatus === 'pending')).toBe(true);
    const block = page.page.chapters
      .find((c) => c.id === 'debates')!
      .blocks.find((b) => b.type === 'positions');
    expect(block).toBeDefined();
  });
});

describe('chapter review curation', () => {
  const validate = (page: unknown) =>
    validateIdeologyDossier(page, liberalismoSupplement as never, methodologyKnowledgeGraph);
  const review = (page: typeof publishedLiberalismo, index = 0) => {
    const clone = structuredClone(page);
    const chapter = clone.chapters[index];
    chapter.review = {
      question: 'Pergunta editorial de teste?',
      answer: 'Resposta sustentada pelo capítulo.',
      rationale: 'Explique o mecanismo.',
      sourceIds: [chapter.sourceIds[0]],
      revisit: [],
    };
    return clone;
  };

  it('accepts the editorial reviews published with the readings', () => {
    expect(
      publishedLiberalismo.chapters.filter((chapter) => chapter.review).length,
    ).toBeGreaterThan(0);
    expect(() => validate(publishedLiberalismo)).not.toThrow();
  });

  it('refuses a repeated question, a source outside the chapter and an unknown revisit', () => {
    const second = review(publishedLiberalismo, 1);
    second.chapters[1].review!.question = second.chapters[0].review!.question;
    expect(() => validate(second)).toThrow('Pergunta de revisão repetida.');

    const outside = review(publishedLiberalismo, 0);
    outside.chapters[0].review!.sourceIds = ['source-lib-cf88'];
    expect(() => validate(outside)).toThrow('Revisão cita fonte fora dos capítulos.');

    const unknown = review(publishedLiberalismo, 0);
    unknown.chapters[0].review!.revisit = [
      { entityId: 'person-inexistente', why: 'Uma conexão inventada.' },
    ];
    expect(() => validate(unknown)).toThrow('Referência editorial inexistente.');
  });
});

describe('opening curation', () => {
  const validate = (page: unknown, supplementData: unknown = liberalismoSupplement) =>
    validateIdeologyDossier(page, supplementData as never, methodologyKnowledgeGraph);

  it('accepts the four curated figures of a published reading', () => {
    expect(publishedLiberalismo.poster.figures).toHaveLength(4);
    expect(() => validate(publishedLiberalismo)).not.toThrow();
  });

  it('refuses an asset that belongs to another record and a record outside the reading', () => {
    const wrongAsset = structuredClone(publishedLiberalismo);
    wrongAsset.poster.figures[0].assetId = wrongAsset.poster.figures[1].assetId;
    expect(() => validate(wrongAsset)).toThrow('Imagem de abertura não corresponde ao registro.');

    const unlinked = structuredClone(publishedLiberalismo);
    unlinked.poster.figures[0].entityId = 'person-rosa-luxemburg';
    expect(() => validate(unlinked)).toThrow('Imagem de abertura sem vínculo com a leitura.');
  });

  it('refuses the same picture twice', () => {
    const duplicate = structuredClone(publishedLiberalismo);
    duplicate.poster.figures[1] = duplicate.poster.figures[0];
    expect(() => validate(duplicate)).toThrow('Imagem de abertura repetida.');
  });
});

describe('seeded positions estimates', () => {
  const claims = ideologyGraphSchema.parse(supplement).positions;
  const axis = (entityId: string, axisId: Parameters<typeof estimateAxis>[2]) =>
    estimateAxis(claims, entityId, axisId);
  it('keeps each status tied to its distinct sources and to the spread of its claims', () => {
    expect(axis('person-karl-marx', 'propriedade')).toMatchObject({
      status: 'estimada',
      sources: 2,
    });
    expect(axis('person-karl-marx', 'igualdade')).toMatchObject({ status: 'estimada', sources: 2 });
    expect(axis('person-karl-marx', 'poder')).toMatchObject({ status: 'divergente', sources: 2 });
    expect(axis('person-friedrich-engels', 'mercado')).toMatchObject({
      status: 'estimada',
      sources: 2,
    });
    expect(axis('person-friedrich-engels', 'revolucao')).toMatchObject({ status: 'divergente' });
    expect(axis('person-eduard-bernstein', 'revolucao')).toMatchObject({
      status: 'estimada',
      value: 0.76,
    });
    expect(axis('person-rosa-luxemburg', 'revolucao')).toMatchObject({ status: 'indicativa' });
    expect(axis('person-vladimir-lenin', 'revolucao')).toMatchObject({ status: 'indicativa' });
    expect(estimateEntity(claims, 'person-karl-marx')).toHaveLength(6);
  });
});

describe('reading-path brazilianEdition schema (#32)', () => {
  it('accepts verified available and unavailable Brazilian editions and rejects available without sourceUrl', () => {
    const valid = structuredClone(marxismo);
    const readingBlock = valid.chapters
      .find((c) => c.id === 'leituras')
      ?.blocks.find((b) => b.type === 'reading-path') as
      Extract<PageBlock, { type: 'reading-path' }> | undefined;
    expect(readingBlock).toBeDefined();
    if (!readingBlock) return;

    readingBlock.works[0].brazilianEdition = {
      status: 'available',
      publisher: 'Boitempo',
      translator: 'Álvaro Pina e Ivana Jinkings',
      year: '2010',
      sourceUrl: 'https://www.boitempoeditorial.com.br/',
      sourceLabel: 'Catálogo Boitempo',
      review: 'assistant',
    };
    readingBlock.works[1].brazilianEdition = {
      status: 'unavailable',
      note: 'Sem edição brasileira comercial verificada.',
      review: 'assistant',
    };
    expect(ideologyPageSchema.safeParse(valid).success).toBe(true);

    const missingSource = structuredClone(valid);
    const brokenBlock = missingSource.chapters
      .find((c) => c.id === 'leituras')
      ?.blocks.find((b) => b.type === 'reading-path') as
      Extract<PageBlock, { type: 'reading-path' }> | undefined;
    if (brokenBlock) {
      brokenBlock.works[0].brazilianEdition = {
        status: 'available',
        publisher: 'Boitempo',
        year: '2010',
        sourceLabel: 'Catálogo Boitempo',
      } as never;
    }
    expect(ideologyPageSchema.safeParse(missingSource).success).toBe(false);
  });
});
