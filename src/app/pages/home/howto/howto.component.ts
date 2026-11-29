import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { AtlasRevealDirective } from '@shared/directives/reveal/reveal.directive';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

interface GuideJump {
  readonly fragment: string;
  readonly labelKey: UiTranslationKey;
  readonly tone: 'vermelho' | 'mata' | 'ocre' | 'rosa';
  readonly glyph: 'square' | 'half' | 'ring' | 'circle';
}

/** Short home band that points to the full guide at /como-usar and its main sections. */
@Component({
  selector: 'app-home-howto',
  imports: [AtlasIconComponent, AtlasRevealDirective, RouterLink, TranslatePipe],
  templateUrl: './howto.component.html',
  styleUrl: './howto.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHowtoComponent {
  readonly jumps: readonly GuideJump[] = [
    { fragment: 'comecar', labelKey: 'howto.jump.start', tone: 'vermelho', glyph: 'square' },
    {
      fragment: 'itinerarios',
      labelKey: 'howto.jump.itineraries',
      tone: 'mata',
      glyph: 'half',
    },
    { fragment: 'acervo', labelKey: 'howto.jump.archive', tone: 'ocre', glyph: 'ring' },
    { fragment: 'revisao', labelKey: 'howto.jump.review', tone: 'rosa', glyph: 'circle' },
  ];
}
