import RAPIER from '@dimforge/rapier3d-compat';

import { tileToWorld } from '../game/simulation/map';
import type { SimulationState } from '../game/types';
import { tileHasSolidCollider } from './colliders';

export interface PlacementPhysics {
  canPlaceStructure(x: number, y: number, state: SimulationState): boolean;
  syncFromState(state: SimulationState): void;
  dispose(): void;
}

class RapierPlacementPhysics implements PlacementPhysics {
  private world: RAPIER.World;

  private colliders = new Map<number, RAPIER.Collider>();

  private shape = new RAPIER.Cuboid(0.46, 0.72, 0.46);

  private identityRotation = RAPIER.RotationOps.identity();

  constructor() {
    this.world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  }

  public syncFromState(state: SimulationState): void {
    const active = new Set<number>();

    for (let y = state.map.unlocked.minY; y <= state.map.unlocked.maxY; y += 1) {
      for (let x = state.map.unlocked.minX; x <= state.map.unlocked.maxX; x += 1) {
        const index = y * state.map.width + x;
        const tile = state.map.tiles[index];
        if (!tileHasSolidCollider(tile)) {
          this.removeCollider(index);
          continue;
        }

        active.add(index);

        if (this.colliders.has(index)) {
          continue;
        }

        const { wx, wz } = tileToWorld(x, y, state.map);
        const descriptor = RAPIER.ColliderDesc.cuboid(0.46, 0.72, 0.46).setTranslation(wx, 0.72, wz);
        const collider = this.world.createCollider(descriptor);
        this.colliders.set(index, collider);
      }
    }

    for (const [index] of this.colliders) {
      if (!active.has(index)) {
        this.removeCollider(index);
      }
    }
  }

  public canPlaceStructure(x: number, y: number, state: SimulationState): boolean {
    const { wx, wz } = tileToWorld(x, y, state.map);
    let blocked = false;

    this.world.intersectionsWithShape(
      { x: wx, y: 0.72, z: wz },
      this.identityRotation,
      this.shape,
      () => {
        blocked = true;
        return false;
      }
    );

    return !blocked;
  }

  public dispose(): void {
    for (const [index] of this.colliders) {
      this.removeCollider(index);
    }
    this.world.free();
  }

  private removeCollider(index: number): void {
    const collider = this.colliders.get(index);
    if (!collider) {
      return;
    }

    this.world.removeCollider(collider, true);
    this.colliders.delete(index);
  }
}

export async function createPlacementPhysics(): Promise<PlacementPhysics> {
  const previousWarn = console.warn;
  console.warn = (...args: unknown[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('using deprecated parameters for the initialization function; pass a single object instead')
    ) {
      return;
    }

    previousWarn(...args);
  };

  try {
    await RAPIER.init();
  } finally {
    console.warn = previousWarn;
  }

  return new RapierPlacementPhysics();
}
