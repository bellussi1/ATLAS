import type { KnowledgeGraph } from '@core/content/models/content-schema';
import type { IdeologyPage } from '@ideologies/models/ideology-page.schema';

import { curatedOpeningAssets } from './opening-media';

const asset = (id: string, entityId: string, extra: Record<string, unknown> = {}) => ({
  id,
  entityId,
  assetPath: `https://upload.wikimedia.org/${id}.jpg`,
  status: 'known',
  reproduction: 'allowed',
  license: 'Public domain',
  licenseUrl: 'https://creativecommons.org/publicdomain/',
  attribution: 'Autor',
  filePageUrl: 'https://commons.wikimedia.org/wiki/File:x.jpg',
  creator: 'Autor',
  ...extra,
});
const entity = (id: string, kind: string, title: string) => ({ id, kind, title, slug: id });
const graph = {
  atlases: [
    {
      id: 'atlas-test',
      entities: [
        entity('person-a', 'person', 'Pessoa A'),
        entity('person-b', 'person', 'Pessoa B'),
        entity('person-c', 'person', 'Pessoa C'),
        entity('work-d', 'work', 'Obra D'),
        entity('event-e', 'event', 'Evento E'),
      ],
      assetLicenses: [
        asset('asset-a', 'person-a'),
        asset('asset-b', 'person-b'),
        asset('asset-c', 'person-c'),
        asset('asset-d', 'work-d'),
        asset('asset-e', 'event-e'),
      ],
      relations: [
        { fromEntityId: 'person-a', toEntityId: 'work-d' },
        { fromEntityId: 'person-a', toEntityId: 'event-e' },
      ],
    },
  ],
} as unknown as KnowledgeGraph;

const page = (extra: Record<string, unknown> = {}) =>
  ({
    atlasId: 'atlas-test',
    portrait: null,
    poster: { figures: [] },
    chapters: [{ blocks: [{ type: 'entities', mode: 'thinkers', entityIds: [], notes: {} }] }],
    ...extra,
  }) as unknown as IdeologyPage;

describe('curatedOpeningAssets', () => {
  it('skips a curated figure without a reproducible licence', () => {
    const unlicensed = {
      ...graph,
      atlases: [
        {
          ...graph.atlases[0],
          assetLicenses: [
            ...graph.atlases[0].assetLicenses,
            asset('asset-bad', 'person-c', { reproduction: 'unknown' }),
          ],
        },
      ],
    } as KnowledgeGraph;
    const assets = curatedOpeningAssets(
      page({
        poster: {
          figures: [{ entityId: 'person-c', assetId: 'asset-bad', note: 'Sem licença' }],
        },
      }),
      unlicensed,
    );
    expect(assets.size).toBe(0);
  });

  it('reserves only the curated opening assets for the chapter plan', () => {
    const assets = curatedOpeningAssets(
      page({
        poster: {
          figures: [{ entityId: 'person-a', assetId: 'asset-a', note: 'Razão A' }],
        },
      }),
      graph,
    );
    expect([...assets]).toEqual([graph.atlases[0].assetLicenses[0].assetPath]);
  });
});
