#!/usr/bin/env node
/**
 * Captura as telas usadas nos carrosséis a partir da produção (v0.4.0).
 *
 *   node docs/social/linkedin/capture-assets.mjs
 *
 * Não altera o site. Só grava JPEGs em `assets/` (pasta local ignorada pelo Git).
 */
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const assetsDir = join(here, 'assets');
const BASE = 'https://atlas.bellussi.dev';

const SIMPLE_SHOTS = [
  { file: 'home.jpg', url: `${BASE}/`, wait: 1800, scrollY: 0 },
  { file: 'leituras-atual.jpg', url: `${BASE}/leituras/`, wait: 1800, scrollY: 0 },
  { file: 'leitura-top.jpg', url: `${BASE}/leitura/marxismo/`, wait: 1800, scrollY: 0 },
  { file: 'leitura.jpg', url: `${BASE}/leitura/marxismo/`, wait: 1800, scrollY: 1350 },
  { file: 'karl-marx.jpg', url: `${BASE}/verbete/karl-marx/`, wait: 1800, scrollY: 0 },
  { file: 'fontes.jpg', url: `${BASE}/acervo/fontes/`, wait: 1800, scrollY: 0 },
  { file: 'privacidade.jpg', url: `${BASE}/privacidade/`, wait: 1800, scrollY: 0 },
  { file: 'itinerarios-v2.jpg', url: `${BASE}/itinerarios/`, wait: 1800, scrollY: 0 },
];

async function closePanels(page, { closeLegend = true } = {}) {
  const closeStart = page.locator('button.start__close').first();
  if ((await closeStart.count()) > 0 && (await closeStart.isVisible())) {
    await closeStart.click();
    await page.waitForTimeout(350);
  }
  if (closeLegend) {
    const legendToggle = page
      .locator('button.chip[aria-expanded="true"]')
      .filter({ hasText: /Legenda/i })
      .first();
    if ((await legendToggle.count()) > 0 && (await legendToggle.isVisible())) {
      await legendToggle.click();
      await page.waitForTimeout(450);
    }
  }
}

async function launchBrowser() {
  for (const opts of [
    { channel: 'chrome', headless: true },
    { channel: 'msedge', headless: true },
    { headless: true },
  ]) {
    try {
      return await chromium.launch(opts);
    } catch {}
  }
  throw new Error('Nenhum navegador Chrome, Edge ou Chromium disponível para Playwright.');
}

