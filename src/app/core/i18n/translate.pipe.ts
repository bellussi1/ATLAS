import { inject, Pipe, type PipeTransform } from '@angular/core';

import { I18nService } from './i18n.service';
import type { UiTranslationKey } from './ui-catalogue';

@Pipe({
  name: 't',
  pure: false,
})
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(key: UiTranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}
