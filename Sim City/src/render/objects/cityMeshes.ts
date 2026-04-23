import {
  Box3,
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Scene,
  SphereGeometry,
  Vector3
} from 'three';

import { assetManifest } from '../../game/content/assetManifest';
import { isUnlocked, tileToWorld } from '../../game/simulation/map';
import type { OverlayType, SimulationState, TileState, ZoneType } from '../../game/types';
import { loadGltf } from '../loaders/loadGltf';

const TILE_HEIGHT = 0.08;
const matrix = new Matrix4();

const zoneBaseColor: Record<Exclude<ZoneType, 'none'>, string> = {
  residential: '#6fbf86',
  commercial: '#6f97c5',
  industrial: '#c58b5b'
};

const requiredAssetIds = [
  'road.straight',
  'utility.powerPlant',
  'utility.waterPump',
  'utility.hospital',
  'utility.park',
  'utility.policeStation',
  'utility.fireStation',
  'utility.school',
  'building.res.low.stage1',
  'building.res.low.stage2',
  'building.res.low.stage3',
  'building.com.low.stage1',
  'building.com.low.stage2',
  'building.com.low.stage3',
  'building.ind.low.stage1',
  'building.ind.low.stage2',
  'building.ind.low.stage3',
  'prop.street.tree',
  'prop.street.light'
] as const;

type TemplateId = (typeof requiredAssetIds)[number];
type TemplateLibrary = Record<TemplateId, Object3D | null>;

interface Materials {
  road: MeshStandardMaterial;
  roadStripe: MeshStandardMaterial;
  powerLine: MeshStandardMaterial;
  pipe: MeshStandardMaterial;
  powerPlant: MeshStandardMaterial;
  waterPump: MeshStandardMaterial;
  hospital: MeshStandardMaterial;
  park: MeshStandardMaterial;
  police: MeshStandardMaterial;
  fire: MeshStandardMaterial;
  school: MeshStandardMaterial;
  residential: MeshStandardMaterial;
  commercial: MeshStandardMaterial;
  industrial: MeshStandardMaterial;
  foliage: MeshStandardMaterial;
  trunk: MeshStandardMaterial;
  light: MeshStandardMaterial;
  footprint: MeshStandardMaterial;
  border: MeshStandardMaterial;
}

interface GeometryLibrary {
  roadCore: BoxGeometry;
  roadArm: BoxGeometry;
  roadStripe: BoxGeometry;
  linePole: BoxGeometry;
  lineCable: BoxGeometry;
  pipeCore: BoxGeometry;
  utilityBase: BoxGeometry;
  utilityStack: BoxGeometry;
  waterPumpBase: BoxGeometry;
  waterTank: SphereGeometry;
  footprint: BoxGeometry;
  treeCanopy: SphereGeometry;
  treeTrunk: CylinderGeometry;
  lightPost: BoxGeometry;
  lightOrb: SphereGeometry;
  borderSegmentX: BoxGeometry;
  borderSegmentZ: BoxGeometry;
  zoneBody: Record<Exclude<ZoneType, 'none'>, [BoxGeometry, BoxGeometry, BoxGeometry]>;
  zoneRoof: [BoxGeometry, BoxGeometry, BoxGeometry];
}

export interface CityMeshes {
  updateTiles(state: SimulationState, tileIndices: number[]): void;
  setOverlay(overlay: OverlayType): void;
  setCursor(tile: { x: number; y: number } | null, state: SimulationState, valid: boolean): void;
  dispose(): void;
}

function gradient(startHex: string, endHex: string, value: number): Color {
  const amount = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  return new Color(startHex).lerp(new Color(endHex), amount);
}

