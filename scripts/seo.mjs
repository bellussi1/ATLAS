import './content/register-source-modules.mjs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

import { normalizeBundleAssetUrls } from './bundle-assets.mjs';
import { readSourceGraph } from './content/source-graph.mjs';

export { normalizeBundleAssetUrls };

const { isUnlistedReading, readingRegistry } =
  await import('../src/app/core/content/editorial/public-readings.ts');
const { entityMedia } = await import('../src/app/core/content/media/asset-license.ts');
const { readingRootNodeId } = await import('../src/app/core/content/queries/cross-links.ts');
const { explorerCatalogues } =
  await import('../src/app/core/content/queries/explorer-catalogues.ts');

// Pós-build: canonical absoluto por página, Open Graph/Twitter Cards, JSON-LD (SEO/GEO/AEO),
// noindex em prévias, sitemap.xml com lastmod, robots.txt, llms.txt e llms-full.txt.
// O endereço público é o mesmo de `src/app/core/routing/site-url.ts`;
// ATLAS_SITE_URL só é necessária para publicar em outro domínio.
const DEFAULT_SITE_URL = 'https://atlas.bellussi.dev';
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const CATALOGUE_BY_PATH = new Map(explorerCatalogues.map((cat) => [cat.path, cat]));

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

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

const HTML_ENTITIES = {
  quot: '"',
  amp: '&',
  lt: '<',
  gt: '>',
};

function decodeAttr(value) {
  return String(value).replace(/&(quot|amp|lt|gt);/g, (_, entity) => HTML_ENTITIES[entity]);
}

function stripJsonLdScripts(html) {
  let next = html;
  let prev;
  do {
    prev = next;
    next = next.replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script\b[^>]*>\s*/gi,
      '',
    );
  } while (next !== prev);
  return next;
}

function extractTitle(html) {
  const match = html.match(/<title>([^<]*)<\/title>/i);
  return match ? decodeAttr(match[1]).trim() : 'ATLAS';
}

function extractDescription(html) {
  const match =
    html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) ??
    html.match(/<meta\s+content="([^"]*)"\s+name="description"/i);
  return match ? decodeAttr(match[1]).trim() : '';
}

function cataloguePathForEntity(entity) {
  switch (entity.kind) {
    case 'person':
      return 'pessoas';
    case 'ideology':
      return 'ideologias';
    case 'concept':
      return 'conceitos';
    case 'work':
      return 'obras';
    case 'event':
      return 'acontecimentos';
    case 'institution':
      return 'instituicoes';
    case 'party':
      return 'partidos';
    case 'historical-polity':
      return 'estados';
    case 'place':
      if (entity.placeType === 'country') return 'paises';
      if (entity.placeType === 'regime') return 'regimes';
      if (entity.placeCategory === 'city') return 'cidades';
      if (entity.placeCategory === 'state') return 'estados';
      if (entity.placeCategory === 'site') return 'locais';
      return 'lugares';
    default:
      return 'entidades';
  }
}

function schemaTypeForEntity(entity) {
  switch (entity.kind) {
    case 'person':
      return 'Person';
    case 'work':
      return 'CreativeWork';
    case 'event':
      return 'Event';
    case 'institution':
    case 'party':
      return 'Organization';
    case 'ideology':
    case 'concept':
      return 'DefinedTerm';
    case 'historical-polity':
      return 'Place';
    case 'place':
      return entity.placeType === 'country' ? 'Country' : 'Place';
    default:
      return 'Thing';
  }
}

function breadcrumbList(site, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${site}${item.url}`,
    })),
  };
}

function organizationNode(site, fallbackImage) {
  return {
    '@type': 'Organization',
    '@id': `${site}/#organization`,
    name: 'ATLAS',
    url: `${site}/`,
    logo: {
      '@type': 'ImageObject',
      url: fallbackImage,
    },
  };
}

