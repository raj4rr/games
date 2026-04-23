import './style.css';

import { createGameApp } from './app/createGameApp';
import { createStartupFlow } from './ui/startup/createStartupFlow';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Root app container not found.');
}

const appEl: HTMLDivElement = app;

let started = false;

const startupFlow = createStartupFlow({
  onStart: () => {
    if (started) {
      return;
    }
    started = true;
    startupFlow.dispose();
    void bootGame();
  }
});

startupFlow.mount(appEl);

async function bootGame(): Promise<void> {
  try {
    await createGameApp(appEl);
  } catch (error) {
    console.error(error);
    appEl.innerHTML = `<div class="fatal">Failed to start simulation: ${String(error)}</div>`;
  }
}
