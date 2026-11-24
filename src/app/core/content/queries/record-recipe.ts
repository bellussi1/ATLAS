import { readerProse, relationReading } from '@core/content/editorial/reader-voice';
import type {
  Entity,
  EntityKind,
  KnowledgeGraph,
  Relation,
  TemporalExtent,
} from '@core/content/models/content-schema';
import type { ContextConnection } from '@core/content/models/knowledge-context';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';

import { classifyRelation, type RelationFamilyId } from './relation-category';

export type RecordRecipeVariant = 'person' | 'work' | 'event' | 'default';

export type RecordHeroMediaMode = 'licensed-asset' | 'geometric-illustration';

export interface RecordLinkedItem {
  readonly id: string;
  readonly entityId: string;
  readonly title: string;
  readonly path: string;
  readonly kind: EntityKind;
  readonly predicate: string;
  readonly summary: string | null;
  readonly yearLabel: string | null;
  readonly startYear: number | null;
  readonly nature: string | null;
}

export type PersonTimelineCategory = 'life' | 'work' | 'event';

export interface RecordTimelineEntry {
  readonly id: string;
  readonly category: PersonTimelineCategory;
  readonly yearLabel: string;
  readonly sortYear: number;
  readonly title: string;
  readonly predicate: string | null;
  readonly path: string | null;
}

export interface RecordAuthorshipData {
  readonly authors: readonly RecordLinkedItem[];
  readonly dateLabel: string | null;
  readonly precision: TemporalExtent['precision'] | null;
}

export interface RecordEventSequenceData {
  readonly periodLabel: string | null;
  readonly before: readonly RecordLinkedItem[];
  readonly after: readonly RecordLinkedItem[];
}

export interface RecordNarrativeSection {
  readonly index: number;
  readonly section: {
    readonly heading: string;
    readonly paragraphs: readonly string[];
  };
}

export type RecordRecipeBlock =
  | {
      readonly id: 'person-timeline';
      readonly kind: 'person-timeline';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly entries: readonly RecordTimelineEntry[];
    }
  | {
      readonly id: 'person-works';
      readonly kind: 'person-works';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly items: readonly RecordLinkedItem[];
    }
  | {
      readonly id: 'person-influences';
      readonly kind: 'person-influences';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly items: readonly RecordLinkedItem[];
    }
  | {
      readonly id: 'work-authorship';
      readonly kind: 'work-authorship';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly data: RecordAuthorshipData;
    }
  | {
      readonly id: 'work-themes';
      readonly kind: 'work-themes';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly items: readonly RecordLinkedItem[];
    }
  | {
      readonly id: 'work-reception';
      readonly kind: 'work-reception';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly items: readonly RecordLinkedItem[];
    }
  | {
      readonly id: 'event-sequence';
      readonly kind: 'event-sequence';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly data: RecordEventSequenceData;
    }
  | {
      readonly id: 'event-places';
      readonly kind: 'event-places';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly items: readonly RecordLinkedItem[];
    }
  | {
      readonly id: 'event-participants';
      readonly kind: 'event-participants';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
      readonly items: readonly RecordLinkedItem[];
    }
  | {
      readonly id: 'entity-profile';
      readonly kind: 'entity-profile';
    }
  | {
      readonly id: 'narrative';
      readonly kind: 'narrative';
      readonly sections: readonly RecordNarrativeSection[];
    }
  | {
      readonly id: 'claims-title';
      readonly kind: 'claims';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
    }
  | {
      readonly id: 'connections-title';
      readonly kind: 'connections';
      readonly headingKey: UiTranslationKey;
      readonly emptyKey: UiTranslationKey;
    }
  | {
      readonly id: 'related-title';
      readonly kind: 'related';
    };

export interface RecordRecipe {
  readonly variant: RecordRecipeVariant;
  readonly heroMedia: RecordHeroMediaMode | null;
  readonly blocks: readonly RecordRecipeBlock[];
}

export interface RecordTocDescriptor {
  readonly id: string;
  readonly labelKey?: UiTranslationKey;
  readonly label?: string;
}

