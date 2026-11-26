import { DOCUMENT } from '@angular/common';
import {
  Component,
  computed,
  type ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

interface SectionLink {
  readonly path: string;
  readonly labelKey: UiTranslationKey;
  readonly glyph: 'square' | 'half' | 'circle' | 'diamond' | 'ring' | 'page';
}

/** Main destinations, in the same order as the site header. */
const SECTIONS: readonly SectionLink[] = [
  { path: '/', labelKey: 'sectionSwitcher.home', glyph: 'page' },
  { path: '/leituras', labelKey: 'header.nav.readings', glyph: 'square' },
  { path: '/itinerarios', labelKey: 'header.nav.itineraries', glyph: 'half' },
  { path: '/acervo', labelKey: 'header.nav.archive', glyph: 'square' },
  { path: '/grafos', labelKey: 'header.nav.graph', glyph: 'circle' },
  { path: '/mapa', labelKey: 'header.nav.map', glyph: 'diamond' },
];

/**
 * Compact menu for full-window tools (graph, map) that hide the site header: one button
 * opens the main destinations in a native popover anchored directly below the toggle.
 */
@Component({
  selector: 'app-section-switcher',
  imports: [RouterLink, TranslatePipe, AtlasIconComponent],
  templateUrl: './section-switcher.component.html',
  styleUrl: './section-switcher.component.scss',
})
export class AtlasSectionSwitcherComponent {
  private readonly doc = inject(DOCUMENT);
  /** Path of the page that hosts the menu; it is marked as current. */
  readonly current = input.required<string>();
  readonly sections = SECTIONS;
  readonly menuId = computed(() => `section-menu${this.current().replace(/[^a-z]+/g, '-')}`);
  readonly isOpen = signal(false);
  readonly menuPos = signal<{ readonly top: number; readonly left: number | null } | null>(null);

  private readonly toggleBtn = viewChild<ElementRef<HTMLButtonElement>>('toggleBtn');
  private readonly menuEl = viewChild<ElementRef<HTMLElement>>('menuEl');

  positionMenu(): void {
    const btn = this.toggleBtn()?.nativeElement;
    const win = this.doc.defaultView;
    if (!btn || !win) return;
    const rect = btn.getBoundingClientRect();
    const top = Math.round(rect.bottom + 8);
    const left =
      win.innerWidth <= 640
        ? null
        : Math.max(8, Math.min(Math.round(rect.left), win.innerWidth - 240));
    this.menuPos.set({ top, left });
  }

  onToggle(event: Event): void {
    const newState = (event as Event & { readonly newState?: string }).newState;
    const open = newState
      ? newState === 'open'
      : (this.menuEl()?.nativeElement.matches(':popover-open') ?? false);
    this.isOpen.set(open);
    if (!open) {
      this.menuPos.set(null);
      return;
    }
    this.positionMenu();
  }

  closeMenu(): void {
    const menu = this.menuEl()?.nativeElement as
      (HTMLElement & { hidePopover?: () => void }) | undefined;
    menu?.hidePopover?.();
  }
}