function colorForTile(tile: TileState, overlay: OverlayType, unlocked: boolean): Color {
  const zone = tile.zone;
  const utility = tile.utility;
  const stage = Number.isFinite(tile.buildingStage) ? Math.min(3, Math.max(0, tile.buildingStage)) : 0;
  const landValue = Number.isFinite(tile.landValue) ? Math.min(1, Math.max(0, tile.landValue)) : 0.35;
  const traffic = Number.isFinite(tile.traffic) ? Math.min(1, Math.max(0, tile.traffic)) : 0;

  if (!unlocked) {
    return new Color('#8e99a3');
  }

  if (overlay === 'power') {
    return tile.powered ? new Color('#ffe278') : new Color('#7d848d');
  }

  if (overlay === 'water') {
    return tile.watered ? new Color('#79d9ff') : new Color('#7e8b98');
  }

  if (overlay === 'landValue') {
    return gradient('#72886d', '#9ced7f', landValue);
  }

  if (overlay === 'traffic') {
    return gradient('#6da8d2', '#f2784b', traffic);
  }

  if (utility === 'powerPlant') {
    return new Color('#7b5e50');
  }
  if (utility === 'waterPump') {
    return new Color('#5a86b0');
  }
  if (utility === 'hospital') {
    return new Color('#c96f6f');
  }
  if (utility === 'park') {
    return new Color('#5ca76a');
  }
  if (utility === 'policeStation') {
    return new Color('#6e78b9');
  }
  if (utility === 'fireStation') {
    return new Color('#cf7048');
  }
  if (utility === 'school') {
    return new Color('#c6a25d');
  }
  if (tile.road) {
    return new Color('#4d4f55');
  }
  if (zone === 'residential' || zone === 'commercial' || zone === 'industrial') {
    return new Color(zoneBaseColor[zone]).offsetHSL(0, 0, -0.1 + stage * 0.05);
  }

  return new Color('#97bd82');
}

function createMaterials(): Materials {
  return {
    road: new MeshStandardMaterial({ color: '#313844', roughness: 0.9 }),
    roadStripe: new MeshStandardMaterial({ color: '#e8cf90', roughness: 0.95 }),
    powerLine: new MeshStandardMaterial({ color: '#9a7456', roughness: 0.7 }),
    pipe: new MeshStandardMaterial({ color: '#3f84b8', roughness: 0.6 }),
    powerPlant: new MeshStandardMaterial({ color: '#61504a', roughness: 0.72 }),
    waterPump: new MeshStandardMaterial({ color: '#4f86ab', roughness: 0.64 }),
    hospital: new MeshStandardMaterial({ color: '#c06a6a', roughness: 0.58, metalness: 0.1 }),
    park: new MeshStandardMaterial({ color: '#5fa96e', roughness: 0.82, metalness: 0.02 }),
    police: new MeshStandardMaterial({ color: '#6879b8', roughness: 0.56, metalness: 0.13 }),
    fire: new MeshStandardMaterial({ color: '#cf744a', roughness: 0.6, metalness: 0.08 }),
    school: new MeshStandardMaterial({ color: '#c4a261', roughness: 0.64, metalness: 0.06 }),
    residential: new MeshStandardMaterial({ color: zoneBaseColor.residential, roughness: 0.62, metalness: 0.05 }),
    commercial: new MeshStandardMaterial({ color: zoneBaseColor.commercial, roughness: 0.5, metalness: 0.14 }),
    industrial: new MeshStandardMaterial({ color: zoneBaseColor.industrial, roughness: 0.72, metalness: 0.09 }),
    foliage: new MeshStandardMaterial({ color: '#4e8f4d', roughness: 0.82 }),
    trunk: new MeshStandardMaterial({ color: '#6f4f33', roughness: 0.9 }),
    light: new MeshStandardMaterial({ color: '#f7d9a7', roughness: 0.4, emissive: '#9d7f41', emissiveIntensity: 0.2 }),
    footprint: new MeshStandardMaterial({ color: '#202833', transparent: true, opacity: 0.46 }),
    border: new MeshStandardMaterial({ color: '#f5df9a', transparent: true, opacity: 0.55 })
  };
}

