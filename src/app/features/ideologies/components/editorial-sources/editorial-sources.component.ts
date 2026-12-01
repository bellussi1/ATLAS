import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import type { EditorialReference } from '@ideologies/models/editorial-reference';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

interface ShownReference extends EditorialReference {
  /** Stable key for the visible record; the same source can keep distinct locators. */
  key: string;
}

let nextSourcesId = 0;

@Component({
  selector: 'app-editorial-sources',
  imports: [AtlasIconComponent, TranslatePipe],
  templateUrl: './editorial-sources.component.html',
  styleUrl: './editorial-sources.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorialSourcesComponent {
  readonly references = input.required<readonly EditorialReference[]>();
  readonly variant = input<'chapter' | 'bibliography' | 'inline'>('chapter');
  readonly newWindow = input(false);
  private readonly i18n = inject(I18nService);
  readonly emptyText = input<string | null>(null);
  readonly effectiveEmptyText = computed(
    () => this.emptyText() ?? this.i18n.t('editorialSources.empty'),
  );
  /** Folds long lists after this many entries (0 shows everything). */
  readonly limit = input(0);
  readonly expanded = signal(false);
  readonly uid = `editorial-sources-${nextSourcesId++}`;
  /**
   * Groups records with the same visible reference. Two entries with different locators or
   * editions stay apart, so evidence is not lost by deduplication.
   */
  readonly unique = computed<ShownReference[]>(() => {
    const seen = new Set<string>();
    const unique: ShownReference[] = [];
    for (const source of this.references()) {
      const key = [source.title, source.url ?? '', source.edition ?? '', source.locator ?? ''].join(
        '\u0000',
      );
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push({ ...source, key });
    }
    return unique;
  });
  readonly shown = computed(() => {
    const limit = this.limit();
    return limit && !this.expanded() ? this.unique().slice(0, limit) : this.unique();
  });
  readonly foldable = computed(() => this.limit() > 0 && this.unique().length > this.limit());
}
