import { readFile } from 'node:fs/promises';

import AxeBuilder from '@axe-core/playwright';

import { expect, test, waitForHydration } from './content-fixture';

test('the graph page fills the window without page scroll and explains its legend', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.getByRole('heading', { name: 'Grafo do acervo', level: 1 })).toBeVisible();
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await expect(page.locator('.zoom__level')).toHaveText('100%');
  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight);
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
  const legend = page.getByRole('complementary', { name: 'Legenda e filtros' });
  await legend.locator('summary', { hasText: 'Tipos de nó' }).click();
  for (const name of [
    'Ideologias',
    'Pessoas',
    'Obras',
    'Países',
    'Formações políticas',
    'Influência',
    'Criação',
    'Filiação',
  ])
    await expect(legend.getByRole('button', { name: new RegExp(name) })).toBeVisible();
});

test('a narrow screen keeps reading actions visible and gives zoom controls room to tap', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/grafos?no=ideology-liberalism');
  await expect(page.locator('.canvas')).toHaveAttribute('data-renderer', 'sigma');
  await page.evaluate(() => document.fonts.ready);

  const detail = page.getByRole('complementary', { name: 'Detalhes do verbete' });
  const openEntry = detail.getByRole('link', { name: /Abrir o verbete/ });
  const openConnections = detail.getByRole('button', { name: 'Ver conexões' });
  await expect(openEntry).toBeInViewport({ ratio: 1 });
  await expect(openConnections).toBeInViewport({ ratio: 1 });

  await openConnections.press('Enter');
  await expect(detail.getByRole('heading', { name: /^Conexões/ })).toBeFocused();

  await detail.getByRole('button', { name: 'Recolher detalhes' }).click();
  const zoom = page.getByRole('button', { name: 'Aproximar', exact: true });
  const target = await zoom.boundingBox();
  expect(target?.width).toBeGreaterThanOrEqual(44);
  expect(target?.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('names a small, spread set of references at the global view and more up close', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/grafos');
  // The first card narrows the free area; label spread is measured over the whole map.
  await page.getByRole('button', { name: 'Fechar sugestões' }).click();
  await expect(page.locator('.labels text.label').first()).toBeVisible();
  const measure = () =>
    page.evaluate(() => {
      const labels = [...document.querySelectorAll('.labels text.label:not(.label--edge)')];
      const boxes = labels.map((text) => {
        const rect = text.getBoundingClientRect();
        return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
      });
      let overlaps = 0;
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)
            overlaps += 1;
        }
      const cells = new Set(
        boxes.map(
          (box) =>
            `${Math.floor(((box.left + box.right) / 2 / innerWidth) * 4)}:${Math.floor(
              ((box.top + box.bottom) / 2 / innerHeight) * 3,
            )}`,
        ),
      );
      return { count: labels.length, overlaps, cells: cells.size };
    });
  const fit = await measure();
  expect(fit.count).toBeGreaterThan(0);
  expect(fit.count).toBeLessThanOrEqual(12);
  expect(fit.overlaps).toBe(0);
  expect(fit.cells).toBeGreaterThanOrEqual(2);
  for (let step = 0; step < 3; step++)
    await page.getByRole('button', { name: 'Aproximar', exact: true }).click();
  await expect(page.locator('.labels text.label').first()).toBeVisible();
  const zoomed = await measure();
  expect(zoomed.count).toBeGreaterThan(0);
  expect(zoomed.count).toBeLessThanOrEqual(24);
  expect(zoomed.overlaps).toBe(0);
});

test('filters, searches and opens a node with a link to its entry', async ({ page }) => {
  await page.goto('/grafos');
  const legend = page.getByRole('complementary', { name: 'Legenda e filtros' });
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await legend.locator('summary', { hasText: 'Tipos de nó' }).click();
  const people = legend.getByRole('button', { name: /Pessoas/ });
  const before = await page.locator('[data-node]').count();
  await people.click();
  await expect(people).toHaveAttribute('aria-pressed', 'false');
  expect(await page.locator('[data-node]').count()).toBeLessThan(before);
  await legend.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(page.locator('[data-node]')).toHaveCount(before);

  await page.getByLabel('Buscar por nome').fill('Liberalismo');
  await page.getByLabel('Buscar por nome').press('Enter');
  const detail = page.getByRole('complementary', { name: 'Detalhes do verbete' });
  await expect(detail.getByRole('heading', { level: 2 })).toContainText('Liberalismo');
  await detail.getByRole('link', { name: /Abrir o verbete/ }).click();
  await expect(page).toHaveURL(/\/verbete\/liberalism\/?$/);
});

