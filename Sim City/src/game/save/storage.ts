import type { SaveFileV1, SimulationState } from '../types';

const SAVE_KEY_PREFIX = 'simcity3d.save.';

function keyForSlot(slot: number): string {
  return `${SAVE_KEY_PREFIX}${slot}`;
}

export function saveToSlot(slot: number, state: SimulationState, label: string): SaveFileV1 {
  const payload: SaveFileV1 = {
    version: 1,
    cityState: structuredClone(state),
    meta: {
      savedAtIso: new Date().toISOString(),
      slot,
      label
    }
  };

  localStorage.setItem(keyForSlot(slot), JSON.stringify(payload));
  return payload;
}

export function loadFromSlot(slot: number): SaveFileV1 | null {
  const value = localStorage.getItem(keyForSlot(slot));
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as SaveFileV1;
    if (parsed.version !== 1 || !parsed.cityState || !parsed.meta) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function listSaveSlots(slots: number[]): Array<{ slot: number; label: string; savedAtIso: string } | null> {
  return slots.map((slot) => {
    const save = loadFromSlot(slot);
    if (!save) {
      return null;
    }

    return {
      slot,
      label: save.meta.label,
      savedAtIso: save.meta.savedAtIso
    };
  });
}
