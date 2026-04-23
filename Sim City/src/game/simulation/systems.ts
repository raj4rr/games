import {
  FIRE_UPKEEP,
  HOSPITAL_UPKEEP,
  LINE_UPKEEP,
  PARK_UPKEEP,
  PIPE_UPKEEP,
  POLICE_UPKEEP,
  POWER_PLANT_UPKEEP,
  ROAD_UPKEEP,
  SCHOOL_UPKEEP,
  TAX_CLAMP,
  WATER_PUMP_UPKEEP,
  ZONE_BASE_VALUE,
  ZONE_STAGE_CAPACITY
} from '../constants';
import type { AlertMessage, SimulationState, TileState, UtilityType, ZoneType } from '../types';
import { collectUnlockedTileIndices, getTile, neighbors4, tileIndex } from './map';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function makeAlert(state: SimulationState, severity: AlertMessage['severity'], message: string): AlertMessage {
  return {
    id: `${state.year}-${state.month}-${state.tick}-${Math.random().toString(36).slice(2, 8)}`,
    severity,
    message,
    month: state.month
  };
}

function countUtilityInRadius(
  state: SimulationState,
  x: number,
  y: number,
  utility: Exclude<UtilityType, 'none'>,
  radius: number
): number {
  let count = 0;

  const minX = Math.max(state.map.unlocked.minX, x - radius);
  const maxX = Math.min(state.map.unlocked.maxX, x + radius);
  const minY = Math.max(state.map.unlocked.minY, y - radius);
  const maxY = Math.min(state.map.unlocked.maxY, y + radius);

  for (let row = minY; row <= maxY; row += 1) {
    for (let col = minX; col <= maxX; col += 1) {
      const index = tileIndex(col, row, state.map.width);
      if (state.map.tiles[index].utility === utility) {
        count += 1;
      }
    }
  }

  return count;
}

function isPowerCarrier(tile: TileState): boolean {
  return tile.road || tile.powerLine || tile.zone !== 'none' || tile.utility !== 'none';
}

function isWaterCarrier(tile: TileState): boolean {
  return tile.road || tile.pipe || tile.zone !== 'none' || tile.utility !== 'none';
}

function runCoverageBfs(
  state: SimulationState,
  queueStart: number[],
  carrier: (tile: TileState) => boolean,
  apply: (tile: TileState, active: boolean) => void
): void {
  const queue: number[] = [...queueStart];
  const visited = new Set<number>(queueStart);

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined) {
      break;
    }

    const coord = state.map.tiles[current];
    const nextTiles = neighbors4(coord.x, coord.y, state.map);

    for (const next of nextTiles) {
      if (
        next.x < state.map.unlocked.minX ||
        next.x > state.map.unlocked.maxX ||
        next.y < state.map.unlocked.minY ||
        next.y > state.map.unlocked.maxY
      ) {
        continue;
      }

      const nextIndex = tileIndex(next.x, next.y, state.map.width);
      if (visited.has(nextIndex)) {
        continue;
      }

      const nextTile = state.map.tiles[nextIndex];
      if (!carrier(nextTile)) {
        continue;
      }

      visited.add(nextIndex);
      queue.push(nextIndex);
    }
  }

  for (const index of collectUnlockedTileIndices(state.map)) {
    apply(state.map.tiles[index], visited.has(index));
  }
}

export function recomputeInfrastructure(state: SimulationState): void {
  const unlockedIndices = collectUnlockedTileIndices(state.map);

  for (const index of unlockedIndices) {
    const tile = state.map.tiles[index];
    tile.roadConnected = false;
    tile.powered = false;
    tile.watered = false;
  }

  const powerSources: number[] = [];
  const waterSources: number[] = [];

  for (const index of unlockedIndices) {
    const tile = state.map.tiles[index];
    if (tile.utility === 'powerPlant') {
      powerSources.push(index);
    }
    if (tile.utility === 'waterPump') {
      waterSources.push(index);
    }
  }

  runCoverageBfs(state, powerSources, isPowerCarrier, (tile, active) => {
    tile.powered = active;
  });

  runCoverageBfs(state, waterSources, isWaterCarrier, (tile, active) => {
    tile.watered = active;
  });

  for (const index of unlockedIndices) {
    const tile = state.map.tiles[index];
    if (tile.zone === 'none') {
      continue;
    }

    const adjacent = neighbors4(tile.x, tile.y, state.map);
    tile.roadConnected = adjacent.some((neighbor) => {
      const adjacentTile = getTile(state.map, neighbor.x, neighbor.y);
      return Boolean(adjacentTile?.road);
    });
  }
}

