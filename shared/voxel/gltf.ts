import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { configurePixelTexture } from './materials';

const loader = new GLTFLoader();
const cache = new Map<string, Promise<GLTF>>();

function applyPixelTexturesToMaterial(material: THREE.Material): void {
  const textured = material as THREE.MeshStandardMaterial;
  if (textured.map) configurePixelTexture(textured.map);
  if (textured.emissiveMap) configurePixelTexture(textured.emissiveMap);
  if (textured.roughnessMap) configurePixelTexture(textured.roughnessMap);
  if (textured.metalnessMap) configurePixelTexture(textured.metalnessMap);
}

function applyPixelTextures(root: THREE.Object3D): void {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    if (Array.isArray(node.material)) {
      for (const mat of node.material) {
        applyPixelTexturesToMaterial(mat);
      }
    } else if (node.material) {
      applyPixelTexturesToMaterial(node.material);
    }
  });
}

export async function loadVoxelGLB(url: string): Promise<THREE.Group> {
  let pending = cache.get(url);
  if (!pending) {
    pending = loader.loadAsync(url).then((gltf) => {
      applyPixelTextures(gltf.scene);
      return gltf;
    });
    cache.set(url, pending);
  }
  const gltf = await pending;
  return gltf.scene.clone(true);
}

export function clearVoxelGLBCache(): void {
  cache.clear();
}
