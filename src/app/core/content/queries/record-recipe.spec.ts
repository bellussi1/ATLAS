import type { Entity, KnowledgeGraph } from '@core/content/models/content-schema';
import type { ContentRepository } from '@core/content/repositories/content-repository.service';
import { methodologyKnowledgeGraph } from '@testing/content-fixture';

import { entityContext } from './entity-context';
import {
  buildRecordRecipe,
  formatTemporalExtent,
  recipeVariantForKind,
  recordTocDescriptors,
} from './record-recipe';

const repository = { knowledgeGraph: methodologyKnowledgeGraph } as ContentRepository;

function findEntity(id: string): Entity {
  const entity = methodologyKnowledgeGraph.atlases
    .flatMap((atlas) => atlas.entities)
    .find((item) => item.id === id);
  if (!entity) throw new Error(`Missing fixture entity: ${id}`);
  return entity;
}

describe('record-recipe', () => {
  it('formats temporal extents neutrally with en-dash and no spaces', () => {
    expect(formatTemporalExtent(null)).toBeNull();
    expect(
      formatTemporalExtent({
        startYear: 1916,
        endYear: 1992,
        precision: 'year',
        label: '1916–1992',
      }),
    ).toBe('1916–1992');
    expect(
      formatTemporalExtent({ startYear: 1632, endYear: 1704, precision: 'range', label: null }),
    ).toBe('1632–1704');
    expect(
      formatTemporalExtent({ startYear: 1848, endYear: null, precision: 'year', label: null }),
    ).toBe('1848');
    expect(
      formatTemporalExtent({ startYear: 1871, endYear: 1871, precision: 'range', label: null }),
    ).toBe('1871');
    expect(
      formatTemporalExtent({
        startYear: null,
        endYear: null,
        precision: 'unknown',
        label: null,
      }),
    ).toBeNull();
  });

  it('builds the person recipe for Karl Marx with unfiltered photo, timeline, works and influences', () => {
    const entity = findEntity('person-karl-marx');
    const context = entityContext(repository, entity.id);
    const recipe = buildRecordRecipe({
      entity,
      graph: methodologyKnowledgeGraph,
      connections: context.connections,
      hasMedia: Boolean(context.media),
      hasIllustration: false,
      narrativeSections: entity.sections.map((section, index) => ({ index, section })),
      hasRelated: true,
    });

    expect(recipe.variant).toBe('person');
    expect(recipe.heroMedia).toBe('licensed-asset');

    const timeline = recipe.blocks.find((block) => block.kind === 'person-timeline');
    expect(timeline?.kind).toBe('person-timeline');
    if (timeline?.kind === 'person-timeline') {
      const life = timeline.entries.find((entry) => entry.category === 'life');
      expect(life).toMatchObject({
        yearLabel: '1818–1883',
        title: 'Karl Marx',
      });
      // Chronological by design: dated context (e.g. Revolução Industrial) may precede the birth year.
      const years = timeline.entries.map((entry) => entry.sortYear);
      expect(years).toEqual([...years].sort((a, b) => a - b));
      expect(
        timeline.entries.some(
          (entry) => entry.category === 'work' && entry.title.includes('Manifesto'),
        ),
      ).toBe(true);
      // Encyclopedic Wikipedia discovery links (e.g. Anti-Dühring) must not pollute the timeline.
      expect(timeline.entries.some((entry) => entry.path === '/verbete/anti-duhring')).toBe(false);
    }

    const works = recipe.blocks.find((block) => block.kind === 'person-works');
    expect(works?.kind).toBe('person-works');
    if (works?.kind === 'person-works') {
      expect(works.items.some((item) => item.entityId === 'work-capital-volume-i')).toBe(true);
      expect(works.items.some((item) => item.entityId === 'work-communist-manifesto')).toBe(true);
    }

    const influences = recipe.blocks.find((block) => block.kind === 'person-influences');
    expect(influences?.kind).toBe('person-influences');
    if (influences?.kind === 'person-influences') {
      expect(influences.items.some((item) => item.entityId === 'person-friedrich-engels')).toBe(
        true,
      );
      expect(influences.items.some((item) => item.entityId === 'person-adam-smith')).toBe(true);
    }

    const toc = recordTocDescriptors(recipe);
    expect(toc.map((item) => item.id)).toEqual([
      'person-timeline',
      'person-works',
      'person-influences',
      ...entity.sections.map((_, index) => `section-${index}`),
      'claims-title',
      'connections-title',
      'sources-title',
    ]);
  });

  it('builds the work recipe with deduplicated authorship, themes and reception', () => {
    const manifesto = findEntity('work-communist-manifesto');
    const manifestoCtx = entityContext(repository, manifesto.id);
    const manifestoRecipe = buildRecordRecipe({
      entity: manifesto,
      graph: methodologyKnowledgeGraph,
      connections: manifestoCtx.connections,
      hasMedia: false,
      hasIllustration: true,
      narrativeSections: manifesto.sections.map((section, index) => ({ index, section })),
    });

    expect(manifestoRecipe.variant).toBe('work');
    expect(manifestoRecipe.heroMedia).toBe('geometric-illustration');

    const authorship = manifestoRecipe.blocks.find((block) => block.kind === 'work-authorship');
    expect(authorship?.kind).toBe('work-authorship');
    if (authorship?.kind === 'work-authorship') {
      expect(authorship.data.dateLabel).toBe('1848');
      const authorIds = authorship.data.authors.map((author) => author.entityId);
      // Multiple authored/wrote relations to the same person are deduplicated.
      expect(new Set(authorIds).size).toBe(authorIds.length);
      expect(authorIds).toContain('person-karl-marx');
      expect(authorIds).toContain('person-friedrich-engels');
    }

    const reception = manifestoRecipe.blocks.find((block) => block.kind === 'work-reception');
    expect(reception?.kind).toBe('work-reception');
    if (reception?.kind === 'work-reception') {
      expect(reception.items.some((item) => item.entityId === 'person-eduard-bernstein')).toBe(
        true,
      );
    }

    const capital = findEntity('work-capital-volume-i');
    const capitalCtx = entityContext(repository, capital.id);
    const capitalRecipe = buildRecordRecipe({
      entity: capital,
      graph: methodologyKnowledgeGraph,
      connections: capitalCtx.connections,
      hasMedia: false,
      hasIllustration: true,
      narrativeSections: [],
    });
    const themes = capitalRecipe.blocks.find((block) => block.kind === 'work-themes');
    expect(themes?.kind).toBe('work-themes');
    if (themes?.kind === 'work-themes') {
      expect(
        themes.items.some((item) => item.entityId === 'concept-trabalho-socialmente-necessario'),
      ).toBe(true);
    }
  });

  it('builds the event recipe with sequence, places and participants', () => {
    const revolution = findEntity('event-russian-revolution');
    const ctx = entityContext(repository, revolution.id);
    const recipe = buildRecordRecipe({
      entity: revolution,
      graph: methodologyKnowledgeGraph,
      connections: ctx.connections,
      hasMedia: Boolean(ctx.media),
      hasIllustration: !ctx.media,
      narrativeSections: revolution.sections.map((section, index) => ({ index, section })),
    });

    expect(recipe.variant).toBe('event');

    const sequence = recipe.blocks.find((block) => block.kind === 'event-sequence');
    expect(sequence?.kind).toBe('event-sequence');
    if (sequence?.kind === 'event-sequence') {
      expect(sequence.data.periodLabel).toBe('1917');
      expect(
        sequence.data.before.some((item) => item.entityId === 'wiki-topic-revolucao-russa-de-1905'),
      ).toBe(true);
      expect(
        sequence.data.after.some((item) => item.entityId === 'wiki-topic-descolonizacao'),
      ).toBe(true);
    }

    const participants = recipe.blocks.find((block) => block.kind === 'event-participants');
    expect(participants?.kind).toBe('event-participants');
    if (participants?.kind === 'event-participants') {
      expect(participants.items.some((item) => item.entityId === 'person-vladimir-lenin')).toBe(
        true,
      );
    }

    const promulgation = findEntity('event-promulgacao-constituicao-1988');
    const promCtx = entityContext(repository, promulgation.id);
    const promRecipe = buildRecordRecipe({
      entity: promulgation,
      graph: methodologyKnowledgeGraph,
      connections: promCtx.connections,
      hasMedia: false,
      hasIllustration: true,
      narrativeSections: [],
    });
    const places = promRecipe.blocks.find((block) => block.kind === 'event-places');
    expect(places?.kind).toBe('event-places');
    if (places?.kind === 'event-places') {
      expect(places.items.some((item) => item.entityId === 'place-plenario-camara')).toBe(true);
    }
  });

  it('falls back to default recipe for remaining entity kinds and preserves entity-profile for places with profiles', () => {
    for (const kind of [
      'ideology',
      'concept',
      'place',
      'historical-polity',
      'party',
      'institution',
      'government',
      'policy',
      'article',
    ] as const) {
      expect(recipeVariantForKind(kind)).toBe('default');
    }

    const brasil = findEntity('country-brazil');
    const brasilCtx = entityContext(repository, brasil.id);
    const brasilRecipe = buildRecordRecipe({
      entity: brasil,
      graph: methodologyKnowledgeGraph,
      connections: brasilCtx.connections,
      hasMedia: Boolean(brasilCtx.media),
      hasIllustration: false,
      narrativeSections: brasil.sections.map((section, index) => ({ index, section })),
    });
    expect(brasilRecipe.variant).toBe('default');
    expect(brasilRecipe.heroMedia).toBe('licensed-asset');
    expect(brasilRecipe.blocks.map((block) => block.kind)).toEqual([
      'entity-profile',
      'narrative',
      'claims',
      'connections',
    ]);

    const concept = findEntity('concept-trabalho-socialmente-necessario');
    const conceptRecipe = buildRecordRecipe({
      entity: concept,
      graph: methodologyKnowledgeGraph,
      connections: [],
      hasMedia: false,
      hasIllustration: true,
      narrativeSections: [{ index: 0, section: concept.sections[0] }],
      hasRelated: true,
    });
    expect(conceptRecipe.blocks.map((block) => block.kind)).toEqual([
      'narrative',
      'claims',
      'connections',
      'related',
    ]);
  });

  it('produces clean empty structures when a person, work or event has no dates or links', () => {
    const emptyGraph: KnowledgeGraph = {
      id: 'empty-graph',
      version: '1.0.0',
      updatedAt: '2026-11-22',
      atlases: [
        {
          id: 'empty-atlas',
          slug: 'empty-atlas',
          title: 'Empty',
          description: 'Empty',
          version: '1.0.0',
          updatedAt: '2026-11-22',
          entityIds: ['person-anon', 'work-anon', 'event-anon'],
          entities: [
            {
              id: 'person-anon',
              kind: 'person',
              slug: 'anon-person',
              title: 'Pessoa sem datas',
              summary: 'Resumo.',
              aliases: [],
              context: 'Contexto.',
              temporalExtent: null,
              uncertainty: 'unknown',
              revision: 1,
              sections: [{ heading: 'Nota', paragraphs: ['Texto.'] }],
            },
            {
              id: 'work-anon',
              kind: 'work',
              slug: 'anon-work',
              title: 'Obra sem autoria',
              summary: 'Resumo.',
              aliases: [],
              context: 'Contexto.',
              temporalExtent: null,
              uncertainty: 'unknown',
              revision: 1,
              sections: [{ heading: 'Nota', paragraphs: ['Texto.'] }],
            },
            {
              id: 'event-anon',
              kind: 'event',
              slug: 'anon-event',
              title: 'Evento sem registro',
              summary: 'Resumo.',
              aliases: [],
              context: 'Contexto.',
              temporalExtent: null,
              uncertainty: 'unknown',
              revision: 1,
              sections: [{ heading: 'Nota', paragraphs: ['Texto.'] }],
            },
          ],
          sources: [],
          evidences: [],
          citations: [],
          claims: [],
          reviews: [],
          assetLicenses: [],
          relations: [],
          learningPaths: [],
        },
      ],
    };

    const personRecipe = buildRecordRecipe({
      entity: emptyGraph.atlases[0].entities[0],
      graph: emptyGraph,
      connections: [],
      hasMedia: false,
      hasIllustration: false,
      narrativeSections: [],
    });
    expect(personRecipe.heroMedia).toBeNull();
    expect(personRecipe.blocks[0]).toMatchObject({ kind: 'person-timeline', entries: [] });
    expect(personRecipe.blocks[1]).toMatchObject({ kind: 'person-works', items: [] });
    expect(personRecipe.blocks[2]).toMatchObject({ kind: 'person-influences', items: [] });

    const workRecipe = buildRecordRecipe({
      entity: emptyGraph.atlases[0].entities[1],
      graph: emptyGraph,
      connections: [],
      hasMedia: false,
      hasIllustration: false,
      narrativeSections: [],
    });
    expect(workRecipe.blocks[0]).toMatchObject({
      kind: 'work-authorship',
      data: { authors: [], dateLabel: null },
    });
    expect(workRecipe.blocks[1]).toMatchObject({ kind: 'work-themes', items: [] });
    expect(workRecipe.blocks[2]).toMatchObject({ kind: 'work-reception', items: [] });

    const eventRecipe = buildRecordRecipe({
      entity: emptyGraph.atlases[0].entities[2],
      graph: emptyGraph,
      connections: [],
      hasMedia: false,
      hasIllustration: false,
      narrativeSections: [],
    });
    expect(eventRecipe.blocks[0]).toMatchObject({
      kind: 'event-sequence',
      data: { periodLabel: null, before: [], after: [] },
    });
    expect(eventRecipe.blocks[1]).toMatchObject({ kind: 'event-places', items: [] });
    expect(eventRecipe.blocks[2]).toMatchObject({ kind: 'event-participants', items: [] });
  });
});
