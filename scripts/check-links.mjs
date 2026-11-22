import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';

const root = resolve('dist/atlas/browser');
const CONCURRENCY = 32;
const HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
};

function decodeHtmlAttr(value) {
  return value.replace(
    /&(amp|lt|gt|quot|apos|#39);/g,
    (_, entity) => HTML_ENTITIES[entity] ?? `&${entity};`,
  );
}

function readAttr(tag, name) {
  const match = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  if (!match) return null;
  return decodeHtmlAttr(match[1] ?? match[2] ?? match[3] ?? '');
}

function extractDocumentInfo(html) {
  const links = [];
  const ids = new Set();
  const len = html.length;
  let i = 0;

  while (i < len) {
    const start = html.indexOf('<', i);
    if (start === -1) break;

    if (html.startsWith('<!--', start)) {
      const end = html.indexOf('-->', start + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }

    const end = html.indexOf('>', start + 1);
    if (end === -1) break;

    const tag = html.slice(start, end + 1);
    const lower = tag.slice(1, 10).toLowerCase();

    if (lower.startsWith('script') && (lower.length === 6 || /[\s>]/.test(lower[6]))) {
      const close = html.toLowerCase().indexOf('</script', end + 1);
      i = close === -1 ? len : html.indexOf('>', close + 8) + 1 || len;
      continue;
    }

    if (lower.startsWith('style') && (lower.length === 5 || /[\s>]/.test(lower[5]))) {
      const close = html.toLowerCase().indexOf('</style', end + 1);
      i = close === -1 ? len : html.indexOf('>', close + 7) + 1 || len;
      continue;
    }

    if (!tag.startsWith('</') && !tag.startsWith('<!')) {
      if (tag.includes('id=') || tag.includes('ID=')) {
        const id = readAttr(tag, 'id');
        if (id) ids.add(id);
      }
      if ((tag[1] === 'a' || tag[1] === 'A') && /[\s>]/.test(tag[2] ?? '')) {
        const href = readAttr(tag, 'href');
        if (href !== null) links.push(href);
      }
    }

    i = end + 1;
  }

  return { links, ids };
}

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
const isReleasedSource = (hash) =>
  hash.startsWith('source-') && sourceAnchors.has(decodeURIComponent(hash));

const documents = new Map();
for (let offset = 0; offset < files.length; offset += CONCURRENCY) {
  const batch = files.slice(offset, offset + CONCURRENCY);
  const parsed = await Promise.all(
    batch.map(async (file) => [file, extractDocumentInfo(await readFile(file, 'utf8'))]),
  );
  for (const [file, info] of parsed) documents.set(file, info);
}

const assetIdsCache = new Map();
for (const [file, document] of documents) {
  for (const href of document.links) {
    if (!href) continue;
    let url;
    try {
      url = new URL(
        href,
        `https://atlas.invalid/${file
          .slice(root.length + 1)
          .replaceAll('\\', '/')
          .replace(/index\.html$/, '')}`,
      );
    } catch {
      errors.push(`${file}: URL inválida ${href}`);
      continue;
    }
    if (url.origin !== 'https://atlas.invalid') continue;
    const target = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (target !== root && !target.startsWith(root + sep)) {
      errors.push(`${file}: ${href}`);
      continue;
    }
    const destination = documents.get(target) ?? documents.get(join(target, 'index.html'));
    if (destination) {
      const anchor = url.hash ? decodeURIComponent(url.hash.slice(1)) : '';
      const paginatedSource =
        (url.pathname === '/fontes' || url.pathname === '/acervo/fontes') &&
        url.hash &&
        isReleasedSource(url.hash.slice(1));
      if (anchor && !destination.ids.has(anchor) && !paginatedSource)
        errors.push(`${file}: âncora ${href}`);
      continue;
    }
    try {
      if (!(await stat(target)).isFile()) throw new Error('Destino sem documento HTML');
      if (url.hash) {
        let ids = assetIdsCache.get(target);
        if (!ids) {
          ids = extractDocumentInfo(await readFile(target, 'utf8')).ids;
          assetIdsCache.set(target, ids);
        }
        if (!ids.has(decodeURIComponent(url.hash.slice(1)))) errors.push(`${file}: âncora ${href}`);
      }
    } catch {
      errors.push(`${file}: destino ${href}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log(`Links internos de ${files.length} páginas estáticas verificados.`);