function buildJsonLd({
  site,
  route,
  cleanRoute,
  url,
  title,
  description,
  imageUrl,
  fallbackImage,
  readingBySlug,
  entityBySlug,
  itineraryBySlug,
}) {
  const org = organizationNode(site, fallbackImage);

  if (route === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${site}/#website`,
          name: 'ATLAS',
          alternateName: 'ATLAS — Enciclopédia de história, política, economia e sociedade',
          url: `${site}/`,
          description,
          inLanguage: 'pt-BR',
          publisher: { '@id': `${site}/#organization` },
          potentialAction: {
            '@type': 'SearchAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${site}/acervo/?q={search_term_string}`,
            },
            'query-input': 'required name=search_term_string',
          },
        },
        org,
      ],
    };
  }

  if (cleanRoute.startsWith('/leitura/')) {
    const slug = cleanRoute.slice('/leitura/'.length);
    const reading = readingBySlug.get(slug);
    const headline = reading?.title ?? title.replace(/\s+—\s+ATLAS$/, '');
    const graph = [
      {
        '@type': 'Article',
        headline,
        description: description || reading?.summary || headline,
        url,
        inLanguage: 'pt-BR',
        image: imageUrl,
        ...(reading?.updatedAt ? { dateModified: reading.updatedAt } : {}),
        publisher: org,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      },
      breadcrumbList(site, [
        { name: 'Início', url: '/' },
        { name: 'Leituras', url: '/leituras/' },
        { name: headline, url },
      ]),
    ];

    if (reading?.faqs?.length) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: reading.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }

  if (cleanRoute.startsWith('/verbete/')) {
    const slug = cleanRoute.slice('/verbete/'.length);
    const entity = entityBySlug.get(slug);
    const headline = entity?.title ?? title.replace(/\s+—\s+ATLAS$/, '');
    const catPath = entity ? cataloguePathForEntity(entity) : 'entidades';
    const catMeta = CATALOGUE_BY_PATH.get(catPath);
    const sameAs = [];
    if (entity?.externalIds?.wikidata) {
      sameAs.push(`https://www.wikidata.org/wiki/${entity.externalIds.wikidata}`);
    }
    if (entity?.discoveryMetadata?.wikipediaUrl) {
      sameAs.push(entity.discoveryMetadata.wikipediaUrl);
    }

    const mainEntity = entity
      ? {
          '@type': schemaTypeForEntity(entity),
          name: entity.title,
          description: entity.summary,
          ...(entity.aliases?.length ? { alternateName: entity.aliases } : {}),
          ...(sameAs.length ? { sameAs } : {}),
        }
      : undefined;

    const fetchedAt = entity?.discoveryMetadata?.fetchedAt;
    const dateModified = fetchedAt && ISO_DATE_RE.test(fetchedAt) ? fetchedAt : undefined;

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline,
          description: description || entity?.summary || headline,
          url,
          inLanguage: 'pt-BR',
          image: imageUrl,
          ...(dateModified ? { dateModified } : {}),
          publisher: org,
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          ...(mainEntity ? { mainEntity } : {}),
        },
        breadcrumbList(site, [
          { name: 'Início', url: '/' },
          { name: 'Acervo', url: '/acervo/' },
          ...(catMeta ? [{ name: catMeta.title, url: `/acervo/${catMeta.path}/` }] : []),
          { name: headline, url },
        ]),
      ],
    };
  }

  if (cleanRoute.startsWith('/itinerario/')) {
    const slug = cleanRoute.slice('/itinerario/'.length);
    const itinerary = itineraryBySlug.get(slug);
    const name = itinerary?.title ?? title.replace(/\s+—\s+ATLAS$/, '');
    const graph = [
      {
        '@type': 'LearningResource',
        name,
        description: description || itinerary?.summary || itinerary?.question || name,
        url,
        inLanguage: 'pt-BR',
        educationalUse: 'Estudo guiado',
        publisher: org,
      },
      breadcrumbList(site, [
        { name: 'Início', url: '/' },
        { name: 'Itinerários', url: '/itinerarios/' },
        { name: name, url },
      ]),
    ];

    if (itinerary?.stops?.length) {
      graph.push({
        '@type': 'ItemList',
        name: `Paradas de ${name}`,
        numberOfItems: itinerary.stops.length,
        itemListElement: itinerary.stops.map((stop, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: stop.title,
          description: stop.reason || stop.question || undefined,
        })),
      });
    }

    return { '@context': 'https://schema.org', '@graph': graph };
  }

  const isCollection =
    cleanRoute === '/leituras' ||
    cleanRoute === '/itinerarios' ||
    cleanRoute === '/acervo' ||
    cleanRoute.startsWith('/acervo/');
  const pageName = title.replace(/\s+—\s+ATLAS$/, '');
  const crumbs = [{ name: 'Início', url: '/' }];
  if (cleanRoute.startsWith('/acervo/')) {
    crumbs.push({ name: 'Acervo', url: '/acervo/' });
  }
  crumbs.push({ name: pageName, url });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': isCollection ? 'CollectionPage' : 'WebPage',
        name: title,
        description,
        url,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${site}/#website` },
        publisher: org,
      },
      breadcrumbList(site, crumbs),
    ],
  };
}