export interface RecordRecipeInput {
  readonly entity: Entity;
  readonly graph: KnowledgeGraph;
  readonly connections: readonly ContextConnection[];
  readonly hasMedia: boolean;
  readonly hasIllustration: boolean;
  readonly narrativeSections: readonly RecordNarrativeSection[];
  readonly hasRelated?: boolean;
}

interface IndexedConnection {
  readonly connection: ContextConnection;
  readonly target: Entity;
  readonly relation: NonNullable<ContextConnection['relation']>;
  readonly rawRelation: Relation | undefined;
  readonly family: RelationFamilyId | null;
  readonly predicate: string;
  readonly nature: string | null;
  readonly rank: number;
  readonly isEncyclopedic: boolean;
  readonly isEditorial: boolean;
}

const AUTHORSHIP_PATTERN =
  /\b(escrit[oa] por|autoria|autor|escreveu|redigiu|publicou|promulgou|fundad[oa] por|tem autoria atribu[ií]da)\b/i;
const PERSON_WORKS_CREATION_PATTERN = /\b(escreveu|redigiu|publicou|autor|fundou)\b/i;
const INFLUENCE_CRITIQUE_PATTERN =
  /\b(influenc|critic|analisa criticamente|reagi|op[oô]s|combateu|rompeu|citou|citad|referid|discord|debateu|refut)\b/i;
const WORK_THEME_PATTERN = /\b(enuncia|apresenta|trata|tema|aborda|conceito)\b/i;
const WORK_RECEPTION_PATTERN =
  /\b(influenc|recep|critic|reagi|recebeu rea[cç][aã]o|analisa criticamente|citou|respondeu|debateu|desdobr|deriv)\b/i;
const EVENT_BEFORE_PATTERN =
  /\b(sucedeu|precedid|anteced|originou-se|derivou de|incorporou princ[ií]pios|foi influenciado por|causado por)\b/i;
const EVENT_AFTER_PATTERN =
  /\b(originou|promulgou|desencadeou|gerou|resultou|desenvolveu-se em|desdobr|contribuiu para|influenciou|registra a aprova[cç][aã]o|foi sucedido por|recebeu rea[cç][aã]o)\b/i;
const EVENT_PARTICIPANT_PATTERN =
  /\b(particip|presidiu|liderou|membro|lutou|comandou|assinou|negociou|apoiou|organizou|convocou|promoveu|protagoniz)\b/i;

/** Formats a TemporalExtent using neutral typographical rules (en-dash without spaces). */
export function formatTemporalExtent(extent: TemporalExtent | null | undefined): string | null {
  if (!extent) return null;
  if (extent.label) return extent.label;
  if (extent.startYear !== null && extent.endYear !== null) {
    return extent.startYear === extent.endYear
      ? String(extent.startYear)
      : `${extent.startYear}–${extent.endYear}`;
  }
  if (extent.startYear !== null) return String(extent.startYear);
  if (extent.endYear !== null) return String(extent.endYear);
  return null;
}

export function recipeVariantForKind(kind: EntityKind): RecordRecipeVariant {
  if (kind === 'person' || kind === 'work' || kind === 'event') return kind;
  return 'default';
}

function resolveHeroMedia(
  _entity: Entity,
  hasMedia: boolean,
  hasIllustration: boolean,
): RecordHeroMediaMode | null {
  if (hasMedia) return 'licensed-asset';
  return hasIllustration ? 'geometric-illustration' : null;
}

function relationRank(type: string): number {
  if (type === 'encyclopedic-link') return 1;
  if (type === 'editorial-link') return 2;
  return 3;
}

function buildIndexedConnections(
  connections: readonly ContextConnection[],
  graph: KnowledgeGraph,
): IndexedConnection[] {
  const entitiesById = new Map(
    graph.atlases.flatMap((atlas) => atlas.entities).map((item) => [item.id, item]),
  );
  const relationsById = new Map(
    graph.atlases.flatMap((atlas) => atlas.relations).map((item) => [item.id, item]),
  );

  const indexed: IndexedConnection[] = [];
  for (const connection of connections) {
    if (!connection.relation) continue;
    const target = entitiesById.get(connection.entityId);
    if (!target) continue;
    const rawRelation = connection.id ? relationsById.get(connection.id) : undefined;
    const reading = relationReading(connection.relation);
    const family = classifyRelation({
      id: connection.id ?? '',
      type: connection.relation.type,
      label: connection.relation.label,
      provenance: connection.relation.provenance,
    });
    indexed.push({
      connection,
      target,
      relation: connection.relation,
      rawRelation,
      family: family?.family ?? null,
      predicate: reading.predicate,
      nature: reading.nature,
      rank: relationRank(connection.relation.type),
      isEncyclopedic: connection.relation.type === 'encyclopedic-link',
      isEditorial: connection.relation.type === 'editorial-link',
    });
  }
  return indexed;
}

