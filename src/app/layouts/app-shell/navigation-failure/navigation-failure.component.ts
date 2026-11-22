import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';

export type NavigationFailureKind = 'chunk' | 'route';

/**
 * Recovery surface for a navigation that did not complete. It sits above the preserved page,
 * names the kind of destination that failed and offers one retry, one way back and one way out.
 */
@Component({
  selector: 'app-navigation-failure',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './navigation-failure.component.html',
  styleUrl: './navigation-failure.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavigationFailureComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly i18n = inject(I18nService);

  /** URL the router tried to open. */
  readonly path = input.required<string>();
  /** A chunk/network failure is retryable; a route failure is not necessarily. */
  readonly kind = input<NavigationFailureKind>('route');
  /** Page that stayed on screen, when there was one. */
  readonly previousTitle = input<string | null>(null);
  readonly retrying = input(false);

  readonly retry = output<void>();
  readonly dismiss = output<void>();

  readonly title = computed(() => {
    const path = this.path();
    if (/^\/leitura\//.test(path)) return this.i18n.t('failure.title.reading');
    if (/^\/verbete\//.test(path)) return this.i18n.t('failure.title.entry');
    if (/^\/grafos?\b/.test(path)) return this.i18n.t('failure.title.graph');
    if (/^\/acervo\b/.test(path)) return this.i18n.t('failure.title.archive');
    return this.i18n.t('failure.title.page');
  });

  readonly lead = computed(() =>
    this.kind() === 'chunk' ? this.i18n.t('failure.lead.chunk') : this.i18n.t('failure.lead.route'),
  );

  readonly pathLabel = computed(() => {
    try {
      return decodeURI(this.path());
    } catch {
      return this.path();
    }
  });

  /** Reading failures go back to the reading index; other failures go to the archive search. */
  readonly recoveryPath = computed(() => (/^\/leitura\//.test(this.path()) ? '/' : '/acervo'));
  readonly recoveryFragment = computed(() =>
    /^\/leitura\//.test(this.path()) ? 'leituras' : undefined,
  );
  readonly recoveryLabel = computed(() =>
    /^\/leitura\//.test(this.path())
      ? this.i18n.t('failure.recovery.readings')
      : this.i18n.t('failure.recovery.archive'),
  );

  constructor() {
    // The alert is the new context; move focus to its heading without stealing the scroll.
    afterNextRender(() =>
      this.host.nativeElement.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }),
    );
  }
}
