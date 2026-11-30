// Regras do verificador de links (`scripts/check-links.mjs`) sem ler o disco: o CLI injeta os
// documentos já lidos, as âncoras de fonte do release e o acesso aos ativos.
import { join, resolve, sep } from 'node:path';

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

export function extractDocumentInfo(html) {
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

// `sourceAnchors`: âncoras `source-<id>` do release. `/fontes` é paginada, então uma âncora de fonte
// pode morar além da primeira página prerenderizada; ela vale contra o release, não contra o HTML.
export async function checkDocuments({ root, documents, sourceAnchors, isFile, readText }) {
  const errors = [];
  const isReleasedSource = (hash) =>
    hash.startsWith('source-') && sourceAnchors.has(decodeURIComponent(hash));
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
        if (!(await isFile(target))) throw new Error('Destino sem documento HTML');
        if (url.hash) {
          let ids = assetIdsCache.get(target);
          if (!ids) {
            ids = extractDocumentInfo(await readText(target)).ids;
            assetIdsCache.set(target, ids);
          }
          if (!ids.has(decodeURIComponent(url.hash.slice(1))))
            errors.push(`${file}: âncora ${href}`);
        }
      } catch {
        errors.push(`${file}: destino ${href}`);
      }
    }
  }
  return errors;
}
