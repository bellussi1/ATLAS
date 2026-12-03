import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { type AtlasIconName, iconGlyphs } from './icon-glyphs';

export type { AtlasIconName } from './icon-glyphs';

const lucideClassOverrides: Partial<Record<AtlasIconName, string>> = {
  close: 'lucide-x',
  expand: 'lucide-maximize-2',
  external: 'lucide-arrow-up-right',
  help: 'lucide-circle-question-mark lucide-help-circle lucide-circle-help',
  history: 'lucide-rotate-ccw-clock lucide-history',
};

/**
 * Lucide icon at text size with the ATLAS stroke. Decorative by default (aria-hidden).
 * Pass `label` only when the icon stands alone without visible text.
 */
@Component({
  selector: 'app-icon',
  templateUrl: './icon.component.html',
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      vertical-align: -0.125em;
    }

    svg {
      display: block;
      inline-size: 1em;
      block-size: 1em;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AtlasIconComponent {
  readonly name = input.required<AtlasIconName>();
  /** Accessible name for an icon that stands alone; omitted, the icon is hidden from assistive tech. */
  readonly label = input<string | null>(null);
  readonly size = input<string | number>('1em');
  protected readonly glyph = computed(() => iconGlyphs[this.name()]);
  protected readonly svgClass = computed(
    () => `lucide ${lucideClassOverrides[this.name()] ?? `lucide-${this.name()}`}`,
  );
}
