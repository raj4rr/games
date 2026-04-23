export type ZoneType = 'none' | 'residential' | 'commercial' | 'industrial';
export type UtilityType =
  | 'none'
  | 'powerPlant'
  | 'waterPump'
  | 'hospital'
  | 'park'
  | 'policeStation'
  | 'fireStation'
  | 'school';
export type OverlayType = 'none' | 'power' | 'water' | 'landValue' | 'traffic';
export type GameSpeed = 0 | 1 | 2 | 3;

export type ToolMode =
  | 'inspect'
  | 'road'
  | 'residential'
  | 'commercial'
  | 'industrial'
  | 'powerPlant'
  | 'waterPump'
  | 'hospital'
  | 'park'
  | 'policeStation'
  | 'fireStation'
  | 'school'
  | 'powerLine'
  | 'pipe'
  | 'bulldoze';

export interface Taxes {
  residential: number;
  commercial: number;
  industrial: number;
}

export interface Demand {
  residential: number;
  commercial: number;
  industrial: number;
}

export interface EconomyBreakdown {
  income: number;
  expenses: number;
  net: number;
  lastUpdatedMonth: number;
}

export interface AlertMessage {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  month: number;
}

export interface TileState {
  x: number;
  y: number;
  zone: ZoneType;
  buildingStage: 0 | 1 | 2 | 3;
  growthProgress: number;
  road: boolean;
  powerLine: boolean;
  pipe: boolean;
  utility: UtilityType;
  powered: boolean;
  watered: boolean;
  roadConnected: boolean;
  landValue: number;
  traffic: number;
}

export interface UnlockRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface MapState {
  width: number;
  height: number;
  tiles: TileState[];
  unlocked: UnlockRect;
  nextPlotCost: number;
}

export interface CityStats {
  population: number;
  jobs: number;
  developedTiles: number;
}

export interface SimulationState {
  version: 1;
  tick: number;
  month: number;
  year: number;
  speed: GameSpeed;
  treasury: number;
  taxes: Taxes;
  demand: Demand;
  economy: EconomyBreakdown;
  map: MapState;
  stats: CityStats;
  activeOverlay: OverlayType;
  alerts: AlertMessage[];
}

export interface TileChange {
  index: number;
}

export interface StateDiff {
  changedTiles: TileChange[];
  fullSync: boolean;
  hudChanged: boolean;
  overlayChanged: boolean;
  alertsAdded: AlertMessage[];
}

export type PlacementAction =
  | { type: 'PLACE_ROAD'; x: number; y: number }
  | { type: 'PLACE_ZONE'; x: number; y: number; zone: Exclude<ZoneType, 'none'> }
  | { type: 'PLACE_UTILITY'; x: number; y: number; utility: Exclude<UtilityType, 'none'> }
  | { type: 'PLACE_POWER_LINE'; x: number; y: number }
  | { type: 'PLACE_PIPE'; x: number; y: number }
  | { type: 'BULLDOZE'; x: number; y: number };

export type GameAction =
  | PlacementAction
  | { type: 'SET_SPEED'; speed: GameSpeed }
  | { type: 'SET_TAX'; zone: Exclude<ZoneType, 'none'>; value: number }
  | { type: 'TOGGLE_OVERLAY'; overlay: OverlayType }
  | { type: 'UNLOCK_NEXT_PLOT' }
  | { type: 'LOAD_STATE'; state: SimulationState };

export interface SaveFileV1 {
  version: 1;
  cityState: SimulationState;
  meta: {
    savedAtIso: string;
    slot: number;
    label: string;
  };
}

export interface AssetManifestEntry {
  id: string;
  kind: 'terrain' | 'road' | 'zone' | 'utility' | 'prop';
  source: string;
  notes?: string;
}

export type AssetManifest = Record<string, AssetManifestEntry>;
