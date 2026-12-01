import { readFile } from 'node:fs/promises';

import { auditPage } from './accessibility';
import { expect, test } from './content-fixture';

test('a connection keeps the search origin so the results stay one step away', async ({ page }) => {
  await page.goto('/verbete/karl-marx?origem=%2Facervo%2Fentidades%3Fq%3DMarx');
  await expect(page).toHaveURL(/origem=/);
  const group = page
    .locator('.connection-group')
    .filter({ has: page.locator('a.relation-party') })
    .first();
  if (!(await group.evaluate((details: HTMLDetailsElement) => details.open)))
    await group.locator('summary').click();
  const connection = group.locator('a.relation-party').first();
  await connection.click();
  await expect(page).toHaveURL(/origem=/);
  await expect(page.getByRole('link', { name: 'Voltar aos resultados' })).toHaveAttribute(
    'href',
    /\/acervo\/entidades\?q=Marx/,
  );
});

test('search returns names instead of every passage that mentions them', async ({ page }) => {
  await page.goto('/acervo?q=lula');
  const results = page.getByRole('region', { name: 'Resultados da busca' });
  await expect(results).toHaveAttribute('data-query', 'lula');
  await expect(
    results.getByRole('link').filter({ hasText: 'Luiz Inácio Lula da Silva' }).first(),
  ).toBeVisible();
  await expect(
    results.locator('strong').filter({ hasText: 'Partido dos Trabalhadores' }),
  ).toHaveCount(0);
  await expect(page.locator('.notice')).toHaveCount(0);
});

test('the universal archive separates records, sources and readings into layers', async ({
  page,
}) => {
  await page.goto('/acervo');
  await expect(page).toHaveURL(/\/acervo\?camada=registros$/);
  const nav = page.getByRole('navigation', { name: 'Catálogos do acervo' });
  await expect(nav.getByRole('link', { name: 'Registros' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await nav.getByRole('link', { name: 'Fontes' }).click();
  await expect(page).toHaveURL(/\/acervo\/fontes$/);
  await expect(page.locator('.source-row').first()).toBeVisible();
  // Sources share the fixed grid but never render as record cards.
  await expect(page.locator('.result-card')).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'Fontes' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Tudo' }).click();
  await expect(page).toHaveURL(/camada=tudo/);
  await expect(page.locator('.result-card').first()).toBeVisible();
});

test('the scope index separates core, context and out-of-scope records', async ({ page }) => {
  await page.goto('/acervo');
  await page
    .getByRole('navigation', { name: 'Catálogos do acervo' })
    .getByRole('link', { name: 'Registros' })
    .click();
  await expect(page).toHaveURL(/camada=registros/);
  const scope = page.getByRole('navigation', { name: 'Escopo' });
  await expect(scope.getByRole('link', { name: /^Núcleo\b/ })).toBeVisible();
  await expect(scope.getByRole('link', { name: /^Contexto\b/ })).toBeVisible();
  await expect(scope.getByRole('link', { name: /^Fora\b/ })).toBeVisible();
  await scope.getByRole('link', { name: /^Fora\b/ }).click();
  await expect(page).toHaveURL(/escopo=fora/);
  const active = page.getByLabel('Filtros ativos');
  await expect(active).toContainText('Escopo: Fora');
  // The scope filter narrows the archive; the first page shows at most one page of records.
  await expect(page.locator('.result-card')).not.toHaveCount(0);
  await active.getByRole('link', { name: 'Remover Escopo: Fora' }).click();
  await expect(page).not.toHaveURL(/escopo=/);
  await expect(page.locator('.result-card')).toHaveCount(18);
});

test('a phone opens the catalogue tree from the filters panel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/acervo');
  await page.getByRole('button', { name: /Filtros/ }).click();
  const nav = page.getByRole('navigation', { name: 'Catálogos do acervo' });
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: 'Pessoas' }).click();
  await expect(page).toHaveURL(/\/acervo\/pessoas$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pessoas');
  await expect(page.getByLabel('Procurar no acervo', { exact: true })).toBeVisible();
});

