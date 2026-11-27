import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  applyCandidates,
  candidateSchema,
  candidateToSeed,
  dedupeCandidates,
  discoverCategoryMembers,
  discoverFromGraphGaps,
  discoverFromMarxists,
  isDisqualifiedTitle,
  loadTopics,
  runDiscovery,
  scoreCandidate,
  slugifyTitle,
  wikipediaUrl,
} from './discover.mjs';
import {
  countWords,
  detectHttpOrSoftError,
  extractHeadings,
  loadSeeds,
  runExtraction,
  sha256Text,
} from './extract.mjs';
import {
  createHostScheduler,
  createRobotsGuard,
  decodeHtmlEntities,
  detectLanguageMismatch,
  detectSoftErrorOrGate,
  extractWithLadder,
  fetchWithRetry,
  htmlToSimpleMarkdown,
  parseRetryAfterMs,
  parseRobotsTxt,
  tryHtmlExtraction,
  tryPublicApi,
} from './ladder.mjs';

describe('firecrawl-local ingestion', () => {
  it('validates the curated seeds catalog and enforces unique slugs/urls', async () => {
    const catalog = await loadSeeds();
    assert.ok(catalog.seeds.length >= 30, 'expected at least 30 curated seeds');

    const slugs = new Set();
    const urls = new Set();
    for (const seed of catalog.seeds) {
      assert.ok(!slugs.has(seed.slug), `duplicate slug: ${seed.slug}`);
      assert.ok(!urls.has(seed.url), `duplicate url: ${seed.url}`);
      slugs.add(seed.slug);
      urls.add(seed.url);
    }
  });

  it('extracts headings, counts words, and computes stable sha256 digests', () => {
    const md =
      '# Título Principal\n\nTexto introdutório com [link](https://example.com).\n\n## Seção 1\nConteúdo relevante.';
    assert.deepEqual(extractHeadings(md), ['Título Principal', 'Seção 1']);
    assert.equal(countWords(md), 10);
    assert.equal(sha256Text('atlas'), sha256Text('atlas'));
    assert.equal(sha256Text('atlas').length, 64);
  });

  it('rejects HTTP >= 400 and short soft-404 pages', () => {
    assert.ok(detectHttpOrSoftError('ok', { statusCode: 404 }));
    assert.ok(detectHttpOrSoftError('# Not Found\nError 404 on this server.', {}));
    assert.equal(
      detectHttpOrSoftError('# Montesquieu\n' + 'palavra '.repeat(100), { statusCode: 200 }),
      null,
    );
  });
});

