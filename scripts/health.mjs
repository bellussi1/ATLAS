import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { releaseHealth } from './content/release-health.mjs';

const health = {
  status: 'ok',
  builtAt: new Date().toISOString(),
  ...(await releaseHealth()),
};

await writeFile(resolve('dist/atlas/browser/health.json'), `${JSON.stringify(health, null, 2)}\n`);
console.log(
  `Health: ${health.entities} entidades, ${health.relations} relações, release ${health.release}.`,
);
