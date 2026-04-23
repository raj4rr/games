import { describe, expect, it } from 'vitest';

import { SimulationEngine } from '../game/simulation/engine';
import { loadFromSlot, saveToSlot } from '../game/save/storage';

describe('save/load', () => {
  it('round-trips state through localStorage slot', () => {
    const engine = new SimulationEngine();
    engine.dispatch({ type: 'PLACE_ROAD', x: 50, y: 50 });
    engine.dispatch({ type: 'PLACE_ZONE', x: 50, y: 51, zone: 'residential' });

    const snapshot = engine.getState();
    saveToSlot(1, snapshot, 'Integration Save');

    const loaded = loadFromSlot(1);
    expect(loaded).not.toBeNull();
    expect(loaded?.version).toBe(1);
    expect(loaded?.cityState.map.tiles[50 + 50 * loaded.cityState.map.width].road).toBe(true);
    expect(loaded?.meta.label).toBe('Integration Save');
  });
});
