import { Component, computed, inject, input, output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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
  ],
  templateUrl: './home-hero.component.html',
  styleUrl: './home-hero.component.scss',
})
export class HomeHeroComponent {
  private readonly router = inject(Router);
  private readonly formatNumber = new Intl.NumberFormat('pt-BR');

  readonly stats = input.required<HeroStatsSummary>();
  readonly seed = input.required<number>();
  readonly doorMode = input<PosterLoomMode | null>(null);

  readonly doorModeChange = output<PosterLoomMode | null>();
  readonly recompose = output<void>();

  protected readonly activeDoorLabel = computed(() => {
    switch (this.doorMode()) {
      case 'acervo':
        return 'Leituras contínuas';
      case 'grafo':
        return 'Rede de ligações';
      case 'mapa':
        return 'Fronteiras no tempo';
      case 'itinerarios':
        return 'Roteiros por perguntas';
      default:
        return null;
    }
  });

  protected format(value: number): string {
    return this.formatNumber.format(value);
  }

  protected surprise(): void {
    const index = Math.floor(Math.random() * SURPRISE_DESTINATIONS.length);
    void this.router.navigateByUrl(SURPRISE_DESTINATIONS[index]);
  }
}
