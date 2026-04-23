export interface DebugFlags {
  showGrid: boolean;
  showPerf: boolean;
}

export function resolveDebugFlags(): DebugFlags {
  const query = new URLSearchParams(window.location.search);
  return {
    showGrid: query.get('debugGrid') === '1',
    showPerf: query.get('debugPerf') === '1'
  };
}
