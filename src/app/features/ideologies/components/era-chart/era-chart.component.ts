import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type Entity, placeTypeOf } from '@core/content/models/content-schema';
import { type KnowledgeContext } from '@core/content/models/knowledge-context';
import { chronologyItemOf, entityKindLabel } from '@ideologies/utils/chronology-items';
import type { EraTemporalNote } from '@ideologies/utils/chronology-temporal-notes';
import { KnowledgeContextDirective } from '@shared/directives/knowledge-context/knowledge-context.directive';
import { AtlasRevealDirective } from '@shared/directives/reveal/reveal.directive';

export interface EraChartEpoch {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  start: number;
  end: number;
  /** Editorial context; absent on a neutral century cut. */
  context?: KnowledgeContext;
}

interface PlacedLife {
  entity: Entity;
  start: number;
  end: number;
  approx: boolean;
}

interface PlacedRecord {
  entity: Entity;
  year: number;
  approx: boolean;
}

export interface TimelineMilestone extends PlacedRecord {
  note: string;
}

export interface TimelineEpochView {
  epoch: EraChartEpoch;
  kicker: string;
  highlights: TimelineMilestone[];
  extraDated: PlacedRecord[];
  alive: PlacedLife[];
  extraCount: number;
}

const MAX_FALLBACK_HIGHLIGHTS = 4;

/**
 * Sequential vertical editorial timeline: epochs ordered by year with their synthesis,
 * main dated milestones, and optional extra records/lives behind a single disclosure.
 */
@Component({
  selector: 'app-era-chart',
  imports: [KnowledgeContextDirective, AtlasRevealDirective],
  templateUrl: './era-chart.component.html',
  styleUrl: './era-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EraChartComponent {
  readonly epochs = input.required<EraChartEpoch[]>();
  readonly people = input.required<Entity[]>();
  readonly markers = input.required<Entity[]>();
  /** Why a curated marker matters; only these records are highlighted by default. */
  readonly markerNotes = input<ReadonlyMap<string, string>>(new Map());
  /** Dated works and documented participation, read from existing atlas relations. */
  readonly temporalNotes = input<ReadonlyMap<string, EraTemporalNote>>(new Map());
  /** Neutral century cut used when the reading has no editorial periodization. */
  readonly autoPeriods = input(false);

  readonly lives = computed<PlacedLife[]>(() =>
    this.people()
      .flatMap((entity) => {
        const item = chronologyItemOf(entity);
        const extent = entity.temporalExtent;
        return item && extent?.startYear != null && extent.endYear != null
          ? [
              {
                entity,
                start: item.start,
                end: item.end,
                approx: item.approximate,
              },
            ]
          : [];
      })
      .sort((a, b) => a.start - b.start),
  );

  readonly dated = computed<PlacedRecord[]>(() =>
    this.markers()
      .flatMap((entity) => {
        const item = chronologyItemOf(entity);
        return item ? [{ entity, year: item.start, approx: item.approximate }] : [];
      })
      .sort((a, b) => a.year - b.year),
  );

  /** Records left off the scale because a year is missing; said aloud, never guessed. */
  readonly undated = computed(
    () =>
      this.people().length - this.lives().length + (this.markers().length - this.dated().length),
  );

  readonly timeline = computed<TimelineEpochView[]>(() => {
    const notes = this.markerNotes();
    return this.epochs().map((epoch) => {
      const inEpoch = this.inEpochFor(epoch);
      const curated = inEpoch.filter((mark) => notes.has(mark.entity.id));
      const picked = curated.length ? curated : inEpoch.slice(0, MAX_FALLBACK_HIGHLIGHTS);
      const pickedIds = new Set(picked.map((mark) => mark.entity.id));
      const highlights: TimelineMilestone[] = picked.map((mark) => ({
        ...mark,
        note: notes.get(mark.entity.id) ?? '',
      }));
      const extraDated = inEpoch.filter((mark) => !pickedIds.has(mark.entity.id));
      const alive = this.aliveFor(epoch);
      const rawKicker = this.cleanKicker(epoch);
      const kicker = rawKicker.toLowerCase() === epoch.title.trim().toLowerCase() ? '' : rawKicker;
      return {
        epoch,
        kicker,
        highlights,
        extraDated,
        alive,
        extraCount: extraDated.length + alive.length,
      };
    });
  });

  noteFor(entity: Entity): EraTemporalNote | undefined {
    return this.temporalNotes().get(entity.id);
  }

  kindLabel(entity: Entity): string {
    return entityKindLabel(entity.kind, placeTypeOf(entity));
  }

  activityLabel(note: EraTemporalNote): string {
    const activity = note.activity;
    if (!activity) return '';
    const years =
      activity.from === activity.to ? `${activity.from}` : `${activity.from}–${activity.to}`;
    return activity.titles.length === 1
      ? `Obra datada: ${activity.titles[0]} (${years})`
      : `Obras datadas: ${years} (${activity.titles.length})`;
  }

  participationLabel(note: EraTemporalNote): string {
    const events = note.participation;
    if (!events?.length) return '';
    const first = `${events[0]!.title} (${events[0]!.year})`;
    return events.length === 1
      ? `Participação documentada: ${first}`
      : `Participação documentada: ${first} e mais ${events.length - 1}`;
  }

  private cleanKicker(epoch: EraChartEpoch): string {
    return epoch.kicker.replace(/^\d{3,4}(?:[–-]\d{3,4})?\s*·?\s*/, '').trim();
  }

  private aliveFor(epoch: EraChartEpoch): PlacedLife[] {
    const overlap = (life: { start: number; end: number }) =>
      Math.min(life.end, epoch.end) - Math.max(life.start, epoch.start);
    return this.lives()
      .filter((life) => life.start <= epoch.end && life.end >= epoch.start)
      .sort((a, b) => overlap(b) - overlap(a) || a.start - b.start);
  }

  private inEpochFor(epoch: EraChartEpoch): PlacedRecord[] {
    return this.dated().filter((mark) => mark.year >= epoch.start && mark.year <= epoch.end);
  }
}
