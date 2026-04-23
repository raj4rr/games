import { describe, expect, it } from 'vitest';

import { SimulationEngine } from '../game/simulation/engine';
import { MONTH_DURATION_MS_AT_1X } from '../game/constants';

function getTile(engine: SimulationEngine, x: number, y: number) {
  const state = engine.getState();
  return state.map.tiles[y * state.map.width + x];
}

describe('SimulationEngine', () => {
  it('grows zoned tiles when roads + power + water are connected', () => {
    const engine = new SimulationEngine();

    engine.dispatch({ type: 'PLACE_UTILITY', x: 48, y: 48, utility: 'powerPlant' });
    engine.dispatch({ type: 'PLACE_UTILITY', x: 48, y: 50, utility: 'waterPump' });
    engine.dispatch({ type: 'PLACE_ROAD', x: 49, y: 48 });
    engine.dispatch({ type: 'PLACE_ROAD', x: 50, y: 48 });
    engine.dispatch({ type: 'PLACE_ROAD', x: 50, y: 49 });
    engine.dispatch({ type: 'PLACE_ROAD', x: 49, y: 50 });
    engine.dispatch({ type: 'PLACE_ZONE', x: 50, y: 50, zone: 'residential' });

    for (let month = 0; month < 8; month += 1) {
      engine.step(MONTH_DURATION_MS_AT_1X + 1);
    }

    const tile = getTile(engine, 50, 50);
    expect(tile.powered).toBe(true);
    expect(tile.watered).toBe(true);
    expect(tile.roadConnected).toBe(true);
    expect(tile.buildingStage).toBeGreaterThan(0);
  });

  it('prevents growth if utility requirements are missing', () => {
    const engine = new SimulationEngine();

    engine.dispatch({ type: 'PLACE_ROAD', x: 50, y: 49 });
    engine.dispatch({ type: 'PLACE_ZONE', x: 50, y: 50, zone: 'commercial' });

    for (let month = 0; month < 8; month += 1) {
      engine.step(MONTH_DURATION_MS_AT_1X + 1);
    }

    const tile = getTile(engine, 50, 50);
    expect(tile.buildingStage).toBe(0);
  });

  it('updates demand downward when taxes increase', () => {
    const engine = new SimulationEngine();
    const before = engine.getState().demand.residential;

    engine.dispatch({ type: 'SET_TAX', zone: 'residential', value: 18 });

    const after = engine.getState().demand.residential;
    expect(after).toBeLessThan(before);
  });

  it('updates monthly economy and treasury', () => {
    const engine = new SimulationEngine();
    const startTreasury = engine.getState().treasury;

    engine.dispatch({ type: 'PLACE_UTILITY', x: 48, y: 48, utility: 'powerPlant' });
    engine.dispatch({ type: 'PLACE_UTILITY', x: 48, y: 50, utility: 'waterPump' });
    engine.dispatch({ type: 'PLACE_ROAD', x: 49, y: 48 });
    engine.dispatch({ type: 'PLACE_ROAD', x: 50, y: 48 });
    engine.dispatch({ type: 'PLACE_ROAD', x: 50, y: 49 });
    engine.dispatch({ type: 'PLACE_ROAD', x: 49, y: 50 });
    engine.dispatch({ type: 'PLACE_ZONE', x: 50, y: 50, zone: 'industrial' });

    for (let month = 0; month < 6; month += 1) {
      engine.step(MONTH_DURATION_MS_AT_1X + 1);
    }

    const endState = engine.getState();
    expect(endState.economy.lastUpdatedMonth).toBeGreaterThan(0);
    expect(endState.treasury).not.toBe(startTreasury);
  });

  it('bulldozes tiles and clears structures', () => {
    const engine = new SimulationEngine();

    engine.dispatch({ type: 'PLACE_ROAD', x: 50, y: 50 });
    expect(getTile(engine, 50, 50).road).toBe(true);

    engine.dispatch({ type: 'BULLDOZE', x: 50, y: 50 });
    expect(getTile(engine, 50, 50).road).toBe(false);
  });

  it('raises nearby land value when parks and hospitals are placed', () => {
    const engine = new SimulationEngine();
    const baseValue = getTile(engine, 50, 50).landValue;

    engine.dispatch({ type: 'PLACE_UTILITY', x: 50, y: 49, utility: 'park' });
    engine.dispatch({ type: 'PLACE_UTILITY', x: 49, y: 50, utility: 'hospital' });

    const improved = getTile(engine, 50, 50).landValue;
    expect(improved).toBeGreaterThan(baseValue);
  });

  it('charges monthly upkeep for civic service buildings', () => {
    const engine = new SimulationEngine();

    engine.dispatch({ type: 'PLACE_UTILITY', x: 50, y: 49, utility: 'hospital' });
    engine.dispatch({ type: 'PLACE_UTILITY', x: 49, y: 50, utility: 'park' });
    engine.dispatch({ type: 'PLACE_UTILITY', x: 51, y: 50, utility: 'policeStation' });

    engine.step(MONTH_DURATION_MS_AT_1X + 1);
    expect(engine.getState().economy.expenses).toBeGreaterThan(0);
  });
});
