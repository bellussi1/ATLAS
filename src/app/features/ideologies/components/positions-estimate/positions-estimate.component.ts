import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import type { PositionClaim } from '@ideologies/models/ideology-page.schema';
import { positionAxes, type PositionAxisId } from '@ideologies/models/position-axes';
import {
  axisDescription,
  type AxisEstimate,
  axisInterpretation,
  axisShortInterpretation,
  confidenceSummary,
  estimateAxis,
  statusLabel,
} from '@ideologies/utils/positions';
import { KnowledgeContextDirective } from '@shared/directives/knowledge-context/knowledge-context.directive';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

/** A source as the position row needs it: title to read, link and edition to verify. */
export interface PositionSource {
  id: string;
  title: string;
  url?: string | null;
  edition?: string | null;
}

interface ClaimView {
  id: string;
  statement: string;
  classification: string;
  confidence: string;
  value: string;
  sources: PositionSource[];
}

export interface SpectrumEntry {
  id: string;
  title: string;
  axis: AxisEstimate;
  statusLabel: string;
  shortInterpretation: string;
  interpretation: string;
  confidence: string;
  description: string;
  claims: ClaimView[];
}

export interface AxisComparison {
  id: PositionAxisId;
  label: string;
  short: string;
  low: string;
  high: string;
  entries: SpectrumEntry[];
  missing: string[];
  spread: number;
}

function positionScore(axis: AxisEstimate): number {
  return axis.value ?? ((axis.low ?? 0) + (axis.high ?? 0)) / 2;
}

function format(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

/**
 * Axis-first comparative spectrum of estimated positions: lets the reader compare thinkers
 * and currents side-by-side on one analytic scale at a time, with sources behind a hairline
 * disclosure and unsourced axes reported explicitly without neutral placeholders.
 */
@Component({
  selector: 'app-positions-estimate',
  imports: [AtlasIconComponent, KnowledgeContextDirective],
  templateUrl: './positions-estimate.component.html',
  styleUrl: './positions-estimate.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PositionsEstimateComponent {
  readonly entities = input.required<readonly { id: string; title: string }[]>();
  readonly claims = input.required<readonly PositionClaim[]>();
  /** Source records used by the claims, shown as links next to each statement. */
  readonly sources = input<readonly PositionSource[]>([]);

  readonly selectedAxisId = signal<PositionAxisId | null>(null);

  readonly axes = computed<AxisComparison[]>(() => {
    const sourceById = new Map(this.sources().map((source) => [source.id, source]));
    const allClaims = this.claims();
    const entities = this.entities();
    const out: AxisComparison[] = [];

    for (const config of positionAxes) {
      const entries: SpectrumEntry[] = [];
      const missing: string[] = [];

      for (const entity of entities) {
        const axis = estimateAxis(allClaims, entity.id, config.id);
        if (axis.status === 'insuficiente') {
          missing.push(entity.title);
          continue;
        }
        const own = allClaims.filter(
          (claim) => claim.entityId === entity.id && claim.axisId === config.id,
        );
        entries.push({
          id: entity.id,
          title: entity.title,
          axis,
          statusLabel: statusLabel(axis),
          shortInterpretation: axisShortInterpretation(axis),
          interpretation: axisInterpretation(axis),
          confidence: confidenceSummary(own),
          description: axisDescription(entity.title, axis),
          claims: own.map((claim) => ({
            id: claim.id,
            statement: claim.statement,
            classification: claim.classification,
            confidence: claim.confidence,
            value: format(claim.value),
            sources: claim.sourceIds.map(
              (id) => sourceById.get(id) ?? { id, title: id, url: null, edition: null },
            ),
          })),
        });
      }

      if (!entries.length) continue;

      entries.sort((a, b) => positionScore(a.axis) - positionScore(b.axis));
      const spread =
        entries.length > 1
          ? positionScore(entries[entries.length - 1].axis) - positionScore(entries[0].axis)
          : 0;

      out.push({
        id: config.id,
        label: config.label,
        short: config.short,
        low: config.low,
        high: config.high,
        entries,
        missing,
        spread,
      });
    }

    return out;
  });

  readonly activeAxis = computed<AxisComparison | null>(() => {
    const available = this.axes();
    if (!available.length) return null;
    const chosen = this.selectedAxisId();
    if (chosen) {
      const match = available.find((axis) => axis.id === chosen);
      if (match) return match;
    }
    const claimCount = (axis: AxisComparison) =>
      axis.entries.reduce((sum, entry) => sum + entry.claims.length, 0);
    return (
      [...available].sort(
        (a, b) =>
          b.entries.length - a.entries.length ||
          b.spread - a.spread ||
          claimCount(b) - claimCount(a),
      )[0] ?? available[0]
    );
  });

  selectAxis(axisId: PositionAxisId): void {
    this.selectedAxisId.set(axisId);
  }

  /** Percentage along the track, from the first pole (left) to the second (right). */
  pct(value: number | null): number {
    return value === null ? 0 : ((value + 1) / 2) * 100;
  }
}
