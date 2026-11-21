import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';
import { TourService } from '@shared/ui/tour/tour.service';

@Component({
  selector: 'app-cookies-page',
  imports: [RouterLink],
  templateUrl: './cookies-page.component.html',
  styleUrl: './cookies-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookiesPageComponent {
  private readonly tour = inject(TourService);
  protected readonly consent = inject(CookieConsentService);
  protected readonly cleared = signal(false);

  protected readonly decisionLabel = computed(() => {
    const decision = this.consent.decision();
    if (decision === 'all')
      return 'Todos os cookies aceitos (inclui histórico de rotas e medição).';
    if (decision === 'essential') {
      return 'Apenas essenciais (rotas vistas ficam só na sessão atual, sem medição).';
    }
    return 'Ainda não escolhido nesta visita.';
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