function createGeometryLibrary(): GeometryLibrary {
  return {
    roadCore: new BoxGeometry(0.56, 0.05, 0.56),
    roadArm: new BoxGeometry(0.24, 0.05, 0.42),
    roadStripe: new BoxGeometry(0.04, 0.01, 0.54),
    linePole: new BoxGeometry(0.08, 0.56, 0.08),
    lineCable: new BoxGeometry(0.54, 0.04, 0.04),
    pipeCore: new BoxGeometry(0.5, 0.04, 0.1),
    utilityBase: new BoxGeometry(0.76, 0.85, 0.76),
    utilityStack: new BoxGeometry(0.16, 0.5, 0.16),
    waterPumpBase: new BoxGeometry(0.72, 0.52, 0.72),
    waterTank: new SphereGeometry(0.22, 14, 12),
    footprint: new BoxGeometry(0.78, 0.03, 0.78),
    treeCanopy: new SphereGeometry(0.16, 10, 10),
    treeTrunk: new CylinderGeometry(0.04, 0.05, 0.26, 7),
    lightPost: new BoxGeometry(0.05, 0.42, 0.05),
    lightOrb: new SphereGeometry(0.05, 9, 7),
    borderSegmentX: new BoxGeometry(1, 0.07, 0.09),
    borderSegmentZ: new BoxGeometry(0.09, 0.07, 1),
    zoneBody: {
      residential: [new BoxGeometry(0.48, 0.45, 0.48), new BoxGeometry(0.52, 0.86, 0.52), new BoxGeometry(0.54, 1.32, 0.54)],
      commercial: [new BoxGeometry(0.54, 0.45, 0.54), new BoxGeometry(0.58, 0.92, 0.58), new BoxGeometry(0.6, 1.38, 0.6)],
      industrial: [new BoxGeometry(0.58, 0.45, 0.5), new BoxGeometry(0.62, 0.84, 0.54), new BoxGeometry(0.64, 1.2, 0.58)]
    },
    zoneRoof: [new BoxGeometry(0.18, 0.08, 0.18), new BoxGeometry(0.22, 0.1, 0.22), new BoxGeometry(0.26, 0.12, 0.26)]
  };
}

function terrainHeight(x: number, y: number): number {
  return Math.sin(x * 0.29) * 0.018 + Math.cos(y * 0.23) * 0.018;
}

function hashNoise(x: number, y: number): number {
  const value = (x * 73856093) ^ (y * 19349663);
  return ((value >>> 0) % 10_000) / 10_000;
}

function createTemplateScaleMap(): Record<TemplateId, { x: number; y: number; z: number }> {
  return {
    'road.straight': { x: 0.92, y: 0.16, z: 0.92 },
    'utility.powerPlant': { x: 0.88, y: 1.2, z: 0.88 },
    'utility.waterPump': { x: 0.84, y: 0.9, z: 0.84 },
    'utility.hospital': { x: 0.88, y: 0.95, z: 0.88 },
    'utility.park': { x: 0.82, y: 0.55, z: 0.82 },
    'utility.policeStation': { x: 0.84, y: 0.88, z: 0.84 },
    'utility.fireStation': { x: 0.84, y: 0.9, z: 0.84 },
    'utility.school': { x: 0.86, y: 0.92, z: 0.86 },
    'building.res.low.stage1': { x: 0.56, y: 0.58, z: 0.56 },
    'building.res.low.stage2': { x: 0.6, y: 0.96, z: 0.6 },
    'building.res.low.stage3': { x: 0.64, y: 1.44, z: 0.64 },
    'building.com.low.stage1': { x: 0.6, y: 0.62, z: 0.6 },
    'building.com.low.stage2': { x: 0.64, y: 1.04, z: 0.64 },
    'building.com.low.stage3': { x: 0.68, y: 1.52, z: 0.68 },
    'building.ind.low.stage1': { x: 0.64, y: 0.58, z: 0.58 },
    'building.ind.low.stage2': { x: 0.7, y: 0.96, z: 0.62 },
    'building.ind.low.stage3': { x: 0.76, y: 1.34, z: 0.66 },
    'prop.street.tree': { x: 0.24, y: 0.42, z: 0.24 },
    'prop.street.light': { x: 0.12, y: 0.56, z: 0.12 }
  };
}

function setShadowFlags(root: Object3D): void {
  root.traverse((item) => {
    if (item instanceof Mesh) {
      item.castShadow = true;
      item.receiveShadow = true;
    }
  });
}

function normalizeTemplate(template: Object3D, target: { x: number; y: number; z: number }): Object3D {
  const normalized = template.clone(true);
  normalized.updateMatrixWorld(true);

  const box = new Box3().setFromObject(normalized);
  const size = box.getSize(new Vector3());

  if (size.x > 0 && size.y > 0 && size.z > 0) {
    const scale = Math.min(target.x / size.x, target.y / size.y, target.z / size.z);
    if (Number.isFinite(scale) && scale > 0) {
      normalized.scale.multiplyScalar(scale);
    }

    normalized.updateMatrixWorld(true);

    const afterScale = new Box3().setFromObject(normalized);
    const center = afterScale.getCenter(new Vector3());
    const min = afterScale.min.clone();

    normalized.position.x -= center.x;
    normalized.position.z -= center.z;
    normalized.position.y -= min.y;
  }

  setShadowFlags(normalized);
  return normalized;
}

