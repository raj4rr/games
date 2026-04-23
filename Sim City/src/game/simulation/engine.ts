import { ALERT_LIMIT, MONTH_DURATION_MS_AT_1X, SPEED_MULTIPLIER, TOOL_COST } from '../constants';
import type { AlertMessage, GameAction, PlacementAction, SimulationState, StateDiff } from '../types';
import { collectUnlockedTileIndices, inBounds, isUnlocked, tileIndex } from './map';
import { createInitialSimulationState } from './state';
import {
  clampTaxes,
  expandUnlockRect,
  recomputeEnvironment,
  recomputeInfrastructure,
  recomputeStatsAndDemand,
  runMonthlyEconomy,
  runZoneGrowthCycle
} from './systems';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function createEmptyDiff(): StateDiff {
  return {
    changedTiles: [],
    fullSync: false,
    hudChanged: false,
    overlayChanged: false,
    alertsAdded: []
  };
}

function createAlert(state: SimulationState, severity: AlertMessage['severity'], message: string): AlertMessage {
  return {
    id: `${state.year}-${state.month}-${state.tick}-${Math.random().toString(36).slice(2, 8)}`,
    severity,
    message,
    month: state.month
  };
}

function placementCost(action: PlacementAction): number {
  switch (action.type) {
    case 'PLACE_ROAD':
      return TOOL_COST.road;
    case 'PLACE_ZONE':
      return TOOL_COST[action.zone];
    case 'PLACE_UTILITY':
      return TOOL_COST[action.utility];
    case 'PLACE_POWER_LINE':
      return TOOL_COST.powerLine;
    case 'PLACE_PIPE':
      return TOOL_COST.pipe;
    case 'BULLDOZE':
      return TOOL_COST.bulldoze;
  }
}

function hasAnythingOnTile(tile: SimulationState['map']['tiles'][number]): boolean {
  return (
    tile.zone !== 'none' ||
    tile.buildingStage > 0 ||
    tile.road ||
    tile.powerLine ||
    tile.pipe ||
    tile.utility !== 'none'
  );
}

export class SimulationEngine {
  private state: SimulationState;

  private elapsedMs = 0;

  constructor(initialState: SimulationState = createInitialSimulationState()) {
    this.state = initialState;
    this.recomputeDerived();
  }

  public getState(): SimulationState {
    return this.state;
  }

  public dispatch(action: GameAction): StateDiff {
    const diff = createEmptyDiff();

    switch (action.type) {
      case 'LOAD_STATE': {
        this.state = structuredClone(action.state);
        this.recomputeDerived();
        return this.makeFullDiff({ hudChanged: true, overlayChanged: true });
      }

      case 'SET_SPEED': {
        this.state.speed = action.speed;
        diff.hudChanged = true;
        return diff;
      }

      case 'SET_TAX': {
        this.state.taxes[action.zone] = clamp(action.value, 5, 18);
        clampTaxes(this.state);
        this.recomputeDerived();
        return this.makeFullDiff({ hudChanged: true });
      }

      case 'TOGGLE_OVERLAY': {
        this.state.activeOverlay = action.overlay;
        return this.makeFullDiff({ hudChanged: true, overlayChanged: true });
      }

      case 'UNLOCK_NEXT_PLOT': {
        const unlockCost = this.state.map.nextPlotCost;

        if (this.state.treasury < unlockCost) {
          return this.withAlert(diff, createAlert(this.state, 'warning', 'Not enough funds to unlock a new district.'));
        }

        if (!expandUnlockRect(this.state)) {
          return this.withAlert(diff, createAlert(this.state, 'info', 'Entire map is already unlocked.'));
        }

        this.state.treasury -= unlockCost;
        this.recomputeDerived();
        return this.withAlert(
          this.makeFullDiff({ hudChanged: true }),
          createAlert(this.state, 'info', 'New district unlocked. Build outward to continue growth.')
        );
      }

      default:
        return this.handlePlacement(action);
    }
  }

  public step(deltaMs: number): StateDiff {
    if (this.state.speed === 0) {
      return createEmptyDiff();
    }

    this.elapsedMs += deltaMs * SPEED_MULTIPLIER[this.state.speed];

    if (this.elapsedMs < MONTH_DURATION_MS_AT_1X) {
      return createEmptyDiff();
    }

    const alerts: AlertMessage[] = [];

    while (this.elapsedMs >= MONTH_DURATION_MS_AT_1X) {
      this.elapsedMs -= MONTH_DURATION_MS_AT_1X;
      this.state.tick += 1;
      this.state.month += 1;
      if (this.state.month > 12) {
        this.state.month = 1;
        this.state.year += 1;
      }

      this.recomputeDerived();
      alerts.push(...runZoneGrowthCycle(this.state));
      this.recomputeDerived();
      alerts.push(...runMonthlyEconomy(this.state));
      this.recomputeDerived();
    }

    return this.withAlerts(this.makeFullDiff({ hudChanged: true }), alerts);
  }

