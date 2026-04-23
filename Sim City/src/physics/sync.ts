import type { SimulationState } from '../game/types';
import type { PlacementPhysics } from './world';

export function syncPlacementPhysics(physics: PlacementPhysics, state: SimulationState): void {
  physics.syncFromState(state);
}
