import { expect, type Page, test } from './content-fixture';

test('relations open stacked sheets that Esc and the back button lift one at a time', async ({
  page,
}) => {
  await page.goto('/leitura/marxismo/');
  await page.locator('button.record-card', { hasText: 'Karl Marx' }).first().click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.locator('h2')).toHaveText('Karl Marx');
  await expect(sheet.locator('.sheet-footer')).toContainText('Fonte');
  await sheet.locator('[data-connection]').nth(1).click();
  await expect(page.locator('.sheet-ghost')).toHaveCount(1);
  await expect(sheet.locator('h2')).not.toHaveText('Karl Marx');
  const second = await sheet.locator('h2').textContent();
  await sheet.locator('[data-connection]').nth(1).click();
  await expect(page.locator('.sheet-ghost')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(sheet.locator('h2')).toHaveText(second!);
  await page.goBack();
  await expect(sheet.locator('h2')).toHaveText('Karl Marx');
  await expect(page.locator('.sheet-ghost')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(page).toHaveURL(/\/leitura\/marxismo\/?$/);
});

test('graph terms explain themselves on focus and open their sheet on activation', async ({
  page,
}) => {
  await page.goto('/leitura/liberalismo/');
  const term = page.locator('.knowledge-term', { hasText: 'John Locke' }).first();
  await term.focus();
  const tip = page.locator(`#${await term.getAttribute('aria-describedby')}`);
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute('role', 'tooltip');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog').locator('h2')).toHaveText('John Locke');
  await expect(page.getByRole('dialog')).toContainText(
    (await tip.textContent())!
      .replace(/^Pessoa/, '')
      .split('…')[0]
      .slice(0, 30),
  );
});

test('on wide screens the sheet docks beside the page, which stays usable', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/leitura/marxismo/');
  const trigger = page.locator('button.record-card', { hasText: 'Karl Marx' }).first();
  await trigger.click();
  const panel = page.getByRole('dialog');
  await expect(panel).toHaveAttribute('aria-modal', 'false');
  await expect(panel.locator('h2').first()).toHaveText('Karl Marx');
  const box = (await panel.boundingBox())!;
  expect(box.x + box.width).toBeGreaterThan(1400);
  expect(box.width).toBeLessThan(560);
  // No horizontal scroll, and the page behind still takes clicks.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
  // Wide blocks may sit under the panel, so the next record is opened by keyboard.
  const engels = page.locator('button.record-card', { hasText: 'Friedrich Engels' }).first();
  await engels.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toHaveCount(1);
  await expect(panel.locator('#knowledge-context-title')).toHaveText('Friedrich Engels');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(trigger).not.toHaveAttribute('aria-expanded', 'true');
});

test('previous and next walk the reading order', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/leitura/marxismo/');
  await page.locator('button.record-card', { hasText: 'Karl Marx' }).first().click();
  const panel = page.getByRole('dialog');
  const title = panel.locator('#knowledge-context-title');
  const where = panel.locator('.context-position');
  await expect(where).toHaveText(/^\d+ de \d+$/);
  const first = (await title.textContent())!;
  const next = panel.getByRole('button', { name: /Próximo/ });
  const previous = panel.getByRole('button', { name: /Anterior/ });
  const canGoNext = await next.isEnabled();
  const away = canGoNext ? next : previous;
  const back = canGoNext ? previous : next;
  await away.click();
  await expect(title).not.toHaveText(first);
  await back.click();
  await expect(title).toHaveText(first);
});

test('on phones the panel fills the screen with a trapped focus, big targets and no overflow', async ({
  page,
}) => {
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/leitura/marxismo/');
    const trigger = page.locator('button.record-card', { hasText: 'Karl Marx' }).first();
    await trigger.click();
    const sheet = page.getByRole('dialog');
    await expect(sheet).toHaveAttribute('aria-modal', 'true');
    await expect(sheet.locator('#knowledge-context-title')).toHaveText('Karl Marx');
    await expect(async () => {
      const pane = (await page.locator('.atlas-context-pane').boundingBox())!;
      const screen = (await page.locator('.cdk-global-overlay-wrapper').boundingBox())!;
      expect(Math.round(pane.x)).toBe(Math.round(screen.x));
      expect(Math.round(pane.width)).toBe(Math.round(screen.width));
      expect(Math.round(pane.height)).toBe(800);
      const shifted = await page.evaluate(
        () => document.querySelector('app-root')!.getBoundingClientRect().x,
      );
      expect(Math.round(shifted)).toBe(-Math.round(screen.width));
    }).toPass();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    for (const name of ['Fechar contexto', 'Anterior', 'Próximo']) {
      const target = (await sheet.getByRole('button', { name: new RegExp(name) }).boundingBox())!;
      expect(target.height).toBeGreaterThanOrEqual(44);
    }
    for (let i = 0; i < 40; i++) await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(
      true,
    );
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});

/** Reading paragraph and page overflow: what the side panel must never cover or push sideways. */
async function reading(page: Page) {
  const paragraph = page.locator('[data-reading-column] p').nth(3);
  await expect(paragraph).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.classList.contains('atlas-panel-open')),
    )
    .toBe(true);
  const text = (await paragraph.boundingBox())!;
  return {
    right: Math.round(text.x + text.width),
    overflow: await page.evaluate(() =>
      Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ),
  };
}

async function openPanel(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/leitura/marxismo/', { waitUntil: 'networkidle' });
  const trigger = page.locator('button.record-card', { hasText: 'Karl Marx' }).first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  // Let the panel finish sliding into place before measuring.
  await page.waitForTimeout(400);
  return (await page.getByRole('dialog').boundingBox())!;
}

test('a docked panel pushes the text aside instead of covering it', async ({ page }) => {
  for (const width of [1440, 1024]) {
    const panel = await openPanel(page, width);
    const text = await reading(page);
    expect(text.right).toBeLessThanOrEqual(Math.round(panel.x) + 1);
    expect(text.overflow).toBe(0);
    await expect(page.locator('.site-header .menu-toggle')).toBeVisible();
    // Reflowing the entire reading on each animation frame stalls keyboard input.
    const transitions = await page.evaluate(() => getComputedStyle(document.body).transition);
    expect(transitions).not.toContain('padding');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    if (width === 1440) await expect(page.locator('.site-header .nav')).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.classList.contains('atlas-panel-open')),
      )
      .toBe(false);
  }
});

test('closing a docked panel respects the next scroll from the reader', async ({ page }) => {
  await openPanel(page, 1440);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const start = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(start);
  // Check again after the late router restoration window.
  await page.waitForTimeout(450);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(start);
});

test('below 64rem the panel takes the full width and the page slides out to the left', async ({
  page,
}) => {
  await openPanel(page, 800);
  const pane = (await page.locator('.atlas-context-pane').boundingBox())!;
  const screen = (await page.locator('.cdk-global-overlay-wrapper').boundingBox())!;
  expect(Math.round(pane.width)).toBe(Math.round(screen.width));
  const shifted = await page.evaluate(
    () => document.querySelector('app-root')!.getBoundingClientRect().x,
  );
  expect(shifted).toBeLessThan(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => document.querySelector('app-root')!.getBoundingClientRect().x))
    .toBe(0);
});
