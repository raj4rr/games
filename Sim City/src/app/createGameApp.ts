import { Plane, Raycaster, Vector2, Vector3 } from 'three';

import { createPerfMonitor, type PerfSnapshot } from '../diagnostics/perf';
import { createInputController } from '../game/input/inputController';
import { saveToSlot, loadFromSlot } from '../game/save/storage';
import { SimulationEngine } from '../game/simulation/engine';
import { inBounds, isUnlocked, worldToTile } from '../game/simulation/map';
import type { GameAction, SimulationState, ToolMode } from '../game/types';
import { createPlacementPhysics } from '../physics/world';
import { syncPlacementPhysics } from '../physics/sync';
import { createCamera } from '../render/app/createCamera';
import { createLoop } from '../render/app/createLoop';
import { createRenderer } from '../render/app/createRenderer';
import { createScene } from '../render/app/createScene';
import { createRenderBridge } from '../render/adapters/renderBridge';
import { createCityMeshes } from '../render/objects/cityMeshes';
import { createHud } from '../ui/hud/createHud';

const pickPlane = new Plane(new Vector3(0, 1, 0), 0);

export interface GameApp {
  dispose: () => void;
}

export async function createGameApp(root: HTMLElement): Promise<GameApp> {
  root.innerHTML = '';

  const viewport = document.createElement('div');
  viewport.className = 'game-viewport';
  root.appendChild(viewport);

  const rendererBundle = createRenderer(viewport);
  const sceneBundle = createScene(false);
  const cameraBundle = createCamera(rendererBundle.canvas);

  const engine = new SimulationEngine();
  const initialState = engine.getState();
  const cityMeshes = await createCityMeshes(sceneBundle.scene, initialState);
  const renderBridge = createRenderBridge(cityMeshes);
  const placementPhysics = await createPlacementPhysics();

  let activeTool: ToolMode = 'inspect';
  let currentPerf: PerfSnapshot | undefined;

  const hud = createHud(root, {
    onSelectTool: (tool) => {
      activeTool = tool;
      hud.setActiveTool(tool);
      hud.setHint(toolHint(tool));
      refreshCursor();
    },
    onSetSpeed: (speed) => applyAction({ type: 'SET_SPEED', speed }),
    onSetOverlay: (overlay) => applyAction({ type: 'TOGGLE_OVERLAY', overlay }),
    onTaxChange: (zone, value) => applyAction({ type: 'SET_TAX', zone, value }),
    onSave: (slot) => {
      const state = engine.getState();
      const label = `City Y${state.year} M${state.month}`;
      saveToSlot(slot, state, label);
      hud.setHint(`Saved to slot ${slot}.`);
    },
    onLoad: (slot) => {
      const saveFile = loadFromSlot(slot);
      if (!saveFile) {
        hud.setHint('No save found in this slot.');
        return;
      }

      applyAction({ type: 'LOAD_STATE', state: saveFile.cityState });
      activeTool = 'inspect';
      hud.setActiveTool(activeTool);
      hud.setHint(`Loaded ${saveFile.meta.label}.`);
    },
    onUnlock: () => {
      applyAction({ type: 'UNLOCK_NEXT_PLOT' });
    }
  });

  hud.setActiveTool(activeTool);

  const perfMonitor = createPerfMonitor();

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const worldPoint = new Vector3();
  let hoveredTile: { x: number; y: number } | null = null;

  const updateSize = (): void => {
    rendererBundle.resize();
    cameraBundle.resize(viewport.clientWidth, viewport.clientHeight);
  };

  updateSize();

  const onResize = (): void => {
    updateSize();
  };
  window.addEventListener('resize', onResize);

  const onPointerMove = (event: PointerEvent): void => {
    hoveredTile = pickTile(event, rendererBundle.canvas, cameraBundle.camera, raycaster, pointer, worldPoint, engine.getState());
    refreshCursor();
  };

  const onPointerLeave = (): void => {
    hoveredTile = null;
    refreshCursor();
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) {
      return;
    }

    if (!hoveredTile) {
      return;
    }

    const state = engine.getState();
    if (!canPlace(activeTool, hoveredTile, state, placementPhysics)) {
      hud.setHint('Placement blocked here. Check roads/utilities/occupied tile.');
      return;
    }

    if (activeTool === 'inspect') {
      const tile = state.map.tiles[hoveredTile.y * state.map.width + hoveredTile.x];
      hud.setHint(
        `Tile ${hoveredTile.x},${hoveredTile.y} | zone=${tile.zone} stage=${tile.buildingStage} power=${tile.powered ? 'yes' : 'no'} water=${tile.watered ? 'yes' : 'no'}`
      );
      return;
    }

    const action = actionForTool(activeTool, hoveredTile.x, hoveredTile.y);
    if (!action) {
      return;
    }

    applyAction(action);
  };

  rendererBundle.canvas.addEventListener('pointermove', onPointerMove);
  rendererBundle.canvas.addEventListener('pointerleave', onPointerLeave);
  rendererBundle.canvas.addEventListener('pointerdown', onPointerDown);

  rendererBundle.canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    hud.setHint('WebGL context lost. Attempting automatic recovery...');
  });

  rendererBundle.canvas.addEventListener('webglcontextrestored', () => {
    hud.setHint('WebGL context restored.');
  });

  const inputController = createInputController({
    selectTool: (tool) => {
      activeTool = tool;
      hud.setActiveTool(tool);
      hud.setHint(toolHint(tool));
      refreshCursor();
    },
    setSpeed: (speed) => applyAction({ type: 'SET_SPEED', speed }),
    getSpeed: () => engine.getState().speed,
    selectOverlay: (overlay) => applyAction({ type: 'TOGGLE_OVERLAY', overlay }),
    saveToSlot: (slot) => {
      const state = engine.getState();
      saveToSlot(slot, state, `City Y${state.year} M${state.month}`);
      hud.setHint(`Saved to slot ${slot}.`);
    },
    loadFromSlot: (slot) => {
      const saveFile = loadFromSlot(slot);
      if (!saveFile) {
        hud.setHint('No save found in this slot.');
        return;
      }
      applyAction({ type: 'LOAD_STATE', state: saveFile.cityState });
      activeTool = 'inspect';
      hud.setActiveTool(activeTool);
    },
    unlockPlot: () => applyAction({ type: 'UNLOCK_NEXT_PLOT' })
  });

  const loop = createLoop((deltaMs, now) => {
    currentPerf = perfMonitor.markFrame(now);

    cameraBundle.controls.update();

    const simulationDiff = engine.step(deltaMs);
    const nextState = engine.getState();
    if (simulationDiff.fullSync || simulationDiff.changedTiles.length > 0 || simulationDiff.overlayChanged) {
      renderBridge.sync(nextState, simulationDiff);
      syncPlacementPhysics(placementPhysics, nextState);
    }
    if (simulationDiff.hudChanged || simulationDiff.alertsAdded.length > 0) {
      hud.update(nextState, currentPerf);
    }

    refreshCursor();

    rendererBundle.renderer.render(sceneBundle.scene, cameraBundle.camera);
  });

  function refreshCursor(): void {
    const state = engine.getState();
    const valid = hoveredTile ? canPlace(activeTool, hoveredTile, state, placementPhysics) : false;
    renderBridge.setCursor(hoveredTile, state, valid);
  }

  function applyAction(action: GameAction): void {
    const diff = engine.dispatch(action);
    const state = engine.getState();

    if (diff.fullSync || diff.changedTiles.length > 0 || diff.overlayChanged) {
      renderBridge.sync(state, diff);
      syncPlacementPhysics(placementPhysics, state);
    }

    if (diff.hudChanged || diff.alertsAdded.length > 0 || diff.fullSync) {
      hud.update(state, currentPerf);
    }

    refreshCursor();
  }

  syncPlacementPhysics(placementPhysics, engine.getState());
  renderBridge.sync(engine.getState(), {
    fullSync: true,
    changedTiles: [],
    hudChanged: true,
    overlayChanged: true,
    alertsAdded: []
  });
  hud.update(engine.getState(), currentPerf);

  loop.start();

  return {
    dispose: () => {
      loop.stop();
      inputController.dispose();
      rendererBundle.canvas.removeEventListener('pointermove', onPointerMove);
      rendererBundle.canvas.removeEventListener('pointerleave', onPointerLeave);
      rendererBundle.canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      renderBridge.dispose();
      placementPhysics.dispose();
      cameraBundle.dispose();
      rendererBundle.dispose();
      hud.dispose();
    }
  };
}