function toLinkedItem(
  item: IndexedConnection,
  fallbackYear?: TemporalExtent | null,
): RecordLinkedItem {
  const extent = item.target.temporalExtent ?? item.rawRelation?.temporalExtent ?? fallbackYear;
  return {
    id: item.connection.id ?? item.target.id,
    entityId: item.target.id,
    title: item.target.title,
    path: `/verbete/${item.target.slug}`,
    kind: item.target.kind,
    predicate: item.predicate,
    summary: readerProse(item.target.summary) ?? null,
    yearLabel: formatTemporalExtent(extent),
    startYear: extent?.startYear ?? extent?.endYear ?? null,
    nature: item.nature,
  };
}

function dedupeIndexed(
  items: readonly IndexedConnection[],
  score?: (item: IndexedConnection) => number,
): IndexedConnection[] {
  const chosen = new Map<string, { item: IndexedConnection; weight: number }>();
  for (const item of items) {
    const weight = item.rank * 10 + (score ? score(item) : 0);
    const existing = chosen.get(item.target.id);
    if (!existing || weight > existing.weight) {
      chosen.set(item.target.id, { item, weight });
    }
  }
  return [...chosen.values()].map((entry) => entry.item);
}

function buildPersonTimeline(
  entity: Entity,
  indexed: readonly IndexedConnection[],
): readonly RecordTimelineEntry[] {
  const entries: RecordTimelineEntry[] = [];
  const lifeLabel = formatTemporalExtent(entity.temporalExtent);
  if (lifeLabel) {
    const start = entity.temporalExtent?.startYear ?? entity.temporalExtent?.endYear;
    entries.push({
      id: `life-${entity.id}`,
      category: 'life',
      yearLabel: lifeLabel,
      sortYear: start ?? Number.MAX_SAFE_INTEGER,
      title: entity.title,
      predicate: null,
      path: null,
    });
  }

  const datedLinked = dedupeIndexed(
    indexed.filter(
      (item) =>
        !item.isEncyclopedic && (item.target.kind === 'work' || item.target.kind === 'event'),
    ),
  );

  for (const item of datedLinked) {
    const extent = item.target.temporalExtent ?? item.rawRelation?.temporalExtent;
    const yearLabel = formatTemporalExtent(extent);
    if (!yearLabel) continue;
    const sortYear = extent?.startYear ?? extent?.endYear ?? Number.MAX_SAFE_INTEGER;
    entries.push({
      id: item.connection.id ?? item.target.id,
      category: item.target.kind === 'work' ? 'work' : 'event',
      yearLabel,
      sortYear,
      title: item.target.title,
      predicate: item.predicate,
      path: `/verbete/${item.target.slug}`,
    });
  }

  const categoryOrder: Record<PersonTimelineCategory, number> = {
    life: 0,
    event: 1,
    work: 2,
  };
  return entries.sort(
    (a, b) =>
      a.sortYear - b.sortYear ||
      categoryOrder[a.category] - categoryOrder[b.category] ||
      a.title.localeCompare(b.title, 'pt-BR'),
  );
}

