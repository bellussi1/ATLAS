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

const CATEGORY_MAP = new Map([
  ['feat', 'Novidades'],
  ['content', 'Conteúdo'],
  ['conteudo', 'Conteúdo'],
  ['perf', 'Desempenho e correções'],
  ['fix', 'Desempenho e correções'],
]);

const CATEGORY_ORDER = ['Novidades', 'Conteúdo', 'Desempenho e correções'];

const IGNORED_SCOPES = new Set([
  'ci',
  'build',
  'cache',
  'infra',
  'release',
  'rag',
  'media',
  'git',
  'test',
  'e2e',
  'lint',
  'chore',
  'docs',
  'referencias',
]);

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
}

function parseSemver(tag) {
  const match = tag.match(/^v(\d+)\.(\d+)\.(\d+)/);
  if (!match) return [0, 0, 0];
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function compareSemverDesc(a, b) {
  const pa = parseSemver(a.tag);
  const pb = parseSemver(b.tag);
  for (let i = 0; i < 3; i++) {
    if (pb[i] !== pa[i]) return pb[i] - pa[i];
  }
  return 0;
}

function formatDateBr(isoDate) {
  const [y, m, d] = isoDate.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

function capitalize(text) {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function parseCommitSubject(subject) {
  if (/^(Merge|Revert|fixup!)/i.test(subject)) return null;
  const match = subject.match(/^([a-z]+)(?:\(([^)]+)\))?!?:\s*(.+)$/);
  if (!match) return null;
  const [, type, rawScope, description] = match;
  const scope = rawScope?.trim().toLowerCase() ?? null;
  if (scope && IGNORED_SCOPES.has(scope)) return null;
  const category = CATEGORY_MAP.get(type);
  if (!category) return null;
  return {
    category,
    scope: scope ? capitalize(scope) : null,
    text: `${capitalize(description.trim())}.`,
  };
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

const releases = [];
for (let i = 0; i < tags.length; i++) {
  const current = tags[i];
  const existing = existingByVersion.get(current.tag);
  if (existing?.curated) {
    releases.push(existing);
    continue;
  }

  const previous = tags[i + 1];
  const range = previous ? `${previous.tag}..${current.tag}` : current.tag;
  const logRaw = git('log', '--no-merges', '--format=%s', range);
  const grouped = new Map(CATEGORY_ORDER.map((c) => [c, []]));
  const seenTexts = new Set();

  for (const subject of logRaw.split(/\r?\n/).filter(Boolean)) {
    const parsed = parseCommitSubject(subject);
    if (!parsed) continue;
    const dedupeKey = `${parsed.category}:${parsed.text.toLowerCase()}`;
    if (seenTexts.has(dedupeKey)) continue;
    seenTexts.add(dedupeKey);
    grouped.get(parsed.category).push({
      scope: parsed.scope,
      text: parsed.text,
    });
  }

  const sections = CATEGORY_ORDER.map((title) => ({
    title,
    items: grouped.get(title),
  })).filter((section) => section.items.length > 0);

  releases.push({
    version: current.tag,
    date: formatDateBr(current.date),
    isoDate: current.date,
    title: existing?.title ?? `Versão ${current.tag}`,
    summary: existing?.summary ?? 'Atualizações publicadas nesta versão do ATLAS.',
    sections,
  });
}

const taggedVersions = new Set(tags.map((entry) => entry.tag));
for (const [version, existing] of existingByVersion.entries()) {
  if (existing?.curated && !taggedVersions.has(version)) {
    releases.push(existing);
  }
}
releases.sort((a, b) => compareSemverDesc({ tag: a.version }, { tag: b.version }));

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