export function recomputeEnvironment(state: SimulationState): void {
  const unlockedIndices = collectUnlockedTileIndices(state.map);

  for (const index of unlockedIndices) {
    const tile = state.map.tiles[index];
    const adjacent = neighbors4(tile.x, tile.y, state.map)
      .map((position) => getTile(state.map, position.x, position.y))
      .filter((value): value is TileState => Boolean(value));

    let landValue = 0.34;
    if (tile.road) {
      landValue += 0.05;
    }
    if (tile.powered) {
      landValue += 0.08;
    }
    if (tile.watered) {
      landValue += 0.08;
    }

    const industrialPenalty = adjacent.filter((value) => value.zone === 'industrial').length;
    const residentialBonus = adjacent.filter((value) => value.zone === 'residential').length;
    const roadAdjacency = adjacent.filter((value) => value.road).length;
    const parkNearby = countUtilityInRadius(state, tile.x, tile.y, 'park', 2);
    const hospitalNearby = countUtilityInRadius(state, tile.x, tile.y, 'hospital', 3);
    const schoolNearby = countUtilityInRadius(state, tile.x, tile.y, 'school', 3);
    const policeNearby = countUtilityInRadius(state, tile.x, tile.y, 'policeStation', 3);
    const fireNearby = countUtilityInRadius(state, tile.x, tile.y, 'fireStation', 3);

    landValue += residentialBonus * 0.025;
    landValue += roadAdjacency * 0.018;
    landValue -= industrialPenalty * 0.075;
    landValue += parkNearby * 0.045;
    landValue += hospitalNearby * 0.03;
    landValue += schoolNearby * 0.024;
    landValue += policeNearby * 0.02;
    landValue += fireNearby * 0.018;

    if (tile.utility === 'powerPlant') {
      landValue -= 0.18;
    }
    if (tile.utility === 'waterPump') {
      landValue -= 0.07;
    }
    if (tile.utility === 'park') {
      landValue += 0.22;
    }
    if (tile.utility === 'hospital') {
      landValue += 0.11;
    }
    if (tile.utility === 'school') {
      landValue += 0.08;
    }
    if (tile.utility === 'policeStation') {
      landValue += 0.07;
    }
    if (tile.utility === 'fireStation') {
      landValue += 0.06;
    }
    if (tile.zone !== 'none' && !tile.roadConnected) {
      landValue -= 0.12;
    }

    tile.landValue = clamp(landValue, 0, 1);

    if (tile.road) {
      const zoneLoad = adjacent.filter((value) => value.zone !== 'none' && value.buildingStage > 0).length;
      const junctions = adjacent.filter((value) => value.road).length;
      tile.traffic = clamp(zoneLoad * 0.24 + junctions * 0.14, 0, 1);
    } else if (tile.zone !== 'none') {
      const roadCount = adjacent.filter((value) => value.road).length;
      tile.traffic = roadCount === 0 ? 0 : clamp(0.2 + roadCount * 0.2 + tile.buildingStage * 0.08, 0, 1);
    } else {
      tile.traffic = 0;
    }
  }
}