function buildPersonWorks(indexed: readonly IndexedConnection[]): readonly RecordLinkedItem[] {
  const workConnections = dedupeIndexed(
    indexed.filter((item) => !item.isEncyclopedic && item.target.kind === 'work'),
    (item) => {
      if (
        item.relation.type === 'wrote' ||
        item.relation.type === 'authored' ||
        item.family === 'creation' ||
        PERSON_WORKS_CREATION_PATTERN.test(item.predicate)
      ) {
        return 5;
      }
      return 0;
    },
  );

  return workConnections
    .map((item) => ({
      item,
      isAuthored:
        item.relation.type === 'wrote' ||
        item.relation.type === 'authored' ||
        item.family === 'creation' ||
        PERSON_WORKS_CREATION_PATTERN.test(item.predicate),
    }))
    .sort((a, b) => {
      if (a.isAuthored !== b.isAuthored) return a.isAuthored ? -1 : 1;
      const yearA = a.item.target.temporalExtent?.startYear ?? Number.MAX_SAFE_INTEGER;
      const yearB = b.item.target.temporalExtent?.startYear ?? Number.MAX_SAFE_INTEGER;
      return yearA - yearB || a.item.target.title.localeCompare(b.item.target.title, 'pt-BR');
    })
    .map(({ item }) => toLinkedItem(item));
}

function buildPersonInfluences(indexed: readonly IndexedConnection[]): readonly RecordLinkedItem[] {
  const matches = indexed.filter((item) => {
    if (item.isEncyclopedic || item.isEditorial) return false;
    if (
      item.relation.type === 'influence' ||
      item.relation.type === 'influenced' ||
      item.relation.type === 'influenced_by' ||
      item.relation.type === 'reacted_against' ||
      item.relation.type === 'causal-claim' ||
      item.relation.type === 'event_influenced_ideology'
    ) {
      return true;
    }
    if (item.family === 'influenced' || item.family === 'rupture') return true;
    return INFLUENCE_CRITIQUE_PATTERN.test(item.predicate);
  });

  return dedupeIndexed(matches)
    .sort((a, b) => a.target.title.localeCompare(b.target.title, 'pt-BR'))
    .map((item) => toLinkedItem(item));
}

function buildWorkAuthorship(
  entity: Entity,
  indexed: readonly IndexedConnection[],
): RecordAuthorshipData {
  const authorItems = dedupeIndexed(
    indexed.filter((item) => {
      if (item.isEncyclopedic) return false;
      return (
        item.relation.type === 'wrote' ||
        item.relation.type === 'authored' ||
        item.family === 'creation' ||
        AUTHORSHIP_PATTERN.test(item.predicate)
      );
    }),
    (item) => (item.relation.type === 'wrote' || item.relation.type === 'authored' ? 5 : 0),
  )
    .sort((a, b) => a.target.title.localeCompare(b.target.title, 'pt-BR'))
    .map((item) => toLinkedItem(item));

  return {
    authors: authorItems,
    dateLabel: formatTemporalExtent(entity.temporalExtent),
    precision: entity.temporalExtent?.precision ?? null,
  };
}

function buildWorkThemes(indexed: readonly IndexedConnection[]): readonly RecordLinkedItem[] {
  const matches = dedupeIndexed(
    indexed.filter((item) => {
      if (item.isEncyclopedic) return false;
      if (item.target.kind === 'concept' || item.target.kind === 'ideology') return true;
      return item.target.kind !== 'person' && WORK_THEME_PATTERN.test(item.predicate);
    }),
  );
  return matches
    .sort((a, b) => a.target.title.localeCompare(b.target.title, 'pt-BR'))
    .map((item) => toLinkedItem(item));
}

function buildWorkReception(indexed: readonly IndexedConnection[]): readonly RecordLinkedItem[] {
  const matches = dedupeIndexed(
    indexed.filter((item) => {
      if (item.isEncyclopedic || item.isEditorial) return false;
      if (/\bfoi tema\b/i.test(item.predicate)) return false;
      if (
        item.relation.type === 'influence' ||
        item.relation.type === 'influenced' ||
        item.relation.type === 'influenced_by' ||
        item.relation.type === 'reacted_against' ||
        item.relation.type === 'causal-claim' ||
        item.relation.type === 'developed_into'
      ) {
        return true;
      }
      if (
        item.family === 'influenced' ||
        item.family === 'rupture' ||
        item.family === 'continuity'
      ) {
        return true;
      }
      return WORK_RECEPTION_PATTERN.test(item.predicate);
    }),
  );
  return matches
    .sort((a, b) => a.target.title.localeCompare(b.target.title, 'pt-BR'))
    .map((item) => toLinkedItem(item));
}