describe('firecrawl discovery', () => {
  it('validates the topic catalog with unique ids', async () => {
    const catalog = await loadTopics();
    assert.ok(catalog.topics.length >= 5);
    const ids = catalog.topics.map((topic) => topic.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const topic of catalog.topics) {
      assert.ok(topic.atlasGap.length > 0);
      assert.ok(topic.domain.length > 0);
    }
  });

  it('builds stable slugs and canonical Wikipedia URLs', () => {
    assert.equal(slugifyTitle('Ato Institucional n.º 5'), 'ato-institucional-n-5');
    assert.equal(slugifyTitle('  Raízes do Brasil '), 'raizes-do-brasil');
    assert.equal(slugifyTitle('???'), '');
    assert.equal(
      wikipediaUrl('pt', 'Golpe de Estado no Brasil em 1964'),
      'https://pt.wikipedia.org/wiki/Golpe_de_Estado_no_Brasil_em_1964',
    );
    assert.equal(
      wikipediaUrl('en', "1964 Brazilian coup d'état"),
      "https://en.wikipedia.org/wiki/1964_Brazilian_coup_d'%C3%A9tat",
    );
  });

  it('disqualifies namespaces, lists and disambiguation pages', () => {
    assert.ok(isDisqualifiedTitle('Categoria:Marxismo'));
    assert.ok(isDisqualifiedTitle('Lista de marxistas'));
    assert.ok(isDisqualifiedTitle('Marx (desambiguação)'));
    assert.ok(!isDisqualifiedTitle('Materialismo histórico'));
  });

  it('ranks category and link evidence above isolated Wikidata labels', () => {
    const strong = scoreCandidate({ pageLength: 4000, viaCategory: true });
    const linked = scoreCandidate({ pageLength: 4000, viaLink: true });
    const wikidata = scoreCandidate({ pageLength: 4000, viaWikidata: true });
    const short = scoreCandidate({ pageLength: 500, viaCategory: true });
    assert.ok(strong > linked);
    assert.ok(linked > wikidata);
    assert.ok(short < strong);
    assert.ok(scoreCandidate({}) >= 0);
  });

  it('dedupes by URL and disambiguates repeated slugs', () => {
    const base = {
      title: 'Tema',
      domain: 'filosofia-politica',
      language: 'pt-BR',
      sourceName: 'Wikipédia (pt)',
      license: 'CC BY-SA 4.0',
      usagePolicy: 'open-reuse',
      atlasGap: 'Tema',
      topicId: 'tema',
      origin: 'discovery',
      discoveredFrom: 'wikipedia-category:Categoria:Tema',
      discoveredAt: '2026-11-19T00:00:00.000Z',
    };
    const items = dedupeCandidates([
      candidateSchema.parse({
        ...base,
        slug: 'wiki-pt-tema',
        url: 'https://pt.wikipedia.org/wiki/Tema',
        score: 60,
      }),
      candidateSchema.parse({
        ...base,
        slug: 'wiki-pt-tema',
        url: 'https://pt.wikipedia.org/wiki/Tema',
        score: 80,
      }),
      candidateSchema.parse({
        ...base,
        slug: 'wiki-pt-tema',
        url: 'https://pt.wikipedia.org/wiki/Tema_2',
        score: 70,
      }),
    ]);
    assert.equal(items.length, 2);
    assert.equal(items[0].score, 80);
    assert.equal(items[1].slug, 'wiki-pt-tema-2');
  });

  it('maps a candidate to a pending seed without inventing a licence', () => {
    const seed = candidateToSeed({
      slug: 'wiki-pt-marxismo',
      title: 'Marxismo',
      domain: 'filosofia-politica',
      language: 'pt-BR',
      sourceName: 'Wikipédia (pt)',
      url: 'https://pt.wikipedia.org/wiki/Marxismo',
      license: 'CC BY-SA 4.0',
      usagePolicy: 'open-reuse',
      atlasGap: 'Marxismo',
      origin: 'discovery',
      discoveredFrom: 'wikipedia-links:Marxismo',
      discoveredAt: '2026-11-19T00:00:00.000Z',
      score: 85,
    });
    assert.equal(seed.origin, 'discovery');
    assert.equal(seed.review, 'pending');
    assert.equal(seed.usagePolicy, 'open-reuse');
    assert.equal(seed.score, 85);
  });

  it('discovers offline with injected sources and dedupes candidates', async () => {
    const topic = {
      id: 'marxismo',
      domain: 'filosofia-politica',
      atlasGap: 'Marxismo',
      wikidata: ['Q7264'],
      wikipedia: { pt: ['Marxismo'] },
      categories: { pt: ['Categoria:Marxismo'] },
      marxists: [],
    };
    const dir = await mkdtemp(join(tmpdir(), 'atlas-discovery-'));
    const topicsPath = join(dir, 'topics.json');
    await writeFile(
      topicsPath,
      JSON.stringify({ schemaVersion: 1, description: 'teste', topics: [topic] }),
      'utf8',
    );
    const outputPath = join(dir, 'candidates.json');

    const { payload } = await runDiscovery({
      topicsPath,
      outputPath,
      wikipedia: true,
      wikidata: true,
      marxists: false,
      discoverCategoryMembersImpl: async () => ['Marxismo', 'Materialismo histórico'],
      discoverLinkedArticlesImpl: async () => ['Marxismo', 'Categoria:Ignorada'],
      fetchPageInfoImpl: async (_lang, titles) =>
        titles.map((title) => ({
          title,
          url: wikipediaUrl('pt', title),
          length: 5000,
        })),
      discoverFromWikidataImpl: async () => [
        {
          lang: 'pt',
          title: 'Marxismo',
          kind: 'ideology',
          discoveredFrom: 'wikidata:Q7264',
          viaWikidata: true,
        },
      ],
    });

    assert.equal(payload.summary.topics, 1);
    assert.equal(payload.items.length, 2);
    assert.ok(payload.items.every((item) => item.origin === 'discovery'));
    assert.equal(payload.items[0].score, 95);
  });

  it('applies only candidates above the score floor and skips known URLs', async () => {
    const catalog = await loadSeeds();
    const dir = await mkdtemp(join(tmpdir(), 'atlas-seeds-'));
    const seedsPath = join(dir, 'seeds.json');
    await writeFile(
      seedsPath,
      JSON.stringify({
        schemaVersion: 1,
        description: 'teste',
        seeds: catalog.seeds.slice(0, 2),
      }),
      'utf8',
    );

    const known = catalog.seeds[0];
    const candidates = [
      candidateSchema.parse({
        slug: 'wiki-pt-novo',
        title: 'Novo',
        domain: 'filosofia-politica',
        language: 'pt-BR',
        sourceName: 'Wikipédia (pt)',
        url: 'https://pt.wikipedia.org/wiki/Novo',
        license: 'CC BY-SA 4.0',
        usagePolicy: 'open-reuse',
        atlasGap: 'Novo',
        topicId: 'novo',
        origin: 'discovery',
        discoveredFrom: 'wikipedia-category:Categoria:Novo',
        discoveredAt: '2026-11-19T00:00:00.000Z',
        score: 90,
      }),
      candidateSchema.parse({
        slug: 'wiki-pt-baixo',
        title: 'Baixo',
        domain: 'filosofia-politica',
        language: 'pt-BR',
        sourceName: 'Wikipédia (pt)',
        url: 'https://pt.wikipedia.org/wiki/Baixo',
        license: 'CC BY-SA 4.0',
        usagePolicy: 'open-reuse',
        atlasGap: 'Baixo',
        topicId: 'baixo',
        origin: 'discovery',
        discoveredFrom: 'wikipedia-category:Categoria:Baixo',
        discoveredAt: '2026-11-19T00:00:00.000Z',
        score: 10,
      }),
      candidateSchema.parse({
        slug: 'wiki-pt-conhecido',
        title: 'Conhecido',
        domain: 'filosofia-politica',
        language: 'pt-BR',
        sourceName: 'Wikipédia (pt)',
        url: known.url,
        license: 'CC BY-SA 4.0',
        usagePolicy: 'open-reuse',
        atlasGap: 'Conhecido',
        topicId: 'conhecido',
        origin: 'discovery',
        discoveredFrom: 'wikipedia-category:Categoria:Conhecido',
        discoveredAt: '2026-11-19T00:00:00.000Z',
        score: 95,
      }),
    ];

    const result = await applyCandidates({ candidates, seedsPath, limit: 10, minScore: 55 });
    assert.equal(result.applied.length, 1);
    assert.equal(result.applied[0].slug, 'wiki-pt-novo');
    const written = JSON.parse(await readFile(seedsPath, 'utf8'));
    assert.equal(written.seeds.length, 3);
    assert.equal(written.seeds.at(-1).review, 'pending');
  });

  it('turns graph gaps into candidates and prefers the exact title', async () => {
    const queue = {
      items: [
        {
          id: 'gap-graph-person-sergio-buarque',
          entityId: 'person-sergio-buarque',
          topic: 'Sérgio Buarque de Holanda',
          domain: 'historia-brasil',
          query: 'Sérgio Buarque de Holanda historiador',
          queueMode: 'fonte',
        },
        {
          id: 'gap-graph-concept-mais-valia',
          entityId: 'concept-mais-valia',
          topic: 'Mais-valia',
          domain: 'filosofia-politica',
          query: 'Mais-valia',
          queueMode: 'relacao',
        },
      ],
    };
    const { candidates, requests } = await discoverFromGraphGaps(queue, {
      limit: 5,
      mode: 'fonte',
      discoveredAt: '2026-11-19T00:00:00.000Z',
      searchImpl: async (lang) =>
        lang === 'pt' ? ['Sérgio Buarque de Holanda', 'Sérgio Buarque'] : [],
      fetchPageInfoImpl: async (lang, titles) =>
        titles.map((title, index) => ({
          title,
          url: wikipediaUrl(lang, title),
          length: index === 0 ? 6000 : 900,
        })),
    });
    assert.equal(candidates.length, 1);
    assert.equal(candidates[0].title, 'Sérgio Buarque de Holanda');
    assert.equal(candidates[0].score, 95);
    assert.equal(candidates[0].discoveredFrom, 'graph-gap:person-sergio-buarque');
    assert.equal(candidates[0].language, 'pt-BR');
    assert.equal(requests.length, 1);
  });

  it('runs discovery from a graph queue without repeating the topic catalog', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'atlas-graph-discovery-'));
    const topicsPath = join(dir, 'topics.json');
    const outputPath = join(dir, 'candidates.json');
    await writeFile(
      topicsPath,
      JSON.stringify({
        schemaVersion: 1,
        description: 'teste',
        topics: [
          {
            id: 'marxismo',
            domain: 'filosofia-politica',
            atlasGap: 'Marxismo',
            wikipedia: {},
            categories: {},
            marxists: [],
          },
        ],
      }),
      'utf8',
    );

    // A queue fixture keeps the test independent of the local, unversioned gap queue.
    const graphQueuePath = join(dir, 'lacunas-do-grafo.json');
    await writeFile(graphQueuePath, JSON.stringify({ schemaVersion: 1, items: [] }), 'utf8');

    const { payload } = await runDiscovery({
      topicsPath,
      outputPath,
      graphQueuePath,
      topics: false,
      graph: true,
      graphMode: 'fonte',
      graphLimit: 3,
      discoverFromGraphGapsImpl: async () => ({
        candidates: [
          {
            slug: 'wiki-pt-mais-valia',
            title: 'Mais-valia',
            domain: 'filosofia-politica',
            language: 'pt-BR',
            sourceName: 'Wikipédia (pt)',
            url: 'https://pt.wikipedia.org/wiki/Mais-valia',
            license: 'CC BY-SA 4.0',
            usagePolicy: 'open-reuse',
            atlasGap: 'Mais-valia',
            topicId: 'concept-mais-valia',
            origin: 'discovery',
            discoveredFrom: 'graph-gap:concept-mais-valia',
            discoveredAt: '2026-11-19T00:00:00.000Z',
            score: 90,
          },
        ],
        requests: [{ source: 'graph-gap-search', found: 1 }],
      }),
    });

    assert.equal(payload.summary.topics, 0);
    assert.equal(payload.summary.graph.candidates, 1);
    assert.equal(payload.items.length, 1);
    assert.equal(payload.items[0].discoveredFrom, 'graph-gap:concept-mais-valia');
  });

  it('refuses non-Marxists hosts in the Marxists adapter', async () => {
    await assert.rejects(
      () => discoverFromMarxists('https://example.com/index.htm'),
      /não autorizado/,
    );
  });
});