async function loadTemplateLibrary(): Promise<TemplateLibrary> {
  const sizes = createTemplateScaleMap();

  const pairs = await Promise.all(
    requiredAssetIds.map(async (id) => {
      const source = assetManifest[id].source;
      const loaded = await loadGltf(source);
      if (!loaded) {
        return [id, null] as const;
      }

      return [id, normalizeTemplate(loaded, sizes[id])] as const;
    })
  );

  return Object.fromEntries(pairs) as TemplateLibrary;
}

function disposeTemplateLibrary(library: TemplateLibrary): void {
  for (const template of Object.values(library)) {
    if (!template) {
      continue;
    }

    template.traverse((item) => {
      if (item instanceof Mesh && item.material) {
        item.geometry.dispose();
        const material = item.material;
        if (Array.isArray(material)) {
          for (const value of material) {
            value.dispose();
          }
        } else {
          material.dispose();
        }
      }
    });
  }
}

interface NeighborMask {
  north: boolean;
  south: boolean;
  east: boolean;
  west: boolean;
}

function getNeighbors(
  tile: TileState,
  state: SimulationState,
  accept: (candidate: TileState) => boolean
): NeighborMask {
  const result: NeighborMask = {
    north: false,
    south: false,
    east: false,
    west: false
  };

  const { x, y } = tile;
  const candidates = [
    { key: 'north', x, y: y - 1 },
    { key: 'south', x, y: y + 1 },
    { key: 'west', x: x - 1, y },
    { key: 'east', x: x + 1, y }
  ] as const;

  for (const candidate of candidates) {
    if (candidate.x < 0 || candidate.y < 0 || candidate.x >= state.map.width || candidate.y >= state.map.height) {
      continue;
    }

    if (!isUnlocked(candidate.x, candidate.y, state.map.unlocked)) {
      continue;
    }

    const index = candidate.y * state.map.width + candidate.x;
    const next = state.map.tiles[index];
    if (!accept(next)) {
      continue;
    }

    result[candidate.key] = true;
  }

  return result;
}

function addRoadFallback(group: Group, neighbors: NeighborMask, materials: Materials, geometry: GeometryLibrary): void {
  const center = new Mesh(geometry.roadCore, materials.road);
  center.position.y = 0.04;
  center.receiveShadow = true;
  group.add(center);

  if (neighbors.north) {
    const arm = new Mesh(geometry.roadArm, materials.road);
    arm.position.set(0, 0.04, -0.3);
    group.add(arm);
  }
  if (neighbors.south) {
    const arm = new Mesh(geometry.roadArm, materials.road);
    arm.position.set(0, 0.04, 0.3);
    group.add(arm);
  }
  if (neighbors.west) {
    const arm = new Mesh(geometry.roadArm, materials.road);
    arm.position.set(-0.3, 0.04, 0);
    arm.rotation.y = Math.PI / 2;
    group.add(arm);
  }
  if (neighbors.east) {
    const arm = new Mesh(geometry.roadArm, materials.road);
    arm.position.set(0.3, 0.04, 0);
    arm.rotation.y = Math.PI / 2;
    group.add(arm);
  }

  const vertical = (neighbors.north || neighbors.south) && !neighbors.east && !neighbors.west;
  const horizontal = (neighbors.east || neighbors.west) && !neighbors.north && !neighbors.south;

  if (vertical || horizontal) {
    const stripe = new Mesh(geometry.roadStripe, materials.roadStripe);
    stripe.position.y = 0.07;
    stripe.rotation.y = horizontal ? Math.PI / 2 : 0;
    group.add(stripe);
  }
}

function addPowerLineFallback(group: Group, neighbors: NeighborMask, materials: Materials, geometry: GeometryLibrary): void {
  const pole = new Mesh(geometry.linePole, materials.powerLine);
  pole.position.y = 0.3;
  group.add(pole);

  if (neighbors.north) {
    const cable = new Mesh(geometry.lineCable, materials.powerLine);
    cable.position.set(0, 0.56, -0.26);
    cable.rotation.y = Math.PI / 2;
    group.add(cable);
  }
  if (neighbors.south) {
    const cable = new Mesh(geometry.lineCable, materials.powerLine);
    cable.position.set(0, 0.56, 0.26);
    cable.rotation.y = Math.PI / 2;
    group.add(cable);
  }
  if (neighbors.west) {
    const cable = new Mesh(geometry.lineCable, materials.powerLine);
    cable.position.set(-0.26, 0.56, 0);
    group.add(cable);
  }
  if (neighbors.east) {
    const cable = new Mesh(geometry.lineCable, materials.powerLine);
    cable.position.set(0.26, 0.56, 0);
    group.add(cable);
  }
}

