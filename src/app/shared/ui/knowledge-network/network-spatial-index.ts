/** Grid-based spatial index for fast nearest-node hit-testing in world coordinates. */
export class SpatialNodeIndex<T extends { readonly x: number; readonly y: number }> {
  private readonly cells = new Map<number, T[]>();

  constructor(
    items: readonly T[],
    readonly cellSize = 96,
  ) {
    if (cellSize <= 0) throw new RangeError('cellSize precisa ser positivo.');
    for (const item of items) {
      const key = cellKey(Math.floor(item.x / cellSize), Math.floor(item.y / cellSize));
      const bucket = this.cells.get(key);
      if (bucket) bucket.push(item);
      else this.cells.set(key, [item]);
    }
  }

  /** Visits every indexed item whose cell overlaps the given world-space bounding box. */
  forEachInBox(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    visit: (item: T) => void,
  ): void {
    if (this.cells.size === 0 || maxX < minX || maxY < minY) return;
    const minCellX = Math.floor(minX / this.cellSize);
    const maxCellX = Math.floor(maxX / this.cellSize);
    const minCellY = Math.floor(minY / this.cellSize);
    const maxCellY = Math.floor(maxY / this.cellSize);
    for (let cy = minCellY; cy <= maxCellY; cy++) {
      for (let cx = minCellX; cx <= maxCellX; cx++) {
        const bucket = this.cells.get(cellKey(cx, cy));
        if (!bucket) continue;
        for (const item of bucket) visit(item);
      }
    }
  }
}

const CELL_OFFSET = 32768;

function cellKey(cx: number, cy: number): number {
  return (cx + CELL_OFFSET) * 65536 + ((cy + CELL_OFFSET) & 0xffff);
}
