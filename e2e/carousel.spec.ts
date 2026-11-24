import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './content-fixture';

test('positions spectrum switches axes, reveals evidence and stays accessible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/leitura/marxismo/');
  const region = page.locator('#debates app-positions-estimate .spectrum');
  await region.scrollIntoViewIfNeeded();
  await expect(region).toBeVisible();

  const rows = region.locator('.spectrum-row');
  expect(await rows.count()).toBeGreaterThan(0);

  const poderTab = page
    .locator('#debates app-positions-estimate .axis-tab')
    .filter({ hasText: 'Limites do Estado' });
  await poderTab.click();
  await expect(poderTab).toHaveAttribute('aria-pressed', 'true');
  await expect(region.locator('.spectrum-title')).toHaveText('Limites ao poder do Estado');

  const firstRow = rows.first();
  await firstRow.locator('.claims summary').click();
  await expect(firstRow.locator('.claims')).toHaveJSProperty('open', true);

  const violations = (await new AxeBuilder({ page }).analyze()).violations;
  expect(
    violations.filter((item) => item.impact === 'critical' || item.impact === 'serious'),
  ).toEqual([]);
});

test('positions spectrum keeps axis tabs and evidence usable on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/leitura/marxismo/');
  const positions = page.locator('#debates app-positions-estimate');
  await positions.scrollIntoViewIfNeeded();

  const tabs = positions.locator('.axis-tab');
  expect(await tabs.count()).toBeGreaterThan(0);
  const small = await tabs.evaluateAll(
    (buttons) => buttons.filter((button) => button.getBoundingClientRect().height < 43).length,
  );
  expect(small).toBe(0);

  const first = positions.locator('.spectrum-row').first();
  await first.scrollIntoViewIfNeeded();
  await expect(first.locator('.entity-name')).toBeVisible();
  await first.locator('.claims summary').click();
  await expect(first.locator('.claims')).toHaveJSProperty('open', true);
  await expect(first.locator('.claim-sources a').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const violations = (await new AxeBuilder({ page }).analyze()).violations;
  expect(
    violations.filter((item) => item.impact === 'critical' || item.impact === 'serious'),
  ).toEqual([]);
});

test('relations read as sentences, filter by type chips and open each side', async ({ page }) => {
  await page.goto('/leitura/marxismo/');
  const relations = page.locator('.relations').first();
  const items = relations.locator('.relation-item');
  const total = await items.count();
  expect(total).toBeGreaterThan(1);
  await expect(items.first().locator('.relation-sentence')).toContainText(/\w+ \w+/);
  const chips = relations.locator('.relation-chip');
  await expect(chips.first()).toHaveAttribute('aria-pressed', 'true');
  await chips.nth(1).click();
  await expect(chips.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(chips.first()).toHaveAttribute('aria-pressed', 'false');
  await items.first().locator('.relation-party').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
