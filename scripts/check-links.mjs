import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

import { checkDocuments, extractDocumentInfo } from './infra/check-links-lib.mjs';

const root = resolve('dist/atlas/browser');
const CONCURRENCY = 32;
async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? htmlFiles(join(directory, entry.name))
          : entry.name.endsWith('.html')
            ? [join(directory, entry.name)]
            : [],
      ),
    )
  ).flat();
}

const errors = [];
const files = await htmlFiles(root);
if (!files.length)
  throw new Error('Nenhum HTML encontrado; execute npm run build antes da verificação.');

// `/fontes` is paginated, so a source anchor may live beyond the prerendered first page. Validate it
// against the published release instead of the first page's HTML.
async function releasedSourceAnchors() {
  const directory = resolve('generated/content');
  try {
    const manifest = JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'));
    const ids = new Set();
    for (const collection of manifest.collections ?? []) {
      const data = JSON.parse(await readFile(join(directory, collection.file), 'utf8'));
      for (const source of data.sources ?? []) ids.add(`source-${source.id}`);
    }
    return ids;
  } catch {
    return new Set();
  }
}

const sourceAnchors = await releasedSourceAnchors();

const documents = new Map();
for (let offset = 0; offset < files.length; offset += CONCURRENCY) {
  const batch = files.slice(offset, offset + CONCURRENCY);
  const parsed = await Promise.all(
    batch.map(async (file) => [file, extractDocumentInfo(await readFile(file, 'utf8'))]),
  );
  for (const [file, info] of parsed) documents.set(file, info);
}

errors.push(
  ...(await checkDocuments({
    root,
    documents,
    sourceAnchors,
    isFile: async (target) => (await stat(target)).isFile(),
    readText: (target) => readFile(target, 'utf8'),
  })),
);

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log(`Links internos de ${files.length} páginas estáticas verificados.`);
