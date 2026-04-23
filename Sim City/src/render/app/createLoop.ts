export interface LoopController {
  start: () => void;
  stop: () => void;
}

export function createLoop(update: (deltaMs: number, now: number) => void): LoopController {
  let frameHandle = 0;
  let previous = 0;
  let running = false;

  const tick = (now: number): void => {
    if (!running) {
      return;
    }

    const delta = previous === 0 ? 16.67 : now - previous;
    previous = now;
    update(delta, now);
    frameHandle = window.requestAnimationFrame(tick);
  };

  return {
    start: () => {
      if (running) {
        return;
      }
      running = true;
      previous = 0;
      frameHandle = window.requestAnimationFrame(tick);
    },
    stop: () => {
      running = false;
      window.cancelAnimationFrame(frameHandle);
    }
  };
}