function buildLlmsTxt({ site, readings, itineraries }) {
  const listedReadings = readings.filter((r) => !isUnlistedReading(r.slug));
  const lines = [
    '# ATLAS',
    '',
    '> Enciclopédia gratuita sobre história, política, economia e sociedade, com perspectiva mundial e brasileira. Pessoas, obras, conceitos, regimes e acontecimentos formam uma rede navegável, com fontes identificáveis e distinção explícita entre fato documentado, interpretação, hipótese e controvérsia.',
    '',
    'Cada afirmação indica a origem e o grau de evidência. Ao citar o ATLAS, indique a URL canônica da página e a fonte original apontada nela.',
    `Versão expandida para ingestão completa: ${site}/llms-full.txt`,
    '',
    '## Navegação principal',
    '',
    `- [Início](${site}/): apresentação, buscas e portas de entrada.`,
    `- [Leituras contínuas](${site}/leituras/): ensaios em 12 capítulos com cronologia, conceitos, divergências, caso brasileiro e fontes.`,
    `- [Itinerários](${site}/itinerarios/): percursos comentados passo a passo por perguntas históricas e conceituais.`,
    `- [Acervo](${site}/acervo/): busca universal com filtros por tipo e assunto.`,
    `- [Grafo do acervo](${site}/grafos/): rede interativa de entidades e relações documentadas.`,
    `- [Mapa-múndi histórico](${site}/mapa/): países, impérios, regimes e acontecimentos no tempo.`,
    '',
    '## Leituras contínuas',
    '',
    ...listedReadings.map((r) => `- [${r.title}](${site}/leitura/${r.slug}/): ${r.summary}`),
    '',
    '## Itinerários',
    '',
    ...itineraries.map((it) => `- [${it.title}](${site}/itinerario/${it.slug}/): ${it.question}`),
    '',
    '## Catálogos do acervo',
    '',
    ...explorerCatalogues
      .filter((cat) => cat.path !== 'acervo')
      .map((cat) => `- [${cat.title}](${site}/acervo/${cat.path}/): ${cat.description}`),
    `- [Verbetes individuais](${site}/verbete/): páginas permanentes por entidade (/verbete/<slug>/).`,
    '',
  ];
  return lines.join('\n');
}

function buildLlmsFullTxt({ site, readings, itineraries, entityBySlug }) {
  const listedReadings = readings.filter((r) => !isUnlistedReading(r.slug));
  const lines = [
    '# ATLAS — Guia completo para modelos e rastreadores',
    '',
    `Origem canônica: ${site}/`,
    'Idioma principal: pt-BR',
    'Escopo: história, política, economia e sociedade, com perspectiva mundial e brasileira.',
    'Metodologia: distinção explícita entre fato documentado, interpretação, hipótese e controvérsia; fontes identificadas junto ao texto.',
    '',
    '## Leituras contínuas (12 capítulos cada)',
    '',
  ];

  for (const reading of listedReadings) {
    lines.push(`### ${reading.title}`);
    lines.push(`URL: ${site}/leitura/${reading.slug}/`);
    if (reading.updatedAt) lines.push(`Atualizado em: ${reading.updatedAt}`);
    lines.push(`Resumo: ${reading.summary}`);
    if (reading.chapters?.length) {
      lines.push(`Capítulos: ${reading.chapters.map((c) => c.title).join(' · ')}`);
    }
    if (reading.faqs?.length) {
      lines.push('Perguntas de revisão:');
      for (const faq of reading.faqs) {
        lines.push(`- **${faq.question}** ${faq.answer}`);
      }
    }
    lines.push('');
  }

  lines.push('## Itinerários guiados', '');
  for (const it of itineraries) {
    lines.push(`### ${it.title}`);
    lines.push(`URL: ${site}/itinerario/${it.slug}/`);
    lines.push(`Pergunta central: ${it.question}`);
    if (it.summary) lines.push(`Resumo: ${it.summary}`);
    if (it.stops?.length) {
      lines.push('Paradas:');
      it.stops.forEach((stop, index) => {
        lines.push(`${index + 1}. ${stop.title} — ${stop.question || stop.reason || ''}`);
      });
    }
    lines.push('');
  }

  lines.push('## Catálogos do acervo', '');
  for (const cat of explorerCatalogues) {
    const path = cat.path === 'acervo' ? '/acervo/' : `/acervo/${cat.path}/`;
    lines.push(`- [${cat.title}](${site}${path}): ${cat.metaDescription ?? cat.description}`);
  }
  lines.push('');

  lines.push('## Amostra de verbetes do acervo', '');
  const sampleEntities = [...entityBySlug.values()].slice(0, 120);
  for (const entity of sampleEntities) {
    lines.push(`- [${entity.title}](${site}/verbete/${entity.slug}/): ${entity.summary}`);
  }
  lines.push('');

  return lines.join('\n');
}

