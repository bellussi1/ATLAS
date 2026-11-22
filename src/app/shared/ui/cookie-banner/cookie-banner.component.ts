import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';

@Component({
  selector: 'app-cookie-banner',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './cookie-banner.component.html',
  styleUrl: './cookie-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookieBannerComponent {
  protected readonly consent = inject(CookieConsentService);

  protected acceptAll(): void {
    this.consent.acceptAll();
  }

  protected acceptEssential(): void {
    this.consent.acceptEssential();
  }
}
