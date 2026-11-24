import {
  expect,
  openReadingFixture,
  routeContent,
  test,
  waitForHydration,
} from './content-fixture';

test('keywords open sourced context without moving the reading', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/leitura/marxismo/');
  const term = page.locator('#conceitos .knowledge-term').first();
  await expect(term).toBeVisible();
  await term.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await term.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('link').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(term).toBeFocused();
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(2);
});

test('following a connection starts the new context and restores the previous focus', async ({
  page,
}) => {
  await page.goto('/leitura/marxismo/');
  await page.locator('#vertentes .exploration-card').first().click();
  const dialog = page.getByRole('dialog');
  const group = dialog
    .locator('.context-connections details')
    .filter({ has: page.locator('button') })
    .first();
  if (!(await group.evaluate((details: HTMLDetailsElement) => details.open)))
    await group.locator('summary').click();
  const connection = group.locator('button').first();
  await connection.click();
  await expect(dialog.locator('h2')).toBeFocused();
  expect(await dialog.locator('.context-body').evaluate((e) => e.scrollTop)).toBe(0);
  await dialog
    .getByRole('navigation', { name: 'Percurso nesta leitura' })
    .getByRole('button')
    .last()
    .click();
  await expect(connection).toBeFocused();
  await page.keyboard.press('Escape');
});

test('argument cards and current cards expose evidence on touch', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  await routeContent(context);
  const page = await context.newPage();
  await page.goto('/leitura/marxismo/');
  await waitForHydration(page);
  await page.locator('#vertentes .exploration-card').first().tap();
  await expect(page.getByRole('dialog')).toContainText('Bernstein');
  await page.getByRole('button', { name: 'Fechar contexto' }).tap();
  await page.locator('#debates .argument-card .argument-card__open').first().tap();
  await expect(page.getByRole('dialog').getByRole('region', { name: 'Fontes' })).toContainText(
    'Bernstein',
  );
  await page.getByRole('button', { name: 'Fechar contexto' }).tap();
  await page.getByRole('button', { name: 'Estado e revolução', exact: true }).tap();
  await expect(page.locator('#debates')).toContainText('Réplica ainda não incorporada');
  await context.close();
});

test('chronology opens a record sheet and keeps the timeline in place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openReadingFixture(page, 'marxismo');
  const era = page.locator('#epocas .era-chart');
  await era.scrollIntoViewIfNeeded();
  const before = await era.boundingBox();
  await era
    .locator('.epoch-highlights .milestone-link')
    .filter({ hasText: 'Manifesto Comunista' })
    .first()
    .click();
  const dialog = page.getByRole('dialog', { name: 'Manifesto Comunista' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect((await era.boundingBox())?.height).toBe(before?.height);
});

test('the chronology stays readable and free of horizontal overflow on a phone', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 740 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openReadingFixture(page, 'marxismo');
  const era = page.locator('#epocas .era-chart');
  await expect(era).toBeVisible();
  await era.scrollIntoViewIfNeeded();
  await expect(era.locator('.era-epoch').first()).toBeVisible();
  await expect(era.locator('.epoch-highlights .milestone-link').first()).toBeVisible();
  await era.locator('.epoch-more summary').first().click();
  await expect(era.locator('.epoch-more').first()).toHaveJSProperty('open', true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('social-democracia renders structured epochs and omits an empty connections timeline', async ({
  page,
}) => {
  await page.goto('/leitura/social-democracia/');
  await expect(page.locator('#epocas .era-chart')).toBeVisible();
  await expect(page.locator('#epocas .chronology-empty')).toHaveCount(0);
  await expect(page.locator('#conexoes app-timeline-axis')).toHaveCount(0);
  await expect(page.locator('#conexoes')).not.toContainText('Pessoas e acontecimentos no tempo');
});

test('a term inside a context sheet opens another sheet and the trail returns', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/leitura/marxismo/');
  const trigger = page.getByRole('button', { name: /proletariado: abrir contexto/i }).first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('#knowledge-context-title')).toHaveText('Proletariado');
  const nested = dialog.getByRole('button', { name: /meios de produção: abrir contexto/i }).first();
  await nested.click();
  await expect(dialog.locator('#knowledge-context-title')).toHaveText('Meios de produção');
  await dialog
    .locator('.context-trail')
    .getByRole('button', { name: 'Proletariado', exact: true })
    .click();
  await expect(dialog.locator('#knowledge-context-title')).toHaveText('Proletariado');
});
