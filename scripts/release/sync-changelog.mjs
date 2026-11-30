#!/usr/bin/env node
/**
 * Updates `src/app/pages/changelog/changelog-data.ts` from Git version tags (`v*`) while
 * preserving curated reader-facing release notes (`curated: true`). Internal/chore scopes are
 * filtered out when drafting entries for new tags.
 */
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

import prettier from 'prettier';

import { buildReleases, compareSemverDesc } from './changelog-sync.mjs';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
}

const outPath = resolve('src/app/pages/changelog/changelog-data.ts');
let existingByVersion = new Map();
try {
  const existingSource = await readFile(outPath, 'utf8');
  const match = existingSource.match(/export const CHANGELOG_RELEASES[^=]*=\s*(\[[\s\S]*\]);/);
  if (match) {
    const parsed = Function(`"use strict"; return (${match[1]});`)();
    existingByVersion = new Map(parsed.map((entry) => [entry.version, entry]));
  }
} catch {
  // First run or unparseable file falls back to Git history.
}

const rawTags = git('tag', '-l', 'v*', '--format=%(refname:short)|%(creatordate:short)');
const tags = rawTags
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => {
    const [tag, date] = line.split('|');
    return { tag, date };
  })
  .filter((entry) => /^v\d+\.\d+\.\d+/.test(entry.tag))
  .sort(compareSemverDesc);

const releases = buildReleases({
  tags,
  existingByVersion,
  logFor: (range) => git('log', '--no-merges', '--format=%s', range),
});

const content = `// Generated/updated by scripts/release/sync-changelog.mjs (curated entries preserved).
export interface ChangelogItem {
  readonly scope: string | null;
  readonly text: string;
  readonly route?: string;
}

export interface ChangelogSection {
  readonly title: string;
  readonly items: readonly ChangelogItem[];
}

export interface ChangelogRelease {
  readonly version: string;
  readonly date: string;
  readonly isoDate: string;
  readonly title: string;
  readonly summary: string;
  readonly curated?: boolean;
  readonly githubUrl?: string;
  readonly sections: readonly ChangelogSection[];
}

export const CHANGELOG_RELEASES: readonly ChangelogRelease[] = ${JSON.stringify(releases, null, 2)};
`;

const prettierConfig = (await prettier.resolveConfig(outPath)) ?? {};
const formatted = await prettier.format(content, {
  ...prettierConfig,
  filepath: outPath,
});
await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, formatted, 'utf8');
console.log(`Changelog sincronizado: ${releases.length} releases em ${outPath}`);
