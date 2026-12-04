import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { chromium, devices } from '@playwright/test';
import { build } from 'esbuild';

const lab = process.argv[2];
const output = process.argv[3];
if (!lab || !output)
  throw new Error('Usage: node scripts/metrics/network-renderers.mjs <lab> <report.json>');
const cache = 'generated/content-cache';
const pointer = JSON.parse(await readFile(resolve(cache, 'pointer.json'), 'utf8'));
const snapshot = JSON.parse(
  await readFile(resolve(cache, 'c', pointer.networkBundle.sha256 + '.json'), 'utf8'),
);
const bundled = await build({
  entryPoints: ['src/app/core/content/queries/knowledge-network.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const query = await import(
  'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64')
);
const graph = query.buildKnowledgeNetwork(snapshot.graph);
const { positions, width, height } = snapshot.layouts.network;
const span = Math.max(width, height);
const nodes = graph.nodes
  .filter((node) => positions[node.id])
  .map((node) => {
    const { x, y } = positions[node.id];
    return { id: node.id, x: 0.5 + (x - width / 2) / span, y: 0.5 - (y - height / 2) / span };
  });
const nodeIds = new Set(nodes.map((node) => node.id));
const edges = graph.edges.filter(
  ({ source, target }) => nodeIds.has(source) && nodeIds.has(target),
);
const data = JSON.stringify({ nodes, edges });
const runner = await build({
  stdin: {
    sourcefile: 'render-test.js',
    resolveDir: resolve(lab),
    contents:
      'import Sigma from "sigma"; import Graph from "graphology"; globalThis.graphTest = ' +
      inBrowser.toString() +
      '; globalThis.Sigma = Sigma; globalThis.Graph = Graph;',
  },
  bundle: true,
  write: false,
});
const staticFiles = {
  '/': [
    'text/html',
    '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body,#stage{height:100%;margin:0}#stage{position:relative;overflow:hidden}canvas,svg{display:block}</style><div id="stage"></div><script src="/runner.js"></script>',
  ],
  '/runner.js': ['text/javascript', runner.outputFiles[0].text],
  '/data.json': ['application/json', data],
};
const server = createServer((req, res) => {
  const file = staticFiles[req.url];
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': file[0] }).end(file[1]);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
let browserServer;
try {
  const result = {
    release: pointer.release,
    nodes: nodes.length,
    edges: edges.length,
    chromium: null,
    gpu: null,
    runs: {},
    failures: [],
  };
  const gpuArgs =
    process.env.ATLAS_RENDER_BACKEND === 'hardware'
      ? ['--enable-gpu', '--use-angle=d3d11']
      : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  const profiles = {
    desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
    mobile: { ...devices['Pixel 7'] },
  };
  for (const [profile, settings] of Object.entries(profiles)) {
    result.runs[profile] = { svg: [], canvas: [], sigma: [] };
    const rounds = Number(process.env.ATLAS_RENDER_RUNS ?? 3);
    for (let round = 0; round < rounds; round++) {
      const renderers = ['svg', 'canvas', 'sigma'];
      for (const renderer of [...renderers.slice(round), ...renderers.slice(0, round)]) {
        browserServer = await chromium.launchServer({
          args: gpuArgs,
        });
        const browser = await chromium.connect(browserServer.wsEndpoint());
        result.chromium ??= browser.version();
        if (!result.gpu) {
          const session = await browser.newBrowserCDPSession();
          const info = await session.send('SystemInfo.getInfo');
          result.gpu = info.gpu?.devices?.map(({ deviceString }) => deviceString);
          await session.detach();
        }
        try {
          const ctx = await browser.newContext(settings);
          const page = await ctx.newPage();
          await page.goto('http://127.0.0.1:' + server.address().port);
          const sample = await withTimeout(
            page.evaluate((mode) => globalThis.graphTest(mode), renderer),
            20000,
          );
          result.runs[profile][renderer].push(sample);
          console.log(profile, renderer, round + 1, sample.frames.length);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          result.failures.push({ profile, renderer, round: round + 1, message });
          console.error(profile, renderer, message);
        } finally {
          await browserServer.kill();
          browserServer = undefined;
          await writeFile(output, JSON.stringify(result, null, 2) + '\n');
        }
      }
    }
  }
  await writeFile(output, JSON.stringify(result, null, 2) + '\n');
} finally {
  await browserServer?.kill();
  server.close();
}

async function withTimeout(promise, ms) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Browser sample exceeded ' + ms + ' ms')), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function inBrowser(mode) {
  const stage = document.querySelector('#stage');
  const data = await fetch('/data.json').then((r) => r.json());
  const byId = new Map(data.nodes.map((node) => [node.id, node]));
  const width = stage.clientWidth,
    height = stage.clientHeight;
  const dpr = devicePixelRatio;
  const span = Math.min(width, height);
  const start = performance.now();
  let apply;
  if (mode === 'sigma') {
    const graph = new Graph({ multi: true, type: 'directed' });
    for (const node of data.nodes) graph.addNode(node.id, { ...node, size: 2.6, color: '#262017' });
    for (const e of data.edges)
      graph.addEdgeWithKey(e.id, e.source, e.target, { size: 0.75, color: '#b9ad98' });
    const renderer = new Sigma(graph, stage, {
      settings: {
        renderLabels: false,
        renderEdgeLabels: false,
        stagePadding: 0,
        hideEdgesOnMove: false,
      },
    });
    renderer.setCustomBBox({ x: [0, 1], y: [0, 1] });
    apply = (x, y, ratio) => renderer.getCamera().setState({ x, y, ratio });
  } else if (mode === 'svg') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    const edgePath = data.edges
      .map(({ source, target }) => {
        const a = byId.get(source),
          b = byId.get(target);
        return 'M' + a.x + ',' + -a.y + 'L' + b.x + ',' + -b.y;
      })
      .join('');
    svg.innerHTML =
      '<g><path fill="none" stroke="#b9ad98" vector-effect="non-scaling-stroke" d="' +
      edgePath +
      '"/>' +
      data.nodes
        .map(
          ({ x, y }) =>
            '<circle cx="' + x + '" cy="' + -y + '" r="' + 2.6 / span + '" fill="#262017"/>',
        )
        .join('') +
      '</g>';
    stage.append(svg);
    const g = svg.firstElementChild;
    g.style.transformOrigin = '0 0';
    apply = (x, y, ratio) => {
      const k = span / ratio;
      g.style.transform =
        'translate3d(' +
        (width / 2 - x * k) +
        'px,' +
        (height / 2 + y * k) +
        'px,0) scale(' +
        k +
        ')';
    };
  } else {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    stage.append(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const lines = new Path2D();
    for (const { source, target } of data.edges) {
      const a = byId.get(source),
        b = byId.get(target);
      lines.moveTo(a.x, -a.y);
      lines.lineTo(b.x, -b.y);
    }
    const dots = new Path2D();
    for (const { x, y } of data.nodes) {
      dots.moveTo(x + 2.6 / span, -y);
      dots.arc(x, -y, 2.6 / span, 0, 2 * Math.PI);
    }
    apply = (x, y, ratio) => {
      const k = span / ratio;
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2 - x * k, height / 2 + y * k);
      ctx.scale(k, k);
      ctx.strokeStyle = '#b9ad98';
      ctx.lineWidth = 0.75 / k;
      ctx.stroke(lines);
      ctx.fillStyle = '#262017';
      ctx.fill(dots);
      ctx.restore();
    };
  }
  apply(0.5, 0.5, 1);
  const frame = () => new Promise((done) => requestAnimationFrame(done));
  for (let i = 0; i < 12; i++) await frame();
  const readyMs = performance.now() - start;
  const frames = [];
  let prior = await frame();
  for (let i = 0; i < 90; i++) {
    const phase = (i * Math.PI) / 45;
    apply(
      0.5 + Math.sin(phase) * 0.12,
      0.5 + Math.cos(phase) * 0.08,
      0.72 + Math.cos(phase) * 0.28,
    );
    const next = await frame();
    frames.push(next - prior);
    prior = next;
  }
  return { frames, readyMs, width, height, dpr };
}
