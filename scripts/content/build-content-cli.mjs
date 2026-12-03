// `content:build` entry: checks the sha256 stamp before loading the compiler (Zod, d3, TS modules).
import { fileURLToPath } from 'node:url';
import { inputDigest, isFresh, writeStamp } from './build-cache.mjs';

const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
const manifestPath = 'generated/content/manifest.json';
const outputs = [
  manifestPath,
  'generated/home-stats.json',
  'generated/reading-cards.json',
  'generated/translation-stale-queue.json',
  'generated/testing/content-fixture.json',
];

const digest = await inputDigest(projectRoot);
if (process.env.ATLAS_CONTENT_FORCE !== '1' && (await isFresh(projectRoot, digest, outputs))) {
  console.log('Conteúdo compilado: entradas inalteradas desde o último build (cache sha256).');
} else {
  const { buildContent } = await import('./build-content.mjs');
  const manifest = await buildContent({ fixture: true });
  await writeStamp(projectRoot, digest, outputs, manifestPath);
  console.log(
    `Conteúdo compilado: ${manifest.collections.length} coleções; release ${manifest.release}`,
  );
}