function buildEventSequence(
  entity: Entity,
  indexed: readonly IndexedConnection[],
): RecordEventSequenceData {
  const eventStart = entity.temporalExtent?.startYear ?? null;
  const beforeMatches: IndexedConnection[] = [];
  const afterMatches: IndexedConnection[] = [];

  for (const item of indexed) {
    if (item.isEncyclopedic || item.isEditorial) continue;
    const isBeforeByPredicate = EVENT_BEFORE_PATTERN.test(item.predicate);
    const isAfterByPredicate = !isBeforeByPredicate && EVENT_AFTER_PATTERN.test(item.predicate);

    if (isBeforeByPredicate) {
      beforeMatches.push(item);
      continue;
    }
    if (
      isAfterByPredicate ||
      (item.relation.direction === 'outgoing' &&
        (item.relation.type === 'developed_into' ||
          item.relation.type === 'event_influenced_ideology' ||
          item.relation.type === 'causal-claim'))
    ) {
      afterMatches.push(item);
      continue;
    }
    const targetStart = item.target.temporalExtent?.startYear ?? null;
    if (item.target.kind === 'event' && eventStart !== null && targetStart !== null) {
      if (targetStart < eventStart) beforeMatches.push(item);
      else if (targetStart > eventStart) afterMatches.push(item);
    }
  }

  const sortChronologically = (list: readonly IndexedConnection[]) =>
    dedupeIndexed(list)
      .map((item) => toLinkedItem(item))
      .sort(
        (a, b) =>
          (a.startYear ?? Number.MAX_SAFE_INTEGER) - (b.startYear ?? Number.MAX_SAFE_INTEGER) ||
          a.title.localeCompare(b.title, 'pt-BR'),
      );

  return {
    periodLabel: formatTemporalExtent(entity.temporalExtent),
    before: sortChronologically(beforeMatches),
    after: sortChronologically(afterMatches),
  };
}

function buildEventPlaces(indexed: readonly IndexedConnection[]): readonly RecordLinkedItem[] {
  return dedupeIndexed(
    indexed.filter((item) => !item.isEncyclopedic && item.target.kind === 'place'),
    (item) =>
      item.family === 'location' || /\b(ocorreu em|sediou)\b/i.test(item.predicate) ? 5 : 0,
  )
    .sort((a, b) => a.target.title.localeCompare(b.target.title, 'pt-BR'))
    .map((item) => toLinkedItem(item));
}

function buildEventParticipants(
  indexed: readonly IndexedConnection[],
): readonly RecordLinkedItem[] {
  const matches = indexed.filter((item) => {
    if (item.isEncyclopedic) return false;
    if (item.relation.type === 'participated_in' || item.family === 'participation') return true;
    if (EVENT_PARTICIPANT_PATTERN.test(item.predicate)) return true;
    const isActorKind =
      item.target.kind === 'person' ||
      item.target.kind === 'party' ||
      item.target.kind === 'institution' ||
      item.target.kind === 'government';
    return (
      isActorKind &&
      item.relation.type === 'documented-association' &&
      !EVENT_BEFORE_PATTERN.test(item.predicate) &&
      !EVENT_AFTER_PATTERN.test(item.predicate)
    );
  });

  return dedupeIndexed(matches, (item) =>
    item.relation.type === 'participated_in' || item.family === 'participation' ? 5 : 0,
  )
    .sort((a, b) => a.target.title.localeCompare(b.target.title, 'pt-BR'))
    .map((item) => toLinkedItem(item));
}

function sharedTailBlocks(input: RecordRecipeInput): RecordRecipeBlock[] {
  const blocks: RecordRecipeBlock[] = [];
  if (input.narrativeSections.length > 0) {
    blocks.push({
      id: 'narrative',
      kind: 'narrative',
      sections: input.narrativeSections,
    });
  }
  blocks.push({
    id: 'claims-title',
    kind: 'claims',
    headingKey: 'record.claims.heading',
    emptyKey: 'record.claims.empty',
  });
  blocks.push({
    id: 'connections-title',
    kind: 'connections',
    headingKey: 'record.connections.heading',
    emptyKey: 'record.connections.empty',
  });
  if (input.hasRelated) {
    blocks.push({ id: 'related-title', kind: 'related' });
  }
  return blocks;
}

