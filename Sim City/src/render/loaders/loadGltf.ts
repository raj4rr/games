import { Group } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map<string, Group>();

export async function loadGltf(url: string): Promise<Group | null> {
  if (cache.has(url)) {
    return cache.get(url)?.clone(true) ?? null;
  }

  try {
    const gltf = await loader.loadAsync(url);
    cache.set(url, gltf.scene);
    return gltf.scene.clone(true);
  } catch {
    return null;
  }
}

export function clearGltfCache(): void {
  cache.clear();
}