function pickTile(
  event: PointerEvent,
  canvas: HTMLCanvasElement,
  camera: Parameters<Raycaster['setFromCamera']>[1],
  raycaster: Raycaster,
  pointer: Vector2,
  worldPoint: Vector3,
  state: SimulationState
): { x: number; y: number } | null {
  const bounds = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.ray.intersectPlane(pickPlane, worldPoint);
  if (!hit) {
    return null;
  }

  const tile = worldToTile(worldPoint.x, worldPoint.z, state.map);
  if (!inBounds(tile.x, tile.y, state.map)) {
    return null;
  }

  return tile;
}

function actionForTool(tool: ToolMode, x: number, y: number): GameAction | null {
  switch (tool) {
    case 'road':
      return { type: 'PLACE_ROAD', x, y };
    case 'residential':
      return { type: 'PLACE_ZONE', x, y, zone: 'residential' };
    case 'commercial':
      return { type: 'PLACE_ZONE', x, y, zone: 'commercial' };
    case 'industrial':
      return { type: 'PLACE_ZONE', x, y, zone: 'industrial' };
    case 'powerPlant':
      return { type: 'PLACE_UTILITY', x, y, utility: 'powerPlant' };
    case 'waterPump':
      return { type: 'PLACE_UTILITY', x, y, utility: 'waterPump' };
    case 'hospital':
      return { type: 'PLACE_UTILITY', x, y, utility: 'hospital' };
    case 'park':
      return { type: 'PLACE_UTILITY', x, y, utility: 'park' };
    case 'policeStation':
      return { type: 'PLACE_UTILITY', x, y, utility: 'policeStation' };
    case 'fireStation':
      return { type: 'PLACE_UTILITY', x, y, utility: 'fireStation' };
    case 'school':
      return { type: 'PLACE_UTILITY', x, y, utility: 'school' };
    case 'powerLine':
      return { type: 'PLACE_POWER_LINE', x, y };
    case 'pipe':
      return { type: 'PLACE_PIPE', x, y };
    case 'bulldoze':
      return { type: 'BULLDOZE', x, y };
    case 'inspect':
      return null;
  }
}

