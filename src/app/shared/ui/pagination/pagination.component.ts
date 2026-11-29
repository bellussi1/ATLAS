import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { AtlasChevronComponent } from '@shared/ui/chevron/chevron.component';

/** Page numbers to show: always the first and last, the current one and its neighbours. */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);
  const result: (number | null)[] = [];
  for (const value of sorted) {
    const previous = result.at(-1);
    if (typeof previous === 'number' && value - previous === 2) result.push(value - 1);
    else if (typeof previous === 'number' && value - previous > 2) result.push(null);
    result.push(value);
  }
  return result;
}

/**
 * Smoothly brings the top of a paged list into view after a page change. `scrollIntoView` gets
 * cancelled while the new cards mount and animate, so this scrolls the window itself, honouring
 * the page's `scroll-padding-top` and the reader's reduced-motion preference.
 */
export function scrollToListTop(element: HTMLElement | null): void {
  const view = element?.ownerDocument.defaultView;
  if (!element || !view) return;
  const padding =
    parseFloat(view.getComputedStyle(element.ownerDocument.documentElement).scrollPaddingTop) || 0;
  const top = element.getBoundingClientRect().top + view.scrollY - padding;
  if (Math.abs(top - view.scrollY) < 2) return;
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  view.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}

/**
 * Pager for lists split into pages. Presentational: the parent owns the page (URL or signal)
 * and decides where focus and scroll go after a change.
 */
@Component({
  selector: 'app-pagination',
  imports: [AtlasChevronComponent, TranslatePipe],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AtlasPaginationComponent {
  private readonly i18n = inject(I18nService);
  readonly page = input.required<number>();
  readonly pageCount = input.required<number>();
  /** Accessible name of the navigation landmark, e.g. "Páginas de leituras". */
  readonly label = input<string | null>(null);
  /** Where this pager sits when a list repeats it above and below; names the two landmarks apart. */
  readonly position = input<'top' | 'bottom' | null>(null);
  readonly pageChange = output<number>();

  readonly effectiveLabel = computed(() => {
    const base = this.label() ?? this.i18n.t('pagination.label');
    const position = this.position();
    return position
      ? `${base} (${this.i18n.t(position === 'top' ? 'pagination.top' : 'pagination.bottom')})`
      : base;
  });
  readonly pages = computed(() => pageWindow(this.page(), this.pageCount()));

  go(target: number): void {
    if (target < 1 || target > this.pageCount() || target === this.page()) return;
    this.pageChange.emit(target);
  }
}