await mkdir(assetsDir, { recursive: true });
const browser = await launchBrowser();
try {
  // 1) Telas de página editorial (1440x1600)
  const pageCtx = await browser.newContext({
    viewport: { width: 1440, height: 1600 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const page = await pageCtx.newPage();

  for (const shot of SIMPLE_SHOTS) {
    console.log(`[capture] ${shot.url} (scrollY=${shot.scrollY})`);
    await page.goto(shot.url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(shot.wait);
    if (shot.scrollY > 0) {
      await page.evaluate((y) => window.scrollTo(0, y), shot.scrollY);
      await page.waitForTimeout(500);
    }
    await page.screenshot({
      path: join(assetsDir, shot.file),
      type: 'jpeg',
      quality: 88,
      fullPage: false,
    });
    console.log(`  -> assets/${shot.file}`);
  }
  // 1b) Leitura com ficha aberta e roteiro com edição brasileira (02-leituras)
  console.log(`[capture] ${BASE}/leitura/marxismo/ (ficha contextual aberta)`);
  await page.goto(`${BASE}/leitura/marxismo/`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1800);
  // Topo da leitura: nada passa por baixo do cabeçalho fixo.
  await page
    .locator('#introducao .knowledge-term')
    .filter({ hasText: /Karl Marx/ })
    .first()
    .click();
  await page.waitForTimeout(1200);
  await page.screenshot({
    path: join(assetsDir, 'leitura-ficha.jpg'),
    type: 'jpeg',
    quality: 88,
    fullPage: false,
  });
  console.log('  -> assets/leitura-ficha.jpg');

  console.log(`[capture] ${BASE}/leitura/marxismo/ (roteiro com edição brasileira aberta)`);
  await page.goto(`${BASE}/leitura/marxismo/`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1800);
  await page.evaluate(() => document.querySelector('#leituras').scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(500);
  await page
    .locator('#leituras button')
    .filter({ hasText: /Manifesto do Partido/ })
    .first()
    .click();
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    const h = [...document.querySelectorAll('#leituras h3, #leituras h4')].find((e) =>
      /Comece aqui/.test(e.textContent),
    );
    window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 140);
  });
  await page.waitForTimeout(600);
  await page.screenshot({
    path: join(assetsDir, 'roteiro-edicao.jpg'),
    type: 'jpeg',
    quality: 88,
    clip: { x: 0, y: 12, width: 1440, height: 1588 },
  });
  console.log('  -> assets/roteiro-edicao.jpg');
  await pageCtx.close();

  // 2) Telas interativas (Mapa e Grafo) em viewport focado (1120x960) com painéis recolhidos para leitura mobile
  const canvasCtx = await browser.newContext({
    viewport: { width: 1120, height: 960 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const cPage = await canvasCtx.newPage();

  // Mapa 1930 (capa do 10-mapa: globo grande + linha do tempo, sem painel direito nem legenda cobrindo)
  console.log(`[capture] ${BASE}/mapa/?ano=1930 (painéis fechados, foco no globo)`);
  await cPage.goto(`${BASE}/mapa/?ano=1930`, { waitUntil: 'networkidle', timeout: 60000 });
  await cPage.waitForTimeout(3000);
  await closePanels(cPage, { closeLegend: true });
  await cPage.waitForTimeout(700);
  await cPage.screenshot({
    path: join(assetsDir, 'mapa-1930.jpg'),
    type: 'jpeg',
    quality: 90,
    fullPage: false,
  });
  console.log('  -> assets/mapa-1930.jpg');

  // Mapa recorte 1914-1945 (evidência do 10-mapa: globo + régua de marcos + presets, sem painel direito)
  console.log(`[capture] ${BASE}/mapa/?anoDe=1914&anoAte=1945 (painéis fechados)`);
  await cPage.goto(`${BASE}/mapa/?anoDe=1914&anoAte=1945`, {
    waitUntil: 'networkidle',
    timeout: 60000,
  });
  await cPage.waitForTimeout(3000);
  await closePanels(cPage, { closeLegend: true });
  await cPage.waitForTimeout(700);
  await cPage.screenshot({
    path: join(assetsDir, 'mapa-recorte.jpg'),
    type: 'jpeg',
    quality: 90,
    fullPage: false,
  });
  console.log('  -> assets/mapa-recorte.jpg');

  // Grafo geral (capa de 03-grafos, 09-slider, 11-lacunas: sem painel direito nem legenda)
  console.log(`[capture] ${BASE}/grafos/ (painéis fechados, foco na rede)`);
  await cPage.goto(`${BASE}/grafos/`, { waitUntil: 'networkidle', timeout: 60000 });
  await cPage.waitForTimeout(3200);
  await closePanels(cPage, { closeLegend: true });
  await cPage.waitForTimeout(700);
  await cPage.screenshot({
    path: join(assetsDir, 'grafo-lacunas.jpg'),
    type: 'jpeg',
    quality: 90,
    fullPage: false,
  });
  await cPage.screenshot({
    path: join(assetsDir, 'grafo-local.jpg'),
    type: 'jpeg',
    quality: 90,
    fullPage: false,
  });
  console.log('  -> assets/grafo-lacunas.jpg & assets/grafo-local.jpg');

  const zoomBar = cPage.locator('.zoom.card').first();
  if ((await zoomBar.count()) > 0) {
    await zoomBar.screenshot({
      path: join(assetsDir, 'zoom-bar.jpg'),
      type: 'jpeg',
      quality: 92,
    });
    console.log('  -> assets/zoom-bar.jpg');
  }

  // Grafo com nó Liberalismo aberto (evidência de 03-grafos e 11-lacunas)
  console.log(`[capture] ${BASE}/grafos/ (nó Liberalismo aberto, legenda recolhida)`);
  const searchInput = cPage.locator('input[placeholder*="Buscar"], input[type="search"]').first();
  if ((await searchInput.count()) > 0) {
    await searchInput.click();
    await searchInput.fill('Liberalismo');
    await cPage.waitForTimeout(600);
    await searchInput.press('Enter');
    await cPage.waitForTimeout(2000);
  }
  await cPage.screenshot({
    path: join(assetsDir, 'grafo-detalhe.jpg'),
    type: 'jpeg',
    quality: 90,
    fullPage: false,
  });
  console.log('  -> assets/grafo-detalhe.jpg');
  await canvasCtx.close();
} finally {
  await browser.close();
}