test('works from the keyboard and has no detectable accessibility violations', async ({ page }) => {
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await page.locator('[data-node]').first().focus();
  await page.keyboard.press('Enter');
  const detail = page.getByRole('complementary', { name: 'Detalhes do verbete' });
  await expect(detail.getByRole('link', { name: /Abrir o verbete/ })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('on a phone the legend opens as a drawer and the page still does not scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  );
  expect(overflow).toBe(false);
  const toggle = page.getByRole('button', { name: 'Legenda e filtros' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page
    .getByRole('complementary', { name: 'Legenda e filtros' })
    .locator('summary', { hasText: 'Tipos de nó' })
    .click();
  await expect(page.getByRole('button', { name: /Ideologias/ })).toBeVisible();
});

test('keyboard and mouse shortcuts: search, legend, zoom, shortcuts list and double click', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await page.keyboard.press('/');
  await expect(page.getByLabel('Buscar por nome')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const zoom = page.locator('.zoom__level');
  const before = await zoom.textContent();
  await page.keyboard.press('+');
  await expect(zoom).not.toHaveText(before ?? '');
  await page.keyboard.press('0');
  await expect(zoom).toHaveText(before ?? '');
  const toggle = page.getByRole('button', { name: 'Legenda e filtros' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('l');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('l');
  await page.keyboard.press('?');
  await expect(page.getByRole('region', { name: 'Atalhos' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('region', { name: 'Atalhos' })).toHaveCount(0);
  await page.locator('[data-node]').first().focus();
  await page.keyboard.press('Enter');
  // A larger graph takes longer to settle the selection; wait for it before opening the record.
  await expect(page).toHaveURL(/[?&]no=/);
  await page.keyboard.press('o');
  await expect(page).toHaveURL(/\/verbete\//);
});

test('floating panels keep a gap from the window edge', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  const box = await page.locator('#graph-controls').boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(8);
  expect(box!.y).toBeGreaterThanOrEqual(8);
  await page.locator('[data-node]').first().focus();
  await page.keyboard.press('Enter');
  const detail = await page
    .getByRole('complementary', { name: 'Detalhes do verbete' })
    .boundingBox();
  expect(1280 - (detail!.x + detail!.width)).toBeGreaterThanOrEqual(8);
});

test('on a phone the cards float above the map with a gap, and pinch zooms', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/grafos');
  await waitForHydration(page);
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await page.getByRole('button', { name: 'Legenda e filtros' }).click();
  const controls = page.locator('#graph-controls');
  await expect(controls).toBeVisible();
  const card = await controls.boundingBox();
  expect(card!.x).toBeGreaterThanOrEqual(8);
  expect(card!.x + card!.width).toBeLessThanOrEqual(390 - 8);
  await page.getByRole('button', { name: 'Legenda e filtros' }).click();
  const before = await page.locator('.zoom__level').textContent();
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, points: { x: number; y: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  const world = page.locator('.node-controls').first();
  const transform = await world.getAttribute('style');
  await touch('touchStart', [
    { x: 150, y: 400 },
    { x: 240, y: 400 },
  ]);
  await touch('touchMove', [
    { x: 184, y: 426 },
    { x: 274, y: 426 },
  ]);
  await expect.poll(() => world.getAttribute('style')).not.toBe(transform);
  await expect(page.locator('.zoom__level')).toHaveText(before ?? '');
  await touch('touchMove', [
    { x: 100, y: 400 },
    { x: 290, y: 400 },
  ]);
  await touch('touchEnd', []);
  await expect(page.locator('.zoom__level')).not.toHaveText(before ?? '');
});

for (const mobile of [false, true]) {
  test(`the 3D neighbourhood preserves the 2D state on ${mobile ? 'mobile' : 'desktop'}`, async ({
    page,
  }) => {
    await page.setViewportSize(mobile ? { width: 390, height: 780 } : { width: 1280, height: 800 });
    await page.goto('/grafos?no=person-karl-marx');
    await waitForHydration(page);
    await expect(page.locator('[data-node="person-karl-marx"]')).toBeVisible();
    const legend = page.getByRole('complementary', { name: 'Legenda e filtros' });
    const legendToggle = page.getByRole('button', { name: 'Legenda e filtros' });
    if (!(await legend.isVisible())) await legendToggle.click();
    await legend.locator('summary', { hasText: 'Tipos de nó' }).click();
    const books = legend.getByRole('button', { name: /^Obras/ });
    await books.click();
    await expect(books).toHaveAttribute('aria-pressed', 'false');
    await legendToggle.click();

    const detail = page.getByRole('complementary', { name: 'Detalhes do verbete' });
    await expect(detail.getByRole('heading', { name: 'Karl Marx', exact: true })).toBeVisible();
    const explore = detail.getByRole('button', { name: 'Explorar em 3D' });
    const zoom = page.locator('.zoom__level');
    const initialScale = await zoom.innerText();
    await explore.click();
    const dialog = page.getByRole('dialog', { name: 'Explorar em 3D' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Karl Marx', exact: true })).toBeVisible();
    const canvas = dialog.locator('canvas');
    await expect(canvas).toBeVisible();
    const image = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
    const beforeDrag = await image();
    const { x, y, width, height } = (await canvas.boundingBox())!;
    const start = { x: Math.round(x + width / 2), y: Math.round(y + height / 2) };
    const end = { x: start.x + 45, y: start.y + 20 };
    if (mobile) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [end] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    } else {
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(end.x, end.y, { steps: 4 });
      await page.mouse.up();
    }
    await expect.poll(image).not.toBe(beforeDrag);
    const beforeZoom = await image();
    if (mobile) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [
          { x: start.x - 25, y: start.y },
          { x: start.x + 25, y: start.y },
        ],
      });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [
          { x: start.x - 50, y: start.y },
          { x: start.x + 50, y: start.y },
        ],
      });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    } else {
      await page.mouse.move(start.x, start.y);
      await page.mouse.wheel(0, -160);
    }
    await expect.poll(image).not.toBe(beforeZoom);
    if (mobile) await dialog.getByRole('button', { name: 'Voltar ao 2D' }).click();
    else await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(explore).toBeFocused();
    await expect(detail.getByRole('heading', { name: 'Karl Marx', exact: true })).toBeVisible();
    await expect(zoom).toHaveText(initialScale);
    if (!(await legend.isVisible())) await legendToggle.click();
    await expect(books).toHaveAttribute('aria-pressed', 'false');
  });
}

const linkedNode =
  '[data-node]:not([aria-label$=", 0 ligações"]):not([aria-label$=", 1 ligação"]):not([aria-label$=", 2 ligações"]):not([aria-label$=", 3 ligações"])';

test('hovering a node shows only its neighbours and explains what it relates to', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator(linkedNode).first()).toBeVisible();
  const total = await page.locator('[data-node]').count();
  const spot = await page.locator(linkedNode).evaluateAll((nodes) => {
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      if (x > 400 && x < 850 && y > 250 && y < 580) return { x, y };
    }
    return null;
  });
  expect(spot).not.toBeNull();
  await page.mouse.move(spot!.x, spot!.y);
  await expect(page.locator('.labels .label.is-neighbour').first()).toBeVisible();
  expect(await page.locator('.labels .label.is-neighbour').count()).toBeGreaterThan(0);
  expect(await page.locator('.labels .label.is-neighbour').count()).toBeLessThan(total);
});

test('the wheel suppresses node hover while the map moves', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator(linkedNode).first()).toBeVisible();
  const spot = await page.locator(linkedNode).evaluateAll((nodes) => {
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      if (x > 400 && x < 850 && y > 250 && y < 580) return { x, y };
    }
    return null;
  });
  expect(spot).not.toBeNull();
  await page.mouse.move(spot!.x, spot!.y);
  await expect(page.locator('.tip')).toBeVisible();
  const stage = page.locator('.stage');
  await stage.evaluate((element) => {
    const observer = new MutationObserver(() => {
      if (!element.classList.contains('stage--busy') || element.querySelector('.tip')) return;
      element.setAttribute('data-test-hover-suppressed', 'true');
      observer.disconnect();
    });
    observer.observe(element, {
      attributes: true,
      attributeFilter: ['class'],
      subtree: true,
      childList: true,
    });
  });
  await page.mouse.wheel(0, -400);
  await expect(stage).toHaveAttribute('data-test-hover-suppressed', 'true');
});

