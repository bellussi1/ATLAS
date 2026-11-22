import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContentRepository } from '@core/content/repositories/content-repository.service';
import { paletteOf } from '@ideologies/data/ideology-readings';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';
import { resolveOpeningFigures } from '@ideologies/utils/opening-media';
import { readingTrails } from '@ideologies/utils/reading-trails';
import { AtlasGeometricMosaicComponent } from '@shared/ui/geometric-mosaic/geometric-mosaic.component';

/** Opening of a tradition: guiding questions and decorative geometric motifs linked to key records. */
@Component({
  selector: 'app-ideology-poster',
  imports: [RouterLink, AtlasGeometricMosaicComponent],
  templateUrl: './ideology-poster.component.html',
  styleUrl: './ideology-poster.component.scss',
})
export class IdeologyPosterComponent {
  private readonly repository = inject(ContentRepository);
  readonly page = input.required<IdeologyPage>();
  readonly basePath = input.required<string>();

  /** Explicit figures from the page, or the conservative fallback when none were chosen. */
  readonly figures = computed(() =>
    resolveOpeningFigures(this.page(), this.repository.knowledgeGraph),
  );
  readonly palette = computed(() => paletteOf(this.page()));
  readonly trails = computed(() => readingTrails(this.page()));

  protected figureSeed(slug: string, index: number): number {
    let hash = index * 17 + 7;
    for (let i = 0; i < slug.length; i++) {
      hash = (hash * 31 + slug.charCodeAt(i)) % 9973;
    }
    return hash;
  }
}
