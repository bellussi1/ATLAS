import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';
import { AtlasSealComponent, type SealTone } from '@shared/ui/seal/seal.component';
import { TourService } from '@shared/ui/tour/tour.service';

@Component({
  selector: 'app-cookies-page',
  imports: [RouterLink, AtlasSealComponent, TranslatePipe],
  templateUrl: './cookies-page.component.html',
  styleUrl: './cookies-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookiesPageComponent {
  private readonly tour = inject(TourService);
  private readonly i18n = inject(I18nService);
  protected readonly consent = inject(CookieConsentService);
  protected readonly cleared = signal(false);

  protected readonly decisionLabel = computed(() => {
    const decision = this.consent.decision();
    if (decision === 'all') return this.i18n.t('cookies.decision.all');
    if (decision === 'essential') return this.i18n.t('cookies.decision.essential');
    return this.i18n.t('cookies.decision.unset');
  });

  protected readonly sealLabel = computed(() => {
    const decision = this.consent.decision();
    if (decision === 'all') return this.i18n.t('cookies.seal.all');
    if (decision === 'essential') return this.i18n.t('cookies.seal.essential');
    return this.i18n.t('cookies.seal.unset');
  });

  protected readonly sealTone = computed<SealTone>(() => {
    const decision = this.consent.decision();
    if (decision === 'all') return 'mata';
    if (decision === 'essential') return 'neutral';
    return 'accent';
  });

  protected acceptAll(): void {
    this.consent.acceptAll();
  }

  protected acceptEssential(): void {
    this.consent.acceptEssential();
  }

  protected resetTours(): void {
    this.tour.resetAll();
    this.cleared.set(true);
  }
}
