import type { SimulationState, StateDiff } from '../../game/types';
import type { CityMeshes } from '../objects/cityMeshes';

export interface RenderBridge {
  sync(state: SimulationState, diff: StateDiff): void;
  setCursor(tile: { x: number; y: number } | null, state: SimulationState, valid: boolean): void;
  dispose(): void;
}

export function createRenderBridge(meshes: CityMeshes): RenderBridge {
  return {
    sync: (state, diff) => {
      if (diff.overlayChanged) {
        meshes.setOverlay(state.activeOverlay);
      }

      const indices =
        diff.fullSync || diff.overlayChanged
          ? state.map.tiles.map((_, index) => index)
          : diff.changedTiles.map((item) => item.index);

      if (indices.length > 0) {
        meshes.updateTiles(state, indices);
      }
    },
    setCursor: (tile, state, valid) => {
      meshes.setCursor(tile, state, valid);
    },
    dispose: () => {
      meshes.dispose();
    }
  };
}