test('a selected node lists each link with its reading, nature and reason', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await page.locator(linkedNode).first().focus();
  await page.keyboard.press('Enter');
  const detail = page.getByRole('complementary', { name: 'Detalhes do verbete' });
  const item = detail.locator('.links li').first();
  await expect(item.locator('.links__row')).toBeVisible();
  await expect(item.locator('.links__verb')).not.toBeEmpty();
  await expect(item.locator('.nature')).not.toBeEmpty();
  await expect(item.locator('.links__why')).not.toBeEmpty();
  await expect(item.locator('.links__go')).toBeVisible();
  await expect(detail.getByText(/conex(ão|ões) no acervo/)).toBeVisible();
  if (await detail.locator('.detail__more').count())
    await expect(detail.locator('.detail__more summary')).toContainText('Ler resumo completo');
});

test('nodes stay still and no region colour or name covers the map', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await expect(page.locator('[class*="drift"]')).toHaveCount(0);
  await expect(page.locator('.region-label')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('[data-node]').first()).toBeVisible();
});

test('the full-screen graph has no overview minimap', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await expect(page.locator('.minimap')).toHaveCount(0);
  await expect(page.getByRole('group', { name: /Visão geral do mapa/ })).toHaveCount(0);
});

test('zoomed out the links are plain lines; up close they carry their wording', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator(linkedNode).first()).toBeVisible();
  // Pick a linked node in the free middle, hover it, select it, and zoom around it; up close
  // its links carry their wording.
  const spot = await page.locator(linkedNode).evaluateAll((nodes) => {
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      if (x > 400 && x < 850 && y > 250 && y < 580) return { x, y };
    }
    return null;
  });
  expect(spot).not.toBeNull();
  await page.mouse.move(spot!.x, spot!.y);
  await expect(page.locator('.label--edge')).toHaveCount(0);
  await page.mouse.click(spot!.x, spot!.y);
  await expect(page.locator('[data-node][aria-pressed="true"]')).toHaveCount(1);
  await page.mouse.move(spot!.x, spot!.y);
  for (let step = 0; step < 4; step++) {
    await page.getByRole('button', { name: 'Aproximar', exact: true }).click();
  }
  await expect(async () => {
    const level = Number.parseInt((await page.locator('.zoom__level').textContent()) ?? '0', 10);
    expect(level).toBeGreaterThanOrEqual(180);
  }).toPass();
  await expect(page.locator('.stage')).not.toHaveClass(/stage--busy/, { timeout: 3000 });
  // Hover is suppressed while zooming; it returns on the next pointer move over a settled linked node.
  const findAfter = () =>
    page.locator(linkedNode).evaluateAll((nodes) => {
      for (const el of nodes) {
        const rect = el.getBoundingClientRect();
        const x = rect.x + rect.width / 2;
        const y = rect.y + rect.height / 2;
        if (x > 360 && x < 920 && y > 180 && y < 640) return { x, y };
      }
      return null;
    });
  let prev = await findAfter();
  let after = prev;
  await expect(async () => {
    await page.waitForTimeout(120);
    const next = await findAfter();
    expect(next).not.toBeNull();
    const old = prev;
    prev = next;
    expect(old).not.toBeNull();
    expect(Math.abs(next!.x - old!.x)).toBeLessThan(1);
    expect(Math.abs(next!.y - old!.y)).toBeLessThan(1);
    after = next;
  }).toPass();
  expect(after).not.toBeNull();
  await page.mouse.move(after!.x, after!.y);
  await expect(page.locator('.label--edge').first()).toBeVisible();
});

