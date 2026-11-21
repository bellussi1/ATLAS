import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookieConsentService } from '@core/privacy/cookie-consent.service';
import { AtlasSealComponent, type SealTone } from '@shared/ui/seal/seal.component';
import { TourService } from '@shared/ui/tour/tour.service';

@Component({
  selector: 'app-cookies-page',
  imports: [RouterLink, AtlasSealComponent],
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

  protected readonly sealLabel = computed(() => {
    const decision = this.consent.decision();
    if (decision === 'all') return 'Consentimento · todos os cookies';
    if (decision === 'essential') return 'Consentimento · apenas essenciais';
    return 'Consentimento · escolha pendente';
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
