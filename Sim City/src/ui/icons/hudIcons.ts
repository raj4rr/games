const SVG_NS = 'http://www.w3.org/2000/svg';

export function createHudIcon(symbolId: string): SVGSVGElement {
  const icon = document.createElementNS(SVG_NS, 'svg');
  icon.classList.add('hud-icon');
  icon.setAttribute('viewBox', '0 0 16 16');
  icon.setAttribute('aria-hidden', 'true');
  icon.setAttribute('focusable', 'false');

  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `/hud-icons.svg#icon-${symbolId}`);
  icon.append(use);

  return icon;
}

export function setButtonIcon(button: HTMLButtonElement, symbolId: string, label: string): void {
  button.replaceChildren();
  button.setAttribute('aria-label', label);

  const text = document.createElement('span');
  text.className = 'hud-button-label';
  text.textContent = label;

  button.append(createHudIcon(symbolId), text);
}
