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
      this.releases.set(remote);
      this.source.set('github');
    }
  }
}
