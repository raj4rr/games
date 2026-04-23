import type { OverlayType, ToolMode } from '../types';

export const TOOL_HOTKEYS: Record<string, ToolMode> = {
  '0': 'inspect',
  '1': 'road',
  '2': 'residential',
  '3': 'commercial',
  '4': 'industrial',
  '5': 'powerPlant',
  '6': 'waterPump',
  '7': 'hospital',
  '8': 'park',
  '9': 'bulldoze',
  h: 'hospital',
  p: 'park',
  o: 'policeStation',
  f: 'fireStation',
  k: 'school',
  g: 'powerLine',
  n: 'pipe'
};

export const OVERLAY_HOTKEYS: Record<string, OverlayType> = {
  F1: 'none',
  F2: 'power',
  F3: 'water',
  F4: 'landValue',
  F5: 'traffic'
};
