import type { GameSpeed, OverlayType, ToolMode } from '../types';
import { OVERLAY_HOTKEYS, TOOL_HOTKEYS } from './actionMap';

export interface InputHandlers {
  selectTool: (tool: ToolMode) => void;
  setSpeed: (speed: GameSpeed) => void;
  getSpeed: () => GameSpeed;
  selectOverlay: (overlay: OverlayType) => void;
  saveToSlot: (slot: number) => void;
  loadFromSlot: (slot: number) => void;
  unlockPlot: () => void;
}

export function createInputController(handlers: InputHandlers): { dispose: () => void } {
  const listener = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
      return;
    }

    const normalizedKey = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const tool = TOOL_HOTKEYS[normalizedKey] ?? TOOL_HOTKEYS[event.key];
    if (tool) {
      event.preventDefault();
      handlers.selectTool(tool);
      return;
    }

    const overlay = OVERLAY_HOTKEYS[event.key];
    if (overlay) {
      event.preventDefault();
      handlers.selectOverlay(overlay);
      return;
    }

    if (event.key === ' ') {
      event.preventDefault();
      const current = handlers.getSpeed();
      handlers.setSpeed(current === 0 ? 1 : 0);
      return;
    }

    if (event.key === '[') {
      event.preventDefault();
      handlers.setSpeed(Math.max(0, handlers.getSpeed() - 1) as GameSpeed);
      return;
    }

    if (event.key === ']') {
      event.preventDefault();
      handlers.setSpeed(Math.min(3, handlers.getSpeed() + 1) as GameSpeed);
      return;
    }

    if (event.key.toLowerCase() === 's') {
      event.preventDefault();
      handlers.saveToSlot(1);
      return;
    }

    if (event.key.toLowerCase() === 'l') {
      event.preventDefault();
      handlers.loadFromSlot(1);
      return;
    }

    if (event.key.toLowerCase() === 'u') {
      event.preventDefault();
      handlers.unlockPlot();
      return;
    }

    if (event.key === 'Escape') {
      handlers.selectTool('inspect');
    }
  };

  window.addEventListener('keydown', listener);

  return {
    dispose: () => {
      window.removeEventListener('keydown', listener);
    }
  };
}
