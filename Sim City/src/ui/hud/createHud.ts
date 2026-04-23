import type { PerfSnapshot } from '../../diagnostics/perf';
import type { AlertMessage, GameSpeed, SimulationState, ToolMode } from '../../game/types';
import { setButtonIcon } from '../icons/hudIcons';
import { createEconomyPanel } from '../menus/createEconomyPanel';
import { createOverlayPicker } from '../overlays/createOverlayPicker';

interface HudCallbacks {
  onSelectTool: (tool: ToolMode) => void;
  onSetSpeed: (speed: GameSpeed) => void;
  onSetOverlay: (overlay: SimulationState['activeOverlay']) => void;
  onTaxChange: (zone: 'residential' | 'commercial' | 'industrial', value: number) => void;
  onSave: (slot: number) => void;
  onLoad: (slot: number) => void;
  onUnlock: () => void;
}

const TOOL_ITEMS: Array<{ id: ToolMode; label: string; icon: string }> = [
  { id: 'inspect', label: 'Inspect', icon: 'inspect' },
  { id: 'road', label: 'Road', icon: 'road' },
  { id: 'residential', label: 'R Zone', icon: 'residential' },
  { id: 'commercial', label: 'C Zone', icon: 'commercial' },
  { id: 'industrial', label: 'I Zone', icon: 'industrial' },
  { id: 'powerPlant', label: 'Power', icon: 'power' },
  { id: 'waterPump', label: 'Water', icon: 'water' },
  { id: 'hospital', label: 'Hospital', icon: 'hospital' },
  { id: 'park', label: 'Park', icon: 'park' },
  { id: 'policeStation', label: 'Police', icon: 'police' },
  { id: 'fireStation', label: 'Fire', icon: 'fire' },
  { id: 'school', label: 'School', icon: 'school' },
  { id: 'powerLine', label: 'Line', icon: 'powerline' },
  { id: 'pipe', label: 'Pipe', icon: 'pipe' },
  { id: 'bulldoze', label: 'Bulldoze', icon: 'bulldoze' }
];

export interface HudController {
  element: HTMLElement;
  setActiveTool: (tool: ToolMode) => void;
  update: (state: SimulationState, perf?: PerfSnapshot) => void;
  setHint: (hint: string) => void;
  dispose: () => void;
}

export function createHud(container: HTMLElement, callbacks: HudCallbacks): HudController {
  const root = document.createElement('div');
  root.className = 'hud-root';

  const objective = document.createElement('div');
  objective.className = 'hud-objective';
  objective.textContent = 'Objective: Grow to 5,000 residents with positive monthly cashflow.';

  const status = document.createElement('div');
  status.className = 'hud-status';
  status.innerHTML = `
    <span data-status="date"></span>
    <span data-status="treasury"></span>
    <span data-status="population"></span>
    <span data-status="jobs"></span>
  `;

  const speedGroup = document.createElement('div');
  speedGroup.className = 'speed-group';
  const speedButtons = new Map<GameSpeed, HTMLButtonElement>();
  ([0, 1, 2, 3] as GameSpeed[]).forEach((speed) => {
    const button = document.createElement('button');
    button.type = 'button';
    setButtonIcon(button, speed === 0 ? 'pause' : 'play', speed === 0 ? 'Pause' : `${speed}x`);
    button.addEventListener('click', () => callbacks.onSetSpeed(speed));
    speedButtons.set(speed, button);
    speedGroup.appendChild(button);
  });

  const toolbar = document.createElement('div');
  toolbar.className = 'tool-group';
  const toolButtons = new Map<ToolMode, HTMLButtonElement>();
  for (const tool of TOOL_ITEMS) {
    const button = document.createElement('button');
    button.type = 'button';
    setButtonIcon(button, tool.icon, tool.label);
    button.addEventListener('click', () => callbacks.onSelectTool(tool.id));
    toolButtons.set(tool.id, button);
    toolbar.appendChild(button);
  }

  const alerts = document.createElement('div');
  alerts.className = 'alerts-feed';

  const hint = document.createElement('div');
  hint.className = 'hud-hint';
  hint.textContent = 'Tip: roads + utilities are required before zones can grow.';

  const panelWrap = document.createElement('div');
  panelWrap.className = 'hud-side-panel';

  const panelToggle = document.createElement('button');
  panelToggle.type = 'button';
  panelToggle.className = 'panel-toggle';
  setButtonIcon(panelToggle, 'economy', 'Economy');
  panelWrap.appendChild(panelToggle);

  const economyPanel = createEconomyPanel({
    onTaxChange: callbacks.onTaxChange,
    onSave: callbacks.onSave,
    onLoad: callbacks.onLoad,
    onUnlock: callbacks.onUnlock
  });
  panelWrap.appendChild(economyPanel.element);
  let panelOpen = false;
  economyPanel.element.classList.toggle('is-open', panelOpen);
  panelToggle.addEventListener('click', () => {
    panelOpen = !panelOpen;
    economyPanel.element.classList.toggle('is-open', panelOpen);
  });

  const overlayPicker = createOverlayPicker({
    onOverlay: callbacks.onSetOverlay
  });

  const perf = document.createElement('div');
  perf.className = 'perf-chip';

  root.append(objective, status, speedGroup, toolbar, overlayPicker.element, panelWrap, alerts, hint, perf);
  container.appendChild(root);

  const dateEl = status.querySelector<HTMLElement>('[data-status="date"]')!;
  const treasuryEl = status.querySelector<HTMLElement>('[data-status="treasury"]')!;
  const populationEl = status.querySelector<HTMLElement>('[data-status="population"]')!;
  const jobsEl = status.querySelector<HTMLElement>('[data-status="jobs"]')!;

  return {
    element: root,
    setActiveTool: (tool) => {
      for (const [id, button] of toolButtons) {
        button.classList.toggle('is-active', id === tool);
      }
    },
    update: (state, perfSnapshot) => {
      overlayPicker.setActive(state.activeOverlay);

      dateEl.textContent = `Y${state.year} M${state.month}`;
      treasuryEl.textContent = `Treasury ${formatMoney(state.treasury)}`;
      populationEl.textContent = `Pop ${state.stats.population.toLocaleString('en-US')}`;
      jobsEl.textContent = `Jobs ${state.stats.jobs.toLocaleString('en-US')}`;

      for (const [speed, button] of speedButtons) {
        button.classList.toggle('is-active', speed === state.speed);
      }

      economyPanel.update(state);
      drawAlerts(alerts, state.alerts);

      if (perfSnapshot) {
        perf.textContent = `${perfSnapshot.fps.toFixed(0)} FPS`;
      }
    },
    setHint: (text) => {
      hint.textContent = text;
    },
    dispose: () => {
      root.remove();
    }
  };
}

function drawAlerts(container: HTMLElement, alerts: AlertMessage[]): void {
  container.innerHTML = '';
  for (const alert of alerts.slice(0, 4)) {
    const item = document.createElement('div');
    item.className = `alert alert-${alert.severity}`;
    item.textContent = alert.message;
    container.appendChild(item);
  }
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value);
}
