import { PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface CameraBundle {
  camera: PerspectiveCamera;
  controls: OrbitControls;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export function createCamera(canvas: HTMLCanvasElement): CameraBundle {
  const camera = new PerspectiveCamera(52, 1, 0.1, 500);
  camera.position.set(24, 34, 24);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = true;
  controls.minDistance = 12;
  controls.maxDistance = 130;
  controls.minPolarAngle = 0.58;
  controls.maxPolarAngle = 1.02;
  controls.maxAzimuthAngle = Math.PI / 4;
  controls.minAzimuthAngle = -Math.PI / 4;
  controls.update();

  return {
    camera,
    controls,
    resize: (width: number, height: number) => {
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    },
    dispose: () => {
      controls.dispose();
    }
  };
}