test('orders filter panels around nodes, path, relations and collapsed collections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  const controls = page.getByRole('complementary', { name: 'Legenda e filtros' });
  const titles = await controls.locator('details.panel summary h2').allTextContents();
  expect(titles.map((title) => title.trim())).toEqual([
    'Tipos de nó',
    'Caminho',
    'Tipos de ligação',
    'Coleções',
  ]);
  await expect(controls.locator('details.panel').nth(1)).toHaveAttribute('open', '');
  const collectionsPanel = controls.locator('details.panel').nth(3);
  await expect(collectionsPanel).not.toHaveAttribute('open', '');
  await collectionsPanel.locator('summary').click();
  await expect(collectionsPanel).toHaveAttribute('open', '');
});

test('mouse: the wheel zooms, dragging pans and a double click on the background zooms in', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  const zoom = page.locator('.zoom__level');
  const start = await zoom.textContent();
  const world = page.locator('.node-controls');
  const canvas = page.locator('.canvas');
  await expect(canvas).toHaveAttribute('data-renderer', 'sigma');
  const initialTransform = await world.getAttribute('style');
  await page.mouse.move(640, 420);
  await page.mouse.wheel(0, -400);
  await expect(zoom).not.toHaveText(start ?? '');
  await expect(world).not.toHaveAttribute('style', initialTransform ?? '');
  await expect(canvas.locator('.sigma-stage')).toBeVisible();
  const before = await world.getAttribute('style');
  await page.mouse.move(640, 700);
  const dragStartScale = await world.evaluate(
    (element) => new DOMMatrix(element.style.transform).a,
  );
  await page.mouse.down();
  await page.mouse.move(700, 660, { steps: 6 });
  await page.mouse.wheel(0, -140);
  const scale = () => world.evaluate((element) => new DOMMatrix(element.style.transform).a);
  await expect.poll(scale).toBeGreaterThan(dragStartScale);
  const zoomedScale = await scale();
  await page.mouse.move(735, 640, { steps: 4 });
  await page.mouse.up();
  await expect.poll(scale).toBeCloseTo(zoomedScale);
  await expect(world).not.toHaveAttribute('style', before ?? '');
  const level = await zoom.textContent();
  const background = await page.locator('.canvas').evaluate((canvas) => {
    const rect = canvas.getBoundingClientRect();
    for (let y = rect.top + 40; y < rect.bottom - 40; y += 24) {
      for (let x = rect.left + 40; x < rect.right - 40; x += 24) {
        if (document.elementFromPoint(x, y) === canvas) return { x, y };
      }
    }
    throw new Error('No visible canvas background');
  });
  await page.mouse.dblclick(background.x, background.y);
  await expect(zoom).not.toHaveText(level ?? '');
});

