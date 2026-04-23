export interface PerfSnapshot {
  fps: number;
  frameMs: number;
}

export function createPerfMonitor(sampleSize = 60): {
  markFrame(now: number): PerfSnapshot;
} {
  const frameTimes: number[] = [];
  let previous = 0;

  return {
    markFrame(now: number): PerfSnapshot {
      if (previous > 0) {
        frameTimes.push(now - previous);
      }
      previous = now;

      if (frameTimes.length > sampleSize) {
        frameTimes.shift();
      }

      const avgFrame = frameTimes.length === 0 ? 0 : frameTimes.reduce((sum, value) => sum + value, 0) / frameTimes.length;
      const fps = avgFrame <= 0 ? 0 : 1000 / avgFrame;

      return {
        fps,
        frameMs: avgFrame
      };
    }
  };
}
