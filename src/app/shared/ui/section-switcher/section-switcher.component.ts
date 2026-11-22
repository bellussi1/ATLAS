import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { UiTranslationKey } from '@core/i18n/ui-catalogue';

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
 * opens the main destinations in a native popover, with light dismiss and Escape.
 */
@Component({
  selector: 'app-section-switcher',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './section-switcher.component.html',
  styleUrl: './section-switcher.component.scss',
})
export class AtlasSectionSwitcherComponent {
  /** Path of the page that hosts the menu; it is marked as current. */
  readonly current = input.required<string>();
  readonly sections = SECTIONS;
  readonly menuId = computed(() => `section-menu${this.current().replace(/[^a-z]+/g, '-')}`);
}