test('node names follow the camera during an active drag and zoom', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos?no=person-karl-marx');
  const label = page.locator('.labels text.label.is-selected').first();
  await expect(label).toBeVisible();
  const world = page.locator('.node-controls');
  const read = () =>
    label.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { x: rect.x, y: rect.y };
    });
  const before = await read();
  await page.mouse.move(600, 620);
  await page.mouse.down();
  await page.mouse.move(665, 655, { steps: 7 });
  await expect.poll(async () => (await read()).x - before.x).toBeCloseTo(65, 0);
  await expect.poll(async () => (await read()).y - before.y).toBeCloseTo(35, 0);

  const scale = () => world.evaluate((element) => new DOMMatrix(element.style.transform).a);
  const beforeZoom = await scale();
  await page.mouse.wheel(0, -100);
  await expect.poll(scale).toBeGreaterThan(beforeZoom);
  const zoomed = await read();
  await page.mouse.move(695, 675, { steps: 5 });
  await expect.poll(async () => (await read()).x - zoomed.x).toBeCloseTo(30, 0);
  await expect.poll(async () => (await read()).y - zoomed.y).toBeCloseTo(20, 0);
  await page.mouse.up();
});

test('the zoom slider batches the drag and settles when released', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  const stage = page.locator('.stage');
  const slider = page.locator('.zoom__slider');
  await expect(stage).not.toHaveClass(/stage--busy/);
  await slider.evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '300';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(stage).toHaveClass(/stage--busy/);
  await slider.evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '300';
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(stage).not.toHaveClass(/stage--busy/);
});

