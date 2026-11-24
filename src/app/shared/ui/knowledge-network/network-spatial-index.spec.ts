import { describe, expect, it } from 'vitest';

import { SpatialNodeIndex } from './network-spatial-index';

interface PointItem {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

describe('SpatialNodeIndex', () => {
  it('visits nothing on an empty index or inverted bounding box', () => {
    const empty = new SpatialNodeIndex<PointItem>([]);
    const seen: string[] = [];
    empty.forEachInBox(-100, -100, 100, 100, (item) => seen.push(item.id));
    expect(seen).toEqual([]);

    const populated = new SpatialNodeIndex([{ id: 'a', x: 10, y: 10 }], 96);
    populated.forEachInBox(50, 0, 10, 50, (item) => seen.push(item.id));
    expect(seen).toEqual([]);
  });

  it('finds candidates across cell boundaries and excludes distant cells', () => {
    const index = new SpatialNodeIndex<PointItem>(
      [
        { id: 'near-left', x: 95, y: 95 },
        { id: 'near-right', x: 98, y: 98 },
        { id: 'negative-coords', x: -120, y: -45 },
        { id: 'far', x: 500, y: 500 },
      ],
      96,
    );

    const seen: string[] = [];
    index.forEachInBox(80, 80, 110, 110, (item) => seen.push(item.id));
    expect(seen.sort()).toEqual(['near-left', 'near-right']);

    const negative: string[] = [];
    index.forEachInBox(-150, -80, -80, -10, (item) => negative.push(item.id));
    expect(negative).toEqual(['negative-coords']);
  });
});
