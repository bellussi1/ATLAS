#!/usr/bin/env node
/**
 * Exports a curated release entry from `src/app/pages/changelog/changelog-data.ts`
 * into the standardized GitHub Release title and Markdown body parsed by
 * `src/app/pages/changelog/github-releases.parser.ts`.
 *
 * Usage:
 *   node scripts/release/export-release-notes.mjs --tag v0.9.0 --field title
 *   node scripts/release/export-release-notes.mjs --tag v0.9.0 --field body
 *   node scripts/release/export-release-notes.mjs --tag v0.9.0 --field json
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const REPO_COMPARE_BASE = 'https://github.com/bellussi1/ATLAS/compare';

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 ? process.argv[idx + 1] : undefined;
}

export function formatReleaseTitle(entry) {
  const title = entry.title?.trim();
  return title ? `${entry.version} — ${title}` : entry.version;
}

export function formatReleaseBody(entry, previousVersion) {
  const lines = [];
  if (entry.summary?.trim()) {
    lines.push(entry.summary.trim());
  }

  for (const section of entry.sections ?? []) {
    if (!section.items?.length) continue;
    lines.push('', `## ${section.title.trim()}`);
    for (const item of section.items) {
      const scopePrefix = item.scope ? `**${item.scope.trim()}:** ` : '';
      const routeSuffix = item.route
        ? ` ([Abrir](${new URL(item.route, 'https://atlas.bellussi.dev').href}))`
        : '';
      lines.push(`- ${scopePrefix}${item.text.trim()}${routeSuffix}`);
    }
  }

  if (previousVersion) {
    lines.push(
      '',
      `**Full Changelog**: ${REPO_COMPARE_BASE}/${previousVersion}...${entry.version}`,
    );
  }

  return `${lines.join('\n')}\n`;
}

export function formatTwitterPost(entry) {
  const version = entry.version.replace(/^v/, '');
  const lines = [`${version} do ATLAS!`, ''];

  for (const section of entry.sections ?? []) {
    if (!section.items?.length) continue;
    lines.push(`${section.title.trim()}:`);
    for (const item of section.items) {
      const label = item.scope ? `${item.scope.trim()}: ` : '';
      lines.push(`- ${label}${item.text.trim()}`);
    }
    lines.push('');
  }

  lines.push('https://atlas.bellussi.dev/');
  return `${lines.join('\n').trim()}\n`;
}

export async function loadChangelogReleases(
  filePath = resolve('src/app/pages/changelog/changelog-data.ts'),
) {
  const source = await readFile(filePath, 'utf8');
  const match = source.match(/export const CHANGELOG_RELEASES[^=]*=\s*(\[[\s\S]*\]);/);
  if (!match) {
    throw new Error(`Não foi possível ler CHANGELOG_RELEASES em ${filePath}`);
  }
  return Function(`"use strict"; return (${match[1]});`)();
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) ===
    resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

if (isMain) {
  const tag = getArg('--tag');
  const field = getArg('--field') ?? 'json';

  if (!tag) {
    console.error(
      'Uso: node scripts/release/export-release-notes.mjs --tag vX.Y.Z [--field title|body|json]',
    );
    process.exit(1);
  }

  const releases = await loadChangelogReleases();
  const index = releases.findIndex((r) => r.version === tag);
  if (index === -1) {
    console.error(`Versão ${tag} não encontrada em src/app/pages/changelog/changelog-data.ts`);
    process.exit(2);
  }

  const entry = releases[index];
  const previousVersion = releases[index + 1]?.version ?? null;
  const title = formatReleaseTitle(entry);
  const body = formatReleaseBody(entry, previousVersion);

  if (field === 'title') {
    process.stdout.write(title);
  } else if (field === 'body') {
    process.stdout.write(body);
  } else if (field === 'twitter') {
    process.stdout.write(formatTwitterPost(entry));
  } else {
    process.stdout.write(JSON.stringify({ tag, title, body, previousVersion }, null, 2));
  }
}