test('keyboard: search results walk with the arrows and Home reframes the map', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  const zoom = page.locator('.zoom__level');
  const start = await zoom.textContent();
  await page.keyboard.press('/');
  await page.keyboard.type('Li');
  await expect(page.locator('.search__results button').first()).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.search__results button').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Buscar por nome')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('complementary', { name: 'Detalhes do verbete' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('Home');
  await expect(zoom).toHaveText(start ?? '');
});

test('the archive is reachable from the sections menu', async ({ page }) => {
  await page.goto('/grafos');
  await expect(page.getByRole('link', { name: 'Ver como lista' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Seções' }).click();
  await page.getByRole('link', { name: 'Acervo', exact: true }).click();
  await expect(page).toHaveURL(/\/acervo/);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 780 } });

  test('a tap selects a node and opens its summary', async ({ page }) => {
    await page.goto('/grafos');
    await expect(page.locator(linkedNode).first()).toBeVisible();
    const spot = await page.locator(linkedNode).evaluateAll((nodes) => {
      for (const el of nodes) {
        const rect = el.getBoundingClientRect();
        const x = rect.x + rect.width / 2;
        const y = rect.y + rect.height / 2;
        if (x > 40 && x < 350 && y > 160 && y < 480) return { x, y };
      }
      return null;
    });
    expect(spot).not.toBeNull();
    await page.touchscreen.tap(spot!.x, spot!.y);
    await expect(
      page.getByRole('complementary', { name: 'Detalhes do verbete' }).getByRole('heading', {
        level: 2,
      }),
    ).toBeVisible();
  });
});

test('a click just beside a node icon still selects it, and names are not clickable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await expect(page.locator('[data-label]')).toHaveCount(0);
  // A linked node in the free middle of the stage, away from the floating panels.
  const spot = await page.locator(linkedNode).evaluateAll((nodes) => {
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      const cx = r.x + r.width / 2;
      const cy = r.y + r.height / 2;
      if (cx > 450 && cx < 800 && cy > 200 && cy < 600)
        return { x: r.right + 8, y: cy, id: el.getAttribute('data-node') };
    }
    return null;
  });
  expect(spot).not.toBeNull();
  await page.mouse.click(spot!.x, spot!.y);
  await expect(page.getByRole('complementary', { name: 'Detalhes do verbete' })).toBeVisible();
});

test('node selection keeps browser history for back and forward', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node="person-karl-marx"]')).toBeVisible();
  await page.locator('[data-node="person-karl-marx"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/no=person-karl-marx/);
  await page.locator('[data-node="person-friedrich-engels"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/no=person-friedrich-engels/);
  const detail = page.getByRole('complementary', { name: 'Detalhes do verbete' });
  await page.goBack();
  await expect(page).toHaveURL(/no=person-karl-marx/);
  await expect(detail.getByRole('heading', { level: 2 })).toContainText('Karl Marx');
  await page.goForward();
  await expect(page).toHaveURL(/no=person-friedrich-engels/);
  await expect(detail.getByRole('heading', { level: 2 })).toContainText('Friedrich Engels');
});

test('builds and reverses a path from selected entries and restores it from the URL', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/grafos?no=person-karl-marx');
  await expect(page.locator('[data-node="person-karl-marx"]')).toBeVisible();
  const controls = page.getByRole('complementary', { name: 'Legenda e filtros' });
  await controls
    .locator('.path-slot')
    .nth(0)
    .getByRole('button', { name: 'Usar selecionado' })
    .click();
  await expect(page).toHaveURL(/de=person-karl-marx/);
  await page.locator('[data-node="person-friedrich-engels"]').focus();
  await page.keyboard.press('Enter');
  await controls
    .locator('.path-slot')
    .nth(1)
    .getByRole('button', { name: 'Usar selecionado' })
    .click();
  await expect(page).toHaveURL(/para=person-friedrich-engels/);
  await expect(page.locator('#graph-path-summary')).toContainText(/passo/);
  await expect(controls.locator('.path-steps .path-step').first()).toContainText('Karl Marx');
  await expect(controls.getByRole('button', { name: 'Limpar caminho' })).toBeVisible();
  await expect(controls.getByRole('button', { name: 'Traçar caminho' })).toHaveCount(0);
  // Opening the shared link again restores the whole route, not only the selected entry.
  const shared = new URL(page.url());
  await page.goto(`${shared.pathname}${shared.search}`);
  await expect(page).toHaveURL(/de=person-karl-marx/);
  await expect(page).toHaveURL(/para=person-friedrich-engels/);
  await expect(page.locator('#graph-path-summary')).toContainText('Karl Marx');
  await expect(page.locator('#graph-path-summary')).toContainText('Friedrich Engels');
  await expect(page.locator('.node-selection')).not.toHaveCount(0);
});