describe('extraction ladder', () => {
  it('Degrau 1: resolve Wikipedia via MediaWiki Action API sem browser', async () => {
    const requestedUrls = [];
    const extractText =
      'Introdução histórica abrangente sobre o conceito estudado. '.repeat(12) +
      '\n\n== Origem ==\n\n' +
      'Detalhamento institucional com fontes primárias preservadas. '.repeat(10);
    const mockFetch = async (url) => {
      requestedUrls.push(url);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          query: {
            pages: [{ title: 'Marxismo', extract: extractText }],
          },
        }),
      };
    };

    const hit = await tryPublicApi('https://pt.wikipedia.org/wiki/Marxismo', {
      fetchImpl: mockFetch,
    });
    assert.equal(hit.tier, 'api');
    assert.ok(requestedUrls[0].includes('/w/api.php?action=query&prop=extracts'));
    assert.ok(hit.markdown.includes('## Origem'));
    assert.equal(hit.metadata.title, 'Marxismo');
  });

  it('Degrau 2A: extrai corpo integral de application/ld+json antes do HTML genérico', async () => {
    const articleBody = 'Parágrafo histórico documentado em fonte pública institucional. '.repeat(
      18,
    );
    const html = `<!doctype html><html><head><script type="application/ld+json">${JSON.stringify({
      '@type': 'Article',
      headline: 'Constituição de 1988',
      articleBody,
    })}</script></head><body><main><p>Resumo curto.</p></main></body></html>`;

    const hit = await tryHtmlExtraction('https://example.org/doc', {
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
        text: async () => html,
      }),
    });

    assert.equal(hit.tier, 'html-json');
    assert.ok(hit.markdown.startsWith('# Constituição de 1988'));
  });

  it('Degrau 2B: extrai HTML SSR limpo removendo navegação e scripts', async () => {
    const body = 'Texto acadêmico rigoroso com contexto histórico detalhado e verificável. '.repeat(
      15,
    );
    const html = `<!doctype html><html><head><title>Verbete SEP</title></head><body>
      <nav>Menu que não deve aparecer</nav>
      <script>window.__noise = 1;</script>
      <article><h1>Socialismo</h1><p>${body}</p></article>
    </body></html>`;

    const hit = await tryHtmlExtraction('https://example.org/sep', {
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/html' }),
        text: async () => html,
      }),
    });

    assert.equal(hit.tier, 'html-ssr');
    assert.ok(hit.markdown.includes('# Socialismo'));
    assert.ok(!hit.markdown.includes('Menu que não deve aparecer'));
  });

  it('escala para o Degrau 3 apenas quando o HTML exige JS no cliente', async () => {
    let firecrawlCalls = 0;
    const result = await extractWithLadder('https://spa.example.org/page', {
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/html' }),
        text: async () =>
          '<html><body>You need to enable JavaScript to run this app.</body></html>',
      }),
      firecrawlScrape: async () => {
        firecrawlCalls++;
        return {
          tier: 'firecrawl-http',
          markdown: '# SPA Renderizada\n\n' + 'Conteúdo completo carregado no cliente. '.repeat(20),
          metadata: { title: 'SPA Renderizada' },
        };
      },
    });

    assert.equal(firecrawlCalls, 1);
    assert.equal(result.tier, 'firecrawl-http');
  });

  it('para imediatamente em HTTP 403 ou CAPTCHA sem escalar nem tentar contorno', async () => {
    let firecrawlCalls = 0;
    assert.equal(
      detectSoftErrorOrGate('Please verify you are human (Cloudflare CAPTCHA)', { statusCode: 200 })
        .blocked,
      true,
    );

    await assert.rejects(
      () =>
        extractWithLadder('https://protected.example.org/doc', {
          fetchImpl: async () => ({
            ok: false,
            status: 403,
            headers: new Headers({ 'content-type': 'text/html' }),
            text: async () => 'Forbidden',
          }),
          firecrawlScrape: async () => {
            firecrawlCalls++;
            return { markdown: 'should never run' };
          },
        }),
      /bloqueado/i,
    );
    assert.equal(firecrawlCalls, 0);
  });

  it('Degrau 2C: extrai texto embutido de __NEXT_DATA__ e devolve payload bruto', async () => {
    const nextPayload = {
      props: {
        pageProps: {
          article: {
            headline: 'Constituinte de 1987',
            articleBody:
              'Registro histórico detalhado sobre os debates constitucionais brasileiros e suas comissões. '.repeat(
                14,
              ),
          },
        },
      },
    };
    const html = `<!doctype html><html><body><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(
      nextPayload,
    )}</script></body></html>`;

    const hit = await tryHtmlExtraction('https://example.org/next-doc', {
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
        text: async () => html,
      }),
    });

    assert.equal(hit.tier, 'html-json');
    assert.equal(hit.metadata.sourceKind, 'next-data');
    assert.ok(hit.markdown.startsWith('# Constituinte de 1987'));
    assert.equal(hit.raw.extension, 'html');
    assert.equal(hit.raw.body, html);
  });

  it('repete HTTP 429 respeitando Retry-After e backoff com jitter, mas nunca 403', async () => {
    const now = Date.parse('2026-11-24T15:00:00.000Z');
    assert.equal(parseRetryAfterMs('4', now), 4000);
    assert.equal(parseRetryAfterMs('Tue, 24 Nov 2026 15:00:06 GMT', now), 6000);
    assert.equal(parseRetryAfterMs('invalid', now), null);

    const sleeps = [];
    let calls429 = 0;
    const res429 = await fetchWithRetry(
      'https://example.org/rate-limited',
      {},
      {
        maxAttempts: 3,
        baseDelayMs: 500,
        sleepImpl: async (ms) => sleeps.push(ms),
        randomImpl: () => 0.5,
        fetchImpl: async () => {
          calls429++;
          if (calls429 < 3) {
            return {
              ok: false,
              status: 429,
              headers: new Headers(calls429 === 1 ? { 'retry-after': '2' } : {}),
            };
          }
          return { ok: true, status: 200, headers: new Headers() };
        },
      },
    );
    assert.equal(res429.status, 200);
    assert.equal(calls429, 3);
    assert.deepEqual(sleeps, [2000, 1000]);

    let calls403 = 0;
    const sleeps403 = [];
    const res403 = await fetchWithRetry(
      'https://example.org/forbidden',
      {},
      {
        maxAttempts: 3,
        sleepImpl: async (ms) => sleeps403.push(ms),
        fetchImpl: async () => {
          calls403++;
          return { ok: false, status: 403, headers: new Headers() };
        },
      },
    );
    assert.equal(res403.status, 403);
    assert.equal(calls403, 1);
    assert.equal(sleeps403.length, 0);
  });

  it('detecta divergência de idioma (200 falso) e aceita texto no idioma esperado', () => {
    const englishBody =
      'The government and the state in modern political history have shaped society between the nineteenth and twentieth centuries with constitution and law. '.repeat(
        4,
      );
    const portugueseBody =
      'O governo e o estado na história política moderna moldaram a sociedade entre os séculos dezenove e vinte com constituição, legislação e participação social. '.repeat(
        4,
      );

    const ptMismatch = detectLanguageMismatch(englishBody, 'pt-BR');
    assert.equal(ptMismatch.mismatch, true);
    assert.equal(ptMismatch.detected, 'en');

    const enMismatch = detectLanguageMismatch(portugueseBody, 'en');
    assert.equal(enMismatch.mismatch, true);
    assert.equal(enMismatch.detected, 'pt-BR');

    const gateErr = detectSoftErrorOrGate(englishBody, {
      statusCode: 200,
      expectedLanguage: 'pt-BR',
    });
    assert.ok(gateErr.error);
    assert.equal(gateErr.languageMismatch, true);

    assert.equal(
      detectSoftErrorOrGate(portugueseBody, { statusCode: 200, expectedLanguage: 'pt-BR' }).error,
      null,
    );
  });

  it('respeita robots.txt (Allow por maior prefixo, Crawl-delay e bloqueio sem escalar)', async () => {
    const robots = parseRobotsTxt(`
User-agent: *
Disallow: /privado/
Allow: /privado/aberto
Crawl-delay: 2
`);
    assert.equal(robots.isAllowed('/artigo'), true);
    assert.equal(robots.isAllowed('/privado/secreto'), false);
    assert.equal(robots.isAllowed('/privado/aberto'), true);
    assert.equal(robots.crawlDelayMs, 2000);

    const guard = createRobotsGuard({
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: async () => 'User-agent: *\nDisallow: /bloqueado\nCrawl-delay: 1\n',
      }),
    });

    let firecrawlCalls = 0;
    await assert.rejects(
      () =>
        extractWithLadder('https://docs.example.org/bloqueado/item', {
          robotsGuard: guard,
          fetchImpl: async () => ({
            ok: true,
            status: 200,
            headers: new Headers({ 'content-type': 'text/html' }),
            text: async () => '<html></html>',
          }),
          firecrawlScrape: async () => {
            firecrawlCalls++;
            return { markdown: 'never' };
          },
        }),
      /robots\.txt/i,
    );
    assert.equal(firecrawlCalls, 0);
  });

  it('limita concorrência por host enquanto permite paralelismo entre domínios distintos', async () => {
    let clock = 1000;
    const sleeps = [];
    const scheduler = createHostScheduler({
      maxPerHost: 1,
      minDelayMs: 400,
      jitterMs: 100,
      nowImpl: () => clock,
      randomImpl: () => 0.5,
      sleepImpl: async (ms) => {
        sleeps.push(ms);
        clock += ms;
      },
    });

    let activeSameHost = 0;
    let maxObservedSameHost = 0;
    let activeOtherHost = 0;
    let overlappedAcrossHosts = false;

    const taskSame = (label) =>
      scheduler.schedule(`https://host-a.example.org/${label}`, async () => {
        activeSameHost++;
        maxObservedSameHost = Math.max(maxObservedSameHost, activeSameHost);
        await new Promise((r) => setTimeout(r, 15));
        activeSameHost--;
        return label;
      });

    const taskOther = scheduler.schedule('https://host-b.example.org/1', async () => {
      activeOtherHost++;
      await new Promise((r) => setTimeout(r, 10));
      if (activeSameHost > 0 || activeOtherHost > 0) overlappedAcrossHosts = true;
      activeOtherHost--;
      return 'b1';
    });

    const out = await Promise.all([taskSame('a1'), taskSame('a2'), taskOther]);
    assert.deepEqual(out, ['a1', 'a2', 'b1']);
    assert.equal(maxObservedSameHost, 1);
    assert.equal(overlappedAcrossHosts, true);
    assert.deepEqual(sleeps, [450]);
  });

  it('executa aquecimento de 1 requisição, grava camada Bronze bruta e registra bloqueio de robots.txt', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'atlas-extract-bronze-'));
    const seedsPath = join(dir, 'seeds.json');
    const outputDir = join(dir, 'corpus');
    const seeds = [
      {
        slug: 'wiki-pt-marxismo',
        title: 'Marxismo',
        domain: 'filosofia-politica',
        language: 'pt-BR',
        sourceName: 'Wikipédia (pt)',
        url: 'https://pt.wikipedia.org/wiki/Marxismo',
        license: 'CC BY-SA 4.0',
        usagePolicy: 'open-reuse',
        atlasGap: 'Marxismo',
      },
      {
        slug: 'sep-blocked',
        title: 'Blocked Entry',
        domain: 'filosofia-politica',
        language: 'en',
        sourceName: 'SEP',
        url: 'https://plato.stanford.edu/entries/blocked/',
        license: 'SEP',
        usagePolicy: 'reference-only',
        atlasGap: 'Liberalismo',
      },
    ];
    await writeFile(
      seedsPath,
      JSON.stringify({ schemaVersion: 1, description: 'teste', seeds }),
      'utf8',
    );

    const apiBody = JSON.stringify({
      query: {
        pages: [
          {
            title: 'Marxismo',
            extract:
              'O marxismo constitui tradição teórica voltada para a análise histórica das relações sociais, econômicas e políticas na sociedade moderna e contemporânea. '.repeat(
                6,
              ),
          },
        ],
      },
    });
    const callOrder = [];

    const manifest = await runExtraction({
      seedsPath,
      outputDir,
      concurrency: 4,
      minHostDelayMs: 0,
      sleepImpl: async () => {},
      randomImpl: () => 0,
      fetchImpl: async (url) => {
        callOrder.push(url);
        if (url === 'https://pt.wikipedia.org/robots.txt') {
          return {
            ok: true,
            status: 200,
            headers: new Headers({ 'content-type': 'text/plain' }),
            text: async () => 'User-agent: *\nAllow: /\n',
          };
        }
        if (url.startsWith('https://pt.wikipedia.org/w/api.php')) {
          return {
            ok: true,
            status: 200,
            headers: new Headers({ 'content-type': 'application/json; charset=utf-8' }),
            text: async () => apiBody,
          };
        }
        if (url === 'https://plato.stanford.edu/robots.txt') {
          return {
            ok: true,
            status: 200,
            headers: new Headers({ 'content-type': 'text/plain' }),
            text: async () => 'User-agent: *\nDisallow: /entries/blocked/\n',
          };
        }
        throw new Error(`Unexpected fetch URL: ${url}`);
      },
    });

    assert.equal(callOrder[0], 'https://pt.wikipedia.org/robots.txt');
    assert.ok(callOrder[1].startsWith('https://pt.wikipedia.org/w/api.php'));
    assert.equal(manifest.summary.succeeded, 1);
    assert.equal(manifest.summary.failed, 1);

    const okItem = manifest.items.find((i) => i.slug === 'wiki-pt-marxismo');
    assert.equal(okItem.bronze.localRawPath, 'bronze/filosofia-politica/wiki-pt-marxismo.raw.json');
    assert.equal(okItem.bronze.sha256, sha256Text(apiBody));
    const savedRaw = await readFile(join(outputDir, okItem.bronze.localRawPath), 'utf8');
    assert.equal(savedRaw, apiBody);

    const blockedItem = manifest.items.find((i) => i.slug === 'sep-blocked');
    assert.equal(blockedItem.status, 'error');
    assert.equal(blockedItem.blocked, true);
  });

  it('pagina categorias da Wikipédia por cursor opaco cmcontinue sem repetir cursor', async () => {
    const cursorsSeen = [];
    const titles = await discoverCategoryMembers('pt', 'Categoria:Teste', 10, {
      queryImpl: async (_host, params) => {
        cursorsSeen.push(params.cmcontinue ?? null);
        if (!params.cmcontinue) {
          return {
            query: { categorymembers: [{ title: 'Artigo A' }, { title: 'Categoria:Ignorada' }] },
            continue: { cmcontinue: 'cursor-2' },
          };
        }
        return {
          query: { categorymembers: [{ title: 'Artigo A' }, { title: 'Artigo B' }] },
        };
      },
    });

    assert.deepEqual(cursorsSeen, [null, 'cursor-2']);
    assert.deepEqual(titles, ['Artigo A', 'Artigo B']);
  });

  it('decodifica entidades HTML em passo único e remove tags aninhadas sem resíduo', () => {
    assert.equal(
      decodeHtmlEntities('&amp;lt;script&amp;gt; &amp;amp; &#x41;&#66;'),
      '&lt;script&gt; &amp; AB',
    );
    const parsed = htmlToSimpleMarkdown(
      '<title>Artigo <<script>script>teste</<script>/script></title>' +
        '<body><main><h1>Título</h1><blockquote>Citação verificada.</blockquote></main></body>',
    );
    assert.equal(parsed.title, 'Artigo scriptteste/script');
    assert.ok(!parsed.title.includes('<'));
    assert.ok(!htmlToSimpleMarkdown('<title>Avulso <script</title>').title.includes('<'));
    assert.ok(parsed.markdown.includes('# Título'));
    assert.ok(parsed.markdown.includes('> Citação verificada.'));
  });
});
