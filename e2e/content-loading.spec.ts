import { readFile } from 'node:fs/promises';

import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './content-fixture';

// The preview port serves the pinned release from /content (see src/index.html and scripts/preview.mjs),
// so the app's content requests go to that origin rather than the public R2 base.
const previewPort = process.env['ATLAS_PREVIEW_PORT'] ?? '4305';
const base = `http://127.0.0.1:${previewPort}/content`;

async function loadPointer() {
  return JSON.parse(await readFile('generated/content-cache/pointer.json', 'utf8'));
}

async function loadManifest() {
  const pointer = await loadPointer();
  return JSON.parse(
    await readFile(`generated/content-cache/c/${pointer.manifest.sha256}.json`, 'utf8'),
  );
}

test('home loads no graph; SPA navigation uses hashed assets once across both readings', async ({
  page,
}) => {
  const resources: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith(base))
      resources.push(new URL(request.url()).pathname.replace(/^\/content(?=\/)/, ''));
  });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  expect(resources).toEqual([]);
  await page.locator('.site-header').getByRole('link', { name: 'Leituras', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Leituras contínuas');
  await page
    .locator('.readings-index')
    .getByRole('link', { name: 'Marxismo', exact: true })
    .click();
  await expect(page.locator('h1')).toHaveText('Marxismo', { timeout: 20000 });
  const compiled = resources.filter((path) => /^\/c\/[a-f0-9]{64}\.json$/.test(path));
  const pointer = await loadPointer();
  const manifest = await loadManifest();
  if (manifest.bundle) {
    // The reading route downloads one packaged object: the per-reading self-contained package
    // when available, falling back to the shared lean reading bundle or full bundle.
    const marxismo =
      manifest.readingPackages?.['marxismo'] ?? manifest.readingBundle ?? manifest.bundle;
    const expected = [
      `/c/${marxismo.sha256}.json`,
      ...(pointer.mirror ? [`/c/${pointer.mirror.sha256}.json`] : []),
    ];
    expect(compiled).toHaveLength(expected.length);
    expect(new Set(compiled)).toEqual(new Set(expected));
    expect(resources.filter((path) => path === '/pointer.json')).toHaveLength(1);
    await page.locator('.site-header').getByRole('link', { name: 'Leituras', exact: true }).click();
    await expect(page.locator('h1')).toHaveText('Leituras contínuas');
    await page
      .locator('.readings-index')
      .getByRole('link', { name: 'Liberalismo', exact: true })
      .click();
    await expect(page.locator('h1')).toHaveText('Liberalismo', { timeout: 20000 });
    const liberalismo = manifest.readingPackages?.['liberalismo'];
    const expectedAfterSecond = liberalismo
      ? [...compiled, `/c/${liberalismo.sha256}.json`]
      : compiled;
    expect(resources.filter((path) => /^\/c\/[a-f0-9]{64}\.json$/.test(path))).toEqual(
      expectedAfterSecond,
    );
    return;
  }
  expect(compiled).toHaveLength(manifest.collections.length + manifest.ideologies.length + 4);
  expect(new Set(compiled).size).toBe(compiled.length);
  expect(compiled).toContain(`/c/${manifest.adjacency.sha256}.json`);
  await page.locator('.site-header').getByRole('link', { name: 'Leituras', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Leituras contínuas');
  await page
    .locator('.readings-index')
    .getByRole('link', { name: 'Liberalismo', exact: true })
    .click();
  await expect(page.locator('h1')).toHaveText('Liberalismo', { timeout: 20000 });
  expect(resources.filter((path) => /^\/c\/[a-f0-9]{64}\.json$/.test(path))).toEqual(compiled);
});

test('the graph loads the network bundle without the search and adjacency indexes', async ({
  page,
}) => {
  const resources: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith(base))
      resources.push(new URL(request.url()).pathname.replace(/^\/content(?=\/)/, ''));
  });
  await page.goto('/grafos');
  await expect(page.getByRole('group', { name: /^Grafo de verbetes e ligações/ })).toBeVisible();
  const pointer = await loadPointer();
  const manifest = await loadManifest();
  const compiled = resources.filter((path) => /^\/c\/[a-f0-9]{64}\.json$/.test(path));
  expect(compiled).not.toContain(`/c/${manifest.search.sha256}.json`);
  expect(compiled).not.toContain(`/c/${manifest.adjacency.sha256}.json`);
  if (manifest.networkBundle) {
    // The packaged projection already carries the compiled layouts.
    const expected = [
      `/c/${manifest.networkBundle.sha256}.json`,
      ...(pointer.mirror ? [`/c/${pointer.mirror.sha256}.json`] : []),
    ];
    expect(compiled).toHaveLength(expected.length);
    expect(new Set(compiled)).toEqual(new Set(expected));
    // A hard load gets the pointer from the prerender; an SPA arrival fetches it once.
    expect(resources.filter((path) => path === '/pointer.json').length).toBeLessThanOrEqual(1);
    return;
  }
  expect(compiled).toContain(`/c/${manifest.layouts.sha256}.json`);
  if (manifest.network) {
    // With the projection, the graph no longer downloads the collections.
    expect(compiled).toContain(`/c/${manifest.network.sha256}.json`);
    expect(
      compiled.every(
        (path) =>
          path === `/c/${manifest.layouts.sha256}.json` ||
          path === `/c/${manifest.network.sha256}.json`,
      ),
    ).toBe(true);
    return;
  }
  expect(
    compiled.every(
      (path) =>
        path === `/c/${manifest.layouts.sha256}.json` ||
        manifest.collections.some((entry) => path === `/c/${entry.sha256}.json`),
    ),
  ).toBe(true);
  // Older releases without the projection still hydrate small collections from TransferState.
  expect(
    compiled.some((path) =>
      manifest.collections.some((entry) => path === `/c/${entry.sha256}.json`),
    ),
  ).toBe(true);
});

