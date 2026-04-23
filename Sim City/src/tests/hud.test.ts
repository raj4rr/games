import { describe, expect, it, vi } from 'vitest';
import { fireEvent } from '@testing-library/dom';

import { createHud } from '../ui/hud/createHud';
import { createInitialSimulationState } from '../game/simulation/state';

describe('HUD', () => {
  it('emits tool and overlay callbacks and renders alerts', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const onSelectTool = vi.fn();
    const onSetOverlay = vi.fn();

    const hud = createHud(container, {
      onSelectTool,
      onSetSpeed: vi.fn(),
      onSetOverlay,
      onTaxChange: vi.fn(),
      onSave: vi.fn(),
      onLoad: vi.fn(),
      onUnlock: vi.fn()
    });

    const state = createInitialSimulationState();
    state.alerts = [
      {
        id: 'a1',
        severity: 'warning',
        message: 'Treasury is running low.',
        month: 2
      }
    ];

    hud.update(state);

    const roadButton = Array.from(container.querySelectorAll('button')).find((button) => button.textContent === 'Road');
    expect(roadButton).toBeTruthy();
    fireEvent.click(roadButton!);

    expect(onSelectTool).toHaveBeenCalledWith('road');

    const powerOverlayButton = Array.from(container.querySelectorAll('.overlay-picker .overlay-button')).find(
      (button) => button.textContent === 'Power'
    );
    expect(powerOverlayButton).toBeTruthy();
    fireEvent.click(powerOverlayButton!);

    expect(onSetOverlay).toHaveBeenCalledWith('power');

    expect(container.textContent).toContain('Treasury is running low.');

    hud.dispose();
  });
});