  private handlePlacement(action: PlacementAction): StateDiff {
    const diff = createEmptyDiff();

    if (!inBounds(action.x, action.y, this.state.map)) {
      return diff;
    }
    if (!isUnlocked(action.x, action.y, this.state.map.unlocked)) {
      return this.withAlert(diff, createAlert(this.state, 'warning', 'That tile is outside your unlocked district.'));
    }

    const index = tileIndex(action.x, action.y, this.state.map.width);
    const tile = this.state.map.tiles[index];

    const cost = placementCost(action);
    if (this.state.treasury < cost) {
      return this.withAlert(diff, createAlert(this.state, 'warning', 'Insufficient funds for this action.'));
    }

    let changed = false;
    let refund = 0;

    switch (action.type) {
      case 'PLACE_ROAD': {
        if (tile.utility !== 'none' || tile.buildingStage > 0) {
          return this.withAlert(diff, createAlert(this.state, 'warning', 'Clear the structure first before placing a road.'));
        }
        if (!tile.road) {
          tile.road = true;
          changed = true;
        }
        break;
      }

      case 'PLACE_ZONE': {
        if (tile.utility !== 'none' || tile.road || tile.powerLine || tile.pipe) {
          return this.withAlert(diff, createAlert(this.state, 'warning', 'Zone tiles must be empty of infrastructure.'));
        }

        if (tile.zone !== action.zone || tile.buildingStage !== 0) {
          tile.zone = action.zone;
          tile.buildingStage = 0;
          tile.growthProgress = 0;
          changed = true;
        }
        break;
      }

      case 'PLACE_UTILITY': {
        if (hasAnythingOnTile(tile)) {
          return this.withAlert(diff, createAlert(this.state, 'warning', 'Utility structures require a fully empty tile.'));
        }

        tile.utility = action.utility;
        changed = true;
        break;
      }

      case 'PLACE_POWER_LINE': {
        if (tile.utility !== 'none' || tile.buildingStage > 0) {
          return this.withAlert(diff, createAlert(this.state, 'warning', 'Power lines cannot overlap buildings or utility plants.'));
        }
        if (!tile.powerLine) {
          tile.powerLine = true;
          changed = true;
        }
        break;
      }

      case 'PLACE_PIPE': {
        if (tile.utility !== 'none' || tile.buildingStage > 0) {
          return this.withAlert(diff, createAlert(this.state, 'warning', 'Pipes cannot overlap buildings or utility plants.'));
        }
        if (!tile.pipe) {
          tile.pipe = true;
          changed = true;
        }
        break;
      }

      case 'BULLDOZE': {
        if (!hasAnythingOnTile(tile)) {
          return diff;
        }

        if (tile.road) {
          refund += 6;
        }
        if (tile.powerLine) {
          refund += 2;
        }
        if (tile.pipe) {
          refund += 2;
        }
        if (tile.utility === 'powerPlant') {
          refund += 2_900;
        }
        if (tile.utility === 'waterPump') {
          refund += 2_100;
        }
        if (tile.utility === 'hospital') {
          refund += 1_900;
        }
        if (tile.utility === 'park') {
          refund += 450;
        }
        if (tile.utility === 'policeStation') {
          refund += 1_600;
        }
        if (tile.utility === 'fireStation') {
          refund += 1_700;
        }
        if (tile.utility === 'school') {
          refund += 1_500;
        }
        if (tile.buildingStage > 0) {
          refund += tile.buildingStage * 40;
        }

        tile.zone = 'none';
        tile.buildingStage = 0;
        tile.growthProgress = 0;
        tile.road = false;
        tile.powerLine = false;
        tile.pipe = false;
        tile.utility = 'none';
        tile.powered = false;
        tile.watered = false;
        tile.roadConnected = false;
        changed = true;
        break;
      }
    }

    if (!changed) {
      return diff;
    }

    this.state.treasury -= cost;
    if (refund > 0) {
      this.state.treasury += refund;
    }

    this.recomputeDerived();
    return this.makeFullDiff({ hudChanged: true });
  }

  private recomputeDerived(): void {
    recomputeInfrastructure(this.state);
    recomputeEnvironment(this.state);
    recomputeStatsAndDemand(this.state);
  }

  private withAlert(diff: StateDiff, alert: AlertMessage): StateDiff {
    return this.withAlerts(diff, [alert]);
  }

  private withAlerts(diff: StateDiff, alerts: AlertMessage[]): StateDiff {
    if (alerts.length === 0) {
      return diff;
    }

    this.state.alerts = [...alerts, ...this.state.alerts].slice(0, ALERT_LIMIT);
    diff.alertsAdded.push(...alerts);
    diff.hudChanged = true;
    return diff;
  }

  private makeFullDiff(flags: { hudChanged?: boolean; overlayChanged?: boolean }): StateDiff {
    return {
      changedTiles: collectUnlockedTileIndices(this.state.map).map((index) => ({ index })),
      fullSync: true,
      hudChanged: flags.hudChanged ?? false,
      overlayChanged: flags.overlayChanged ?? false,
      alertsAdded: []
    };
  }
}
