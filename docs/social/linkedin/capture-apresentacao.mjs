#!/usr/bin/env node
/**
 * Capturas do post de apresentação do ATLAS (home, grafo e mapa), a partir da produção.
 *
 *   node docs/social/linkedin/capture-apresentacao.mjs
 *
 * Grava só JPEGs em `assets/` (home-hero, apresentacao-grafo, apresentacao-mapa).
 */
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const assetsDir = join(dirname(fileURLToPath(import.meta.url)), 'assets');
const BASE = 'https://atlas.bellussi.dev';

async function launch() {
  for (const opts of [{ channel: 'chrome', headless: true }, { channel: 'msedge', headless: true }, { headless: true }]) {
    try {
      return await chromium.launch(opts);
    } catch {}
  }
  throw new Error('Nenhum navegador disponível para Playwright.');
}

async function closePanels(page) {
  const start = page.locator('button.start__close').first();
  if ((await start.count()) > 0 && (await start.isVisible())) {
    await start.click();
    await page.waitForTimeout(350);
  }
  const legend = page.locator('button.chip[aria-expanded="true"]').filter({ hasText: /Legenda/i }).first();
  if ((await legend.count()) > 0 && (await legend.isVisible())) {
    await legend.click();
    await page.waitForTimeout(450);
  }
}

await mkdir(assetsDir, { recursive: true });
const browser = await launch();
try {
  const opts = { deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce' };

  const home = await (await browser.newContext({ ...opts, viewport: { width: 1100, height: 1000 } })).newPage();
  await home.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 60000 });
  await home.waitForTimeout(3500);
  await home.screenshot({ path: join(assetsDir, 'home-hero.jpg'), type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 1100, height: 1000 } });
  console.log('-> assets/home-hero.jpg');

  const canvas = await (await browser.newContext({ ...opts, viewport: { width: 1075, height: 960 } })).newPage();
  await canvas.goto(`${BASE}/grafos/`, { waitUntil: 'networkidle', timeout: 60000 });
  await canvas.waitForTimeout(3200);
  await closePanels(canvas);
  const search = canvas.locator('input[placeholder*="Buscar"], input[type="search"]').first();
  if ((await search.count()) > 0) {
    await search.click();
    await search.fill('Liberalismo');
    await canvas.waitForTimeout(600);
    await search.press('Enter');
    await canvas.waitForTimeout(2200);
  }
  await canvas.screenshot({ path: join(assetsDir, 'apresentacao-grafo.jpg'), type: 'jpeg', quality: 90 });
  console.log('-> assets/apresentacao-grafo.jpg');

  await canvas.setViewportSize({ width: 960, height: 1010 });
  await canvas.goto(`${BASE}/grafos/`, { waitUntil: 'networkidle', timeout: 60000 });
  await canvas.waitForTimeout(3500);
  await closePanels(canvas);
  await canvas.screenshot({
    path: join(assetsDir, 'apresentacao-grafo-capa.jpg'),
    type: 'jpeg',
    quality: 90,
    clip: { x: 0, y: 135, width: 960, height: 875 },
  });
  console.log('-> assets/apresentacao-grafo-capa.jpg');

  await canvas.setViewportSize({ width: 1036, height: 960 });
  await canvas.goto(`${BASE}/mapa/?anoDe=1914&anoAte=1945`, { waitUntil: 'networkidle', timeout: 60000 });
  await canvas.waitForTimeout(3000);
  await closePanels(canvas);
  await canvas.waitForTimeout(700);
  await canvas.screenshot({ path: join(assetsDir, 'apresentacao-mapa.jpg'), type: 'jpeg', quality: 90 });
  console.log('-> assets/apresentacao-mapa.jpg');
} finally {
  await browser.close();
}