test('the path mode picks two nodes and clears the route', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  const controls = page.getByRole('complementary', { name: 'Legenda e filtros' });
  await controls.getByRole('button', { name: 'Traçar caminho' }).click();
  await expect(controls.getByRole('button', { name: 'Cancelar caminho' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('[data-node="person-karl-marx"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/de=person-karl-marx/);
  await page.locator('[data-node="person-friedrich-engels"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/para=person-friedrich-engels/);
  const summary = page.locator('#graph-path-summary');
  await expect(summary).toContainText('Karl Marx');
  await expect(summary).toContainText('Friedrich Engels');
  await expect(summary).toContainText(/passo/);
  await controls.getByRole('button', { name: 'Limpar caminho' }).click();
  await expect(page).not.toHaveURL(/de=|para=/);
  await expect(page.locator('#graph-path-summary')).toHaveCount(0);
});

test('filters relation families with quick reset and toggles isolated entries inside collections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  const controls = page.getByRole('complementary', { name: 'Legenda e filtros' });
  const familyBtn = controls.getByRole('button', { name: /Influência/ });
  await familyBtn.click();
  await expect(familyBtn).toHaveAttribute('aria-pressed', 'false');
  await controls.getByRole('button', { name: 'Mostrar todas' }).click();
  await expect(familyBtn).toHaveAttribute('aria-pressed', 'true');
  const collectionsPanel = controls.locator('details.panel').nth(3);
  await collectionsPanel.locator('summary').click();
  const connectedToggle = collectionsPanel.getByRole('checkbox', {
    name: 'Ocultar verbetes sem ligação',
  });
  const before = await page.locator('[data-node]').count();
  await connectedToggle.check();
  expect(await page.locator('[data-node]').count()).toBeLessThanOrEqual(before);
  await connectedToggle.uncheck();
  await expect(page.locator('[data-node]')).toHaveCount(before);
});

test('loads the selected node’s assertions from its shard on demand', async ({ page }) => {
  const cache = 'generated/content-cache';
  const pointer = JSON.parse(await readFile(cache + '/pointer.json', 'utf8'));
  const manifest = JSON.parse(
    await readFile(cache + '/c/' + pointer.manifest.sha256 + '.json', 'utf8'),
  );
  const shards = Object.values<{ sha256: string }>(manifest.networkDetails ?? {});
  test.skip(!shards.length, 'This content release has inline assertions.');
  const urls = new Set(shards.map(({ sha256 }) => '/c/' + sha256 + '.json'));
  const requests: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname.replace(/^\/content\//, '/');
    if (urls.has(path)) requests.push(path);
  });
  await page.goto('/grafos');
  await expect(page.locator('[data-node]').first()).toBeVisible();
  await expect
    .poll(() =>
      page.locator('.node-controls').evaluate((world: HTMLDivElement) => world.style.transform),
    )
    .not.toMatch(/scale\(1\)$/);
  expect(requests).toEqual([]);

  const search = page.getByLabel('Buscar por nome');
  await search.fill('Karl Marx');
  await search.press('Enter');
  const panel = page.getByRole('complementary', { name: 'Detalhes do verbete' });
  await expect(panel.getByRole('heading', { level: 2 })).toContainText('Karl Marx');
  await expect(panel.locator('.claims li').first()).toBeVisible();
  expect(requests).toHaveLength(1);
});