function addPipeFallback(group: Group, neighbors: NeighborMask, materials: Materials, geometry: GeometryLibrary): void {
  const center = new Mesh(geometry.pipeCore, materials.pipe);
  center.position.y = 0.03;
  group.add(center);

  if (neighbors.north) {
    const arm = new Mesh(geometry.pipeCore, materials.pipe);
    arm.position.set(0, 0.03, -0.22);
    arm.rotation.y = Math.PI / 2;
    group.add(arm);
  }
  if (neighbors.south) {
    const arm = new Mesh(geometry.pipeCore, materials.pipe);
    arm.position.set(0, 0.03, 0.22);
    arm.rotation.y = Math.PI / 2;
    group.add(arm);
  }
  if (neighbors.west) {
    const arm = new Mesh(geometry.pipeCore, materials.pipe);
    arm.position.set(-0.22, 0.03, 0);
    group.add(arm);
  }
  if (neighbors.east) {
    const arm = new Mesh(geometry.pipeCore, materials.pipe);
    arm.position.set(0.22, 0.03, 0);
    group.add(arm);
  }
}

function zoneMaterial(zone: Exclude<ZoneType, 'none'>, materials: Materials): MeshStandardMaterial {
  if (zone === 'residential') {
    return materials.residential;
  }
  if (zone === 'commercial') {
    return materials.commercial;
  }
  return materials.industrial;
}

function addZoneFallback(tile: TileState, group: Group, materials: Materials, geometry: GeometryLibrary): void {
  if (tile.zone === 'none') {
    return;
  }

  if (tile.buildingStage === 0) {
    const footprint = new Mesh(geometry.footprint, materials.footprint);
    footprint.position.y = 0.02;
    group.add(footprint);
    return;
  }

  const stageIndex = tile.buildingStage - 1;
  const zone = tile.zone;
  const bodyGeometry = geometry.zoneBody[zone][stageIndex];
  const body = new Mesh(bodyGeometry, zoneMaterial(zone, materials));
  body.position.y = bodyGeometry.parameters.height * 0.5;

  const variation = 0.88 + hashNoise(tile.x, tile.y) * 0.24;
  body.scale.x = variation;
  body.scale.z = variation;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  if (tile.buildingStage >= 2) {
    const roof = new Mesh(geometry.zoneRoof[stageIndex], materials.light);
    roof.position.set(0, body.position.y + bodyGeometry.parameters.height * 0.52, 0);
    roof.scale.set(0.8, 0.8, 0.8);
    group.add(roof);
  }
}

