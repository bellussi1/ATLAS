import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve('dist/atlas/browser');
const config = {
  cloudflare: process.env.CLOUDFLARE_ANALYTICS_TOKEN?.trim() || null,
};
const runtimeConfig = {
  amazonTag:
    process.env.ATLAS_AMAZON_TAG?.trim() || process.env.AMAZON_ASSOCIATE_TAG?.trim() || null,
};

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? collect(join(directory, entry.name))
          : entry.name.endsWith('.html')
            ? [join(directory, entry.name)]
            : [],
      ),
    )
  ).flat();
}

await writeFile(
  join(root, 'analytics-config.js'),
  `window.__ATLAS_ANALYTICS__ = ${JSON.stringify(config)};\nwindow.__ATLAS_CONFIG__ = ${JSON.stringify(runtimeConfig)};\n`,
);

const tag = '<script src="/analytics-config.js"></script>';
let pages = 0;
const files = await collect(root);
const BATCH_SIZE = 32;
for (let i = 0; i < files.length; i += BATCH_SIZE) {
  await Promise.all(
    files.slice(i, i + BATCH_SIZE).map(async (file) => {
      const html = await readFile(file, 'utf8');
      if (html.includes('/analytics-config.js')) return;
      if (!html.includes('</head>')) return;
      await writeFile(file, html.replace('</head>', `  ${tag}\n  </head>`));
      pages += 1;
    }),
  );
}

console.log(
  config.cloudflare
    ? `Analytics: Cloudflare em ${pages} páginas.`
    : `Analytics: desligado (nenhuma credencial); config em ${pages} páginas.`,
);
if (runtimeConfig.amazonTag) {
  console.log(`Amazon Associates: tag configurada no build (${runtimeConfig.amazonTag}).`);
}
