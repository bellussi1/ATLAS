import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';
import { AtlasSealComponent } from '@shared/ui/seal/seal.component';

import { HOWTO_GUIDE } from './howto-guide';

/** Detailed guide to the public site, one numbered section per area, with a side index. */
@Component({
  selector: 'app-howto-page',
  imports: [RouterLink, AtlasGeometricMosaicComponent, AtlasIconComponent, AtlasSealComponent],
  templateUrl: './howto-page.component.html',
  styleUrl: './howto-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HowtoPageComponent {
  private readonly i18n = inject(I18nService);
  readonly guide = computed(() => HOWTO_GUIDE[this.i18n.locale() === 'en' ? 'en' : 'pt-BR']);
}