function createStructure(
  tile: TileState,
  state: SimulationState,
  materials: Materials,
  geometry: GeometryLibrary,
  templates: TemplateLibrary
): Object3D | null {
  const group = new Group();

  if (tile.road) {
    const template = templates['road.straight'];
    if (template) {
      const road = template.clone(true);
      group.add(road);
    } else {
      const neighbors = getNeighbors(tile, state, (candidate) => candidate.road);
      addRoadFallback(group, neighbors, materials, geometry);
    }
  }

  if (tile.powerLine) {
    const neighbors = getNeighbors(
      tile,
      state,
      (candidate) => candidate.powerLine || candidate.utility === 'powerPlant' || candidate.utility === 'waterPump'
    );
    addPowerLineFallback(group, neighbors, materials, geometry);
  }

  if (tile.pipe) {
    const neighbors = getNeighbors(tile, state, (candidate) => candidate.pipe || candidate.utility === 'waterPump');
    addPipeFallback(group, neighbors, materials, geometry);
  }

  if (tile.utility === 'powerPlant') {
    const template = templates['utility.powerPlant'];
    if (template) {
      group.add(template.clone(true));
    } else {
      const plant = new Mesh(geometry.utilityBase, materials.powerPlant);
      plant.position.y = 0.42;
      const stack = new Mesh(geometry.utilityStack, materials.powerPlant);
      stack.position.set(0.22, 1.02, -0.22);
      group.add(plant, stack);
    }
  }

  if (tile.utility === 'waterPump') {
    const template = templates['utility.waterPump'];
    if (template) {
      group.add(template.clone(true));
    } else {
      const pump = new Mesh(geometry.waterPumpBase, materials.waterPump);
      pump.position.y = 0.26;
      const tank = new Mesh(geometry.waterTank, materials.waterPump);
      tank.position.set(0, 0.72, 0);
      group.add(pump, tank);
    }
  }

  if (tile.utility === 'hospital') {
    const template = templates['utility.hospital'];
    if (template) {
      group.add(template.clone(true));
    } else {
      const building = new Mesh(geometry.utilityBase, materials.hospital);
      building.position.y = 0.42;
      const crossV = new Mesh(new BoxGeometry(0.08, 0.34, 0.08), materials.light);
      crossV.position.set(0, 0.96, 0);
      const crossH = new Mesh(new BoxGeometry(0.26, 0.08, 0.08), materials.light);
      crossH.position.set(0, 0.96, 0);
      group.add(building, crossV, crossH);
    }
  }

  if (tile.utility === 'park') {
    const template = templates['utility.park'];
    if (template) {
      group.add(template.clone(true));
    } else {
      const lawn = new Mesh(new BoxGeometry(0.76, 0.04, 0.76), materials.park);
      lawn.position.y = 0.03;
      const trunk = new Mesh(geometry.treeTrunk, materials.trunk);
      trunk.position.set(-0.16, 0.16, 0.14);
      const canopy = new Mesh(geometry.treeCanopy, materials.foliage);
      canopy.position.set(-0.16, 0.38, 0.14);
      const path = new Mesh(new BoxGeometry(0.62, 0.02, 0.1), materials.roadStripe);
      path.position.set(0.08, 0.05, -0.08);
      group.add(lawn, trunk, canopy, path);
    }
  }

  if (tile.utility === 'policeStation') {
    const template = templates['utility.policeStation'];
    if (template) {
      group.add(template.clone(true));
    } else {
      const building = new Mesh(geometry.waterPumpBase, materials.police);
      building.position.y = 0.26;
      const tower = new Mesh(new BoxGeometry(0.24, 0.46, 0.24), materials.police);
      tower.position.set(0.18, 0.64, -0.18);
      const beacon = new Mesh(geometry.lightOrb, materials.light);
      beacon.position.set(0.18, 0.9, -0.18);
      group.add(building, tower, beacon);
    }
  }

  if (tile.utility === 'fireStation') {
    const template = templates['utility.fireStation'];
    if (template) {
      group.add(template.clone(true));
    } else {
      const building = new Mesh(geometry.waterPumpBase, materials.fire);
      building.position.y = 0.26;
      const bay = new Mesh(new BoxGeometry(0.32, 0.34, 0.08), materials.light);
      bay.position.set(0, 0.18, 0.37);
      const tower = new Mesh(new BoxGeometry(0.14, 0.64, 0.14), materials.fire);
      tower.position.set(-0.24, 0.58, -0.24);
      group.add(building, bay, tower);
    }
  }

  if (tile.utility === 'school') {
    const template = templates['utility.school'];
    if (template) {
      group.add(template.clone(true));
    } else {
      const building = new Mesh(new BoxGeometry(0.8, 0.48, 0.72), materials.school);
      building.position.y = 0.24;
      const roof = new Mesh(new BoxGeometry(0.86, 0.12, 0.78), materials.light);
      roof.position.y = 0.55;
      group.add(building, roof);
    }
  }

  if (tile.zone !== 'none') {
    if (tile.buildingStage > 0) {
      const zonePrefix = tile.zone === 'residential' ? 'res' : tile.zone === 'commercial' ? 'com' : 'ind';
      const templateKey = `building.${zonePrefix}.low.stage${tile.buildingStage}` as TemplateId;
      const template = templates[templateKey];
      if (template) {
        const building = template.clone(true);
        const variation = 0.9 + hashNoise(tile.x, tile.y) * 0.22;
        building.scale.x *= variation;
        building.scale.z *= variation;
        group.add(building);
      } else {
        addZoneFallback(tile, group, materials, geometry);
      }
    } else {
      addZoneFallback(tile, group, materials, geometry);
    }

    if (tile.zone === 'residential' && tile.buildingStage >= 2) {
      const treeTemplate = templates['prop.street.tree'];
      if (treeTemplate) {
        const tree = treeTemplate.clone(true);
        tree.position.set(-0.24, 0, 0.26);
        group.add(tree);
      } else {
        const trunk = new Mesh(geometry.treeTrunk, materials.trunk);
        trunk.position.set(-0.24, 0.14, 0.26);
        const canopy = new Mesh(geometry.treeCanopy, materials.foliage);
        canopy.position.set(-0.24, 0.34, 0.26);
        group.add(trunk, canopy);
      }
    }

    if (tile.zone === 'commercial' && tile.buildingStage >= 2) {
      const lightTemplate = templates['prop.street.light'];
      if (lightTemplate) {
        const light = lightTemplate.clone(true);
        light.position.set(0.27, 0, -0.27);
        group.add(light);
      } else {
        const post = new Mesh(geometry.lightPost, materials.light);
        post.position.set(0.27, 0.21, -0.27);
        const orb = new Mesh(geometry.lightOrb, materials.light);
        orb.position.set(0.27, 0.46, -0.27);
        group.add(post, orb);
      }
    }
  }

  return group.children.length > 0 ? group : null;
}