export function recomputeStatsAndDemand(state: SimulationState): void {
  let population = 0;
  let jobs = 0;
  let developedTiles = 0;

  let builtResidential = 0;
  let builtCommercial = 0;
  let builtIndustrial = 0;
  let hospitalCount = 0;
  let parkCount = 0;
  let policeCount = 0;
  let fireStationCount = 0;
  let schoolCount = 0;

  for (const index of collectUnlockedTileIndices(state.map)) {
    const tile = state.map.tiles[index];

    if (tile.utility === 'hospital') {
      hospitalCount += 1;
    } else if (tile.utility === 'park') {
      parkCount += 1;
    } else if (tile.utility === 'policeStation') {
      policeCount += 1;
    } else if (tile.utility === 'fireStation') {
      fireStationCount += 1;
    } else if (tile.utility === 'school') {
      schoolCount += 1;
    }

    if (tile.zone !== 'none' && tile.buildingStage > 0) {
      const stage = tile.buildingStage - 1;
      developedTiles += 1;

      if (tile.zone === 'residential') {
        population += ZONE_STAGE_CAPACITY.residential[stage];
        builtResidential += 1;
      } else if (tile.zone === 'commercial') {
        jobs += ZONE_STAGE_CAPACITY.commercial[stage];
        builtCommercial += 1;
      } else if (tile.zone === 'industrial') {
        jobs += ZONE_STAGE_CAPACITY.industrial[stage];
        builtIndustrial += 1;
      }
    }
  }

  state.stats.population = population;
  state.stats.jobs = jobs;
  state.stats.developedTiles = developedTiles;

  const unemployment = population === 0 ? 0 : clamp((population - jobs) / population, 0, 1.3);
  const jobSurplus = population === 0 ? 0 : (jobs - population) / Math.max(population, 1);

  state.demand.residential = clamp(
    0.45 + jobSurplus * 0.58 - (state.taxes.residential - 9) * 0.07 - builtResidential * 0.0019,
    -1,
    1
  );
  state.demand.commercial = clamp(
    0.25 + population / 2200 - unemployment * 0.32 - (state.taxes.commercial - 9) * 0.06 - builtCommercial * 0.0015,
    -1,
    1
  );
  state.demand.industrial = clamp(
    0.2 + population / 1850 - (state.taxes.industrial - 9) * 0.055 - builtIndustrial * 0.0014,
    -1,
    1
  );

  const civicResidentialBoost =
    parkCount * 0.022 + hospitalCount * 0.018 + schoolCount * 0.015 + policeCount * 0.012 + fireStationCount * 0.01;
  const civicCommercialBoost = parkCount * 0.01 + hospitalCount * 0.006 + schoolCount * 0.008 + policeCount * 0.01;
  const civicIndustrialBoost = fireStationCount * 0.014 + policeCount * 0.008 - parkCount * 0.003;

  state.demand.residential = clamp(state.demand.residential + civicResidentialBoost, -1, 1);
  state.demand.commercial = clamp(state.demand.commercial + civicCommercialBoost, -1, 1);
  state.demand.industrial = clamp(state.demand.industrial + civicIndustrialBoost, -1, 1);
}

function zoneDemandFor(zone: Exclude<ZoneType, 'none'>, state: SimulationState): number {
  if (zone === 'residential') {
    return state.demand.residential;
  }
  if (zone === 'commercial') {
    return state.demand.commercial;
  }
  return state.demand.industrial;
}

export function runZoneGrowthCycle(state: SimulationState): AlertMessage[] {
  const alerts: AlertMessage[] = [];

  for (const index of collectUnlockedTileIndices(state.map)) {
    const tile = state.map.tiles[index];
    if (tile.zone === 'none') {
      continue;
    }

    const demand = zoneDemandFor(tile.zone, state);
    const utilitiesReady = tile.powered && tile.watered && tile.roadConnected;
    const landBoost = tile.landValue * 0.22;

    if (utilitiesReady && demand > -0.25) {
      tile.growthProgress += 0.18 + demand * 0.24 + landBoost;
    } else {
      tile.growthProgress -= 0.2;
    }

    tile.growthProgress = clamp(tile.growthProgress, 0, 3);

    while (tile.growthProgress >= 1 && tile.buildingStage < 3) {
      tile.buildingStage = (tile.buildingStage + 1) as TileState['buildingStage'];
      tile.growthProgress -= 1;
      alerts.push(makeAlert(state, 'info', `${capitalize(tile.zone)} zone upgraded to stage ${tile.buildingStage}.`));
    }

    if (!utilitiesReady && tile.buildingStage > 0 && tile.growthProgress < 0.05 && demand < -0.3) {
      tile.buildingStage = (tile.buildingStage - 1) as TileState['buildingStage'];
      tile.growthProgress = 0.2;
      alerts.push(makeAlert(state, 'warning', `${capitalize(tile.zone)} building downgraded due to poor services.`));
    }
  }

  return alerts;
}

