import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WORLD_MAP_ERA_PRESETS } from '@core/content/queries/world-map-eras';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { AtlasRevealDirective } from '@shared/directives/reveal/reveal.directive';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

import homeStats from '../../../../../generated/home-stats.json';

interface HowtoPath {
  readonly id: string;
  readonly tone: 'vermelho' | 'jenipapo' | 'ocre' | 'rosa';
  readonly shape: 'square' | 'circle' | 'ring' | 'half';
  readonly verbKey: UiTranslationKey;
  readonly textKey: UiTranslationKey;
  readonly example: string;
  readonly path: string;
  readonly queryParams?: Record<string, string | number | null>;
}

const counts = homeStats.counts;
const era = WORLD_MAP_ERA_PRESETS.find((item) => item.id === 'world-wars');
const leadTitles = homeStats.readings.slice(0, 3).map((item) => item.title);

@Component({
  selector: 'app-home-howto',
  imports: [AtlasIconComponent, AtlasRevealDirective, RouterLink, TranslatePipe],
  templateUrl: './howto.component.html',
  styleUrl: './howto.component.scss',
})
export class HomeHowtoComponent {
  private readonly i18n = inject(I18nService);

  readonly purpose: readonly {
    readonly termKey: UiTranslationKey;
    readonly shape: string;
    readonly textKey: UiTranslationKey;
  }[] = [
    {
      termKey: 'howto.purpose.context.term',
      shape: 'quarter',
      textKey: 'howto.purpose.context.text',
    },
    {
      termKey: 'howto.purpose.relations.term',
      shape: 'circle',
      textKey: 'howto.purpose.relations.text',
    },
    {
      termKey: 'howto.purpose.evidence.term',
      shape: 'square',
      textKey: 'howto.purpose.evidence.text',
    },
  ];

  readonly lead = computed<HowtoPath>(() => ({
    id: 'ler',
    tone: 'vermelho',
    shape: 'square',
    verbKey: 'howto.leadPath.verb',
    textKey: 'howto.leadPath.text',
    example: this.i18n.t('howto.leadPath.example', {
      titles: leadTitles.join(', '),
      extra: counts.readings - leadTitles.length,
      chapters: this.format(counts.chapters),
    }),
    path: '/leituras',
  }));

  readonly others = computed<readonly HowtoPath[]>(() => [
    {
      id: 'seguir',
      tone: 'jenipapo',
      shape: 'circle',
      verbKey: 'howto.other.follow.verb',
      textKey: 'howto.other.follow.text',
      example: this.i18n.t('howto.other.follow.example', {
        links: this.format(counts.links),
        nodes: this.format(counts.nodes),
      }),
      path: '/grafos',
    },
    {
      id: 'situar',
      tone: 'ocre',
      shape: 'ring',
      verbKey: 'howto.other.map.verb',
      textKey: 'howto.other.map.text',
      example: era ? `${era.label}: ${era.note}` : this.i18n.t('howto.other.map.fallbackExample'),
      path: '/mapa',
      queryParams: era ? { anoDe: era.yearFrom, anoAte: era.yearTo } : undefined,
    },
    {
      id: 'percorrer',
      tone: 'rosa',
      shape: 'half',
      verbKey: 'howto.other.itinerary.verb',
      textKey: 'howto.other.itinerary.text',
      example: this.i18n.t('howto.other.itinerary.example'),
      path: '/itinerarios',
    },
  ]);

  readonly archive = computed(() => ({
    verbetes: this.format(counts.verbetes),
    sources: this.format(counts.sources),
  }));

  private format(value: number): string {
    return new Intl.NumberFormat(this.i18n.locale()).format(value);
  }
}