function updateUnlockBorder(
  borderGroup: Group,
  state: SimulationState,
  geometry: GeometryLibrary,
  materials: Materials,
  tileElevations: number[]
): void {
  borderGroup.clear();

  const { minX, minY, maxX, maxY } = state.map.unlocked;

  for (let x = minX; x <= maxX; x += 1) {
    const northIndex = minY * state.map.width + x;
    const southIndex = maxY * state.map.width + x;
    const northPos = tileToWorld(x, minY, state.map);
    const southPos = tileToWorld(x, maxY, state.map);

    const north = new Mesh(geometry.borderSegmentX, materials.border);
    north.position.set(northPos.wx, tileElevations[northIndex] + 0.11, northPos.wz - 0.5);
    borderGroup.add(north);

    const south = new Mesh(geometry.borderSegmentX, materials.border);
    south.position.set(southPos.wx, tileElevations[southIndex] + 0.11, southPos.wz + 0.5);
    borderGroup.add(south);
  }

  for (let y = minY; y <= maxY; y += 1) {
    const westIndex = y * state.map.width + minX;
    const eastIndex = y * state.map.width + maxX;
    const westPos = tileToWorld(minX, y, state.map);
    const eastPos = tileToWorld(maxX, y, state.map);

    const west = new Mesh(geometry.borderSegmentZ, materials.border);
    west.position.set(westPos.wx - 0.5, tileElevations[westIndex] + 0.11, westPos.wz);
    borderGroup.add(west);

    const east = new Mesh(geometry.borderSegmentZ, materials.border);
    east.position.set(eastPos.wx + 0.5, tileElevations[eastIndex] + 0.11, eastPos.wz);
    borderGroup.add(east);
  }
}

