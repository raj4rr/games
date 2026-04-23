import type { TileState } from '../game/types';

export function tileHasSolidCollider(tile: TileState): boolean {
  return tile.utility !== 'none' || tile.buildingStage > 0;
}
