import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { initialFiles } from './metrics/perf.mjs';
import { applySeo, normalizeBundleAssetUrls } from './seo.mjs';

test('applySeo emits Open Graph/Twitter cards, excludes /index.csr and unlisted previews, and marks previews noindex', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'atlas-seo-test-'));
  try {
    const html = (extra = '', body = '') =>
      `<!doctype html><html lang="pt-BR"><head><title>ATLAS</title>${extra}</head><body>${body}</body></html>`;
    const writePage = async (rel, content = html()) => {
      const target = join(dir, rel);
      await mkdir(join(target, '..'), { recursive: true });
      await writeFile(target, content);
    };

    await writePage('index.html', html('<meta name="robots" content="index, follow">'));
    await writePage(
      'index.csr.html',
      html(
        '<link rel="stylesheet" href="styles-CSR.css">',
        '<link rel="modulepreload" href="chunk-CSR.js"><script src="main-CSR.js" type="module"></script>',
      ),
    );
    await writePage('404.html');
    await writePage('marxismo/index.html');
    await writePage('nazismo/index.html');
    await writePage('stalinismo/index.html');
    await writePage('trabalhismo/index.html');
    await writePage('mapa-mundi/index.html');
    await writePage('leitura/marxismo/index.html');
    await writePage(
      'leitura/stalinismo/index.html',
      html(
        '<meta name="robots" content="index, follow"><link rel="stylesheet" href="styles-PREV.css">',
        '<link rel="modulepreload" href="chunk-PREV.js"><script src="main-PREV.js" type="module"></script>',
      ),
    );
    await writePage('verbete/karl-marx/index.html');
    await writePage(
      'mapa/index.html',
      html(
        '<link rel="stylesheet" href="styles-NRMX6UV2.css" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" href="styles-NRMX6UV2.css"></noscript>',
        '<link rel="modulepreload" href="chunk-S6TPWOWI.js"><script src="main-SX4MKZUR.js" type="module"></script>',
      ),
    );
    await writePage('itinerario/america-latina-revolucoes-e-ditaduras/index.html');
    await writeFile(join(dir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
    await writeFile(join(dir, 'llms.txt'), '- [Mapa](/mapa/)\n');

    const result = await applySeo({ rootDir: dir });
    assert.deepEqual(result.pages, [
      'https://atlas.bellussi.dev/',
      'https://atlas.bellussi.dev/itinerario/america-latina-revolucoes-e-ditaduras/',
      'https://atlas.bellussi.dev/leitura/marxismo/',
      'https://atlas.bellussi.dev/mapa/',
      'https://atlas.bellussi.dev/verbete/karl-marx/',
    ]);

    const sitemap = await readFile(join(dir, 'sitemap.xml'), 'utf8');
    const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    assert.deepEqual(sitemapLocs, result.pages);
    assert.match(
      sitemap,
      /<url><loc>https:\/\/atlas\.bellussi\.dev\/leitura\/marxismo\/<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod><\/url>/,
    );
    const sitemapPaths = new Set(sitemapLocs.map((loc) => new URL(loc).pathname));
    for (const excluded of [
      '/index.csr',
      '/404',
      '/leitura/stalinismo/',
      '/marxismo/',
      '/nazismo/',
      '/stalinismo/',
      '/trabalhismo/',
      '/mapa-mundi/',
    ]) {
      assert.ok(!sitemapPaths.has(excluded), `Sitemap não deve incluir ${excluded}`);
    }
    assert.ok(sitemapPaths.has('/mapa/'));

    const preview = await readFile(join(dir, 'leitura/stalinismo/index.html'), 'utf8');
    assert.match(preview, /<meta name="robots" content="noindex, follow">/);
    assert.ok(!preview.includes('rel="canonical"'));
    assert.match(preview, /<meta property="og:type" content="article">/);

    const extractJsonLd = (content) => {
      const match = content.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      assert.ok(match, 'Deve emitir bloco JSON-LD');
      return JSON.parse(match[1]);
    };

    const marxEntry = await readFile(join(dir, 'verbete/karl-marx/index.html'), 'utf8');
    assert.match(marxEntry, /<meta property="og:type" content="article">/);
    assert.match(marxEntry, /<meta property="og:locale" content="pt_BR">/);
    assert.match(marxEntry, /<meta name="twitter:card" content="summary_large_image">/);
    assert.match(marxEntry, /<meta name="twitter:title" content="[^"]+">/);
    assert.match(
      marxEntry,
      /<meta property="og:image" content="https:\/\/[^"]+\.(jpg|png|webp)(\?[^"]*)?"/,
    );
    assert.ok(!marxEntry.includes('atlas-mark.svg'));
    const marxEntryLd = extractJsonLd(marxEntry);
    const marxArticle = marxEntryLd['@graph'].find((node) => node['@type'] === 'Article');
    assert.equal(marxArticle?.mainEntity?.['@type'], 'Person');
    assert.ok(
      marxArticle?.mainEntity?.sameAs?.some((u) => u.includes('wikidata.org/wiki/')),
      'Verbete deve incluir sameAs Wikidata quando disponível',
    );
    assert.ok(
      marxEntryLd['@graph'].some((node) => node['@type'] === 'BreadcrumbList'),
      'Verbete deve incluir BreadcrumbList',
    );

    const marxReading = await readFile(join(dir, 'leitura/marxismo/index.html'), 'utf8');
    assert.match(marxReading, /<meta property="og:type" content="article">/);
    assert.match(
      marxReading,
      /<meta name="twitter:image" content="https:\/\/[^"]+\.(jpg|png|webp)(\?[^"]*)?"/,
    );
    const marxReadingLd = extractJsonLd(marxReading);
    assert.ok(marxReadingLd['@graph'].some((node) => node['@type'] === 'Article'));
    assert.ok(marxReadingLd['@graph'].some((node) => node['@type'] === 'BreadcrumbList'));
    assert.ok(marxReadingLd['@graph'].some((node) => node['@type'] === 'FAQPage'));

    const itinerary = await readFile(
      join(dir, 'itinerario/america-latina-revolucoes-e-ditaduras/index.html'),
      'utf8',
    );
    const itineraryLd = extractJsonLd(itinerary);
    assert.ok(itineraryLd['@graph'].some((node) => node['@type'] === 'LearningResource'));
    assert.ok(itineraryLd['@graph'].some((node) => node['@type'] === 'ItemList'));
    assert.ok(itineraryLd['@graph'].some((node) => node['@type'] === 'BreadcrumbList'));

    const home = await readFile(join(dir, 'index.html'), 'utf8');
    assert.match(home, /<meta property="og:type" content="website">/);
    assert.match(home, /<meta property="og:locale" content="pt_BR">/);
    assert.match(
      home,
      /<link rel="alternate" type="text\/plain" title="LLMs\.txt" href="https:\/\/atlas\.bellussi\.dev\/llms\.txt">/,
    );
    assert.match(
      home,
      /<meta property="og:image" content="https:\/\/atlas\.bellussi\.dev\/brand\/og-atlas\.png">/,
    );
    assert.match(home, /<meta property="og:image:width" content="1200">/);
    assert.match(home, /<meta property="og:image:height" content="630">/);
    assert.match(home, /<meta name="twitter:card" content="summary_large_image">/);
    const homeLd = extractJsonLd(home);
    const websiteNode = homeLd['@graph'].find((node) => node['@type'] === 'WebSite');
    assert.equal(websiteNode?.potentialAction?.['@type'], 'SearchAction');
    assert.equal(
      websiteNode?.potentialAction?.target?.urlTemplate,
      'https://atlas.bellussi.dev/acervo/?q={search_term_string}',
    );

    const map = await readFile(join(dir, 'mapa/index.html'), 'utf8');
    assert.match(map, /<meta property="og:type" content="website">/);
    assert.match(map, /<link rel="canonical" href="https:\/\/atlas\.bellussi\.dev\/mapa\/">/);
    assert.match(map, /href="\/styles-NRMX6UV2\.css"/);
    assert.match(
      map,
      /<noscript><link rel="stylesheet" href="\/styles-NRMX6UV2\.css"><\/noscript>/,
    );
    assert.match(map, /<link rel="modulepreload" href="\/chunk-S6TPWOWI\.js">/);
    assert.match(map, /<script src="\/main-SX4MKZUR\.js" type="module"><\/script>/);

    assert.match(preview, /href="\/styles-PREV\.css"/);
    assert.match(preview, /href="\/chunk-PREV\.js"/);
    assert.match(preview, /src="\/main-PREV\.js"/);

    const csr = await readFile(join(dir, 'index.csr.html'), 'utf8');
    assert.match(csr, /href="\/styles-CSR\.css"/);
    assert.match(csr, /href="\/chunk-CSR\.js"/);
    assert.match(csr, /src="\/main-CSR\.js"/);

    for (const loc of sitemapLocs) {
      assert.ok(new URL(loc).pathname.endsWith('/'), `Sitemap URL sem barra final: ${loc}`);
    }

    const extractUrls = (text) => new Set(text.match(/https:\/\/[^\s)]+/g) ?? []);

    const llms = await readFile(join(dir, 'llms.txt'), 'utf8');
    const llmsUrls = extractUrls(llms);
    assert.ok(!llms.includes('/conhecimento'));
    assert.ok(!llms.includes('/pessoas)'));
    assert.ok(!llms.includes('/leitura/stalinismo/'));
    assert.ok(llmsUrls.has('https://atlas.bellussi.dev/acervo/pessoas/'));
    assert.ok(llmsUrls.has('https://atlas.bellussi.dev/leitura/marxismo/'));
    assert.ok(llmsUrls.has('https://atlas.bellussi.dev/llms-full.txt'));

    const llmsFull = await readFile(join(dir, 'llms-full.txt'), 'utf8');
    const llmsFullUrls = extractUrls(llmsFull);
    assert.ok(llmsFull.includes('### Marxismo'));
    assert.ok(!llmsFull.includes('### Stalinismo'));
    assert.ok(llmsFullUrls.has('https://atlas.bellussi.dev/verbete/karl-marx/'));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('public _redirects pairs every rule with and without trailing slash including previews (#76)', async () => {
  const raw = await readFile(new URL('../public/_redirects', import.meta.url), 'utf8');
  const rules = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/));
  const bySource = new Map(rules.map(([from, to, status]) => [from, `${to} ${status}`]));
  for (const [from, to, status] of rules) {
    if (from.endsWith('/')) {
      const bare = from.slice(0, -1);
      assert.equal(bySource.get(bare), `${to} ${status}`, `Falta regra sem barra para ${from}`);
    } else {
      assert.equal(
        bySource.get(`${from}/`),
        `${to} ${status}`,
        `Falta regra com barra para ${from}`,
      );
    }
  }
  for (const required of [
    '/marxismo/',
    '/pessoas/',
    '/nazismo/',
    '/stalinismo/',
    '/trabalhismo/',
    '/mapa-mundi/',
  ]) {
    assert.ok(bySource.has(required), `Regra obrigatória ausente: ${required}`);
  }
});

test('normalizeBundleAssetUrls roots chunk/style/main refs idempotently and preserves perf initialFiles (#117)', () => {
  const raw =
    '<link rel="stylesheet" href="styles-ABC123.css" media="print" onload="this.media=\'all\'">' +
    '<link rel="modulepreload" href="chunk-DEF456.js">' +
    '<script type="module" src="main-GHI789.js"></script>' +
    '<script src="/analytics-config.js"></script>' +
    '<a href="chunk-DEF456.js">link</a>' +
    '<script id="ng-state" type="application/json">{"ref":"href=\\"chunk-DEF456.js\\""}</script>';

  const normalized = normalizeBundleAssetUrls(raw);
  assert.match(normalized, /href="\/styles-ABC123\.css"/);
  assert.match(normalized, /href="\/chunk-DEF456\.js"/);
  assert.match(normalized, /src="\/main-GHI789\.js"/);
  assert.match(normalized, /<script src="\/analytics-config\.js"><\/script>/);
  assert.match(normalized, /<a href="chunk-DEF456\.js">link<\/a>/);
  assert.match(normalized, /"ref":"href=\\"chunk-DEF456\.js\\""/);
  assert.equal(normalizeBundleAssetUrls(normalized), normalized);

  assert.deepEqual(initialFiles(normalized).sort(), [
    'analytics-config.js',
    'chunk-DEF456.js',
    'main-GHI789.js',
    'styles-ABC123.css',
  ]);
  assert.deepEqual(initialFiles(normalized), initialFiles(raw));
});
