import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { type Provider } from '@angular/core';
import type { ContentManifest, ContentPackage } from '@core/content/models/content-artifacts';
import {
  CONTENT_ASSET_READER,
  CONTENT_INITIAL_PACKAGE,
  CONTENT_PREFETCH,
} from '@core/content/repositories/content-assets';

// The default Angular unit runner uses Node. Load the generated fixture at runtime so esbuild
// and Vitest do not compile the full release into a JavaScript test chunk.
const data = JSON.parse(
  readFileSync(join(process.cwd(), 'generated/testing/content-fixture.json'), 'utf8'),
) as ContentPackage & {
  assets: Record<string, string>;
  manifest: ContentManifest;
};

export const contentFixture: ContentPackage = data;
export const methodologyKnowledgeGraph = contentFixture.graph;
export const methodologyAtlas = methodologyKnowledgeGraph.atlases[0];
export const contentAssetFixture = data.assets;
export const contentManifestFixture = data.manifest;
export function provideContentFixture(): Provider[] {
  return [
    { provide: CONTENT_INITIAL_PACKAGE, useValue: contentFixture },
    { provide: CONTENT_PREFETCH, useValue: false },
    {
      provide: CONTENT_ASSET_READER,
      useValue: () => Promise.reject(new Error('Unexpected content request in seeded test')),
    },
  ];
}
