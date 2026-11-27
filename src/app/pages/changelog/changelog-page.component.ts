import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/translate.pipe';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';
import { AtlasSealComponent } from '@shared/ui/seal/seal.component';
import { AtlasStampComponent } from '@shared/ui/stamp/stamp.component';

import { CHANGELOG_RELEASES, type ChangelogRelease } from './changelog-data';
import { ChangelogReleasesService } from './changelog-releases.service';

@Component({
  selector: 'app-changelog-page',
  imports: [RouterLink, AtlasIconComponent, AtlasSealComponent, AtlasStampComponent, TranslatePipe],
  templateUrl: './changelog-page.component.html',
  styleUrl: './changelog-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangelogPageComponent {
  private readonly releasesService = inject(ChangelogReleasesService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly releases = signal<readonly ChangelogRelease[]>(CHANGELOG_RELEASES);
  protected readonly latestVersion = computed(() => this.releases()[0]?.version ?? '');
  protected readonly source = signal<'static' | 'github'>('static');
  protected readonly githubReleasesUrl = 'https://github.com/bellussi1/ATLAS/releases';

  constructor() {
    if (this.isBrowser) {
      afterNextRender(() => void this.loadFromGitHub());
    }
  }

  private async loadFromGitHub(): Promise<void> {
    const remote = await this.releasesService.fetchReleases();
    if (remote && remote.length > 0) {
      this.releases.set(this.mergeCuratedRoutes(remote));
      this.source.set('github');
    }
  }

  private mergeCuratedRoutes(remote: readonly ChangelogRelease[]): readonly ChangelogRelease[] {
    const localByVersion = new Map(CHANGELOG_RELEASES.map((r) => [r.version, r]));
    return remote.map((release) => {
      const local = localByVersion.get(release.version);
      if (!local) return release;

      const localRoutes = new Map<string, string>();
      for (const section of local.sections) {
        for (const item of section.items) {
          if (item.route) {
            localRoutes.set(`${section.title}::${item.text}`, item.route);
            if (item.scope) localRoutes.set(`${section.title}::${item.scope}`, item.route);
          }
        }
      }
      if (localRoutes.size === 0) return release;

      return {
        ...release,
        sections: release.sections.map((section) => ({
          ...section,
          items: section.items.map((item) => {
            if (item.route) return item;
            const matched =
              localRoutes.get(`${section.title}::${item.text}`) ??
              (item.scope ? localRoutes.get(`${section.title}::${item.scope}`) : undefined);
            return matched ? { ...item, route: matched } : item;
          }),
        })),
      };
    });
  }
}
