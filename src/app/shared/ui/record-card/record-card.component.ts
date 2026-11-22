import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { ContentMediaPipe } from '@core/content/media/content-media.pipe';
import { placeTypeOf } from '@core/content/models/content-schema';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { AtlasGeometricIllustrationComponent } from '@shared/ui/geometric-illustration/geometric-illustration.component';
import {
  atlasOf,
  illustrationPalette,
  needsIllustration,
} from '@shared/ui/geometric-illustration/illustration';
import {
  AtlasKindIconComponent,
  type IconKind,
  iconKind,
} from '@shared/ui/kind-icon/kind-icon.component';
import { AtlasStampComponent, type StampTone } from '@shared/ui/stamp/stamp.component';

/** Colour families shared with the context sheet, so a card and the sheet it opens match. */
export type RecordTone = 'person' | 'work' | 'concept' | 'event' | 'idea' | 'reading';

const toneByIcon: Record<IconKind, RecordTone> = {
  person: 'person',
  activist: 'person',
  politician: 'person',
  work: 'work',
  thesis: 'work',
  concept: 'concept',
  event: 'event',
  place: 'event',
  ideology: 'idea',
  party: 'idea',
  institution: 'idea',
  polity: 'idea',
  record: 'reading',
};

/** Stamp paper per family; the context sheet keeps the same families. */
const stampByTone: Record<RecordTone, StampTone> = {
  person: 'rosa',
  work: 'ocre',
  concept: 'mata',
  event: 'urucum',
  idea: 'jenipapo',
  reading: 'vermelho',
};

const kindKeys: Record<string, UiTranslationKey> = {
  person: 'recordCard.kind.person',
  work: 'recordCard.kind.work',
  concept: 'recordCard.kind.concept',
  event: 'recordCard.kind.event',
  ideology: 'recordCard.kind.ideology',
  institution: 'recordCard.kind.institution',
  party: 'recordCard.kind.party',
  place: 'recordCard.kind.place',
  government: 'recordCard.kind.government',
  'historical-polity': 'recordCard.kind.historical-polity',
};

/**
 * Uniform record card on a native button or link: kind (glyph and label), title, period and a
 * closing note (relations, classification). With `entityId` it fills itself from the graph
 * (except the picture, which callers pass); explicit inputs override. The licensed picture replaces the glyph corner, and the colour
 * family is the same as the context sheet's. The host stays a native control so opening
 * directives or router links sit on it.
 */
@Component({
  // Attribute selector so the host stays a native button or link.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[appRecordCard], a[appRecordCard]',
  imports: [
    AtlasKindIconComponent,
    AtlasGeometricIllustrationComponent,
    AtlasStampComponent,
    ContentMediaPipe,
  ],
  templateUrl: './record-card.component.html',
  styleUrl: './record-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'record-card',
    '[attr.type]': "isButton ? 'button' : null",
    '[attr.data-tone]': 'shownTone()',
  },
})
export class RecordCardComponent {
  private readonly repository = inject(ContentRepository);
  private readonly i18n = inject(I18nService);
  readonly isButton = inject(ElementRef).nativeElement.tagName === 'BUTTON';
  readonly entityId = input<string | null>(null);
  readonly icon = input<IconKind | null>(null);
  readonly kindLabel = input<string | null>(null);
  readonly title = input<string | null>(null);
  readonly period = input<string | null>(null);
  readonly note = input<string | null>(null);
  readonly picture = input<string | null>(null);
  /** Flags must be shown whole, not cropped as a portrait; default keeps the portrait crop. */
  readonly pictureMode = input<'photo' | 'flag'>('photo');
  /** Colour family; defaults to the family of the glyph. Graph kinds are accepted too. */
  readonly tone = input<string | null>(null);

  /** The graph, or null before content loads; explicit inputs still render the card. */
  private readonly graph = computed(() => {
    if (!this.entityId()) return null;
    try {
      return this.repository.knowledgeGraph;
    } catch {
      return null;
    }
  });
  private readonly entity = computed(() => {
    const id = this.entityId();
    if (!id) return undefined;
    for (const atlas of this.graph()?.atlases ?? []) {
      const entity = atlas.entities.find((e) => e.id === id);
      if (entity) return entity;
    }
    return undefined;
  });
  readonly shownIcon = computed<IconKind>(() => {
    const entity = this.entity();
    return (
      this.icon() ?? iconKind(entity?.kind ?? 'record', entity ? placeTypeOf(entity) : undefined)
    );
  });
  readonly shownKind = computed(() => {
    if (this.kindLabel()) return this.kindLabel();
    const entity = this.entity();
    if (!entity) return this.i18n.t('recordCard.kind.record');
    if (entity.kind === 'place')
      return this.i18n.t(
        entity.placeType === 'country'
          ? 'recordCard.kind.country'
          : entity.placeType === 'regime'
            ? 'recordCard.kind.regime'
            : 'recordCard.kind.place',
      );
    const key = kindKeys[entity.kind];
    return key ? this.i18n.t(key) : this.i18n.t('recordCard.kind.record');
  });
  readonly shownTitle = computed(() => this.title() ?? this.entity()?.title ?? '');
  readonly shownPeriod = computed(() => {
    if (this.period() !== null) return this.period();
    const extent = this.entity()?.temporalExtent;
    if (!extent) return '';
    if (extent.label) return extent.label;
    if (extent.startYear === null) return '';
    return extent.endYear && extent.endYear !== extent.startYear
      ? `${extent.startYear}–${extent.endYear}`
      : `${extent.startYear}`;
  });
  readonly shownNote = computed(() => {
    if (this.note() !== null) return this.note();
    const id = this.entityId();
    if (!id) return '';
    const count = (this.graph()?.atlases ?? [])
      .flatMap((a) => a.relations)
      .filter((r) => r.fromEntityId === id || r.toEntityId === id).length;
    return count ? `${count} ${count === 1 ? 'relação' : 'relações'}` : '';
  });
  /** Pictures are opt-in so a licensed image appears once in the reading. */
  /** Own illustration, only for a graph record that has no licensed picture. */
  readonly illustration = computed(() => {
    const graph = this.graph();
    const id = this.entityId();
    if (!graph || !id || this.picture() || !this.entity()) return null;
    if (!needsIllustration(graph, id)) return null;
    return {
      id,
      kind: this.entity()!.kind,
      palette: illustrationPalette(atlasOf(graph, id)?.id),
    };
  });
  readonly shownPicture = computed(() => this.picture() ?? null);
  readonly shownTone = computed<RecordTone>(() => {
    const tone = this.tone();
    if (tone && tone in toneByIcon) return toneByIcon[tone as IconKind];
    if (tone && ['person', 'work', 'concept', 'event', 'idea', 'reading'].includes(tone))
      return tone as RecordTone;
    if (tone) return toneByIcon[iconKind(tone)];
    return toneByIcon[this.shownIcon()];
  });
  readonly stampTone = computed<StampTone>(() => stampByTone[this.shownTone()]);
}
