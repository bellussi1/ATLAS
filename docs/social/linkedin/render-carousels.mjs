import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../../..');

function dataUri(absPath, mime) {
  const buf = readFileSync(absPath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

const FONTS = {
  archivo: dataUri(resolve(repoRoot, 'public/fonts/Archivo-latin-wdth-wght.woff2'), 'font/woff2'),
  mono: dataUri(resolve(repoRoot, 'public/fonts/IBMPlexMono-Regular.woff2'), 'font/woff2'),
  zillaReg: dataUri(resolve(repoRoot, 'public/fonts/ZillaSlab-Regular.woff2'), 'font/woff2'),
  zillaSemi: dataUri(resolve(repoRoot, 'public/fonts/ZillaSlab-SemiBold.woff2'), 'font/woff2'),
  zillaBold: dataUri(resolve(repoRoot, 'public/fonts/ZillaSlab-Bold.woff2'), 'font/woff2'),
  zillaItalic: dataUri(resolve(repoRoot, 'public/fonts/ZillaSlab-Italic.woff2'), 'font/woff2'),
};

const LOGOS = {
  ink: dataUri(resolve(repoRoot, 'public/brand/atlas-logo.svg'), 'image/svg+xml'),
  inverse: dataUri(resolve(repoRoot, 'public/brand/atlas-logo-inverse.svg'), 'image/svg+xml'),
};

function asset(name) {
  return dataUri(resolve(here, 'assets', name), 'image/jpeg');
}

const ASSETS = {
  itinerario: asset('itinerario.jpg'),
  leiturasAtual: asset('leituras-atual.jpg'),
  leituraTop: asset('leitura-top.jpg'),
  leitura: asset('leitura.jpg'),
  leituraFicha: asset('leitura-ficha.jpg'),
  homeHero: asset('home-hero.jpg'),
  apresentacaoGrafo: asset('apresentacao-grafo.jpg'),
  apresentacaoGrafoCapa: asset('apresentacao-grafo-capa.jpg'),
  apresentacaoMapa: asset('apresentacao-mapa.jpg'),
  roteiroEdicao: asset('roteiro-edicao.jpg'),
  grafoLocal: asset('grafo-local.jpg'),
  grafoDetalhe: asset('grafo-detalhe.jpg'),
  karlMarx: asset('karl-marx.jpg'),
  fontes: asset('fontes.jpg'),
  home: asset('home.jpg'),
  zoomBar: asset('zoom-bar.jpg'),
  mapa1930: asset('mapa-1930.jpg'),
  mapaRecorte: asset('mapa-recorte.jpg'),
  grafoLacunas: asset('grafo-lacunas.jpg'),
  privacidade: asset('privacidade.jpg'),
  itinerariosV2: asset('itinerarios-v2.jpg'),
};

const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const BASE_CSS = `
  @font-face {
    font-family: 'Archivo';
    src: url('${FONTS.archivo}') format('woff2-variations');
    font-weight: 100 900;
    font-stretch: 62% 125%;
    font-style: normal;
  }
  @font-face {
    font-family: 'Zilla Slab';
    src: url('${FONTS.zillaReg}') format('woff2');
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: 'Zilla Slab';
    src: url('${FONTS.zillaItalic}') format('woff2');
    font-weight: 400;
    font-style: italic;
  }
  @font-face {
    font-family: 'Zilla Slab';
    src: url('${FONTS.zillaSemi}') format('woff2');
    font-weight: 600;
    font-style: normal;
  }
  @font-face {
    font-family: 'Zilla Slab';
    src: url('${FONTS.zillaBold}') format('woff2');
    font-weight: 700;
    font-style: normal;
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    src: url('${FONTS.mono}') format('woff2');
    font-weight: 400;
    font-style: normal;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :root {
    --paper: #fbf8f1;
    --surface: #fffdfa;
    --subtle: #e9e4da;
    --ink: #141211;
    --muted: #57544d;
    --border: #d9d4ca;
    --red: #b81d16;
    --ochre: #eec35a;
    --teal: #7fbdb5;
    --indigo: #363a5f;
    --green: #1e6b44;
    --green-light: #339a65;
    --sans: 'Archivo', 'Segoe UI', sans-serif;
    --serif: 'Zilla Slab', Georgia, serif;
    --mono: 'IBM Plex Mono', Consolas, monospace;
  }

  @page {
    size: 1080px 1350px;
    margin: 0;
  }

  html, body {
    width: 1080px;
    background: var(--paper);
    color: var(--ink);
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    font-family: var(--serif);
  }

  .slide {
    width: 1080px;
    height: 1350px;
    padding: 50px 60px 44px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
  }
  .slide:last-child {
    page-break-after: auto;
    break-after: auto;
  }

  .slide--paper { background: var(--paper); color: var(--ink); }
  .slide--ink { background: var(--ink); color: var(--paper); }
  .slide--red { background: var(--red); color: var(--paper); }
  .slide--indigo { background: var(--indigo); color: var(--paper); }
  .slide--green { background: var(--green); color: var(--paper); }

  .hdr {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 18px;
    border-bottom: 2px solid currentColor;
  }
  .slide--paper .hdr { border-bottom-color: var(--border); }
  .slide--ink .hdr { border-bottom-color: rgba(251, 248, 241, 0.2); }
  .slide--red .hdr, .slide--indigo .hdr, .slide--green .hdr { border-bottom-color: rgba(251, 248, 241, 0.28); }

  .logo {
    height: 36px;
    width: auto;
    display: block;
  }

  .eyebrow {
    font-family: var(--mono);
    font-size: 18px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    display: inline-flex;
    align-items: center;
    gap: 12px;
  }
  .eyebrow-badge {
    padding: 5px 12px;
    font-size: 15px;
    border: 2px solid currentColor;
  }
  .slide--paper .eyebrow-badge--tech {
    background: var(--indigo);
    color: var(--paper);
    border-color: var(--ink);
  }

  .body {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 26px 0 22px;
    gap: 20px;
  }

  .display {
    font-family: var(--sans);
    font-weight: 800;
    letter-spacing: -0.02em;
    word-spacing: 0.06em;
    line-height: 0.98;
  }
  .display--hero { font-size: 108px; line-height: 0.94; }
  .display--xl { font-size: 90px; line-height: 0.96; }
  .display--cta { font-size: 74px; line-height: 0.98; }
  .display--lg { font-size: 64px; line-height: 1.02; }

  .accent-red { color: var(--red); }
  .accent-ochre { color: var(--ochre); }

  .lead {
    font-family: var(--serif);
    font-size: 27px;
    line-height: 1.36;
    color: var(--muted);
  }
  .slide--ink .lead { color: rgba(251, 248, 241, 0.84); }
  .slide--red .lead, .slide--indigo .lead, .slide--green .lead { color: rgba(251, 248, 241, 0.92); }

  .cover-headline {
    flex-shrink: 0;
    border-top: 3px solid var(--ink);
    padding-top: 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .shot-frame {
    flex: 1;
    min-height: 0;
    position: relative;
    border: 3px solid var(--ink);
    background: var(--surface);
    box-shadow: 10px 10px 0 var(--ink);
    overflow: hidden;
  }
  .shot-frame img.shot {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .stamp {
    position: absolute;
    top: 22px;
    right: 22px;
    background: var(--red);
    color: var(--paper);
    border: 3px solid var(--ink);
    box-shadow: 5px 5px 0 var(--ink);
    padding: 12px 18px;
    font-family: var(--mono);
    font-size: 17px;
    line-height: 1.35;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    transform: rotate(-2deg);
    z-index: 4;
  }

  .inset-zoom {
    position: absolute;
    left: 22px;
    right: 22px;
    bottom: 20px;
    background: var(--surface);
    border: 3px solid var(--ink);
    box-shadow: 8px 8px 0 var(--red);
    padding: 16px 20px;
    z-index: 4;
  }
  .inset-zoom__tag {
    font-family: var(--mono);
    font-size: 14px;
    letter-spacing: 0.08em;
    color: var(--red);
    text-transform: uppercase;
    margin-bottom: 10px;
    display: block;
  }
  .inset-zoom img {
    width: 100%;
    height: auto;
    display: block;
    border: 2px solid var(--ink);
  }

  .pipe-sheet {
    flex: 1;
    min-height: 0;
    border: 3px solid var(--ink);
    background: var(--surface);
    box-shadow: 10px 10px 0 var(--indigo);
    padding: 36px 38px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 20px;
  }
  .pipe-kicker {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-family: var(--mono);
    font-size: 17px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--indigo);
  }
  .pipe-dot {
    width: 12px;
    height: 12px;
    background: var(--red);
    display: inline-block;
  }
  .pipe-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
    border-top: 2px solid var(--ink);
    border-bottom: 2px solid var(--ink);
    padding: 24px 0;
  }
  .pipe-stat__label {
    font-family: var(--mono);
    font-size: 15px;
    letter-spacing: 0.06em;
    color: var(--muted);
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .pipe-stat__val {
    font-family: var(--sans);
    font-weight: 800;
    font-size: 34px;
    color: var(--ink);
    line-height: 1.08;
  }
  .pipe-flow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-family: var(--mono);
    font-size: 16px;
  }
  .pipe-node {
    flex: 1;
    border: 2px solid var(--ink);
    background: var(--paper);
    padding: 14px 12px;
    text-align: center;
  }
  .pipe-node--prod {
    background: var(--ink);
    color: var(--paper);
    font-weight: 700;
  }
  .pipe-note {
    background: var(--ink);
    color: var(--paper);
    padding: 18px 22px;
    font-family: var(--mono);
    font-size: 17px;
    line-height: 1.45;
  }

  .paper-card {
    flex-shrink: 0;
    background: var(--paper);
    color: var(--ink);
    border: 3px solid var(--ink);
    box-shadow: 10px 10px 0 var(--red);
    padding: 24px 32px;
  }
  .slide--paper .paper-card {
    box-shadow: 10px 10px 0 var(--ink);
  }

  .table-head {
    display: flex;
    justify-content: space-between;
    font-family: var(--mono);
    font-size: 16px;
    letter-spacing: 0.08em;
    color: var(--muted);
    text-transform: uppercase;
    padding-bottom: 12px;
    border-bottom: 2px solid var(--ink);
  }

  .row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 20px;
    padding: 16px 0;
    border-bottom: 2px solid var(--border);
  }
  .row--spacious { padding: 30px 0; }
  .row:last-child { border-bottom: none; padding-bottom: 2px; }
  .row__left {
    display: flex;
    align-items: baseline;
    gap: 18px;
  }
  .row__num {
    font-family: var(--mono);
    font-size: 18px;
    color: var(--red);
    min-width: 28px;
  }
  .row__title {
    font-family: var(--serif);
    font-weight: 700;
    font-size: 28px;
    color: var(--ink);
  }
  .row__right {
    font-family: var(--mono);
    font-size: 19px;
    color: var(--ink);
    text-align: right;
  }

  .bars-card {
    background: var(--surface);
    border: 3px solid var(--ink);
    box-shadow: 10px 10px 0 var(--ink);
    padding: 38px 36px;
    display: flex;
    flex-direction: column;
    gap: 32px;
  }
  .bar-row {
    display: grid;
    grid-template-columns: 270px 1fr 110px;
    align-items: center;
    gap: 18px;
  }
  .bar-label {
    font-family: var(--serif);
    font-weight: 700;
    font-size: 25px;
    color: var(--ink);
  }
  .bar-track {
    height: 32px;
    background: var(--subtle);
    border: 2px solid var(--ink);
    position: relative;
  }
  .bar-fill {
    height: 100%;
    background: var(--ink);
  }
  .bar-fill--best { background: var(--red); }
  .bar-val {
    font-family: var(--mono);
    font-size: 21px;
    text-align: right;
    color: var(--ink);
  }

  .callout-strip {
    flex-shrink: 0;
    border: 3px solid var(--ink);
    background: var(--subtle);
    padding: 18px 24px;
  }
  .slide--ink .callout-strip {
    background: #1f1c1a;
    border-color: rgba(251, 248, 241, 0.35);
    color: var(--paper);
  }
  .slide--green .callout-strip {
    background: #17543a;
    border-color: rgba(251, 248, 241, 0.4);
    color: var(--paper);
  }
  .slide--green .callout-strip__kicker { color: var(--ochre); }
  .slide--green .accent-red { color: var(--ochre); }
  .stamp--green { background: var(--green); }
  .accent-green { color: var(--green); }
  .close-pill.close-pill--green { background: var(--green); }
  .callout-strip__kicker {
    font-family: var(--mono);
    font-size: 15px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 6px;
  }
  .slide--ink .callout-strip__kicker { color: var(--ochre); }
  .callout-strip__text {
    font-family: var(--serif);
    font-size: 23px;
    line-height: 1.34;
  }

  .mech-flow {
    flex-shrink: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
  }
  .mech-step {
    border: 2px solid rgba(251, 248, 241, 0.32);
    background: #1e1b19;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .mech-step__tag {
    font-family: var(--mono);
    font-size: 15px;
    letter-spacing: 0.08em;
    color: var(--ochre);
    text-transform: uppercase;
  }
  .mech-step__title {
    font-family: var(--sans);
    font-weight: 700;
    font-size: 23px;
    color: var(--paper);
    line-height: 1.15;
  }
  .mech-step__desc {
    font-family: var(--serif);
    font-size: 19px;
    color: rgba(251, 248, 241, 0.82);
    line-height: 1.32;
  }

  .scope-box {
    flex-shrink: 0;
    background: rgba(20, 18, 17, 0.24);
    border-left: 6px solid var(--ochre);
    padding: 20px 26px;
  }
  .scope-box__label {
    font-family: var(--mono);
    font-size: 15px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ochre);
    margin-bottom: 6px;
  }
  .scope-box__text {
    font-family: var(--serif);
    font-size: 25px;
    line-height: 1.34;
    color: var(--paper);
  }

  .close-box {
    flex-shrink: 0;
    background: var(--paper);
    color: var(--ink);
    border: 3px solid var(--ink);
    box-shadow: 12px 12px 0 var(--ink);
    padding: 28px 32px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .close-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
    border-bottom: 2px solid var(--border);
    padding-bottom: 12px;
  }
  .close-kicker {
    font-family: var(--mono);
    font-size: 15px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--red);
  }
  .close-author {
    font-family: var(--mono);
    font-size: 15px;
    background: var(--subtle);
    border: 2px solid var(--ink);
    padding: 5px 12px;
    color: var(--ink);
  }
  .close-title {
    font-family: var(--sans);
    font-weight: 800;
    font-size: 32px;
    line-height: 1.14;
    letter-spacing: -0.015em;
  }
  .close-body {
    font-family: var(--serif);
    font-size: 23px;
    line-height: 1.34;
    color: var(--muted);
  }
  .close-links {
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding-top: 12px;
    border-top: 2px solid var(--ink);
    font-family: var(--mono);
    font-size: 17px;
  }
  .close-link-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .close-pill {
    background: var(--ink);
    color: var(--paper);
    padding: 4px 10px;
    font-size: 14px;
    min-width: 112px;
    text-align: center;
    letter-spacing: 0.05em;
  }
  .close-pill--red { background: var(--red); }
  .close-pill--indigo { background: var(--indigo); }

  .ftr {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 16px;
    border-top: 2px solid currentColor;
    font-family: var(--mono);
    font-size: 19px;
  }
  .slide--paper .ftr { border-top-color: var(--border); color: var(--muted); }
  .slide--ink .ftr { border-top-color: rgba(251, 248, 241, 0.22); color: rgba(251, 248, 241, 0.8); }
  .slide--red .ftr, .slide--indigo .ftr, .slide--green .ftr { border-top-color: rgba(251, 248, 241, 0.3); color: rgba(251, 248, 241, 0.92); }

  .ftr__right {
    display: inline-flex;
    align-items: center;
    gap: 14px;
  }
  .swipe-cue {
    font-family: var(--mono);
    font-size: 16px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--red);
    font-weight: 600;
  }
  .page-pill {
    font-family: var(--mono);
    font-size: 18px;
    padding: 6px 14px;
    border: 2px solid currentColor;
    letter-spacing: 0.04em;
  }
  .slide--paper .page-pill {
    background: var(--ink);
    color: var(--paper);
    border-color: var(--ink);
  }
`;

function headerHtml({ dark, label, badgeText }) {
  const logoSrc = dark ? LOGOS.inverse : LOGOS.ink;
  const badge = badgeText
    ? `<span class="eyebrow-badge ${dark ? '' : 'eyebrow-badge--tech'}">${esc(badgeText)}</span>`
    : '';
  return `
    <header class="hdr">
      <img class="logo" src="${logoSrc}" alt="ATLAS" />
      <div class="eyebrow">${badge}<span>${esc(label)}</span></div>
    </header>
  `;
}

function footerHtml({ left, pageNum }) {
  const swipeCue = pageNum === 1 ? '<span class="swipe-cue">Deslize →</span>' : '';
  return `
    <footer class="ftr">
      <span>${esc(left)}</span>
      <div class="ftr__right">${swipeCue}<span class="page-pill">${pageNum} de 4</span></div>
    </footer>
  `;
}

function slideShell({ theme, headerLabel, headerBadge, footerLeft, pageNum, bodyHtml }) {
  const dark = theme !== 'paper';
  return `
    <section class="slide slide--${theme}">
      ${headerHtml({ dark, label: headerLabel, badgeText: headerBadge })}
      <main class="body">
        ${bodyHtml}
      </main>
      ${footerHtml({ left: footerLeft, pageNum })}
    </section>
  `;
}

function renderCoverVisual(post) {
  if (post.cover.kind === 'pipeline') {
    const c = post.cover;
    return `
      <div class="pipe-sheet">
        <div class="pipe-kicker"><span class="pipe-dot"></span><span>${esc(c.kicker)}</span></div>
        <div style="font-family: var(--serif); font-size: 32px; line-height: 1.32; color: var(--ink); font-weight: 600;">
          ${esc(c.summary)}
        </div>
        <div class="pipe-grid">
          ${c.stats
            .map(
              (s) => `
            <div>
              <div class="pipe-stat__label">${esc(s.label)}</div>
              <div class="pipe-stat__val">${esc(s.value)}</div>
            </div>`,
            )
            .join('')}
        </div>
        <div class="pipe-flow">
          ${c.flow
            .map(
              (n, i) => `
            <div class="pipe-node ${i === c.flow.length - 1 ? 'pipe-node--prod' : ''}">${esc(n)}</div>`,
            )
            .join('')}
        </div>
        <div class="pipe-note">${esc(c.note)}</div>
      </div>
    `;
  }

  const c = post.cover;
  const inset = c.insetImage
    ? `
      <div class="inset-zoom">
        <span class="inset-zoom__tag">${esc(c.insetLabel)}</span>
        <img src="${c.insetImage}" alt="" />
      </div>`
    : '';
  const stamp = c.stamp ? `<div class="stamp${c.stampTone ? ` stamp--${c.stampTone}` : ''}">${c.stamp.map(esc).join('<br>')}</div>` : '';

  return `
    <div class="shot-frame">
      <img class="shot" src="${c.image}" style="object-position: ${c.pos ?? 'center top'};" alt="" />
      ${stamp}
      ${inset}
    </div>
  `;
}

function renderSlide1(post) {
  const c = post.cover;
  const bodyHtml = `
    ${renderCoverVisual(post)}
    <div class="cover-headline">
      <h1 class="display ${c.heroSize ?? 'display--hero'}">
        ${esc(c.titleBefore)}<span class="accent-red">${esc(c.titleRed)}</span>
      </h1>
      <p class="lead">${esc(c.subtitle)}</p>
    </div>
  `;
  return slideShell({
    theme: 'paper',
    headerLabel: post.headerLabel,
    headerBadge: post.headerBadge,
    footerLeft: post.footerCover,
    pageNum: 1,
    bodyHtml,
  });
}

function renderSlide2(post) {
  const e = post.evidence;
  let middle = '';

  if (e.kind === 'screenshot') {
    middle = `
      <div class="shot-frame">
        <img class="shot" src="${e.image}" style="object-position: ${e.pos ?? 'center top'};" alt="" />
      </div>
      <div class="callout-strip">
        <div class="callout-strip__kicker">${esc(e.noteKicker)}</div>
        <div class="callout-strip__text">${esc(e.noteText)}</div>
      </div>
    `;
  } else if (e.kind === 'bars') {
    middle = `
      <div class="bars-card">
        <div class="table-head"><span>MÉTODO DE RECUPERAÇÃO</span><span>RECALL@10</span></div>
        ${e.bars
          .map(
            (b) => `
          <div class="bar-row">
            <div class="bar-label">${esc(b.label)}</div>
            <div class="bar-track"><div class="bar-fill ${b.best ? 'bar-fill--best' : ''}" style="width: ${b.pct}%;"></div></div>
            <div class="bar-val">${esc(b.value)}</div>
          </div>`,
          )
          .join('')}
      </div>
      <div class="callout-strip">
        <div class="callout-strip__kicker">${esc(e.noteKicker)}</div>
        <div class="callout-strip__text">${esc(e.noteText)}</div>
      </div>
    `;
  } else if (e.kind === 'table') {
    middle = `
      <div class="paper-card">
        <div class="table-head"><span>${esc(e.colA)}</span><span>${esc(e.colB)}</span></div>
        ${e.rows
          .map(
            (r, idx) => `
          <div class="row row--spacious">
            <div class="row__left">
              <span class="row__num">${String(idx + 1).padStart(2, '0')}</span>
              <span class="row__title">${esc(r.title)}</span>
            </div>
            <span class="row__right">${esc(r.right)}</span>
          </div>`,
          )
          .join('')}
      </div>
      <div class="callout-strip">
        <div class="callout-strip__kicker">${esc(e.noteKicker)}</div>
        <div class="callout-strip__text">${esc(e.noteText)}</div>
      </div>
    `;
  } else if (e.kind === 'slider') {
    middle = `
      <div class="paper-card" style="padding: 30px 32px;">
        <div class="table-head" style="margin-bottom: 22px;"><span>COMPONENTE REAL</span><span>CONTROLE 50% – 1200%</span></div>
        <img src="${e.image}" style="width: 100%; border: 2px solid var(--ink); display: block;" alt="" />
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div class="paper-card" style="padding: 28px; box-shadow: 8px 8px 0 var(--ink);">
          <div class="callout-strip__kicker">ANTES (INPUT DIRETO)</div>
          <div style="font-family: var(--serif); font-size: 25px; line-height: 1.38;">
            Cada pixel movido no range recalculava 1.316 nós e 2.508 ligações fora de .stage--busy.
          </div>
        </div>
        <div class="paper-card" style="padding: 28px; box-shadow: 8px 8px 0 var(--red);">
          <div class="callout-strip__kicker">DEPOIS (RAF + BUSY)</div>
          <div style="font-family: var(--serif); font-size: 25px; line-height: 1.38;">
            Um frame por vez durante o arraste em translate3d na GPU, e nitidez exata ao soltar no change.
          </div>
        </div>
      </div>
    `;
  }

  const subtitleHtml = e.subtitle
    ? `<p class="lead" style="margin-top: 12px;">${esc(e.subtitle)}</p>`
    : '';
  const bodyHtml = `
    <div style="flex-shrink: 0;">
      <h2 class="display display--lg">
        ${esc(e.titleBefore)}<span class="accent-red">${esc(e.titleRed)}</span>${esc(e.titleAfter ?? '')}
      </h2>
      ${subtitleHtml}
    </div>
    ${middle}
  `;

  return slideShell({
    theme: e.theme ?? 'paper',
    headerLabel: post.headerLabel,
    headerBadge: post.headerBadge,
    footerLeft: e.footer,
    pageNum: 2,
    bodyHtml,
  });
}

function renderSlide3(post) {
  const m = post.mechanics;
  const bodyHtml = `
    <div style="flex-shrink: 0;">
      <h2 class="display display--lg">
        ${esc(m.titleBefore)}<span class="accent-${m.accent ?? 'ochre'}">${esc(m.titleOchre)}</span>
      </h2>
    </div>
    ${m.image ? `<div class="shot-frame"><img class="shot" src="${m.image}" style="object-position: ${m.pos ?? 'center top'};" alt="" /></div>` : `    <div class="paper-card">
      <div class="table-head"><span>${esc(m.colA)}</span><span>${esc(m.colB)}</span></div>
      ${m.rows
        .map(
          (r, idx) => `
        <div class="row">
          <div class="row__left">
            <span class="row__num">${String(idx + 1).padStart(2, '0')}</span>
            <span class="row__title">${esc(r.left)}</span>
          </div>
          <span class="row__right">${esc(r.right)}</span>
        </div>`,
        )
        .join('')}
    </div>
    <div class="mech-flow">
      ${m.steps
        .map(
          (s, idx) => `
        <div class="mech-step">
          <div class="mech-step__tag">ETAPA ${idx + 1}</div>
          <div class="mech-step__title">${esc(s.title)}</div>
          <div class="mech-step__desc">${esc(s.desc)}</div>
        </div>`,
        )
        .join('')}
    </div>`}
    <div class="callout-strip">
      <div class="callout-strip__kicker">${esc(m.takeawayKicker)}</div>
      <div class="callout-strip__text">${esc(m.takeaway)}</div>
    </div>
  `;

  return slideShell({
    theme: m.theme ?? 'ink',
    headerLabel: post.headerLabel,
    headerBadge: post.headerBadge,
    footerLeft: m.footer,
    pageNum: 3,
    bodyHtml,
  });
}

function renderSlide4(post) {
  const c = post.cta;
  const theme = post.ctaTheme ?? 'red';
  const bodyHtml = `
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <h2 class="display display--cta">
        ${esc(c.titleBefore)}<span class="accent-ochre">${esc(c.titleOchre)}</span>
      </h2>
      <p class="lead">${esc(c.subtitle)}</p>
    </div>

    <div class="scope-box">
      <div class="scope-box__label">${esc(c.scopeLabel ?? 'TRANSPARÊNCIA E ESCOPO')}</div>
      <div class="scope-box__text">${esc(c.scope)}</div>
    </div>

    <div class="close-box">
      <div class="close-top">
        <span class="close-kicker">PROJETO EM PRODUÇÃO · OPEN SOURCE</span>
        <span class="close-author">Enzo Bellussi · Software Engineer</span>
      </div>
      <div class="close-title">${esc(c.cardTitle)}</div>
      <p class="close-body">${esc(c.cardBody)}</p>
      <div class="close-links">
        <div class="close-link-row">
          <span class="close-pill close-pill--${theme === 'green' ? 'green' : 'red'}">PRODUÇÃO</span>
          <span>${esc(c.prodUrl)}</span>
        </div>
        <div class="close-link-row">
          <span class="close-pill">GITHUB</span>
          <span>${esc(c.githubUrl)}</span>
        </div>
        ${
          c.hidePortfolio
            ? ''
            : `<div class="close-link-row">
          <span class="close-pill close-pill--indigo">PORTFÓLIO</span>
          <span>bellussi.dev</span>
        </div>`
        }
      </div>
    </div>
  `;

  return slideShell({
    theme,
    headerLabel: post.headerLabel,
    headerBadge: post.headerBadge,
    footerLeft: c.footer,
    pageNum: 4,
    bodyHtml,
  });
}

const POSTS = [
  {
    dir: '01-itinerarios',
    headerLabel: 'NOTAS DE CONSTRUÇÃO · #01',
    footerCover: 'atlas.bellussi.dev/itinerarios/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.itinerario,
      pos: 'center 2%',
      stamp: ['4 TIPOS', '6 PARADAS'],
      titleBefore: '9 ',
      titleRed: 'percursos.',
      subtitle: 'Uma pergunta histórica vira trilha conectada entre leituras, verbetes e grafo.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Uma pergunta vira ',
      titleRed: 'caminho.',
      image: ASSETS.itinerario,
      pos: 'center 56%',
      noteKicker: 'TRABALHISMO E ESTADO SOCIAL',
      noteText: '6 paradas principais + 2 ramos opcionais que convergem de volta para a trilha.',
      footer: 'Itinerário · mapa SVG interativo',
    },
    mechanics: {
      titleBefore: 'Quatro tipos de ',
      titleOchre: 'percurso.',
      colA: 'TIPO',
      colB: 'FUNÇÃO',
      rows: [
        { left: 'Histórico', right: 'processo no tempo' },
        { left: 'Comparativo', right: 'duas tradições' },
        { left: 'Conceitual', right: 'usos de um conceito' },
        { left: 'Institucional', right: 'regras e rupturas' },
      ],
      steps: [
        { title: '1. Modelo local', desc: 'Propõe paradas e justificativas sobre o grafo real.' },
        { title: '2. Validação dura', desc: 'Bloqueia slug, leitura ou sourceId inexistente.' },
        { title: '3. Selo explícito', desc: 'Exibe conferência de IA e fonte em cada parada.' },
      ],
      takeawayKicker: 'CONTRATO EDITORIAL',
      takeaway: 'O gerador nunca cria entidade nem fonte fora do release compilado.',
      footer: 'Validador determinístico · 9 percursos no ar',
    },
    cta: {
      titleBefore: '9 percursos ',
      titleOchre: 'prontos no ar.',
      subtitle:
        'Estruturados em Angular e validados no build para estudar história sem se perder em dezenas de abas.',
      scope:
        'Conferência inicial feita com IA local e selo explícito no topo; revisão humana das fontes aberta na issue #92.',
      cardTitle: 'Explore as trilhas e confira as fontes de Trabalhismo',
      cardBody:
        'Cada parada (~1 h para o lote de 6) traz trecho citado, vizinhos do grafo e bibliografia verificada.',
      prodUrl: 'atlas.bellussi.dev/itinerarios/',
      githubUrl: 'github.com/bellussi1/ATLAS/issues/92',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '02-leituras',
    headerLabel: 'NOTAS DE CONSTRUÇÃO · #02',
    footerCover: 'atlas.bellussi.dev/leituras/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.leiturasAtual,
      pos: 'center top',
      stamp: ['14 LEITURAS', '168 CAPÍTULOS'],
      titleBefore: '12 ',
      titleRed: 'capítulos.',
      subtitle:
        'Em vez de esconder notas no rodapé, construí uma engine de leitura em Angular com a fonte aberta ao lado do texto.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'A fonte fica ',
      titleRed: 'ao lado.',
      image: ASSETS.leituraFicha,
      pos: 'center top',
      noteKicker: 'FICHA ABERTA NO CAPÍTULO · /LEITURA/MARXISMO/',
      noteText:
        'Clicar num termo abre a ficha com relações, grau de incerteza e fonte, sem sair do parágrafo.',
      footer: '14 leituras · 168 capítulos pré-renderizados',
    },
    mechanics: {
      image: ASSETS.roteiroEdicao,
      pos: 'center top',
      titleBefore: 'Roteiro com ',
      titleOchre: 'edição brasileira.',
      takeawayKicker: 'CADA CARTÃO MOSTRA A EDIÇÃO',
      takeaway: 'Obra, ano, tradução e editora, com a conferência por IA sinalizada.',
      footer: 'Release v0.16.0 · 14 leituras e 168 capítulos',
    },
    cta: {
      titleBefore: '168 capítulos com ',
      titleOchre: 'fonte ao lado.',
      subtitle:
        'Feito para quem quer estudar uma tradição política inteira sem abrir dezenas de abas para checar cada citação.',
      scope:
        'Trechos com apoio inicial de IA trazem selo explícito no topo enquanto a revisão humana segue capítulo a capítulo.',
      cardTitle: 'Explore uma leitura contínua em produção',
      cardBody:
        'Abra Marxismo ou Liberalismo, navegue pelos 12 capítulos no teclado e teste as fichas com fonte ao lado.',
      prodUrl: 'atlas.bellussi.dev/leituras/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '03-grafos',
    headerLabel: 'NOTAS DE CONSTRUÇÃO · #03',
    footerCover: 'atlas.bellussi.dev/grafos/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.grafoLocal,
      pos: 'center center',
      stamp: ['1.316 NÓS', '2.508 LIGAÇÕES'],
      titleBefore: '2.508 ',
      titleRed: 'ligações.',
      subtitle:
        'Como organizei 1.316 verbetes em rede usando Dijkstra ponderado por peso histórico e escala SVG em GPU.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Toda aresta tem ',
      titleRed: 'peso.',
      image: ASSETS.grafoDetalhe,
      pos: 'center top',
      noteKicker: 'GRAFO EM PRODUÇÃO · PAINEL DE CONEXÕES',
      noteText:
        'Ao clicar num verbete, conexões históricas e de atuação aparecem primeiro, com a frase citada logo abaixo.',
      footer: 'Grafo v0.4.0 · 3.003 relações tipadas, 2.508 visíveis',
    },
    mechanics: {
      titleBefore: 'Caminho histórico ',
      titleOchre: 'no Dijkstra.',
      colA: 'PESO DA ARESTA',
      colB: 'O QUE PRIORIZA NA ROTA',
      rows: [
        { left: 'Histórico', right: 'influência e ruptura com citação' },
        { left: 'Atuação e criação', right: 'fundou, escreveu, participou' },
        { left: 'Administrativo', right: 'filiação, sede e sucessão' },
        { left: 'Catálogo', right: 'contexto geral, sem forçar atalho' },
      ],
      steps: [
        {
          title: '1. Rota com sentido',
          desc: 'Dijkstra ponderado liga pessoas e obras antes de cruzar por país.',
        },
        {
          title: '2. Modo .stage--busy',
          desc: 'Desliga non-scaling-stroke e halos enquanto você arrasta ou dá zoom.',
        },
        {
          title: '3. Escala em GPU',
          desc: 'translate3d move o mapa a 60 fps e reassenta rótulos no repouso.',
        },
      ],
      takeawayKicker: 'USO PRÁTICO NO DESKTOP E CELULAR',
      takeaway:
        'Testado a 60 fps no desktop e no meu Android, com vista em lista acessível para quem prefere navegar sem arrastar.',
      footer: 'Angular + SVG + Dijkstra ponderado',
    },
    cta: {
      titleBefore: '60 fps no desktop ',
      titleOchre: 'e no Android.',
      subtitle:
        'Pesos semânticos evitam caminhos artificiais e o modo rápido mantém o mapa fluido até 1200% de zoom.',
      scope:
        'Validado a 60 fps no desktop e no Android, com vista em lista acessível para quem prefere navegar pelo teclado.',
      cardTitle: 'Trace uma rota histórica no Knowledge Graph',
      cardBody:
        'Escolha dois personagens ou ideias distantes, teste o zoom até 1200% e abra as fontes de cada ligação.',
      prodUrl: 'atlas.bellussi.dev/grafos/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '04-dados',
    headerLabel: 'NOTAS DE CONSTRUÇÃO · #04',
    footerCover: 'atlas.bellussi.dev/acervo/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.karlMarx,
      pos: 'center top',
      stamp: ['928 QIDS', '448 DATAS'],
      titleBefore: '+648 ',
      titleRed: 'relações.',
      subtitle:
        'Como cruzei os verbetes do ATLAS com o Wikidata sem deixar inversões semânticas e nós órfãos poluírem o grafo.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Ficha real de ',
      titleRed: 'Karl Marx.',
      image: ASSETS.karlMarx,
      pos: 'center 62%',
      noteKicker: 'VERBETE EM PRODUÇÃO · /VERBETE/KARL-MARX/',
      noteText:
        'Cada ficha separa claramente o que veio de citação direta do que entrou como associação de catálogo via Wikidata.',
      footer: 'Reconciliação conservadora · schema validado por Zod',
    },
    mechanics: {
      titleBefore: 'O que entrou e o ',
      titleOchre: 'que ficou fora.',
      colA: 'PROPRIEDADE WIKIDATA',
      colB: 'DECISÃO NO PIPELINE',
      rows: [
        { left: 'P800 (obra notável)', right: 'direção invertida para autor -> obra' },
        { left: 'P276 (localização)', right: '22 conceitos abstratos removidos' },
        { left: 'P361 (parte de)', right: 'descartado por ruído amplo demais' },
        { left: 'Alvos externos', right: '4.036 bloqueados fora do acervo' },
      ],
      steps: [
        {
          title: '1. Pontas fechadas',
          desc: 'A aresta só entra se os dois verbetes já existem no acervo.',
        },
        {
          title: '2. Precisão de ano',
          desc: 'Datas históricas exigem precisão mínima de ano para entrar.',
        },
        {
          title: '3. Rótulo separado',
          desc: 'Vínculos de catálogo ficam apartados das provas com trecho citado.',
        },
      ],
      takeawayKicker: 'ENGENHARIA DE DADOS NO BUILD',
      takeaway:
        'Barrar 4.036 alvos externos automaticamente manteve o grafo fechado, legível e validado por Zod antes do deploy.',
      footer: 'Wikidata + validação determinística no build',
    },
    cta: {
      titleBefore: 'Dados abertos sem ',
      titleOchre: 'ruído órfão.',
      subtitle:
        'Base pública bruta traz ouro junto com ruído; o filtro próprio corrige direção e protege a leitura antes de ir ao ar.',
      scope:
        'Todo vínculo vindo de base estruturada aparece identificado como catálogo, sem se misturar às citações diretas.',
      cardTitle: 'Explore o acervo filtrado e ajude na auditoria (#94)',
      cardBody:
        'Abra fichas como Karl Marx, compare conexões de catálogo com fontes diretas e reporte desvios na issue #94.',
      prodUrl: 'atlas.bellussi.dev/acervo/',
      githubUrl: 'github.com/bellussi1/ATLAS/issues/94',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '05-proveniencia',
    headerLabel: 'NOTAS DE CONSTRUÇÃO · #05',
    footerCover: 'atlas.bellussi.dev/acervo/fontes/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.fontes,
      pos: 'center top',
      stamp: ['1.482 FONTES', 'SHA-256'],
      titleBefore: '1.482 ',
      titleRed: 'fontes.',
      subtitle:
        'Objetos imutáveis no Cloudflare R2, contrato Zod no build e licença declarada para cada texto e imagem no ar.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Licença e origem ',
      titleRed: 'na ficha.',
      image: ASSETS.fontes,
      pos: 'center 52%',
      noteKicker: 'CATÁLOGO EM PRODUÇÃO · /ACERVO/FONTES/',
      noteText:
        'Quem consulta qualquer tema consegue conferir a revisão, a licença livre e exatamente quais verbetes citam cada fonte.',
      footer: 'v0.4.0 · 1.318 entidades · 12.146 afirmações · 1.482 fontes',
    },
    mechanics: {
      titleBefore: 'Hash antes de ',
      titleOchre: 'publicar.',
      colA: 'CAMADA TÉCNICA',
      colB: 'O QUE GARANTE NO DEPLOY',
      rows: [
        { left: 'Cloudflare R2', right: 'objetos imutáveis c/<sha256>.json' },
        { left: 'pointer.json', right: 'único ponteiro versionado do release' },
        { left: 'content:fetch + Zod', right: 'confere bytes, SHA-256 e schema' },
        { left: 'Mídia Wikimedia', right: 'autor, URL e licença compatível' },
      ],
      steps: [
        {
          title: '1. Trecho guardado',
          desc: 'As 12.146 afirmações carregam a referência de onde saíram.',
        },
        {
          title: '2. Trava no CI',
          desc: 'Se um hash ou campo Zod divergir, o build para antes de subir.',
        },
        {
          title: '3. Crédito visível',
          desc: 'Retratos, mapas e bandeiras exibem origem e licença na página.',
        },
      ],
      takeawayKicker: 'RASTREABILIDADE PONTA A PONTA',
      takeaway:
        'Qualquer pessoa pode auditar a cadeia completa entre a fonte original, o hash publicado e a frase na tela.',
      footer: 'Cloudflare R2 imutável + verificação SHA-256',
    },
    cta: {
      titleBefore: 'Integridade por ',
      titleOchre: 'hash SHA-256.',
      subtitle:
        'Conteúdo imutável no R2 e validação rígida no build impedem que textos ou imagens entrem sem origem registrada.',
      scope:
        'As atribuições e licenças importadas ficam abertas para conferência humana contínua na issue #94.',
      cardTitle: 'Inspecione o catálogo de fontes ou audite 20 imagens (#94)',
      cardBody:
        'Confira revisões, licenças CC BY-SA e domínio público no ar e sinalize qualquer ajuste no repositório.',
      prodUrl: 'atlas.bellussi.dev/acervo/fontes/',
      githubUrl: 'github.com/bellussi1/ATLAS/issues/94',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '06-ia-local',
    headerLabel: 'IA LOCAL NO BUILD · #06',
    headerBadge: 'US$ 0 EM NUVEM',
    footerCover: 'atlas.bellussi.dev · pipeline local',
    ctaTheme: 'indigo',
    cover: {
      kind: 'pipeline',
      kicker: 'PIPELINE LOCAL NO BUILD · SEM LLM REMOTO POR VISITA',
      summary:
        'Minerei relações na minha própria GPU (RTX 4060) com Ollama e travas determinísticas, mantendo o site público 100% estático.',
      stats: [
        { label: 'HARDWARE', value: 'RTX 4060 8GB' },
        { label: 'MODELOS', value: 'qwen3 / gemma2' },
        { label: 'CUSTO NUVEM', value: 'US$ 0,00' },
      ],
      flow: ['Artigo fonte', 'Ollama local', 'Trava literal', 'Build estático'],
      note: 'Quem acessa o ATLAS abre HTML e JSON pré-compilados; toda a triagem com IA acontece antes do deploy.',
      titleBefore: 'US$ ',
      titleRed: '0,00.',
      subtitle:
        'Mesmo recorte de 20 artigos rodando em GPU doméstica com citação literal obrigatória e IDs fechados do grafo.',
    },
    evidence: {
      kind: 'table',
      titleBefore: 'Mesma amostra, ',
      titleRed: 'outro custo.',
      subtitle:
        'Benchmark controlado em 20 artigos medindo quantas relações passam nas travas de citação literal.',
      colA: 'EXECUÇÃO TESTADA',
      colB: 'ACEITAS · CUSTO',
      rows: [
        { title: 'Piloto API paga (3 tradições)', right: 'base · US$ 0,540' },
        { title: 'qwen3:8b local (20 artigos)', right: '9 aceitas · US$ 0,00' },
        { title: 'claude-haiku-low (20 artigos)', right: '7 aceitas · US$ 0,0296' },
        { title: 'gemma2:9b local (20 artigos)', right: '5 aceitas · US$ 0,00' },
      ],
      noteKicker: 'BENCHMARK REPRODUCÍVEL NA MASTER',
      noteText:
        'Com tarefa curta e guarda rígido, o qwen3:8b local superou o modo econômico da API mantendo custo zero em nuvem.',
      footer: 'Ollama + bge-m3 + guardas em Node/Python',
    },
    mechanics: {
      titleBefore: 'Tarefa estreita, ',
      titleOchre: 'trava dura.',
      colA: 'VERIFICAÇÃO AUTOMÁTICA',
      colB: 'SE FALHAR',
      rows: [
        { left: 'Cópia literal da passagem', right: 'descarta na hora' },
        { left: 'IDs existentes no grafo', right: 'bloqueia entidade inventada' },
        { left: 'Embeddings bge-m3', right: 'filtra candidatos antes do LLM' },
        { left: 'Selo obrigatório', right: '[conferência de IA] na interface' },
      ],
      steps: [
        {
          title: '1. Escopo curto',
          desc: 'O modelo só localiza a passagem e copia a frase exata.',
        },
        {
          title: '2. Zero paráfrase',
          desc: 'Alterou uma palavra do texto original, o verificador reprova.',
        },
        {
          title: '3. Release limpo',
          desc: 'Só o que passa nos guardas entra no pacote publicado no R2.',
        },
      ],
      takeawayKicker: 'LIMITE CLARO DE MODELO LOCAL',
      takeaway:
        'Ironia e contexto implícito ainda pedem olho humano, por isso o selo de IA fica visível até a revisão manual.',
      footer: 'Travas determinísticas · guards.mjs',
    },
    cta: {
      titleBefore: 'IA local no build, ',
      titleOchre: 'custo zero no ar.',
      subtitle:
        'Experiência instantânea para quem lê no navegador e extração controlada rodando localmente antes do deploy.',
      scope:
        'Todo registro minerado localmente carrega marcação explícita de IA para manter transparência até a revisão humana.',
      cardTitle: 'Veja o ATLAS no ar e leia o benchmark dos 20 artigos',
      cardBody:
        'Prompts, critérios dos guardas e comparações entre modelos estão abertos na íntegra no repositório.',
      prodUrl: 'atlas.bellussi.dev/',
      githubUrl: 'github.com/.../RAG-BENCHMARK-EXTRATOR-LOCAL-20-ARTIGOS.md',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '07-rag',
    headerLabel: 'ENGENHARIA DE BUSCA · #07',
    headerBadge: 'ADR-001',
    footerCover: 'atlas.bellussi.dev · busca em produção',
    ctaTheme: 'indigo',
    cover: {
      kind: 'pipeline',
      kicker: 'BENCHMARK DE RECUPERAÇÃO · DECISÃO APLICADA NO AR',
      summary:
        'Comparei busca lexical, BM25, bge-m3, reranker e expansão no grafo para escolher a arquitetura da busca em produção.',
      stats: [
        { label: 'PERGUNTAS', value: '86 (dev+test)' },
        { label: 'MULTI-HOP', value: '0,8056 R@10' },
        { label: 'INJEÇÕES', value: '8/8 bloqueadas' },
      ],
      flow: ['Benchmark Python', 'BM25 = 0,7442', 'ADR-001', 'BM25 no Angular'],
      note: 'O estudo mostrou o ganho do BM25 direto no navegador, sem precisar pagar servidor de LLM nem proxy.',
      heroSize: 'display--xl',
      titleBefore: '0,8663 ',
      titleRed: 'R@10.',
      subtitle:
        'Medi antes de decidir e levei o ganho real de busca direto para o cliente estático em Angular.',
    },
    evidence: {
      kind: 'bars',
      titleBefore: 'Recall@10 por ',
      titleRed: 'método.',
      subtitle:
        '86 perguntas avaliadas em Python sobre 11.145 afirmações da rodada; busca lexical estrita zerava em perguntas abertas.',
      bars: [
        { label: 'Lexical estrita', pct: 3, value: '0,0000' },
        { label: 'BM25 (afirmações)', pct: 74.4, value: '0,7442' },
        { label: 'Densa (bge-m3)', pct: 81.4, value: '0,8140' },
        { label: 'Híbrida + reranker', pct: 84.9, value: '0,8488' },
        { label: 'Híbrida + grafo', pct: 86.6, value: '0,8663', best: true },
      ],
      noteKicker: 'GANHO EM MÚLTIPLOS SALTOS',
      noteText:
        'Expandir vizinhos editoriais do grafo levou perguntas multi-hop de 0,6667 para 0,8056 de Recall@10.',
      footer: 'Benchmark Python · 86 perguntas · 11.145 afirmações',
    },
    mechanics: {
      titleBefore: 'Por que escolhi ',
      titleOchre: 'BM25 no ar.',
      colA: 'CRITÉRIO',
      colB: 'DECISÃO REGISTRADA NO ADR-001',
      rows: [
        { left: 'Arquitetura static-first', right: 'zero backend nem API por busca' },
        { left: 'Custo e latência', right: 'resposta instantânea no navegador' },
        { left: 'Rigor em política', right: 'evita síntese inventada ao vivo' },
        { left: 'Entrega imediata', right: 'BM25 sem stop words no Angular' },
      ],
      steps: [
        {
          title: '1. Extrativo 1,0000',
          desc: 'Fidelidade total quando devolve o trecho citado do acervo.',
        },
        {
          title: '2. Defesa 8/8',
          desc: 'Guardas bloquearam todas as tentativas de prompt injection.',
        },
        {
          title: '3. Busca enxuta',
          desc: 'Roda em milissegundos no cliente sobre o acervo em memória.',
        },
      ],
      takeawayKicker: 'DECISÃO ORIENTADA A DADOS',
      takeaway:
        'O maior salto prático veio de 0,0000 para 0,7442 já no BM25, mantendo o projeto aberto e sem custo de servidor.',
      footer: 'ADR-001 · BM25 no cliente Angular',
    },
    cta: {
      titleBefore: 'Busca guiada ',
      titleOchre: 'por benchmark.',
      subtitle:
        'Medir primeiro evitou acoplar chat caro e trouxe ganho imediato para quem pesquisa direto no site.',
      scope:
        'O benchmark de 86 perguntas, os scripts em Python e o ADR-001 estão abertos para consulta no repositório.',
      cardTitle: 'Teste a busca BM25 instantânea no navegador',
      cardBody:
        'Pesquise conceitos, autores ou acontecimentos no ATLAS e confira a velocidade direto no cliente Angular.',
      prodUrl: 'atlas.bellussi.dev/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '08-estatico',
    headerLabel: 'NOTAS DE CONSTRUÇÃO · #08',
    footerCover: 'atlas.bellussi.dev/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.home,
      pos: 'center top',
      stamp: ['1.260+ ROTAS', 'SEM BANCO'],
      heroSize: 'display--xl',
      titleBefore: '2 ',
      titleRed: 'requisições.',
      subtitle:
        'Depois de bater 186 mil req/dia no Worker gratuito, redesenhei o delivery para ponteiro versionado + pacote imutável.',
    },
    evidence: {
      kind: 'table',
      titleBefore: 'A página chega ',
      titleRed: 'pronta.',
      subtitle:
        'O navegador recebe HTML pré-renderizado no build e baixa objetos SHA-256 do R2 apenas sob demanda.',
      colA: 'ROTA / CARGA',
      colB: 'OBJETOS · PESO',
      rows: [
        { title: 'Home (/)', right: '0 req de conteúdo · JSON no build' },
        { title: 'Leitura direta', right: '1 req · pointer no prerender' },
        { title: 'SPA -> Acervo / Leitura', right: '2 req · ~3,3 MB Brotli (35,1 MB)' },
        { title: 'Grafo (/grafos/)', right: '2 req · só o networkBundle' },
      ],
      noteKicker: 'GANHO DE ESCALA NO CLOUDFLARE',
      noteText:
        'Cada navegação caiu de ~17 JSONs soltos para no máximo 2 chamadas; na mesma sessão cai para zero.',
      footer: 'Cloudflare Pages + R2 imutável + Angular prerender',
    },
    mechanics: {
      titleBefore: 'Dois objetos, ',
      titleOchre: 'nenhum banco.',
      colA: 'ARTEFATO',
      colB: 'PAPEL NO CARREGAMENTO',
      rows: [
        { left: 'HTML estático', right: '1.260+ rotas pré-renderizadas' },
        { left: 'pointer.json', right: 'aponta release v0.7.0 e hashes' },
        { left: 'bundle', right: 'acervo, busca, leituras e layouts' },
        { left: 'networkBundle', right: 'só o grafo + posições prontas' },
      ],
      steps: [
        {
          title: '1. Zero servidor',
          desc: 'Sem banco rodando nem custo por consulta do visitante.',
        },
        {
          title: '2. TransferState',
          desc: 'Evita baixar de novo na hidratação o que já veio no HTML.',
        },
        {
          title: '3. Cache em memória',
          desc: 'Depois da primeira carga, abrir novos verbetes custa 0 req.',
        },
      ],
      takeawayKicker: 'PRÓXIMO PASSO MAPEADO',
      takeaway:
        'Fatiar o pacote por catálogo mantendo verificação SHA-256 vai reduzir os 35,1 MB abertos em memória.',
      footer: 'Arquitetura static-first · ContentRepository',
    },
    cta: {
      titleBefore: '1.263 páginas ',
      titleOchre: 'sem banco no ar.',
      subtitle:
        'Prerender em Angular e objetos imutáveis no R2 mantêm uma enciclopédia inteira rápida e gratuita de hospedar.',
      scope:
        'Com Brotli trafega ~3,3 MB na primeira carga completa; depois tudo fica em memória na sessão com 0 chamadas extras.',
      cardTitle: 'Teste a velocidade static-first em produção',
      cardBody:
        'Confira pointer.json, build-content e ContentRepository com verificação criptográfica no código aberto.',
      prodUrl: 'atlas.bellussi.dev/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '09-slider',
    headerLabel: 'NOTAS DE CONSTRUÇÃO · #09',
    footerCover: 'atlas.bellussi.dev/grafos/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.grafoLocal,
      pos: 'center 46%',
      stamp: ['50% A 1200%', 'RAF + BUSY'],
      insetImage: ASSETS.zoomBar,
      insetLabel: 'BARRA DE ZOOM REAL DO GRAFO · SLIDER UNIFICADO',
      titleBefore: '1 ',
      titleRed: 'frame.',
      subtitle:
        'Coloquei o slider de zoom no mesmo modo rápido da roda, da pinça e do arrasto para eliminar o engasgo no SVG.',
    },
    evidence: {
      kind: 'slider',
      titleBefore: 'O slider era a ',
      titleRed: 'exceção.',
      subtitle:
        'Roda e arrasto entravam em .stage--busy; o input range ficava de fora e travava o Chromium.',
      image: ASSETS.zoomBar,
      footer: 'KnowledgeNetworkComponent · zoom contínuo de 50% a 1200%',
    },
    mechanics: {
      titleBefore: 'rAF + busy + ',
      titleOchre: 'settle no change.',
      colA: 'ETAPA DO GESTO',
      colB: 'O QUE ACONTECE NO NAVEGADOR',
      rows: [
        { left: 'input no slider', right: 'ativa .stage--busy e agenda 1 rAF' },
        { left: 'Em movimento', right: 'só escala a camada em GPU' },
        { left: 'Pausado no arraste', right: 'culling e colisão de rótulos' },
        { left: 'Evento change', right: 'aplica valor exato e redesenha' },
      ],
      steps: [
        {
          title: '1. Causa real',
          desc: 'non-scaling-stroke em 1.316 nós forçava redesenho total por pixel.',
        },
        {
          title: '2. Mesmo contrato',
          desc: 'Roda, pinça, pan e slider passaram a dividir .stage--busy.',
        },
        {
          title: '3. Sem fila',
          desc: 'Um único requestAnimationFrame por quadro, sem acumular trabalho.',
        },
      ],
      takeawayKicker: 'RESULTADO EM DESKTOP E ANDROID',
      takeaway:
        'Arraste suave de 50% a 1200% no desktop e no meu Android, com nitidez instantânea ao soltar o controle.',
      footer: 'Performance SVG · requestAnimationFrame + GPU',
    },
    cta: {
      titleBefore: 'Zoom contínuo de ',
      titleOchre: '50% a 1200%.',
      subtitle:
        'Sincronizar input, requestAnimationFrame e GPU tirou o engasgo do controle de escala sem reduzir o mapa.',
      scope:
        'Validado de 50% a 1200% no desktop e no Android usando Angular Signals, requestAnimationFrame e GPU.',
      cardTitle: 'Experimente o zoom contínuo no grafo em produção',
      cardBody:
        'Puxe a barra de zoom de ponta a ponta no celular ou no desktop e conte como respondeu no seu aparelho.',
      prodUrl: 'atlas.bellussi.dev/grafos/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '10-mapa',
    headerLabel: 'MAPA-MÚNDI · #10',
    footerCover: 'atlas.bellussi.dev/mapa/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.mapa1930,
      pos: 'center center',
      stamp: ['140 TERRITÓRIOS', '1930'],
      heroSize: 'display--xl',
      titleBefore: 'O mundo em ',
      titleRed: '1930.',
      subtitle:
        'Um globo interativo com países, impérios e cidades ativos no ano escolhido, ligados por influências, rupturas e atuações.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Arraste o ',
      titleRed: 'tempo.',
      subtitle: 'Doze marcos na régua e quatro recortes prontos, de 1789 a 2026.',
      image: ASSETS.mapaRecorte,
      pos: 'center center',
      noteKicker: 'RECORTE 1914 A 1945 · TELA EM PRODUÇÃO',
      noteText:
        'Você escolhe um ano exato ou um intervalo histórico; itens sem datação estrita ficam declarados fora do recorte.',
      footer: 'Natural Earth 1:50m + coordenadas do Wikidata',
    },
    mechanics: {
      titleBefore: 'Clique num ',
      titleOchre: 'país.',
      colA: 'CAMADA NO GLOBO',
      colB: 'O QUE ABRE NA FICHA',
      rows: [
        { left: 'Países atuais', right: 'regimes da época e verbetes ligados' },
        { left: 'Entidades históricas', right: 'impérios e blocos ativos no período' },
        { left: 'Cidades e lugares', right: 'pontos com coordenadas no globo' },
        { left: 'Conexões tipadas', right: '7 famílias de relação com fonte' },
      ],
      steps: [
        {
          title: '1. Escolha o recorte',
          desc: 'Arraste o ano ou clique num marco; a legenda mostra o que ficou fora.',
        },
        {
          title: '2. Abra a ficha',
          desc: 'Veja regimes, conexões e verbetes ancorados naquele território.',
        },
        {
          title: '3. Navegue em lista',
          desc: 'O globo tem alternância para lista com abas e teclado.',
        },
      ],
      takeawayKicker: 'TRANSPARÊNCIA NA PROJEÇÃO',
      takeaway:
        'As divisas seguem contornos contemporâneos de referência (Natural Earth 1:50m) e isso está declarado na própria tela.',
      footer: 'Globo interativo em Angular · acessível por lista',
    },
    cta: {
      titleBefore: 'Que ano você ',
      titleOchre: 'abriria primeiro?',
      subtitle:
        'Um globo em Angular 21 e TypeScript com o Brasil como ponto de partida e cobertura crescente de todos os continentes.',
      scope:
        'As divisas seguem contornos contemporâneos de referência (Natural Earth 1:50m) e a cobertura é declarada na tela.',
      cardTitle: 'Explore o mapa-múndi histórico no ar',
      cardBody:
        'Arraste a linha do tempo, clique num país e conte nos comentários qual ano você escolheria para ver o mundo.',
      prodUrl: 'atlas.bellussi.dev/mapa/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '18-apresentacao',
    headerLabel: 'APRESENTAÇÃO · ATLAS',
    footerCover: 'atlas.bellussi.dev',
    ctaTheme: 'green',
    cover: {
      image: ASSETS.homeHero,
      pos: 'center top',
      stamp: ['GRÁTIS', 'SEM CADASTRO'],
      stampTone: 'green',
      heroSize: 'display--xl',
      titleBefore: 'História com ',
      titleRed: 'fonte.',
      subtitle:
        'Uma enciclopédia visual de história e política em que as conexões aparecem.',
    },
    evidence: {
      kind: 'screenshot',
      theme: 'green',
      titleBefore: 'Cada nó é um ',
      titleRed: 'verbete.',
      image: ASSETS.apresentacaoGrafo,
      pos: 'center center',
      noteKicker: 'GRAFO DO ACERVO · CLIQUE EM UM NÓ',
      noteText: 'Veja as conexões, abra o verbete e trace o caminho entre dois temas.',
      footer: 'atlas.bellussi.dev/grafos',
    },
    mechanics: {
      image: ASSETS.apresentacaoMapa,
      pos: 'center top',
      theme: 'paper',
      accent: 'green',
      titleBefore: 'O mundo em ',
      titleOchre: 'qualquer ano.',
      takeawayKicker: 'MAPA-MÚNDI · LINHA DO TEMPO',
      takeaway: 'Arraste o período e veja países, impérios e cidades conectados.',
      footer: 'atlas.bellussi.dev/mapa',
    },
    cta: {
      titleBefore: 'Por onde você ',
      titleOchre: 'começaria?',
      subtitle: 'Grafo, mapa, leituras e itinerários de estudo, com a fonte ao lado.',
      scopeLabel: 'CÓDIGO ABERTO',
      scope: 'Grátis, sem cadastro. Estrela no GitHub e contribuições são bem-vindas.',
      cardTitle: 'Explore o ATLAS',
      cardBody: 'Abra o grafo, arraste o mapa ou comece por uma leitura.',
      prodUrl: 'atlas.bellussi.dev',
      githubUrl: 'github.com/bellussi1/ATLAS',
      hidePortfolio: true,
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '11-lacunas',
    headerLabel: 'GRAFO · #11',
    footerCover: 'atlas.bellussi.dev/grafos/',
    ctaTheme: 'indigo',
    cover: {
      image: ASSETS.grafoLacunas,
      pos: 'center center',
      stamp: ['1.316 NÓS', '2.508 LIGAÇÕES'],
      heroSize: 'display--xl',
      titleBefore: 'Hitler e o ',
      titleRed: 'nazismo.',
      subtitle:
        'Parece óbvio que estejam ligados num mapa de história. O grafo ainda espera a frase com fonte para ligar os dois.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Toda ligação tem ',
      titleRed: 'fonte.',
      image: ASSETS.grafoDetalhe,
      pos: 'center top',
      noteKicker: 'GRAFO EM PRODUÇÃO · PAINEL DE CONEXÕES',
      noteText:
        'Cada aresta visível aponta para uma afirmação com citação e referência; ligações genéricas sem fonte saíram da rede.',
      footer: 'v0.4.0 · 3.003 relações tipadas · 2.508 ligações visíveis',
    },
    mechanics: {
      titleBefore: 'Sete tipos de ',
      titleOchre: 'ligação.',
      colA: 'FAMÍLIA DE RELAÇÃO',
      colB: 'O QUE REPRESENTA',
      rows: [
        { left: 'Influência', right: 'ideia ou obra que moldou outra' },
        { left: 'Atuação', right: 'militância, cargo ou governo' },
        { left: 'Filiação', right: 'vínculo a partido ou corrente' },
        { left: 'Criação e ruptura', right: 'fundação, autoria ou oposição' },
        { left: 'Continuidade e lugar', right: 'sucessão e ancoragem geográfica' },
      ],
      steps: [
        {
          title: '1. Escolha um par',
          desc: 'A lista aberta prioriza Brasil, Europa, EUA, Ásia e África.',
        },
        {
          title: '2. Ache a citação',
          desc: 'A frase precisa citar os dois verbetes com fonte verificável.',
        },
        {
          title: '3. Abra o PR',
          desc: 'Cerca de uma hora por par; o script test:content valida o formato.',
        },
      ],
      takeawayKicker: 'PISO EDITORIAL DO PROJETO',
      takeaway:
        'Mais de 500 relações genéricas saíram da rede para cada aresta visível carregar tipo claro e citação real.',
      footer: 'Lista de lacunas aberta · docs/design/GRAFO-TIPOS.md',
    },
    cta: {
      titleBefore: '19 pares, ',
      titleOchre: '28 verbetes.',
      subtitle:
        'A lista de lacunas do grafo é pública e cada item cabe numa hora de leitura com fonte verificada.',
      scope:
        'Números conferidos no release v0.4.0 em produção; a revisão editorial segue aberta para contribuição no GitHub.',
      cardTitle: 'Escolha um par da lista e abra seu primeiro PR',
      cardBody:
        'Consulte GRAFO-TIPOS.md, encontre a citação com fonte e rode npm run test:content antes de enviar.',
      prodUrl: 'atlas.bellussi.dev/grafos/',
      githubUrl: 'github.com/bellussi1/ATLAS/blob/master/docs/design/GRAFO-TIPOS.md',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '12-itinerarios-v2',
    headerLabel: 'ITINERÁRIOS · #12',
    footerCover: 'atlas.bellussi.dev/itinerarios/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.itinerariosV2,
      pos: 'center top',
      stamp: ['21 PERCURSOS', '4 TIPOS'],
      heroSize: 'display--xl',
      titleBefore: '21 ',
      titleRed: 'percursos.',
      subtitle:
        'Caminhos de estudo guiados que ligam leituras, verbetes e Knowledge Graph sem você se perder em dezenas de abas.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Paradas e ',
      titleRed: 'desvios.',
      image: ASSETS.itinerario,
      pos: 'center 56%',
      noteKicker: 'TRILHA EM PRODUÇÃO · MAPA SVG INTERATIVO',
      noteText:
        'Cada parada traz a fonte citada e permite abrir ramos opcionais que convergem de volta para o eixo principal.',
      footer: 'v0.5.0 · 21 itinerários pré-renderizados',
    },
    mechanics: {
      titleBefore: 'Quatro tipos ',
      titleOchre: 'de trilha.',
      colA: 'CATEGORIA',
      colB: 'PERCURSOS NO AR',
      rows: [
        { left: 'Comparativos', right: '7 trilhas entre tradições' },
        { left: 'Históricos', right: '7 processos no tempo' },
        { left: 'Conceituais', right: '5 usos de um conceito' },
        { left: 'Institucionais', right: '2 regras e rupturas' },
      ],
      steps: [
        {
          title: '1. Angular + Signals',
          desc: 'Navegação fluida entre paradas, desvios e fichas.',
        },
        {
          title: '2. Contrato Zod',
          desc: 'Validador bloqueia slug ou fonte inexistente no build.',
        },
        {
          title: '3. Playwright + WCAG',
          desc: 'Testes conferem rotas, links e navegação por teclado.',
        },
      ],
      takeawayKicker: 'ARQUITETURA EDITORIAL',
      takeaway:
        'Cada trilha é compilada no build com Prerender estático e ligada diretamente ao acervo e ao grafo.',
      footer: 'Angular 21 · TypeScript · Zod · Playwright',
    },
    cta: {
      titleBefore: '21 trilhas ',
      titleOchre: 'prontas no ar.',
      subtitle:
        'Escolha uma pergunta histórica, siga as paradas com fonte ao lado e explore os desvios no seu ritmo.',
      scope:
        'Trilhas com apoio inicial de IA carregam selo explícito no topo enquanto a curadoria humana segue aberta.',
      cardTitle: 'Explore os 21 itinerários em produção',
      cardBody:
        'Abra um percurso comparativo ou histórico e conte nos comentários qual tema você gostaria de percorrer.',
      prodUrl: 'atlas.bellussi.dev/itinerarios/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '13-privacidade-changelog',
    headerLabel: 'PRIVACIDADE · #13',
    footerCover: 'atlas.bellussi.dev/privacidade/',
    ctaTheme: 'indigo',
    cover: {
      image: ASSETS.privacidade,
      pos: 'center top',
      stamp: ['ZERO COOKIES', 'SEM LOGIN'],
      heroSize: 'display--xl',
      titleBefore: 'Zero ',
      titleRed: 'cookies.',
      subtitle:
        'Sem banner invasivo, sem anúncio e sem perfil de leitor: uma página pública explica exatamente o que o ATLAS mede.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'O que o ATLAS ',
      titleRed: 'mede.',
      image: ASSETS.privacidade,
      pos: 'center 52%',
      noteKicker: 'TELA EM PRODUÇÃO · /PRIVACIDADE/',
      noteText:
        'Apenas page views por rota, visitantes agregados por dia e cliques em links, sem gravar dados pessoais.',
      footer: 'GoatCounter + Cloudflare Web Analytics',
    },
    mechanics: {
      titleBefore: 'Medição leve e ',
      titleOchre: 'releases claros.',
      colA: 'CAMADA',
      colB: 'COMO FUNCIONA',
      rows: [
        { left: 'GoatCounter', right: 'métricas agregadas sem cookie' },
        { left: 'Cloudflare Analytics', right: 'desempenho real sem rastreio' },
        { left: 'Cloudflare R2', right: 'releases imutáveis com SHA-256' },
        { left: 'Rota /changelog/', right: 'histórico público no site e GitHub' },
      ],
      steps: [
        {
          title: '1. Sem banner chato',
          desc: 'Leitura imediata sem pedir consentimento de rastreio.',
        },
        {
          title: '2. Dado mínimo',
          desc: 'Mede só o necessário para melhorar rotas e corrigir erros.',
        },
        {
          title: '3. Código aberto',
          desc: 'Qualquer pessoa pode auditar scripts e releases publicados.',
        },
      ],
      takeawayKicker: 'TRANSPARÊNCIA DE PRODUTO',
      takeaway:
        'Dá para entender o uso real de um produto web respeitando quem lê e publicando cada mudança às claras.',
      footer: 'Privacidade sem cookies · /changelog/ no v0.5.0',
    },
    cta: {
      titleBefore: 'Transparência ',
      titleOchre: 'de ponta a ponta.',
      subtitle:
        'Leitura limpa sem rastreadores invasivos e histórico público de cada versão que vai ao ar.',
      scope:
        'A página /privacidade/ e o /changelog/ do v0.5.0 tornam métricas e mudanças públicos direto no site e no GitHub.',
      cardTitle: 'Veja a página de privacidade e os releases do ATLAS',
      cardBody:
        'Confira o que é medido e conte nos comentários o que você considera essencial medir sem invadir privacidade.',
      prodUrl: 'atlas.bellussi.dev/privacidade/',
      githubUrl: 'github.com/bellussi1/ATLAS/releases',
      footer: 'ATLAS · código aberto',
    },
  },
  {
    dir: '14-identidade-visual',
    headerLabel: 'DESIGN SYSTEM · #14',
    footerCover: 'atlas.bellussi.dev/',
    ctaTheme: 'red',
    cover: {
      image: ASSETS.home,
      pos: 'center top',
      stamp: ['VISUAL V2', 'WCAG'],
      heroSize: 'display--xl',
      titleBefore: 'Visual ',
      titleRed: 'v2.',
      subtitle:
        'Redesenhei o ATLAS com paleta de pigmentos brasileiros, tipografia editorial e contraste WCAG testado no build.',
    },
    evidence: {
      kind: 'screenshot',
      titleBefore: 'Leitura sem ',
      titleRed: 'cansaço.',
      image: ASSETS.leitura,
      pos: 'center top',
      noteKicker: 'IDENTIDADE EDITORIAL · ZILLA SLAB + ARCHIVO',
      noteText:
        'Papel claro, hierarquia tipográfica firme e notas laterais pensadas para páginas densas no desktop e no celular.',
      footer: 'Sistema de tokens CSS · contraste verificado',
    },
    mechanics: {
      titleBefore: 'Tokens, WCAG ',
      titleOchre: 'e Playwright.',
      colA: 'PILAR DO DESIGN',
      colB: 'APLICAÇÃO NO PROJETO',
      rows: [
        { left: 'Paleta brasileira', right: 'papel claro, tinta, urucum e ocre' },
        { left: 'Tipografia', right: 'Archivo, Zilla Slab e IBM Plex Mono' },
        { left: 'Acessibilidade WCAG', right: 'contraste e foco em teclado testados' },
        { left: 'Playwright no CI', right: 'valida layout e regressões visuais' },
      ],
      steps: [
        {
          title: '1. Identidade própria',
          desc: 'Cara de publicação editorial, longe de painel genérico.',
        },
        {
          title: '2. Mobile primeiro',
          desc: 'Mapa, grafo e leituras adaptados para telas pequenas.',
        },
        {
          title: '3. Qualidade no build',
          desc: 'Testes automatizados protegem contraste e navegação.',
        },
      ],
      takeawayKicker: 'DESIGN COMO ENGENHARIA',
      takeaway:
        'Tratar tipografia, tokens e acessibilidade WCAG como código testável mantém o produto consistente a cada release.',
      footer: 'Angular 21 · CSS Tokens · WCAG · Playwright',
    },
    cta: {
      titleBefore: 'Design testado ',
      titleOchre: 'no código.',
      subtitle:
        'Paleta editorial, leitura confortável e acessibilidade verificada antes de cada deploy estático.',
      scope:
        'Todo o sistema visual v2 já está publicado em produção no release v0.7.0 com código aberto.',
      cardTitle: 'Navegue pelo visual v2 em produção',
      cardBody:
        'Abra a home, uma leitura e o mapa no celular ou desktop e diga o que mais faz diferença na sua leitura.',
      prodUrl: 'atlas.bellussi.dev/',
      githubUrl: 'github.com/bellussi1/ATLAS',
      footer: 'ATLAS · código aberto',
    },
  },
];

function wrapHtml(innerHtml) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>${BASE_CSS}</style>
</head>
<body>
${innerHtml}
</body>
</html>`;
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

async function main() {
  const { values } = parseArgs({
    options: { post: { type: 'string', multiple: true, default: [] } },
  });
  const selected =
    values.post.length > 0 ? POSTS.filter((post) => values.post.includes(post.dir)) : POSTS;
  if (selected.length === 0) {
    throw new Error(`nenhum post corresponde a: ${values.post.join(', ')}`);
  }

  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({
      viewport: { width: 1080, height: 1350 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const names = ['01-capa.jpg', '02-evidencia.jpg', '03-mecanica.jpg', '04-cta.jpg'];

    for (const post of selected) {
      const postDir = resolve(here, 'posts', post.dir);
      const imgDir = resolve(postDir, 'imagens');
      await mkdir(imgDir, { recursive: true });

      const slides = [
        renderSlide1(post),
        renderSlide2(post),
        renderSlide3(post),
        renderSlide4(post),
      ];

      for (let i = 0; i < slides.length; i += 1) {
        await page.setContent(wrapHtml(slides[i]), { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const buffer = await page.screenshot({
          type: 'jpeg',
          quality: 94,
          clip: { x: 0, y: 0, width: 1080, height: 1350 },
        });
        await writeFile(resolve(imgDir, names[i]), buffer);
      }

      await page.setContent(wrapHtml(slides.join('\n')), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const pdfBuffer = await page.pdf({
        width: '1080px',
        height: '1350px',
        printBackground: true,
        margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
      });
      await writeFile(resolve(postDir, 'carrossel.pdf'), pdfBuffer);
      console.log(`Renderizado: ${post.dir} (4 JPEGs + carrossel.pdf)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