export async function applySeo({
  rootDir = resolve('dist/atlas/browser'),
  siteUrl = process.env.ATLAS_SITE_URL || DEFAULT_SITE_URL,
  redirectsPath = resolve('public/_redirects'),
  pointerPath = resolve('content/content-pointer.json'),
  ideologiesDir = resolve('content/ideologies'),
  itinerariesDir = resolve('content/itineraries'),
  graph,
} = {}) {
  const site = siteUrl.trim().replace(/\/+$/, '');
  if (site && !/^https:\/\/[^/\s]+$/.test(site))
    throw new Error('ATLAS_SITE_URL deve ser uma origem https, sem caminho.');

  const root = resolve(rootDir);
  const fallbackImage = `${site}/brand/og-atlas.png`;
  const fallbackImageAlt =
    'ATLAS — rede navegável de história, política, economia e sociedade em atlas.bellussi.dev';
  const pointer = await readFile(resolve(pointerPath), 'utf8')
    .then((raw) => JSON.parse(raw))
    .catch(() => null);
  const mediaKeyByPath = new Map(
    (pointer?.media ?? [])
      .filter((item) => item?.path && item?.key)
      .map((item) => [item.path, item.key]),
  );
  const mediaBase = (pointer?.baseUrl ?? '').trim().replace(/\/+$/, '');

  const resolveSocialImage = (assetPath) => {
    if (!assetPath || /\.svg(\?|$)/i.test(assetPath)) return fallbackImage;
    if (/^https?:\/\//i.test(assetPath)) return assetPath;
    const key = mediaKeyByPath.get(assetPath);
    if (key && mediaBase) return `${mediaBase}/${key}`;
    return fallbackImage;
  };

  const resolvedGraph = graph ?? (await readSourceGraph());
  const entityImageBySlug = new Map();
  const entityBySlug = new Map();
  for (const atlas of resolvedGraph.atlases ?? []) {
    for (const entity of atlas.entities ?? []) {
      if (!entityBySlug.has(entity.slug)) entityBySlug.set(entity.slug, entity);
      if (entityImageBySlug.has(entity.slug)) continue;
      const asset = entityMedia(resolvedGraph, entity);
      if (asset?.assetPath) entityImageBySlug.set(entity.slug, resolveSocialImage(asset.assetPath));
    }
  }

  const readingImageBySlug = new Map();
  const readingBySlug = new Map();
  const readingSummaries = [];
  for (const entry of readingRegistry) {
    const page = await readFile(join(ideologiesDir, entry.slug, 'page.json'), 'utf8')
      .then((raw) => JSON.parse(raw))
      .catch(() => null);
    const portraitPath = page?.portrait?.assetPath;
    const rootId = readingRootNodeId(entry.slug);
    const rootAsset = rootId ? entityMedia(resolvedGraph, { id: rootId })?.assetPath : undefined;
    readingImageBySlug.set(entry.slug, resolveSocialImage(portraitPath ?? rootAsset));

    const updatedAt =
      page?.review?.updatedAt && ISO_DATE_RE.test(page.review.updatedAt)
        ? page.review.updatedAt
        : undefined;
    const faqs = (page?.chapters ?? [])
      .filter((chapter) => chapter?.review?.question && chapter?.review?.answer)
      .map((chapter) => ({
        question: chapter.review.question,
        answer: chapter.review.answer,
      }));
    const info = {
      slug: entry.slug,
      title: page?.title ?? entry.title,
      summary: page?.summary ?? entry.summary,
      updatedAt,
      faqs,
      chapters: (page?.chapters ?? []).map((c) => ({ title: c.title, anchor: c.anchor })),
    };
    readingBySlug.set(entry.slug, info);
    readingSummaries.push(info);
  }

  const itineraryBySlug = new Map();
  const itinerarySummaries = [];
  const itineraryFiles = await readdir(resolve(itinerariesDir)).catch(() => []);
  for (const fileName of itineraryFiles.sort()) {
    if (!fileName.endsWith('.json')) continue;
    const data = await readFile(join(resolve(itinerariesDir), fileName), 'utf8')
      .then((raw) => JSON.parse(raw))
      .catch(() => null);
    if (!data?.slug) continue;
    itineraryBySlug.set(data.slug, data);
    itinerarySummaries.push(data);
  }

  // O Pages serve cada rota como diretório com barra final (`/fontes/`); o sitemap e o canonical
  // precisam usar a mesma forma para não competir com o redirecionamento do host.
  const routeOf = (file) => {
    const path = relative(root, file).split(sep).join('/');
    if (path === 'index.html') return '/';
    if (path.endsWith('/index.html')) return `/${path.slice(0, -'index.html'.length)}`;
    return `/${path.replace(/\.html$/, '')}`;
  };

  const redirects = new Set(
    (await readFile(resolve(redirectsPath), 'utf8').catch(() => ''))
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => line.split(/\s+/)[0].replace(/\/$/, '')),
  );
  // Preview readings are reachable by direct URL but stay out of the sitemap and carry noindex.
  const previews = new Set(
    readingRegistry
      .filter((entry) => isUnlistedReading(entry.slug))
      .map((entry) => `/leitura/${entry.slug}`),
  );

  const pages = [];
  for (const file of await collect(root)) {
    const route = routeOf(file);
    const cleanRoute = route.replace(/\/$/, '') || '/';
    const rawHtml = await readFile(file, 'utf8');
    let html = normalizeBundleAssetUrls(rawHtml);
    if (
      route === '/404' ||
      route === '/index.csr' ||
      route.endsWith('/index.csr') ||
      redirects.has(cleanRoute)
    ) {
      if (html !== rawHtml) await writeFile(file, html);
      continue;
    }

    const isArticle = /^\/(leitura|verbete)\/[^/]+$/.test(cleanRoute);
    const ogType = isArticle ? 'article' : 'website';
    const imageUrl = cleanRoute.startsWith('/verbete/')
      ? (entityImageBySlug.get(cleanRoute.slice('/verbete/'.length)) ?? fallbackImage)
      : cleanRoute.startsWith('/leitura/')
        ? (readingImageBySlug.get(cleanRoute.slice('/leitura/'.length)) ?? fallbackImage)
        : fallbackImage;

    const pageTitle = extractTitle(html);
    const pageDescription = extractDescription(html);

    html = html
      .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '')
      .replace(/<link\s+rel="alternate"\s+type="text\/plain"\s+title="LLMs\.txt"[^>]*>\s*/gi, '')
      .replace(/<meta\s+property="og:url"[^>]*>\s*/gi, '')
      .replace(/<meta\s+property="og:type"[^>]*>\s*/gi, '')
      .replace(/<meta\s+property="og:locale"[^>]*>\s*/gi, '')
      .replace(
        /<meta\s+property="og:image(?::(?:secure_url|type|width|height|alt))?"[^>]*>\s*/gi,
        '',
      )
      .replace(/<meta\s+name="twitter:image(?::alt)?"[^>]*>\s*/gi, '')
      .replace(/<meta\s+name="twitter:card"[^>]*>\s*/gi, '');
    html = stripJsonLdScripts(html);

    const hasTwitterTitle = /<meta\s+name="twitter:title"\s/i.test(html);
    const hasTwitterDescription = /<meta\s+name="twitter:description"\s/i.test(html);
    const twitterTextMeta =
      (hasTwitterTitle ? '' : `<meta name="twitter:title" content="${escapeAttr(pageTitle)}">`) +
      (hasTwitterDescription || !pageDescription
        ? ''
        : `<meta name="twitter:description" content="${escapeAttr(pageDescription)}">`);

    const imageMeta =
      imageUrl === fallbackImage
        ? `<meta property="og:image" content="${escapeAttr(imageUrl)}">` +
          `<meta property="og:image:secure_url" content="${escapeAttr(imageUrl)}">` +
          `<meta property="og:image:type" content="image/png">` +
          `<meta property="og:image:width" content="1200">` +
          `<meta property="og:image:height" content="630">` +
          `<meta property="og:image:alt" content="${escapeAttr(fallbackImageAlt)}">` +
          `<meta name="twitter:card" content="summary_large_image">` +
          `<meta name="twitter:image" content="${escapeAttr(imageUrl)}">` +
          `<meta name="twitter:image:alt" content="${escapeAttr(fallbackImageAlt)}">`
        : `<meta property="og:image" content="${escapeAttr(imageUrl)}">` +
          `<meta property="og:image:secure_url" content="${escapeAttr(imageUrl)}">` +
          `<meta name="twitter:card" content="summary_large_image">` +
          `<meta name="twitter:image" content="${escapeAttr(imageUrl)}">`;

    if (previews.has(cleanRoute)) {
      html = html
        .replace(/<meta\s+name="robots"[^>]*>\s*/gi, '')
        .replace(
          '</head>',
          `<meta name="robots" content="noindex, follow">` +
            `<meta property="og:type" content="${ogType}">` +
            `<meta property="og:locale" content="pt_BR">` +
            `${twitterTextMeta}${imageMeta}</head>`,
        );
      await writeFile(file, html);
      continue;
    }

    const url = `${site}${route}`;
    const jsonLd = buildJsonLd({
      site,
      route,
      cleanRoute,
      url,
      title: pageTitle,
      description: pageDescription,
      imageUrl,
      fallbackImage,
      readingBySlug,
      entityBySlug,
      itineraryBySlug,
    });
    const llmsLink =
      route === '/'
        ? `<link rel="alternate" type="text/plain" title="LLMs.txt" href="${escapeAttr(`${site}/llms.txt`)}">`
        : '';

    let lastmod;
    if (cleanRoute.startsWith('/leitura/')) {
      lastmod = readingBySlug.get(cleanRoute.slice('/leitura/'.length))?.updatedAt;
    } else if (cleanRoute.startsWith('/verbete/')) {
      const fetchedAt = entityBySlug.get(cleanRoute.slice('/verbete/'.length))?.discoveryMetadata
        ?.fetchedAt;
      if (fetchedAt && ISO_DATE_RE.test(fetchedAt)) lastmod = fetchedAt;
    }

    html = html.replace(
      '</head>',
      `<link rel="canonical" href="${escapeAttr(url)}">` +
        `${llmsLink}` +
        `<meta property="og:url" content="${escapeAttr(url)}">` +
        `<meta property="og:type" content="${ogType}">` +
        `<meta property="og:locale" content="pt_BR">` +
        `${twitterTextMeta}${imageMeta}` +
        `<script type="application/ld+json">${serializeJsonLd(jsonLd)}</script></head>`,
    );
    pages.push({ url, lastmod });
    await writeFile(file, html);
  }

  pages.sort((a, b) => a.url.localeCompare(b.url));
  await writeFile(
    join(root, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
      .map((page) =>
        page.lastmod
          ? `  <url><loc>${escapeXml(page.url)}</loc><lastmod>${page.lastmod}</lastmod></url>`
          : `  <url><loc>${escapeXml(page.url)}</loc></url>`,
      )
      .join('\n')}\n</urlset>\n`,
  );

  const robots = await readFile(join(root, 'robots.txt'), 'utf8').catch(() => null);
  if (robots !== null) {
    const cleaned = robots.replace(/\r?\n*Sitemap:[^\r\n]*/g, '').trimEnd();
    await writeFile(join(root, 'robots.txt'), `${cleaned}\n\nSitemap: ${site}/sitemap.xml\n`);
  }

  await writeFile(
    join(root, 'llms.txt'),
    buildLlmsTxt({ site, readings: readingSummaries, itineraries: itinerarySummaries }),
  );
  await writeFile(
    join(root, 'llms-full.txt'),
    buildLlmsFullTxt({
      site,
      readings: readingSummaries,
      itineraries: itinerarySummaries,
      entityBySlug,
    }),
  );

  return { pages: pages.map((p) => p.url), site };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { pages, site } = await applySeo();
  console.log(`SEO: ${pages.length} páginas no sitemap de ${site}.`);
}
