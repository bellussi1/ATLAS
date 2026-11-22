import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type {
  Atlas,
  Citation,
  Claim,
  Evidence,
  Review,
  Source,
} from '@core/content/models/content-schema';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';

const statusKeys: Record<string, UiTranslationKey> = {
  draft: 'claim.status.draft',
  pending: 'claim.status.pending',
  verified: 'claim.status.verified',
  contested: 'claim.status.contested',
  'needs-update': 'claim.status.needs-update',
};

const classificationKeys: Record<string, UiTranslationKey> = {
  'documented-fact': 'claim.classification.documented-fact',
  'attributed-thesis': 'claim.classification.attributed-thesis',
  interpretation: 'claim.classification.interpretation',
  hypothesis: 'claim.classification.hypothesis',
  inference: 'claim.classification.inference',
  'contested-claim': 'claim.classification.contested-claim',
  unverified: 'claim.classification.unverified',
};

const relationKeys: Record<Citation['relation'], UiTranslationKey> = {
  supports: 'claim.relation.supports',
  contests: 'claim.relation.contests',
  contextualizes: 'claim.relation.contextualizes',
};

@Component({
  selector: 'app-claim-references',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './claim-references.component.html',
  styleUrl: './claim-references.component.scss',
})
export class AtlasClaimReferencesComponent {
  private readonly i18n = inject(I18nService);
  readonly claim = input.required<Claim>();
  readonly atlas = input.required<Atlas>();

  citations(): Citation[] {
    return this.atlas().citations.filter((item) => this.claim().citationIds.includes(item.id));
  }
  evidence(citation: Citation): Evidence | undefined {
    return this.atlas().evidences.find((item) => item.id === citation.evidenceId);
  }
  source(evidence: Evidence): Source | undefined {
    return this.atlas().sources.find((item) => item.id === evidence.sourceId);
  }
  review(): Review | undefined {
    return this.atlas().reviews.find((item) => item.claimId === this.claim().id);
  }
  formatDate(value: string | null | undefined): string {
    return value
      ? new Intl.DateTimeFormat(this.i18n.locale(), { timeZone: 'UTC' }).format(
          new Date(`${value}T00:00:00Z`),
        )
      : '';
  }
  statusLabel(status: string): string {
    const key = statusKeys[status];
    return key ? this.i18n.t(key) : status;
  }
  classificationLabel(claim: Claim): string {
    const key = classificationKeys[claim.classification];
    return key ? this.i18n.t(key) : claim.classification;
  }
  relationLabel(citation: Citation): string {
    return this.i18n.t(relationKeys[citation.relation]);
  }
}
