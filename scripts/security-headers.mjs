import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { normalizeBundleAssetUrls } from './bundle-assets.mjs';

// CSP exceptions kept on purpose: style-src keeps 'unsafe-inline' because the build inlines the
// critical CSS, and script-src lists the sha256 hashes of the inline scripts the prerender emits
// (plus the onload of the async stylesheet). Removing either needs a build change, not a header change.
const root = resolve('dist/atlas/browser');
async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? collect(join(directory, entry.name))
          : entry.name.endsWith('.html')
            ? [join(directory, entry.name)]
            : [],
      ),
    )
  ).flat();
}
const hashes = new Set();
const files = await collect(root);
const BATCH_SIZE = 32;
for (let i = 0; i < files.length; i += BATCH_SIZE) {
  await Promise.all(
    files.slice(i, i + BATCH_SIZE).map(async (file) => {
      const rawHtml = await readFile(file, 'utf8');
      const html = normalizeBundleAssetUrls(rawHtml);
      if (html !== rawHtml) await writeFile(file, html);
      if (html.includes('onload="this.media=\'all\'"')) {
        hashes.add(`'sha256-${createHash('sha256').update("this.media='all'").digest('base64')}'`);
      }
      // Browsers accept `</script >` and `</script foo="bar">`; match those end tags too.
      for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)) {
        if (
          /\bsrc\s*=|type\s*=\s*["']application\/(?:ld\+)?json/i.test(match[1]) ||
          !match[2].trim()
        )
          continue;
        hashes.add(`'sha256-${createHash('sha256').update(match[2]).digest('base64')}'`);
      }
    }),
  );
}
const target = join(root, '_headers');
const template = await readFile(target, 'utf8');
if (!template.includes("script-src 'self'"))
  throw new Error('Diretiva script-src ausente em _headers.');
await writeFile(
  target,
  template.replace(
    "script-src 'self'",
    `script-src 'self' 'unsafe-hashes' ${[...hashes].sort().join(' ')}`,
  ),
);
console.log(`CSP: ${hashes.size} hashes para scripts inline gerados pelo prerender.`);
