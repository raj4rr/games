import {
  AmbientLight,
  Color,
  DirectionalLight,
  Fog,
  GridHelper,
  HemisphereLight,
  Scene
} from 'three';

export function createScene(showGrid: boolean): { scene: Scene; helpers: { grid?: GridHelper } } {
  const scene = new Scene();
  scene.background = new Color('#cde3f2');
  scene.fog = new Fog('#cde3f2', 48, 148);

  const hemi = new HemisphereLight('#f0f7ff', '#b2bca1', 1.45);
  scene.add(hemi);

  const ambient = new AmbientLight('#ffffff', 0.45);
  scene.add(ambient);

  const sun = new DirectionalLight('#fff6e7', 1.85);
  sun.position.set(35, 50, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.left = -80;
  sun.shadow.camera.right = 80;
  sun.shadow.camera.top = 80;
  sun.shadow.camera.bottom = -80;
  scene.add(sun);

  const fill = new DirectionalLight('#c8d8e8', 0.72);
  fill.position.set(-28, 30, -26);
  scene.add(fill);

  const helpers: { grid?: GridHelper } = {};
  if (showGrid) {
    const grid = new GridHelper(96, 96, '#6a7f8a', '#93a8b4');
    scene.add(grid);
    helpers.grid = grid;
  }

  return { scene, helpers };
}
