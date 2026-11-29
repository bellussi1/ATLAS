import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import AxeBuilder from '@axe-core/playwright';

import { expect, type Page, test } from './content-fixture';

test('expanded catalogues expose grounded country/regime profiles and the other entity kinds', async ({
  page,
}) => {
  for (const [path, title] of [
    ['/acervo/paises', 'Países'],
    ['/acervo/regimes', 'Regimes'],
    ['/acervo/partidos', 'Partidos'],
    ['/acervo/instituicoes', 'Instituições'],
    ['/acervo/acontecimentos', 'Acontecimentos'],
    ['/acervo/conceitos', 'Conceitos'],
    ['/acervo/lugares', 'Lugares'],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    expect(await page.locator('.results article').count()).toBeGreaterThan(0);
  }
  await page.goto('/acervo/paises');
  await expect(page.locator('.results a[href^="/verbete/brasil?"]')).toBeVisible();
  await page.goto('/acervo/regimes');
  await expect(
    page.locator('.results a[href^="/verbete/brasil-recorte-constitucional-1988?"]'),
  ).toBeVisible();
  await page.goto('/acervo/lugares');
  await expect(page.locator('.results a[href^="/verbete/brasil?"]')).toHaveCount(0);
  await page.goto('/verbete/brasil');
  await expect(page.getByRole('region', { name: 'Perfil específico do registro' })).toContainText(
    'República Federativa do Brasil',
  );
  await page.goto('/verbete/portugal-recorte-constitucional-1976');
  const profile = page.getByRole('region', { name: 'Perfil específico do registro' });
  await expect(profile).toContainText('Não retroprojetar');
  await expect(profile).toContainText('artigo 2.º');
  await profile.getByRole('link', { name: 'Portugal', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portugal');
});

test('topic records are catalogued as concepts, while named happenings stay events', async ({
  page,
}) => {
  await page.goto('/acervo/conceitos?q=aborto');
  await expect(page.locator('.results a[href^="/verbete/aborto?"]')).toHaveCount(1);
  await page.goto('/acervo/acontecimentos?q=aborto');
  await expect(page.locator('.results a[href^="/verbete/aborto?"]')).toHaveCount(0);
  await page.goto('/acervo/acontecimentos?q=primeira%20guerra%20mundial');
  await expect(page.locator('.results a[href^="/verbete/primeira-guerra-mundial?"]')).toHaveCount(
    1,
  );
});

test('reviewed English text preserves identity, original evidence, review method and navigation history', async ({
  page,
}) => {
  await page.goto('/verbete/brasil');
  await page.goto('/verbete/brasil?idioma=en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brazil');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Brazil — ATLAS');
  await expect(page.locator('.record')).toContainText('AI-assisted');
  await expect(page.locator('.record')).toContainText('Sem revisão humana registrada');
  // The merged Brasil record lists several claims; each one carries the pending-review marker.
  await expect(page.locator('app-claim-references').first()).toContainText(
    'Editorial review pending',
  );
  await expect(page.getByRole('button', { name: 'Copy link', exact: true })).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://atlas.bellussi.dev/verbete/brasil/',
  );
  await expect(page.getByRole('region', { name: 'Perfil específico do registro' })).toHaveAttribute(
    'lang',
    'pt-BR',
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brazil');
  await expect(page).toHaveURL(/idioma=en/);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brasil');
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brazil');
});

test('English search finds translated narrative and keeps locale when returning to results', async ({
  page,
}) => {
  await page.goto('/acervo/paises?idioma=en&q=Federative');
  await expect(page.locator('.notice')).toContainText('No name matches');
  const results = page.getByRole('region', { name: 'Search results' });
  await results.getByRole('link', { name: /^País Brazil/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brazil');
  await page.getByRole('link', { name: 'Back to results' }).click();
  await expect(page).toHaveURL(/idioma=en/);
  await expect(
    page.getByRole('main').getByRole('searchbox', { name: 'Search the archive' }),
  ).toHaveValue('Federative');
});

test('missing or unsupported translations fall back explicitly and source drafts are not public assets', async ({
  page,
  request,
}) => {
  await page.goto('/verbete/karl-marx?idioma=en');
  await expect(page.locator('.language-notice')).toContainText('Reviewed translation unavailable');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Karl Marx');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'und');
  await page.goto('/verbete/brasil?idioma=es');
  await expect(page).toHaveURL(/idioma=es/);
  await expect(page.locator('.language-notice')).toBeVisible();
  expect((await request.get('/content/translations/catalogue.json')).status()).toBe(404);
  expect((await request.get('/content/translations/manifest.json')).status()).toBe(404);
  expect((await request.get('/content/translations/glossary.en.json')).status()).toBe(404);
});

test('expanded catalogues and translated records stay accessible and usable at 320px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of [
    '/acervo/regimes?idioma=en',
    '/acervo/partidos',
    '/verbete/brasil?idioma=en',
    '/verbete/portugal-recorte-constitucional-1976',
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const audit = await new AxeBuilder({ page }).analyze();
    expect(
      audit.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([]);
  }
  await page.screenshot({ path: 'output/playwright/editorial-regime-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/acervo/paises?idioma=en');
  await page.screenshot({
    path: 'output/playwright/editorial-countries-en-desktop.png',
    fullPage: true,
  });
});

test('header PT/EN switcher translates UI and content while preserving the current route and query params', async ({
  page,
}) => {
  await page.goto('/acervo/paises?q=Brasil');
  const banner = page.getByRole('banner');
  const nav = banner.getByRole('navigation');
  await expect(nav.getByRole('link', { name: 'Leituras', exact: true })).toBeVisible();

  const toggle = banner.locator('button.locale-toggle');
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-label', /Português \(Brasil\)/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await banner.getByRole('menuitemradio', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/acervo\/paises\?.*q=Brasil/);
  await expect(page).toHaveURL(/idioma=en/);
  await expect(toggle).toHaveAttribute('aria-label', /English/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(nav.getByRole('link', { name: 'Readings', exact: true })).toBeVisible();
  await expect(banner.getByRole('button', { name: 'Search', exact: true })).toBeVisible();

  await toggle.click();
  await banner.getByRole('menuitemradio', { name: /Português \(Brasil\)/ }).click();
  await expect(page).toHaveURL(/\/acervo\/paises\?q=Brasil/);
  await expect(page).not.toHaveURL(/idioma=en/);
  await expect(toggle).toHaveAttribute('aria-label', /Português \(Brasil\)/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(nav.getByRole('link', { name: 'Leituras', exact: true })).toBeVisible();
});

test('on-demand EN locale pack adds zero requests in PT-BR and hydrates when switching to English', async ({
  page,
}) => {
  const fixture = JSON.parse(
    await readFile(join('generated/testing', 'content-fixture.json'), 'utf8'),
  ) as {
    assets: Record<string, string>;
    manifest: { locales?: { en?: { entities?: { sha256: string } } } };
  };
  const enSha = fixture.manifest.locales?.en?.entities?.sha256;
  expect(enSha).toBeTruthy();
  const enKey = `c/${enSha}.json`;
  const requested: string[] = [];

  await page.route('**/content/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    const key = pathname.replace(/^\/content\//, '');
    requested.push(key);
    const body = fixture.assets[key];
    if (!body) {
      await route.fallback();
      return;
    }
    await route.fulfill({ contentType: 'application/json', body });
  });

  await page.goto('/');
  await page.locator('.site-header').getByRole('link', { name: 'Acervo', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Acervo');
  expect(requested).not.toContain(enKey);

  const toggle = page.getByRole('banner').locator('button.locale-toggle');
  await toggle.click();
  await page.getByRole('banner').getByRole('menuitemradio', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(requested.filter((key) => key === enKey)).toHaveLength(1);

  await page.locator('main a[href^="/acervo/paises"]').first().click();
  await page
    .getByRole('main')
    .getByRole('searchbox', { name: 'Search the archive' })
    .fill('Federative');
  await page
    .getByRole('main')
    .getByRole('searchbox', { name: 'Search the archive' })
    .press('Enter');
  const results = page.getByRole('region', { name: 'Search results' });
  await expect(results.getByRole('link', { name: /^País Brazil/ })).toBeVisible();
  expect(requested.filter((key) => key === enKey)).toHaveLength(1);
});

async function setupTrackedFixtureRoutes(page: Page) {
  const fixture = JSON.parse(
    await readFile(join('generated/testing', 'content-fixture.json'), 'utf8'),
  ) as {
    assets: Record<string, string>;
    manifest: {
      locales?: {
        en?: {
          entities?: { sha256: string };
          entityShards?: Record<string, { sha256: string }>;
          itineraries?: { sha256: string };
          readings?: Record<string, { sha256: string }>;
        };
      };
    };
  };
  const requested: string[] = [];

  await page.route('**/content/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    const key = pathname.replace(/^\/content\//, '');
    requested.push(key);
    const body = fixture.assets[key];
    if (!body) {
      await route.fallback();
      return;
    }
    await route.fulfill({ contentType: 'application/json', body });
  });

  return { fixture, requested };
}

test('on-demand EN itinerary translation adds zero requests in PT-BR and renders AI seal in EN', async ({
  page,
}) => {
  const { fixture, requested } = await setupTrackedFixtureRoutes(page);
  const enItSha = fixture.manifest.locales?.en?.itineraries?.sha256;
  expect(enItSha).toBeTruthy();
  const enItKey = `c/${enItSha}.json`;

  await page.goto('/');
  await page
    .locator('.site-header')
    .getByRole('link', { name: 'Itinerários', exact: true })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Itinerários');

  await expect(page.locator('a[href^="/itinerario/"]').first()).toBeVisible();

  // Paginate until trabalismo itinerary card is visible (the catalog spans many pages)
  const targetLink = page.locator('a[href="/itinerario/trabalhismo-e-estado-social"]').first();
  for (let i = 0; i < 40 && !(await targetLink.isVisible()); i++) {
    const nextBtn = page.locator('nav.pager button.pager__step').last();
    if ((await nextBtn.count()) > 0 && (await nextBtn.isEnabled())) {
      const prevFirstHref = await page
        .locator('a[href^="/itinerario/"]')
        .first()
        .getAttribute('href');
      await nextBtn.click();
      await expect(page.locator('a[href^="/itinerario/"]').first()).not.toHaveAttribute(
        'href',
        prevFirstHref ?? '',
      );
    } else {
      break;
    }
  }
  await targetLink.click();
  await page.waitForURL(/\/itinerario\/trabalhismo-e-estado-social\/?$/);
  await expect(page.locator('article.itinerary h1')).toBeVisible();
  expect(requested).not.toContain(enItKey);
  await expect(page.getByTestId('ai-translation-notice')).toHaveCount(0);

  await page.getByRole('banner').locator('button.locale-toggle').click();
  await page.getByRole('banner').getByRole('menuitemradio', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('article.itinerary')).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('ai-translation-notice')).toBeVisible();
  expect(requested.filter((key) => key === enItKey)).toHaveLength(1);
});

test('on-demand EN reading translation adds zero requests in PT-BR and loads only the active slug in EN', async ({
  page,
}) => {
  const { fixture, requested } = await setupTrackedFixtureRoutes(page);
  const readingsMap = fixture.manifest.locales?.en?.readings ?? {};
  const marxSha = readingsMap['marxismo']?.sha256;
  expect(marxSha).toBeTruthy();
  const marxKey = `c/${marxSha}.json`;
  const otherReadingKeys = Object.entries(readingsMap)
    .filter(([slug]) => slug !== 'marxismo')
    .map(([, ref]) => `c/${ref.sha256}.json`);

  await page.goto('/');
  await page.locator('.reading-line[data-reading="marxismo"]').click();
  await page.waitForURL(/\/leitura\/marxismo\/?$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Marxismo');
  expect(requested).not.toContain(marxKey);
  for (const key of otherReadingKeys) expect(requested).not.toContain(key);
  await expect(page.getByTestId('ai-translation-notice')).toHaveCount(0);

  await page.getByRole('banner').locator('button.locale-toggle').click();
  await page.getByRole('banner').getByRole('menuitemradio', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('article.ideology-page')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Marxism');
  await expect(page.getByTestId('ai-translation-notice')).toBeVisible();
  expect(requested.filter((key) => key === marxKey)).toHaveLength(1);
  for (const key of otherReadingKeys) expect(requested).not.toContain(key);
});

test('on-demand EN record translation adds zero requests in PT-BR and loads only the owning collection shard in EN', async ({
  page,
}) => {
  const { fixture, requested } = await setupTrackedFixtureRoutes(page);
  const enEntitiesSha = fixture.manifest.locales?.en?.entities?.sha256;
  const entityShards = fixture.manifest.locales?.en?.entityShards ?? {};
  const brazilShardSha = entityShards['atlas-constitutional-contexts']?.sha256;
  expect(enEntitiesSha).toBeTruthy();
  expect(brazilShardSha).toBeTruthy();
  const monolithicKey = `c/${enEntitiesSha}.json`;
  const brazilShardKey = `c/${brazilShardSha}.json`;
  const otherShardKeys = Object.entries(entityShards)
    .filter(([shard]) => shard !== 'atlas-constitutional-contexts')
    .map(([, ref]) => `c/${ref.sha256}.json`);

  await page.goto('/verbete/brasil');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brasil');
  expect(requested).not.toContain(monolithicKey);
  expect(requested).not.toContain(brazilShardKey);
  for (const key of otherShardKeys) expect(requested).not.toContain(key);

  await page.getByRole('banner').locator('button.locale-toggle').click();
  await page.getByRole('banner').getByRole('menuitemradio', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brazil');
  await expect(page.locator('.record')).toContainText('AI-assisted');
  expect(requested.filter((key) => key === brazilShardKey)).toHaveLength(1);
  expect(requested).not.toContain(monolithicKey);
  for (const key of otherShardKeys) expect(requested).not.toContain(key);
});
