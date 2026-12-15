import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { artifactKey, cacheDirectory, parsePointer, verifyBytes } from './r2-content.mjs';

const { isUnlistedReading } =
  await import('../../src/app/core/content/editorial/public-readings.ts');

/** The checked-out content can be ahead of the release used by prerender. */
export async function releaseHealth(directory = cacheDirectory) {
  const pointer = parsePointer(await readFile(join(directory, 'pointer.json'), 'utf8'));
  async function readArtifact(entry, label) {
    const bytes = await readFile(join(directory, artifactKey(entry.sha256)));
    return JSON.parse(verifyBytes(bytes, entry, label).toString('utf8'));
  }
  const manifest = await readArtifact(pointer.manifest, 'manifest');
  if (manifest.release !== pointer.release)
    throw new Error('Release incompatível com o manifesto.');
  let entities = 0;
  let relations = 0;
  const sources = new Set();
  for (const collection of manifest.collections) {
    const atlas = await readArtifact(collection, collection.id);
    entities += atlas.entities.length;
    relations += atlas.relations.length;
    for (const source of atlas.sources) sources.add(source.id);
  }
  return {
    release: pointer.release,
    entities,
    relations,
    sources: sources.size,
    readings: manifest.ideologies.filter(({ id }) => !isUnlistedReading(id)).length,
  };
}
