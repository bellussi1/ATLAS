import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { paletteOf } from '@ideologies/data/ideology-readings';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';
import { readingTrails } from '@ideologies/utils/reading-trails';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';

/** Opening of a tradition: title, summary, guiding questions and decorative geometry. */
@Component({
  selector: 'app-ideology-poster',
  imports: [RouterLink, AtlasGeometricMosaicComponent],
  templateUrl: './ideology-poster.component.html',
  styleUrl: './ideology-poster.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdeologyPosterComponent {
  readonly page = input.required<IdeologyPage>();
  readonly basePath = input.required<string>();
  readonly palette = computed(() => paletteOf(this.page()));
  readonly trails = computed(() => readingTrails(this.page()));
  protected readonly decorativeFrames = ['square', 'disc', 'arch', 'quarter'] as const;

  protected frameSeed(index: number): number {
    const slug = this.page().slug;
    let hash = index * 17 + 7;
    for (let i = 0; i < slug.length; i++) {
      hash = (hash * 31 + slug.charCodeAt(i)) % 9973;
    }
    return hash;
  }
}