/**
 * Builds the declarative reading recipe for a `/verbete/:slug` record according to entity kind.
 * Pure query layer: no Angular or DOM dependencies.
 */
export function buildRecordRecipe(input: RecordRecipeInput): RecordRecipe {
  const { entity, graph, connections, hasMedia, hasIllustration } = input;
  const variant = recipeVariantForKind(entity.kind);
  const heroMedia = resolveHeroMedia(entity, hasMedia, hasIllustration);
  const indexed = buildIndexedConnections(connections, graph);

  const specificBlocks: RecordRecipeBlock[] = [];
  if (variant === 'person') {
    specificBlocks.push(
      {
        id: 'person-timeline',
        kind: 'person-timeline',
        headingKey: 'record.recipe.person.timeline.heading',
        emptyKey: 'record.recipe.person.timeline.empty',
        entries: buildPersonTimeline(entity, indexed),
      },
      {
        id: 'person-works',
        kind: 'person-works',
        headingKey: 'record.recipe.person.works.heading',
        emptyKey: 'record.recipe.person.works.empty',
        items: buildPersonWorks(indexed),
      },
      {
        id: 'person-influences',
        kind: 'person-influences',
        headingKey: 'record.recipe.person.influences.heading',
        emptyKey: 'record.recipe.person.influences.empty',
        items: buildPersonInfluences(indexed),
      },
    );
  } else if (variant === 'work') {
    specificBlocks.push(
      {
        id: 'work-authorship',
        kind: 'work-authorship',
        headingKey: 'record.recipe.work.authorship.heading',
        emptyKey: 'record.recipe.work.authorship.empty',
        data: buildWorkAuthorship(entity, indexed),
      },
      {
        id: 'work-themes',
        kind: 'work-themes',
        headingKey: 'record.recipe.work.themes.heading',
        emptyKey: 'record.recipe.work.themes.empty',
        items: buildWorkThemes(indexed),
      },
      {
        id: 'work-reception',
        kind: 'work-reception',
        headingKey: 'record.recipe.work.reception.heading',
        emptyKey: 'record.recipe.work.reception.empty',
        items: buildWorkReception(indexed),
      },
    );
  } else if (variant === 'event') {
    specificBlocks.push(
      {
        id: 'event-sequence',
        kind: 'event-sequence',
        headingKey: 'record.recipe.event.sequence.heading',
        emptyKey: 'record.recipe.event.sequence.empty',
        data: buildEventSequence(entity, indexed),
      },
      {
        id: 'event-places',
        kind: 'event-places',
        headingKey: 'record.recipe.event.places.heading',
        emptyKey: 'record.recipe.event.places.empty',
        items: buildEventPlaces(indexed),
      },
      {
        id: 'event-participants',
        kind: 'event-participants',
        headingKey: 'record.recipe.event.participants.heading',
        emptyKey: 'record.recipe.event.participants.empty',
        items: buildEventParticipants(indexed),
      },
    );
  } else if (entity.kind === 'place' && (entity.countryProfile || entity.regimeProfile)) {
    specificBlocks.push({
      id: 'entity-profile',
      kind: 'entity-profile',
    });
  }

  return {
    variant,
    heroMedia,
    blocks: [...specificBlocks, ...sharedTailBlocks(input)],
  };
}

/** Derives dynamic table-of-contents descriptors from a compiled record recipe. */
export function recordTocDescriptors(recipe: RecordRecipe): readonly RecordTocDescriptor[] {
  const descriptors: RecordTocDescriptor[] = [];
  for (const block of recipe.blocks) {
    switch (block.kind) {
      case 'person-timeline':
      case 'person-works':
      case 'person-influences':
      case 'work-authorship':
      case 'work-themes':
      case 'work-reception':
      case 'event-sequence':
      case 'event-places':
      case 'event-participants':
      case 'claims':
      case 'connections':
        descriptors.push({ id: block.id, labelKey: block.headingKey });
        break;
      case 'narrative':
        for (const item of block.sections) {
          descriptors.push({ id: `section-${item.index}`, label: item.section.heading });
        }
        break;
      case 'entity-profile':
      case 'related':
        break;
    }
  }
  descriptors.push({ id: 'sources-title', labelKey: 'record.sources.heading' });
  return descriptors;
}
