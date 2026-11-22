import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { readingPath } from '@core/routing/reading-routes';
import { AtlasChevronComponent } from '@shared/ui/chevron/chevron.component';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';

/** Shared "not found" content for unknown routes and for records that do not exist. */
@Component({
  selector: 'app-not-found-message',
  imports: [RouterLink, AtlasChevronComponent, AtlasGeometricMosaicComponent, TranslatePipe],
  templateUrl: './not-found-message.component.html',
  styleUrl: './not-found-message.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundMessageComponent {
  private readonly i18n = inject(I18nService);
  readonly heading = input<string | null>(null);
  readonly message = input<string | null>(null);

  protected readonly effectiveHeading = computed(
    () => this.heading() ?? this.i18n.t('notFound.heading'),
  );
  protected readonly effectiveMessage = computed(
    () => this.message() ?? this.i18n.t('notFound.message'),
  );

  /** The last word of the heading carries the accent colour. */
  protected readonly headingParts = computed(() => {
    const words = this.effectiveHeading().trim().split(' ');
    return { lead: words.slice(0, -1).join(' '), accent: words.at(-1) ?? '' };
  });

  /** Recomposition is always triggered by the person; it never alters layout. */
  protected readonly seed = signal(404);

  protected readonly doors: readonly {
    readonly labelKey: UiTranslationKey;
    readonly hintKey: UiTranslationKey;
    readonly link: string;
    readonly tone: string;
  }[] = [
    {
      labelKey: 'reading.marxismo.title',
      hintKey: 'notFound.door.marxism.hint',
      link: readingPath('marxismo'),
      tone: 'red',
    },
    {
      labelKey: 'reading.liberalismo.title',
      hintKey: 'notFound.door.liberalism.hint',
      link: readingPath('liberalismo'),
      tone: 'teal',
    },
    {
      labelKey: 'header.nav.archive',
      hintKey: 'notFound.door.archive.hint',
      link: '/acervo',
      tone: 'ochre',
    },
    {
      labelKey: 'notFound.door.home.label',
      hintKey: 'notFound.door.home.hint',
      link: '/',
      tone: 'rose',
    },
  ];

  protected recompose(): void {
    this.seed.update((value) => (value * 31 + 7) % 9973);
  }
}
