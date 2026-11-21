import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AtlasIconComponent } from '@shared/ui/icon/icon.component';

import { CHANGELOG_RELEASES } from './changelog-data';

@Component({
  selector: 'app-changelog-page',
  imports: [RouterLink, AtlasIconComponent],
  templateUrl: './changelog-page.component.html',
  styleUrl: './changelog-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangelogPageComponent {
  protected readonly releases = CHANGELOG_RELEASES;
  protected readonly latestVersion = CHANGELOG_RELEASES[0]?.version ?? '';
}
