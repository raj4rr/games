import type { OverlayType } from '../../game/types';
import { setButtonIcon } from '../icons/hudIcons';

interface OverlayPickerOptions {
  onOverlay: (overlay: OverlayType) => void;
}

const overlayOptions: Array<{ id: OverlayType; label: string; icon: string }> = [
  { id: 'none', label: 'Default', icon: 'default' },
  { id: 'power', label: 'Power', icon: 'power' },
  { id: 'water', label: 'Water', icon: 'water' },
  { id: 'landValue', label: 'Land', icon: 'land' },
  { id: 'traffic', label: 'Traffic', icon: 'traffic' }
];

export function createOverlayPicker(options: OverlayPickerOptions): {
  element: HTMLElement;
  setActive: (overlay: OverlayType) => void;
} {
  const root = document.createElement('div');
  root.className = 'overlay-picker';

  const buttons = new Map<OverlayType, HTMLButtonElement>();

  for (const option of overlayOptions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'overlay-button';
    setButtonIcon(button, option.icon, option.label);
    button.addEventListener('click', () => options.onOverlay(option.id));
    buttons.set(option.id, button);
    root.appendChild(button);
  }

  return {
    element: root,
    setActive: (overlay) => {
      for (const [id, button] of buttons) {
        button.classList.toggle('is-active', id === overlay);
      }
    }
  };
}