test('opening the map does not prefetch the reading or full bundle', async ({ page }) => {
  const pointer = await loadPointer();
  const requests = new Set<string>();
  page.on('request', (request) => requests.add(new URL(request.url()).pathname.split('/').at(-1)!));
  await page.goto('/mapa');
  await expect(page.locator('canvas.globe-canvas')).toBeVisible();
  if (pointer.networkBundle) {
    await expect.poll(() => requests.has(`${pointer.networkBundle.sha256}.json`)).toBe(true);
    await page.getByRole('button', { name: /Surpreenda-me/i }).click();
    await expect(
      page.locator('#map-study-desk').getByRole('link', { name: /Abrir verbete/i }),
    ).toBeVisible();
    for (const entry of [pointer.readingBundle, pointer.bundle]) {
      if (entry) expect(requests.has(`${entry.sha256}.json`)).toBe(false);
    }
  }
});

test('SSR hydrates through the pinned release without duplicate HTTP', async ({ page }) => {
  const resources: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith(base)) resources.push(request.url());
  });
  await page.goto('/leitura/liberalismo/');
  await expect(page.getByRole('navigation', { name: 'Capítulos' })).toBeVisible();
  await page
    .getByRole('button', { name: /^John Locke: abrir contexto de / })
    .first()
    .click();
  await expect(page.getByRole('dialog')).toContainText('John Locke');
  expect(new Set(resources).size).toBe(resources.length);
  // The pointer may be fetched once by the app on this origin; it must never be repeated.
  expect(resources.filter((url) => url.endsWith('/pointer.json')).length).toBeLessThanOrEqual(1);
});

test('a failed content asset preserves the current page and offers a working retry', async ({
  page,
}) => {
  await page.goto('/leituras');
  await page.route(`${base}/pointer.json`, (route) => route.abort());
  await page
    .locator('.readings-index')
    .getByRole('link', { name: 'Liberalismo', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('A leitura não abriu');
  await expect(page.getByRole('alert')).toContainText('Você continua em Leituras contínuas.');
  await expect(page.locator('h1')).toContainText('Leituras contínuas');
  const audit = await new AxeBuilder({ page }).include('.navigation-failure').analyze();
  expect(
    audit.violations.filter((violation) =>
      ['critical', 'serious'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);
  await page.unroute(`${base}/pointer.json`);
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.locator('h1')).toHaveText('Liberalismo', { timeout: 20000 });
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('#conteudo')).toBeFocused();
});

test('a missing content object keeps the current page and retries after recovery', async ({
  page,
}) => {
  const pointer = JSON.parse(await readFile('generated/content-cache/pointer.json', 'utf8'));
  const bundle = `/c/${(pointer.readingPackages?.['liberalismo'] ?? pointer.readingBundle ?? pointer.bundle).sha256}.json`;
  await page.goto('/leituras');
  await page.route(`${base}${bundle}`, (route) =>
    route.fulfill({ status: 404, contentType: 'text/plain', body: 'missing object' }),
  );
  await page
    .locator('.readings-index')
    .getByRole('link', { name: 'Liberalismo', exact: true })
    .click();
  await expect(page.getByRole('alert')).toContainText('A leitura não abriu');
  await expect(page.getByRole('alert')).toContainText('Você continua em Leituras contínuas.');
  await page.unroute(`${base}${bundle}`);
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.locator('h1')).toHaveText('Liberalismo', { timeout: 20000 });
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('unknown record URL renders Registro não encontrado without redirecting', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    history.pushState(null, '', '/verbete/registro-inexistente-atlas-e2e');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page).toHaveURL(/\/verbete\/registro-inexistente-atlas-e2e$/);
  await expect(page.getByRole('heading', { name: 'Registro não encontrado' })).toBeVisible({
    timeout: 15000,
  });
  await expect(page.locator('.not-found__lead')).toContainText(
    'Este endereço não corresponde a um registro do acervo.',
  );
});

test('archive catalogue search with zero matches displays dedicated empty state', async ({
  page,
}) => {
  await page.goto('/acervo?q=zzzzinexistenteatlas9999');
  const empty = page.locator('.empty');
  await expect(empty).toBeVisible();
  await expect(empty).toContainText(
    'Nada corresponde a “zzzzinexistenteatlas9999” com os filtros atuais.',
  );
  await expect(empty.getByRole('link', { name: 'Limpar busca e filtros' })).toBeVisible();
});