export async function createCityMeshes(scene: Scene, state: SimulationState): Promise<CityMeshes> {
  const materials = createMaterials();
  const geometry = createGeometryLibrary();
  const templates = await loadTemplateLibrary();

  const tileGeometry = new BoxGeometry(0.98, TILE_HEIGHT, 0.98);
  const tileMaterial = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const tileMesh = new InstancedMesh(tileGeometry, tileMaterial, state.map.tiles.length);
  tileMesh.receiveShadow = true;
  tileMesh.castShadow = false;

  const tileElevations = new Array<number>(state.map.tiles.length);

  for (let y = 0; y < state.map.height; y += 1) {
    for (let x = 0; x < state.map.width; x += 1) {
      const index = y * state.map.width + x;
      const { wx, wz } = tileToWorld(x, y, state.map);
      const height = terrainHeight(x, y);
      tileElevations[index] = height;
      matrix.makeTranslation(wx, height + TILE_HEIGHT * 0.5, wz);
      tileMesh.setMatrixAt(index, matrix);
    }
  }

  tileMesh.instanceMatrix.needsUpdate = true;
  scene.add(tileMesh);

  const structureRoot = new Group();
  structureRoot.name = 'structure-root';
  scene.add(structureRoot);

  const borderGroup = new Group();
  borderGroup.name = 'unlock-border';
  scene.add(borderGroup);

  const tileStructures = new Map<number, Object3D>();

  const cursor = new Mesh(
    new BoxGeometry(1, 0.12, 1),
    new MeshBasicMaterial({ color: '#b4f6cb', transparent: true, opacity: 0.35, depthWrite: false })
  );
  cursor.visible = false;
  scene.add(cursor);

  let activeOverlay: OverlayType = state.activeOverlay;
  let borderKey = '';

  const updateTileVisual = (index: number, nextState: SimulationState): void => {
    const tile = nextState.map.tiles[index];
    const unlocked = isUnlocked(tile.x, tile.y, nextState.map.unlocked);
    tileMesh.setColorAt(index, colorForTile(tile, activeOverlay, unlocked));

    const current = tileStructures.get(index);
    if (current) {
      structureRoot.remove(current);
      tileStructures.delete(index);
    }

    if (!unlocked) {
      return;
    }

    const structure = createStructure(tile, nextState, materials, geometry, templates);
    if (!structure) {
      return;
    }

    const { wx, wz } = tileToWorld(tile.x, tile.y, nextState.map);
    structure.position.set(wx, tileElevations[index] + TILE_HEIGHT, wz);
    setShadowFlags(structure);
    structureRoot.add(structure);
    tileStructures.set(index, structure);
  };

  const updateBorder = (nextState: SimulationState): void => {
    const nextBorderKey = `${nextState.map.unlocked.minX}:${nextState.map.unlocked.minY}:${nextState.map.unlocked.maxX}:${nextState.map.unlocked.maxY}`;
    if (nextBorderKey === borderKey) {
      return;
    }

    borderKey = nextBorderKey;
    updateUnlockBorder(borderGroup, nextState, geometry, materials, tileElevations);
  };

  const updateTiles = (nextState: SimulationState, indices: number[]): void => {
    for (const index of indices) {
      updateTileVisual(index, nextState);
    }

    if (tileMesh.instanceColor) {
      tileMesh.instanceColor.needsUpdate = true;
    }

    updateBorder(nextState);
  };

  updateTiles(state, state.map.tiles.map((_, index) => index));

  return {
    updateTiles,
    setOverlay: (overlay) => {
      activeOverlay = overlay;
    },
    setCursor: (tile, nextState, valid) => {
      if (!tile) {
        cursor.visible = false;
        return;
      }

      if (!isUnlocked(tile.x, tile.y, nextState.map.unlocked)) {
        cursor.visible = false;
        return;
      }

      const index = tile.y * nextState.map.width + tile.x;
      const { wx, wz } = tileToWorld(tile.x, tile.y, nextState.map);
      cursor.position.set(wx, tileElevations[index] + 0.09, wz);
      (cursor.material as MeshBasicMaterial).color.set(valid ? '#b4f6cb' : '#ff9696');
      cursor.visible = true;
    },
    dispose: () => {
      tileGeometry.dispose();
      tileMaterial.dispose();

      for (const material of Object.values(materials)) {
        material.dispose();
      }

      geometry.roadCore.dispose();
      geometry.roadArm.dispose();
      geometry.roadStripe.dispose();
      geometry.linePole.dispose();
      geometry.lineCable.dispose();
      geometry.pipeCore.dispose();
      geometry.utilityBase.dispose();
      geometry.utilityStack.dispose();
      geometry.waterPumpBase.dispose();
      geometry.waterTank.dispose();
      geometry.footprint.dispose();
      geometry.treeCanopy.dispose();
      geometry.treeTrunk.dispose();
      geometry.lightPost.dispose();
      geometry.lightOrb.dispose();
      geometry.borderSegmentX.dispose();
      geometry.borderSegmentZ.dispose();
      for (const zone of Object.values(geometry.zoneBody)) {
        for (const item of zone) {
          item.dispose();
        }
      }
      for (const roof of geometry.zoneRoof) {
        roof.dispose();
      }

      cursor.geometry.dispose();
      (cursor.material as MeshBasicMaterial).dispose();

      structureRoot.clear();
      borderGroup.clear();
      tileStructures.clear();

      scene.remove(tileMesh);
      scene.remove(structureRoot);
      scene.remove(borderGroup);
      scene.remove(cursor);

      disposeTemplateLibrary(templates);
    }
  };
}
