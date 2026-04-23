import type { AssetManifest } from '../types';

export const assetManifest: AssetManifest = {
  'terrain.tile.grass': {
    id: 'terrain.tile.grass',
    kind: 'terrain',
    source: '/assets/glb/terrain/roads/tile_grass.glb',
    notes: 'Fallback uses procedural box tile if GLB not present.'
  },
  'road.straight': {
    id: 'road.straight',
    kind: 'road',
    source: '/assets/glb/roads/roads/road_straight.glb'
  },
  'utility.powerPlant': {
    id: 'utility.powerPlant',
    kind: 'utility',
    source: '/assets/glb/utilities/industrial/power_plant.glb'
  },
  'utility.waterPump': {
    id: 'utility.waterPump',
    kind: 'utility',
    source: '/assets/glb/utilities/industrial/water_pump.glb'
  },
  'utility.hospital': {
    id: 'utility.hospital',
    kind: 'utility',
    source: '/assets/glb/utilities/commercial/hospital.glb'
  },
  'utility.park': {
    id: 'utility.park',
    kind: 'utility',
    source: '/assets/glb/utilities/suburban/park.glb'
  },
  'utility.policeStation': {
    id: 'utility.policeStation',
    kind: 'utility',
    source: '/assets/glb/utilities/commercial/police_station.glb'
  },
  'utility.fireStation': {
    id: 'utility.fireStation',
    kind: 'utility',
    source: '/assets/glb/utilities/industrial/fire_station.glb'
  },
  'utility.school': {
    id: 'utility.school',
    kind: 'utility',
    source: '/assets/glb/utilities/suburban/school.glb'
  },
  'building.res.low.stage1': {
    id: 'building.res.low.stage1',
    kind: 'zone',
    source: '/assets/glb/buildings/suburban/residential_stage1.glb'
  },
  'building.res.low.stage2': {
    id: 'building.res.low.stage2',
    kind: 'zone',
    source: '/assets/glb/buildings/suburban/residential_stage2.glb'
  },
  'building.res.low.stage3': {
    id: 'building.res.low.stage3',
    kind: 'zone',
    source: '/assets/glb/buildings/suburban/residential_stage3.glb'
  },
  'building.com.low.stage1': {
    id: 'building.com.low.stage1',
    kind: 'zone',
    source: '/assets/glb/buildings/commercial/commercial_stage1.glb'
  },
  'building.com.low.stage2': {
    id: 'building.com.low.stage2',
    kind: 'zone',
    source: '/assets/glb/buildings/commercial/commercial_stage2.glb'
  },
  'building.com.low.stage3': {
    id: 'building.com.low.stage3',
    kind: 'zone',
    source: '/assets/glb/buildings/commercial/commercial_stage3.glb'
  },
  'building.ind.low.stage1': {
    id: 'building.ind.low.stage1',
    kind: 'zone',
    source: '/assets/glb/buildings/industrial/industrial_stage1.glb'
  },
  'building.ind.low.stage2': {
    id: 'building.ind.low.stage2',
    kind: 'zone',
    source: '/assets/glb/buildings/industrial/industrial_stage2.glb'
  },
  'building.ind.low.stage3': {
    id: 'building.ind.low.stage3',
    kind: 'zone',
    source: '/assets/glb/buildings/industrial/industrial_stage3.glb'
  },
  'prop.street.tree': {
    id: 'prop.street.tree',
    kind: 'prop',
    source: '/assets/glb/props/suburban/street_tree.glb'
  },
  'prop.street.light': {
    id: 'prop.street.light',
    kind: 'prop',
    source: '/assets/glb/props/roads/street_light.glb'
  }
};