function canPlace(
  tool: ToolMode,
  tile: { x: number; y: number },
  state: SimulationState,
  placementPhysics: Awaited<ReturnType<typeof createPlacementPhysics>>
): boolean {
  if (!isUnlocked(tile.x, tile.y, state.map.unlocked)) {
    return false;
  }

  const target = state.map.tiles[tile.y * state.map.width + tile.x];

  if (tool === 'inspect') {
    return true;
  }

  if (tool === 'bulldoze') {
    return (
      target.zone !== 'none' ||
      target.road ||
      target.powerLine ||
      target.pipe ||
      target.utility !== 'none' ||
      target.buildingStage > 0
    );
  }

  if (
    tool === 'powerPlant' ||
    tool === 'waterPump' ||
    tool === 'hospital' ||
    tool === 'park' ||
    tool === 'policeStation' ||
    tool === 'fireStation' ||
    tool === 'school'
  ) {
    return placementPhysics.canPlaceStructure(tile.x, tile.y, state);
  }

  if (tool === 'residential' || tool === 'commercial' || tool === 'industrial') {
    return target.utility === 'none' && !target.road && !target.powerLine && !target.pipe;
  }

  if (tool === 'road' || tool === 'powerLine' || tool === 'pipe') {
    return target.utility === 'none' && target.buildingStage === 0;
  }

  return true;
}

function toolHint(tool: ToolMode): string {
  switch (tool) {
    case 'inspect':
      return 'Inspect mode: click tiles to view service and zone status.';
    case 'road':
      return 'Road mode: place roads to connect zones to services.';
    case 'residential':
      return 'Residential mode: zone housing. Needs roads, power, and water.';
    case 'commercial':
      return 'Commercial mode: zone shops/offices. Needs demand and workers.';
    case 'industrial':
      return 'Industrial mode: zone factories for jobs and tax revenue.';
    case 'powerPlant':
      return 'Power Plant mode: place generation hubs for citywide electricity.';
    case 'waterPump':
      return 'Water Pump mode: place water sources to feed pipe networks.';
    case 'hospital':
      return 'Hospital mode: add healthcare services to boost land value and residential demand.';
    case 'park':
      return 'Park mode: place green spaces to improve land value and livability.';
    case 'policeStation':
      return 'Police mode: improve safety and support commercial/industrial demand.';
    case 'fireStation':
      return 'Fire mode: improve emergency coverage and industrial reliability.';
    case 'school':
      return 'School mode: strengthen education and long-term demand growth.';
    case 'powerLine':
      return 'Power Line mode: connect generation to neighborhoods.';
    case 'pipe':
      return 'Pipe mode: connect water pumps to zoned districts.';
    case 'bulldoze':
      return 'Bulldoze mode: remove buildings or infrastructure for a fee.';
  }
}