test('the place catalogues separate countries, states, cities and sites', async ({ page }) => {
  for (const [path, title, kind] of [
    ['/acervo/paises', 'Países', 'País'],
    ['/acervo/estados', 'Estados', 'Estado'],
    ['/acervo/cidades', 'Cidades', 'Cidade'],
    ['/acervo/locais', 'Locais', 'Local'],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    expect(await page.locator('.result-card').count()).toBeGreaterThan(0);
    await expect(page.locator('.result-card .card-kind').first()).toContainText(kind);
  }
  await page.goto('/verbete/alemanha/');
  const flag = page.locator('.hero-media img');
  await expect(flag).toHaveAttribute(
    'src',
    /(Flag_of_Germany|\/m\/[a-f0-9]{64}\.(png|jpe?g|webp|svg))/,
  );
  await expect(page.locator('.hero')).toHaveClass(/hero--flag/);
});

test('a type filter in the URL stays removable without the old type index', async ({ page }) => {
  await page.goto('/acervo?camada=registros&tipo=pessoa');
  const active = page.getByLabel('Filtros ativos');
  await expect(active).toContainText('Tipo: Pessoa');
  await active.getByRole('link', { name: 'Remover Tipo: Pessoa' }).click();
  await expect(page).not.toHaveURL(/tipo=/);
  await expect(page.getByRole('navigation', { name: 'Catálogos do acervo' })).toBeVisible();
});

test('universal search starts at home, handles aliases and keeps filters through a permanent page', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Buscar no acervo', { exact: true }).fill('guimaraes silveira');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page).toHaveURL(/acervo\?q=guimaraes/);
  const results = page.getByRole('region', { name: 'Resultados da busca' });
  await results
    .getByRole('link')
    .filter({ has: page.locator('strong', { hasText: /^Ulysses Guimarães$/ }) })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ulysses Guimarães');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Pessoas');
  await expect(page.getByRole('button', { name: 'Copiar link', exact: true })).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://atlas.bellussi.dev/verbete/ulysses-guimaraes/',
  );
  await page.getByRole('link', { name: 'Voltar aos resultados' }).click();
  await expect(page.getByLabel('Procurar no acervo', { exact: true })).toHaveValue(
    'guimaraes silveira',
  );
  const nav = page.getByRole('navigation', { name: 'Catálogos do acervo' });
  await nav.getByRole('link', { name: 'Pessoas' }).click();
  await expect(page).toHaveURL(/\/acervo\/pessoas$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pessoas');
  await page.goBack();
  await expect(nav.getByRole('link', { name: 'Tudo' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByLabel('Procurar no acervo', { exact: true })).toHaveValue(
    'guimaraes silveira',
  );
  await page.goForward();
  await expect(nav.getByRole('link', { name: 'Pessoas' })).toHaveAttribute('aria-current', 'page');
  await page.reload({ waitUntil: 'networkidle' });
  await expect(nav.getByRole('link', { name: 'Pessoas' })).toHaveAttribute('aria-current', 'page');
  await page
    .getByLabel('Procurar no acervo', { exact: true })
    .fill('nenhum-registro-com-este-nome');
  await page.getByRole('button', { name: 'Pesquisar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Nenhum registro encontrado' })).toBeVisible();
  await results.getByRole('link', { name: 'Limpar busca e filtros' }).click();
  await expect(results.getByRole('article').first()).toBeVisible();
});