function capitalize(value: string): string {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

export function runMonthlyEconomy(state: SimulationState): AlertMessage[] {
  let income = 0;
  let roadCount = 0;
  let lineCount = 0;
  let pipeCount = 0;
  let powerPlantCount = 0;
  let waterPumpCount = 0;
  let hospitalCount = 0;
  let parkCount = 0;
  let policeCount = 0;
  let fireStationCount = 0;
  let schoolCount = 0;

  for (const index of collectUnlockedTileIndices(state.map)) {
    const tile = state.map.tiles[index];

    if (tile.road) {
      roadCount += 1;
    }
    if (tile.powerLine) {
      lineCount += 1;
    }
    if (tile.pipe) {
      pipeCount += 1;
    }
    if (tile.utility === 'powerPlant') {
      powerPlantCount += 1;
    }
    if (tile.utility === 'waterPump') {
      waterPumpCount += 1;
    }
    if (tile.utility === 'hospital') {
      hospitalCount += 1;
    }
    if (tile.utility === 'park') {
      parkCount += 1;
    }
    if (tile.utility === 'policeStation') {
      policeCount += 1;
    }
    if (tile.utility === 'fireStation') {
      fireStationCount += 1;
    }
    if (tile.utility === 'school') {
      schoolCount += 1;
    }

    if (tile.zone !== 'none' && tile.buildingStage > 0) {
      const zoneBase = ZONE_BASE_VALUE[tile.zone] * tile.buildingStage;
      const taxRate = state.taxes[tile.zone] / 100;
      const valueMultiplier = 0.8 + tile.landValue * 0.6;
      income += zoneBase * taxRate * valueMultiplier;
    }
  }

  const expenses =
    roadCount * ROAD_UPKEEP +
    lineCount * LINE_UPKEEP +
    pipeCount * PIPE_UPKEEP +
    powerPlantCount * POWER_PLANT_UPKEEP +
    waterPumpCount * WATER_PUMP_UPKEEP +
    hospitalCount * HOSPITAL_UPKEEP +
    parkCount * PARK_UPKEEP +
    policeCount * POLICE_UPKEEP +
    fireStationCount * FIRE_UPKEEP +
    schoolCount * SCHOOL_UPKEEP;

  const net = Math.round(income - expenses);

  state.economy = {
    income: Math.round(income),
    expenses: Math.round(expenses),
    net,
    lastUpdatedMonth: state.month
  };

  state.treasury += net;

  const alerts: AlertMessage[] = [];

  if (state.treasury < 0) {
    alerts.push(makeAlert(state, 'critical', 'City treasury is negative. Raise taxes or cut costs.'));
  } else if (state.treasury < 12_000) {
    alerts.push(makeAlert(state, 'warning', 'Treasury is running low.'));
  }

  if (state.demand.residential < -0.4 || state.demand.commercial < -0.4 || state.demand.industrial < -0.4) {
    alerts.push(makeAlert(state, 'warning', 'At least one demand channel is collapsing. Rebalance zoning and tax rates.'));
  }

  if (state.stats.population > 1_500 && hospitalCount === 0) {
    alerts.push(makeAlert(state, 'warning', 'Population is growing without a hospital. Add healthcare coverage.'));
  }

  if (state.stats.developedTiles > 18 && parkCount === 0) {
    alerts.push(makeAlert(state, 'warning', 'Citizens are asking for parks to improve quality of life.'));
  }

  return alerts;
}

export function expandUnlockRect(state: SimulationState): boolean {
  const { unlocked, width, height } = state.map;

  if (
    unlocked.minX === 0 &&
    unlocked.minY === 0 &&
    unlocked.maxX === width - 1 &&
    unlocked.maxY === height - 1
  ) {
    return false;
  }

  const delta = 8;
  state.map.unlocked = {
    minX: Math.max(0, unlocked.minX - delta),
    minY: Math.max(0, unlocked.minY - delta),
    maxX: Math.min(width - 1, unlocked.maxX + delta),
    maxY: Math.min(height - 1, unlocked.maxY + delta)
  };
  state.map.nextPlotCost = Math.round(state.map.nextPlotCost * 1.7);
  return true;
}

export function clampTaxes(state: SimulationState): void {
  state.taxes.residential = clamp(state.taxes.residential, TAX_CLAMP.min, TAX_CLAMP.max);
  state.taxes.commercial = clamp(state.taxes.commercial, TAX_CLAMP.min, TAX_CLAMP.max);
  state.taxes.industrial = clamp(state.taxes.industrial, TAX_CLAMP.min, TAX_CLAMP.max);
}
