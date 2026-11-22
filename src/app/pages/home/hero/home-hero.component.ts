import { Component, computed, inject, input, output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { AtlasRevealDirective } from '@shared/directives/reveal/reveal.directive';
import { AtlasChevronComponent } from '@shared/ui/chevron/chevron.component';
import { AtlasStampComponent } from '@shared/ui/stamp/stamp.component';

import { PosterLoomComponent, type PosterLoomMode } from '../poster-loom/poster-loom.component';

export interface HeroStatsSummary {
  readonly verbetes: number;
  readonly entities: number;
  readonly relations: number;
  readonly sources: number;
  readonly links: number;
  readonly readings: number;
  readonly chapters: number;
}

const SURPRISE_DESTINATIONS = [
  '/leitura/marxismo',
  '/leitura/liberalismo',
  '/leitura/social-democracia',
  '/leitura/anarquismo',
  '/leitura/era-vargas',
  '/leitura/golpe-de-1964',
  '/leitura/trabalhismo',
  '/itinerario/trabalhismo-e-estado-social',
  '/itinerario/comparativo-liberdade',
  '/itinerario/criticas-aos-autoritarismos',
  '/mapa?anoDe=1789&anoAte=1914',
  '/mapa?anoDe=1914&anoAte=1945',
  '/mapa?anoDe=1945&anoAte=1991',
  '/mapa?anoDe=1988&anoAte=2026',
  '/grafos',
] as const;

@Component({
  selector: 'app-home-hero',
  imports: [
    RouterLink,
    AtlasChevronComponent,
    AtlasStampComponent,
    AtlasRevealDirective,
    PosterLoomComponent,
    TranslatePipe,
  ],
  templateUrl: './home-hero.component.html',
  styleUrl: './home-hero.component.scss',
})
export class HomeHeroComponent {
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  readonly stats = input.required<HeroStatsSummary>();
  readonly seed = input.required<number>();
  readonly doorMode = input<PosterLoomMode | null>(null);

  readonly doorModeChange = output<PosterLoomMode | null>();
  readonly recompose = output<void>();

  protected readonly activeDoorLabel = computed(() => {
    switch (this.doorMode()) {
      case 'acervo':
        return this.i18n.t('home.hero.mode.acervo');
      case 'grafo':
        return this.i18n.t('home.hero.mode.grafo');
      case 'mapa':
        return this.i18n.t('home.hero.mode.mapa');
      case 'itinerarios':
        return this.i18n.t('home.hero.mode.itinerarios');
      default:
        return null;
    }
  });

  protected format(value: number): string {
    return new Intl.NumberFormat(this.i18n.locale()).format(value);
  }

  protected surprise(): void {
    const index = Math.floor(Math.random() * SURPRISE_DESTINATIONS.length);
    void this.router.navigateByUrl(SURPRISE_DESTINATIONS[index]);
  }
}
