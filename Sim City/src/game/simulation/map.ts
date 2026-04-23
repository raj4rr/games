import type { MapState, TileState, UnlockRect } from '../types';

export function tileIndex(x: number, y: number, width: number): number {
  return y * width + x;
}

export function indexToCoord(index: number, width: number): { x: number; y: number } {
  return {
    x: index % width,
    y: Math.floor(index / width)
  };
}

export function inBounds(x: number, y: number, map: Pick<MapState, 'width' | 'height'>): boolean {
  return x >= 0 && y >= 0 && x < map.width && y < map.height;
}

export function isUnlocked(x: number, y: number, unlocked: UnlockRect): boolean {
  return x >= unlocked.minX && x <= unlocked.maxX && y >= unlocked.minY && y <= unlocked.maxY;
}

export function getTile(map: MapState, x: number, y: number): TileState | undefined {
  if (!inBounds(x, y, map)) {
    return undefined;
  }

  return map.tiles[tileIndex(x, y, map.width)];
}

export function neighbors4(x: number, y: number, map: Pick<MapState, 'width' | 'height'>): Array<{ x: number; y: number }> {
  const candidate = [
    { x: x - 1, y },
    { x: x + 1, y },
    { x, y: y - 1 },
    { x, y: y + 1 }
  ];

  return candidate.filter((point) => inBounds(point.x, point.y, map));
}

export function collectUnlockedTileIndices(map: MapState): number[] {
  const indices: number[] = [];
  for (let y = map.unlocked.minY; y <= map.unlocked.maxY; y += 1) {
    for (let x = map.unlocked.minX; x <= map.unlocked.maxX; x += 1) {
      indices.push(tileIndex(x, y, map.width));
    }
  }

  return indices;
}

export function tileToWorld(x: number, y: number, map: Pick<MapState, 'width' | 'height'>): { wx: number; wz: number } {
  return {
    wx: x - map.width * 0.5 + 0.5,
    wz: y - map.height * 0.5 + 0.5
  };
}

export function worldToTile(wx: number, wz: number, map: Pick<MapState, 'width' | 'height'>): { x: number; y: number } {
  return {
    x: Math.floor(wx + map.width * 0.5),
    y: Math.floor(wz + map.height * 0.5)
  };
}
