import type { SimulationState } from '../../game/types';
import { setButtonIcon } from '../icons/hudIcons';

interface EconomyCallbacks {
  onTaxChange: (zone: 'residential' | 'commercial' | 'industrial', value: number) => void;
  onSave: (slot: number) => void;
  onLoad: (slot: number) => void;
  onUnlock: () => void;
}

export function createEconomyPanel(callbacks: EconomyCallbacks): {
  element: HTMLElement;
  update: (state: SimulationState) => void;
} {
  const panel = document.createElement('section');
  panel.className = 'economy-panel';
  panel.innerHTML = `
    <div class="economy-row"><span>Treasury</span><strong data-field="treasury"></strong></div>
    <div class="economy-row"><span>Income</span><strong data-field="income"></strong></div>
    <div class="economy-row"><span>Expenses</span><strong data-field="expenses"></strong></div>
    <div class="economy-row"><span>Net</span><strong data-field="net"></strong></div>
    <label class="tax-row">Residential Tax <input data-tax="residential" type="range" min="5" max="18" step="1"></label>
    <label class="tax-row">Commercial Tax <input data-tax="commercial" type="range" min="5" max="18" step="1"></label>
    <label class="tax-row">Industrial Tax <input data-tax="industrial" type="range" min="5" max="18" step="1"></label>
    <div class="panel-actions">
      <button type="button" data-action="save">Save Slot 1</button>
      <button type="button" data-action="load">Load Slot 1</button>
      <button type="button" data-action="unlock">Unlock Plot</button>
    </div>
  `;

  const treasury = panel.querySelector<HTMLElement>('[data-field="treasury"]')!;
  const income = panel.querySelector<HTMLElement>('[data-field="income"]')!;
  const expenses = panel.querySelector<HTMLElement>('[data-field="expenses"]')!;
  const net = panel.querySelector<HTMLElement>('[data-field="net"]')!;

  const residentialTax = panel.querySelector<HTMLInputElement>('[data-tax="residential"]')!;
  const commercialTax = panel.querySelector<HTMLInputElement>('[data-tax="commercial"]')!;
  const industrialTax = panel.querySelector<HTMLInputElement>('[data-tax="industrial"]')!;

  residentialTax.addEventListener('input', () => callbacks.onTaxChange('residential', Number(residentialTax.value)));
  commercialTax.addEventListener('input', () => callbacks.onTaxChange('commercial', Number(commercialTax.value)));
  industrialTax.addEventListener('input', () => callbacks.onTaxChange('industrial', Number(industrialTax.value)));

  const saveButton = panel.querySelector<HTMLButtonElement>('[data-action="save"]')!;
  const loadButton = panel.querySelector<HTMLButtonElement>('[data-action="load"]')!;
  const unlockButton = panel.querySelector<HTMLButtonElement>('[data-action="unlock"]')!;

  setButtonIcon(saveButton, 'save', 'Save Slot 1');
  setButtonIcon(loadButton, 'load', 'Load Slot 1');
  setButtonIcon(unlockButton, 'unlock', 'Unlock Plot');

  saveButton.addEventListener('click', () => callbacks.onSave(1));
  loadButton.addEventListener('click', () => callbacks.onLoad(1));
  unlockButton.addEventListener('click', () => callbacks.onUnlock());

  return {
    element: panel,
    update: (state) => {
      treasury.textContent = formatMoney(state.treasury);
      income.textContent = formatMoney(state.economy.income);
      expenses.textContent = formatMoney(state.economy.expenses);
      net.textContent = formatMoney(state.economy.net);

      residentialTax.value = String(Math.round(state.taxes.residential));
      commercialTax.value = String(Math.round(state.taxes.commercial));
      industrialTax.value = String(Math.round(state.taxes.industrial));
    }
  };
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(value);
}