test('catalogues expose actual records and permanent pages update when following a relation', async ({
  page,
}) => {
  for (const [path, title] of [
    ['/acervo/entidades', 'Entidades'],
    ['/acervo/pessoas', 'Pessoas'],
    ['/acervo/obras', 'Obras'],
    ['/acervo/ideologias', 'Ideologias'],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    expect(await page.locator('.results article').count()).toBeGreaterThan(0);
    expect(
      await page
        .locator('.results article a')
        .evaluateAll((links) =>
          links.every((a) => a.getAttribute('href')?.startsWith('/verbete/')),
        ),
    ).toBe(true);
  }
  await page.goto('/verbete/karl-marx');
  await expect(page).toHaveTitle('Karl Marx — ATLAS');
  await page
    .locator('.connection')
    .getByRole('link', { name: 'O capital: volume I', exact: true })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('O capital: volume I');
  await expect(page).toHaveTitle('O capital: volume I — ATLAS');
  await expect(
    page.locator('.connection').getByRole('link', { name: 'Karl Marx', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Abrir esta fonte no índice' }).first().click();
  await expect(page).toHaveURL(/\/acervo\/fontes(\?pagina=\d+)?#source-/);
  await expect(page.locator(new URL(page.url()).hash)).toBeVisible();
});

test('contextual exploration opens the matching permanent entity page', async ({ page }) => {
  await page.goto('/leitura/marxismo');
  await page.locator('#conceitos .knowledge-term').first().click();
  const dialog = page.getByRole('dialog');
  const title = (await dialog.locator('h2').textContent())!.trim();
  await dialog.getByRole('link', { name: /Abrir o verbete de/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(page).toHaveURL(/\/verbete\//);
});

test('book records offer a direct Amazon link and other works do not', async ({ page }) => {
  await page.goto('/verbete/o-capital/');
  const buy = page.getByRole('link', { name: /Comprar na Amazon/ });
  await expect(buy).toHaveAttribute('href', /^https:\/\/www\.amazon\.com\.br\/s\?/);
  await expect(buy).toHaveAttribute('href', /i=stripbooks/);
  await expect(buy).toHaveAttribute('target', '_blank');
  expect(await buy.getAttribute('rel')).toContain('noopener');

  await page.goto('/verbete/futebol/');
  await expect(page.getByRole('link', { name: /Comprar na Amazon/ })).toHaveCount(0);
});

test('a record opens the graph with its node selected and the URL restores it', async ({
  page,
}) => {
  await page.goto('/verbete/karl-marx/');
  await page.getByRole('link', { name: 'Ver no grafo' }).click();
  await expect(page).toHaveURL(/\/grafos\?no=person-karl-marx/);
  await expect(page.locator('.detail')).toContainText('Karl Marx');

  await page.goto('/grafos?no=person-karl-marx');
  await expect(page.locator('.detail')).toContainText('Karl Marx');
});

test('all search destinations have prerendered HTML with matching title, canonical and fragments', async ({
  request,
}) => {
  // One request per search destination: the budget grows with the catalogue, not a fixed 30 s.
  test.setTimeout(300_000);
  const cache = 'generated/content-cache';
  const asset = async (hash: string) =>
    JSON.parse(await readFile(`${cache}/c/${hash}.json`, 'utf8'));
  const pointer = JSON.parse(await readFile(`${cache}/pointer.json`, 'utf8'));
  const manifest = await asset(pointer.manifest.sha256);
  // Same public origin as `scripts/seo.mjs` and `src/app/core/routing/site-url.ts`.
  const site = (process.env['ATLAS_SITE_URL'] || 'https://atlas.bellussi.dev').replace(/\/+$/, '');
  const index = (await asset(manifest.search.sha256)) as {
    path: string;
    title: string;
    fragment?: string;
  }[];
  const readingPaths = [
    '/leitura/marxismo',
    '/leitura/liberalismo',
    '/leitura/social-democracia',
    '/leitura/anarquismo',
  ];
  // Releases published before the /leitura prefix keep old reading paths in the search index;
  // the reading route redirects them, so the prerendered target is the canonical one.
  const legacyReadings = new Map([
    ['/marxismo', '/leitura/marxismo'],
    ['/liberalismo', '/leitura/liberalismo'],
    ['/social-democracia', '/leitura/social-democracia'],
    ['/anarquismo', '/leitura/anarquismo'],
    // The published release still indexes sources at the old top-level address.
    ['/fontes', '/acervo/fontes'],
  ]);
  const htmlByTarget = new Map<string, string>();
  for (const entry of index) {
    const target = legacyReadings.get(entry.path) ?? entry.path;
    let html = htmlByTarget.get(target);
    if (html === undefined) {
      const response = await request.get(target, {
        headers: { 'accept-encoding': 'identity', connection: 'close' },
      });
      expect(response.ok(), target).toBe(true);
      html = await response.text();
      htmlByTarget.set(target, html);
    }
    const pageTitle = readingPaths.includes(target)
      ? `${entry.title}: ideias e divergências`
      : target === '/acervo/fontes'
        ? 'Fontes'
        : entry.title;
    const title = pageTitle
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;');
    expect(html.match(/<title>(.*?)<\/title>/)?.[1], target).toBe(title + ' — ATLAS');
    expect(html.match(/property="og:title" content="([^"]*)"/)?.[1], target).toBe(
      title + ' — ATLAS',
    );
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    // The Pages host serves directory routes with a trailing slash; the canonical follows it.
    const canonicalTarget = target === '/' ? '/' : `${target.replace(/\/+$/, '')}/`;
    expect(canonical, target).toBe(site + canonicalTarget);
    if (entry.fragment && target !== '/acervo/fontes')
      expect(html).toContain('id="' + entry.fragment + '"');
    // Sources are paginated: page 1 carries the pager and its own anchors; later anchors are
    // resolved in the browser by /acervo/fontes, as covered in pages.spec.ts.
    if (target === '/acervo/fontes') expect(html).toContain('Páginas de resultados');
  }
});

for (const path of [
  '/acervo?q=xyzzy',
  '/acervo/fontes',
  '/acervo/paises',
  '/acervo/cidades',
  '/acervo/pessoas',
  '/verbete/karl-marx',
]) {
  test(`${path} reflows at 320px and has no serious axe findings`, async ({ page }) => {
    test.setTimeout(path === '/acervo/fontes' ? 90_000 : 30_000);
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const violations = await auditPage(page);
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
}

test('the catalogue skip link focuses its content on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/acervo');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#conteudo')).toBeFocused();
});

test('missing and unavailable entries provide recovery without external return links', async ({
  page,
}) => {
  await page.goto('/acervo/pessoas?tipo=invalid');
  await expect(page.getByRole('heading', { name: 'Nenhum registro encontrado' })).toBeVisible();
  await page.goto('/verbete/karl-marx?origem=https://evil.test');
  await expect(page.getByRole('link', { name: 'Voltar aos resultados' })).toHaveCount(0);
  await page.goto('/acervo');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Acervo');
  await page.getByRole('main').getByRole('link', { name: 'Limpar busca e filtros' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Acervo');
});

test('entity records render declarative recipes cleanly at desktop and mobile viewports', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const cases = [
    {
      path: '/verbete/karl-marx',
      sections: ['#person-timeline', '#person-works', '#person-influences'],
    },
    {
      path: '/verbete/o-capital-volume-i',
      sections: ['#work-authorship', '#work-themes', '#work-reception'],
    },
    {
      path: '/verbete/russian-revolution',
      sections: ['#event-sequence', '#event-places', '#event-participants'],
    },
  ] as const;
  const viewports = [
    { width: 1440, height: 900 },
    { width: 320, height: 740 },
  ] as const;

  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const entry of cases) {
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.goto(entry.path);
      for (const selector of entry.sections) {
        await expect(page.locator(selector)).toBeVisible();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      const violations = await auditPage(page);
      expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual(
        [],
      );
    }
  }
});
