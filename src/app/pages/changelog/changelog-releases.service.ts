import { Injectable } from '@angular/core';

import type { ChangelogRelease } from './changelog-data';
import { type GitHubReleaseDto, parseGitHubReleases } from './github-releases.parser';

const GITHUB_RELEASES_ENDPOINT =
  'https://api.github.com/repos/bellussi1/ATLAS/releases?per_page=30';
const CACHE_KEY = 'atlas.github.releases.v1';
const CACHE_TTL_MS = 5 * 60 * 1000;

interface CachedReleases {
  readonly savedAt: number;
  readonly releases: readonly ChangelogRelease[];
}

@Injectable({ providedIn: 'root' })
export class ChangelogReleasesService {
  async fetchReleases(): Promise<readonly ChangelogRelease[] | null> {
    const cached = this.readCache();
    if (cached) return cached;

    if (typeof fetch !== 'function') return null;

    try {
      const response = await fetch(GITHUB_RELEASES_ENDPOINT, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!response.ok) return null;

      const payload = (await response.json()) as unknown;
      if (!Array.isArray(payload)) return null;

      const parsed = parseGitHubReleases(payload as readonly GitHubReleaseDto[]);
      if (parsed.length === 0) return null;

      this.writeCache(parsed);
      return parsed;
    } catch {
      return null;
    }
  }

  private readCache(): readonly ChangelogRelease[] | null {
    try {
      const storage = typeof sessionStorage !== 'undefined' ? sessionStorage : null;
      const raw = storage?.getItem(CACHE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw) as CachedReleases;
      if (!Array.isArray(parsed.releases) || typeof parsed.savedAt !== 'number') return null;
      if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
      return parsed.releases;
    } catch {
      return null;
    }
  }

  private writeCache(releases: readonly ChangelogRelease[]): void {
    try {
      const storage = typeof sessionStorage !== 'undefined' ? sessionStorage : null;
      storage?.setItem(
        CACHE_KEY,
        JSON.stringify({ savedAt: Date.now(), releases } satisfies CachedReleases),
      );
    } catch {
      // Ignore storage quota or private-mode restrictions.
    }
  }
}
