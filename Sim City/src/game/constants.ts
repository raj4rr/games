import type { Demand, GameSpeed, ToolMode, ZoneType } from './types';

export const MAP_WIDTH = 96;
export const MAP_HEIGHT = 96;
export const INITIAL_UNLOCK_SIZE = 32;

export const STARTING_FUNDS = 125_000;
export const INITIAL_TAX_RATE = 9;

export const MONTH_DURATION_MS_AT_1X = 4_000;
export const SPEED_MULTIPLIER: Record<GameSpeed, number> = {
  0: 0,
  1: 1,
  2: 2,
  3: 3
};

export const TOOL_COST: Record<ToolMode, number> = {
  inspect: 0,
  road: 14,
  residential: 10,
  commercial: 12,
  industrial: 12,
  powerPlant: 8_500,
  waterPump: 6_300,
  hospital: 5_200,
  park: 1_100,
  policeStation: 4_200,
  fireStation: 4_500,
  school: 4_000,
  powerLine: 6,
  pipe: 6,
  bulldoze: 5
};

export const ZONE_STAGE_CAPACITY: Record<Exclude<ZoneType, 'none'>, [number, number, number]> = {
  residential: [20, 45, 80],
  commercial: [15, 35, 60],
  industrial: [20, 45, 70]
};

export const ROAD_UPKEEP = 1;
export const LINE_UPKEEP = 0.3;
export const PIPE_UPKEEP = 0.3;
export const POWER_PLANT_UPKEEP = 260;
export const WATER_PUMP_UPKEEP = 180;
export const HOSPITAL_UPKEEP = 190;
export const PARK_UPKEEP = 40;
export const POLICE_UPKEEP = 150;
export const FIRE_UPKEEP = 165;
export const SCHOOL_UPKEEP = 145;

export const ZONE_BASE_VALUE: Record<Exclude<ZoneType, 'none'>, number> = {
  residential: 46,
  commercial: 56,
  industrial: 58
};

export const INITIAL_DEMAND: Demand = {
  residential: 0.35,
  commercial: 0.22,
  industrial: 0.18
};

export const TAX_CLAMP = {
  min: 5,
  max: 18
};

export const ALERT_LIMIT = 14;
