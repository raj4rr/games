import {
  INITIAL_DEMAND,
  INITIAL_TAX_RATE,
  INITIAL_UNLOCK_SIZE,
  MAP_HEIGHT,
  MAP_WIDTH,
  STARTING_FUNDS
} from '../constants';
import type { SimulationState, TileState } from '../types';
import { tileIndex } from './map';

function createInitialTile(x: number, y: number): TileState {
  return {
    x,
    y,
    zone: 'none',
    buildingStage: 0,
    growthProgress: 0,
    road: false,
    powerLine: false,
    pipe: false,
    utility: 'none',
    powered: false,
    watered: false,
    roadConnected: false,
    landValue: 0.35,
    traffic: 0
  };
}

export function createInitialSimulationState(): SimulationState {
  const tiles: TileState[] = new Array(MAP_WIDTH * MAP_HEIGHT);

  for (let y = 0; y < MAP_HEIGHT; y += 1) {
    for (let x = 0; x < MAP_WIDTH; x += 1) {
      tiles[tileIndex(x, y, MAP_WIDTH)] = createInitialTile(x, y);
    }
  }

  const minX = Math.floor((MAP_WIDTH - INITIAL_UNLOCK_SIZE) / 2);
  const minY = Math.floor((MAP_HEIGHT - INITIAL_UNLOCK_SIZE) / 2);

  return {
    version: 1,
    tick: 0,
    month: 1,
    year: 1,
    speed: 1,
    treasury: STARTING_FUNDS,
    taxes: {
      residential: INITIAL_TAX_RATE,
      commercial: INITIAL_TAX_RATE,
      industrial: INITIAL_TAX_RATE
    },
    demand: { ...INITIAL_DEMAND },
    economy: {
      income: 0,
      expenses: 0,
      net: 0,
      lastUpdatedMonth: 0
    },
    map: {
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
      tiles,
      unlocked: {
        minX,
        minY,
        maxX: minX + INITIAL_UNLOCK_SIZE - 1,
        maxY: minY + INITIAL_UNLOCK_SIZE - 1
      },
      nextPlotCost: 14_500
    },
    stats: {
      population: 0,
      jobs: 0,
      developedTiles: 0
    },
    activeOverlay: 'none',
    alerts: []
  };
}
