import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const outPath = resolve(root, 'public/brand/og-atlas.png');

const [logoSvg, archivoB64, zillaRegB64, zillaBoldB64] = await Promise.all([
  readFile(resolve(root, 'public/brand/atlas-logo-inverse.svg'), 'utf8'),
  readFile(resolve(root, 'public/fonts/Archivo-latin-wdth-wght.woff2'), 'base64'),
  readFile(resolve(root, 'public/fonts/ZillaSlab-Regular.woff2'), 'base64'),
  readFile(resolve(root, 'public/fonts/ZillaSlab-Bold.woff2'), 'base64'),
]);

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Archivo';
    src: url(data:font/woff2;base64,${archivoB64}) format('woff2');
    font-weight: 100 900;
    font-stretch: 62.5% 125%;
  }
  @font-face {
    font-family: 'Zilla Slab';
    src: url(data:font/woff2;base64,${zillaRegB64}) format('woff2');
    font-weight: 400;
  }
  @font-face {
    font-family: 'Zilla Slab';
    src: url(data:font/woff2;base64,${zillaBoldB64}) format('woff2');
    font-weight: 700;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #211E1E;
    color: #EDE0D7;
    font-family: 'Zilla Slab', Georgia, serif;
  }
  .poster {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 58px 68px;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 52px;
    align-items: center;
    background: #211E1E;
  }
  .grain {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0.055;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  }
  .frame-border {
    position: absolute;
    inset: 22px;
    border: 1px solid rgba(237, 224, 215, 0.14);
    pointer-events: none;
  }
  .left {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    height: 100%;
    justify-content: space-between;
  }
  .logo-wrap {
    width: 210px;
  }
  .logo-wrap svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .copy {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: -8px;
  }
  .headline {
    font-family: 'Archivo', sans-serif;
    font-weight: 900;
    font-variation-settings: 'wght' 900, 'wdth' 112;
    font-size: 72px;
    line-height: 0.96;
    letter-spacing: -0.025em;
    color: #EDE0D7;
  }
  .headline .dot {
    color: #E40114;
  }
  .subtitle {
    font-family: 'Zilla Slab', serif;
    font-weight: 400;
    font-size: 26px;
    line-height: 1.38;
    color: rgba(237, 224, 215, 0.88);
    max-width: 560px;
  }
  .meta-bar {
    display: flex;
    align-items: center;
    gap: 16px;
    padding-top: 18px;
    border-top: 1px solid rgba(237, 224, 215, 0.22);
  }
  .domain {
    font-family: 'Archivo', sans-serif;
    font-weight: 700;
    font-variation-settings: 'wght' 700, 'wdth' 75;
    font-size: 19px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #EDBB5C;
  }
  .sep {
    width: 6px;
    height: 6px;
    background: #E40114;
  }
  .tagline {
    font-family: 'Archivo', sans-serif;
    font-weight: 600;
    font-variation-settings: 'wght' 600, 'wdth' 75;
    font-size: 16px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: rgba(237, 224, 215, 0.72);
  }
  .right {
    position: relative;
    z-index: 2;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .composition {
    width: 430px;
    height: 470px;
    position: relative;
  }
  .stamp-shadow {
    position: absolute;
    inset: 0;
    filter: drop-shadow(8px 8px 0px #0F0D0D);
  }
  .stamp {
    width: 100%;
    height: 100%;
    background: #EDE0D7;
    padding: 26px;
    display: grid;
    grid-template-rows: 1fr auto;
    gap: 18px;
    -webkit-mask-image:
      radial-gradient(circle at 12px 0, transparent 6px, #000 6.5px),
      radial-gradient(circle at 12px 100%, transparent 6px, #000 6.5px),
      radial-gradient(circle at 0 12px, transparent 6px, #000 6.5px),
      radial-gradient(circle at 100% 12px, transparent 6px, #000 6.5px);
    -webkit-mask-size: 24px 100%, 24px 100%, 100% 24px, 100% 24px;
    -webkit-mask-repeat: repeat-x, repeat-x, repeat-y, repeat-y;
    -webkit-mask-composite: source-in;
    mask-composite: intersect;
  }
  .mosaic {
    position: relative;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    grid-template-rows: 1fr 1fr;
    gap: 10px;
    background: #EDE0D7;
  }
  .cell {
    position: relative;
    overflow: hidden;
  }
  .cell-pau {
    background: #E40114;
    grid-column: 1;
    grid-row: 1;
  }
  .cell-ocre {
    background: #EDBB5C;
    grid-column: 2;
    grid-row: 1 / span 2;
  }
  .cell-jenipapo {
    background: #2C3052;
    grid-column: 1;
    grid-row: 2;
  }
  .halftone {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(33, 30, 30, 0.24) 1.5px, transparent 1.5px);
    background-size: 8px 8px;
  }
  .cell-mata-strip {
    height: 18px;
    background: #339A65;
  }
  .stamp-footer {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .stamp-caption {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #211E1E;
    font-family: 'Archivo', sans-serif;
    font-weight: 700;
    font-variation-settings: 'wght' 700, 'wdth' 75;
    font-size: 14px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .wires {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
</style>
</head>
<body>
  <main class="poster">
    <div class="grain"></div>
    <div class="frame-border"></div>
    <section class="left">
      <div class="logo-wrap">${logoSvg}</div>
      <div class="copy">
        <h1 class="headline">Tudo se liga<span class="dot">.</span></h1>
        <p class="subtitle">História, política, economia e sociedade como rede navegável, com fontes em cada afirmação.</p>
      </div>
      <div class="meta-bar">
        <span class="domain">atlas.bellussi.dev</span>
        <span class="sep"></span>
        <span class="tagline">Leituras · Grafo · Mapa · Acervo</span>
      </div>
    </section>
    <section class="right">
      <div class="composition">
        <div class="stamp-shadow">
          <div class="stamp">
            <div class="mosaic">
              <div class="cell cell-pau">
                <div class="halftone"></div>
              </div>
              <div class="cell cell-ocre"></div>
              <div class="cell cell-jenipapo"></div>
              <svg class="wires" viewBox="0 0 378 364" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 96 90 L 296 146 L 106 278 Z" stroke="#211E1E" stroke-width="2.5" />
                <circle cx="96" cy="90" r="8" fill="#EDE0D7" stroke="#211E1E" stroke-width="2.5" />
                <circle cx="296" cy="146" r="8" fill="#EDE0D7" stroke="#211E1E" stroke-width="2.5" />
                <circle cx="106" cy="278" r="8" fill="#EDE0D7" stroke="#211E1E" stroke-width="2.5" />
              </svg>
            </div>
            <div class="stamp-footer">
              <div class="cell-mata-strip"></div>
              <div class="stamp-caption">
                <span>Enciclopédia visual</span>
                <span>CC BY-SA 4.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
</body>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: outPath, type: 'png' });
  console.log('Generated:', outPath);
} finally {
  await browser.close();
}
