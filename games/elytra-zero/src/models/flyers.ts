import type * as THREE from 'three';
import { bakeFlyerCharacter } from '@shared/characters/rig';
import { createVoxelGeometry } from '@shared/voxel/meshBuilder';

export interface FlyerGeometries {
  Chiyo: THREE.BufferGeometry;
  Nyaruko: THREE.BufferGeometry;
  Gemini: THREE.BufferGeometry;
  ChatGPT: THREE.BufferGeometry;
  chenzong: THREE.BufferGeometry;
  DeepSeek: THREE.BufferGeometry;
  gptWingL: THREE.BufferGeometry | null;
  gptWingR: THREE.BufferGeometry | null;
  elytraL: THREE.BufferGeometry;
  elytraR: THREE.BufferGeometry;
  dragonWingL: THREE.BufferGeometry;
  dragonWingR: THREE.BufferGeometry;
  geminiJetpack: THREE.BufferGeometry;
  jetFlame: THREE.BufferGeometry;
}

/**
 * Bake all 5 playable characters into gliding flyer meshes plus wings and jetpack rigs.
 */
export function createFlyerGeometries(): FlyerGeometries {
  const chiyo = bakeFlyerCharacter('Chiyo', { hasCrossbow: true, bowAccent: '#d2ae72' });
  const nyaruko = bakeFlyerCharacter('Nyaruko', { hasCrossbow: true, bowAccent: '#78b6dc' });
  const gemini = bakeFlyerCharacter('Gemini', { hasCannon: true });
  const chatgpt = bakeFlyerCharacter('ChatGPT', { hasCrossbow: false });
  const deepseek = bakeFlyerCharacter('DeepSeek', { hasCrossbow: false });

  return {
    Chiyo: chiyo.body,
    Nyaruko: nyaruko.body,
    Gemini: gemini.body,
    ChatGPT: chatgpt.body,
    chenzong: bakeFlyerCharacter('chenzong', {}).body,
    DeepSeek: deepseek.body,
    gptWingL: chatgpt.wingL,
    gptWingR: chatgpt.wingR,

    elytraL: createVoxelGeometry((b) => {
      b.boxCenter(-0.68, 0.08, 0.35, 1.18, 0.12, 1.55, '#8c949e');
      b.boxCenter(-1.35, 0.06, 0.58, 0.52, 0.1, 1.15, '#727a85');
      b.boxCenter(-0.55, 0.15, -0.35, 0.95, 0.08, 0.2, '#b8c0cc', 0.15);
    }),
    elytraR: createVoxelGeometry((b) => {
      b.boxCenter(0.68, 0.08, 0.35, 1.18, 0.12, 1.55, '#8c949e');
      b.boxCenter(1.35, 0.06, 0.58, 0.52, 0.1, 1.15, '#727a85');
      b.boxCenter(0.55, 0.15, -0.35, 0.95, 0.08, 0.2, '#b8c0cc', 0.15);
    }),
    dragonWingL: createVoxelGeometry((b) => {
      b.boxCenter(-0.92, 0.18, 0.02, 1.7, 0.18, 0.28, '#e3dff0', 0.12);
      b.boxCenter(-0.85, 0.08, 0.48, 1.5, 0.1, 1.1, '#f7f5fc', 0.1);
      b.boxCenter(-1.75, 0.04, 0.35, 0.85, 0.1, 0.9, '#ebe8f6', 0.08);
    }),
    dragonWingR: createVoxelGeometry((b) => {
      b.boxCenter(0.92, 0.18, 0.02, 1.7, 0.18, 0.28, '#e3dff0', 0.12);
      b.boxCenter(0.85, 0.08, 0.48, 1.5, 0.1, 1.1, '#f7f5fc', 0.1);
      b.boxCenter(1.75, 0.04, 0.35, 0.85, 0.1, 0.9, '#ebe8f6', 0.08);
    }),

    geminiJetpack: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.34, 0.12, 0.78, 0.32, 0.88, '#283164');
      b.boxCenter(0, 0.52, 0.08, 0.42, 0.14, 0.42, '#7ceeff', 1.0);
      for (const sx of [-0.46, 0.46] as const) {
        b.boxCenter(sx, 0.32, 0.24, 0.34, 0.36, 1.08, '#dde5f4');
        b.boxCenter(sx, 0.36, 0.02, 0.38, 0.22, 0.4, '#242b58');
        b.boxCenter(sx, 0.48, 0.28, 0.2, 0.12, 0.65, '#e2be6c', 0.35);
        b.boxCenter(sx, 0.3, 0.86, 0.28, 0.28, 0.22, '#404a6e');
      }
      b.boxCenter(-0.92, 0.3, 0.34, 0.68, 0.1, 0.44, '#9a7ae6', 0.25);
      b.boxCenter(0.92, 0.3, 0.34, 0.68, 0.1, 0.44, '#9a7ae6', 0.25);
    }),
    jetFlame: createVoxelGeometry((b) => {
      b.boxCenter(-0.46, 0.28, 1.32, 0.22, 0.22, 0.82, '#62e8ff', 1.0);
      b.boxCenter(0.46, 0.28, 1.32, 0.22, 0.22, 0.82, '#62e8ff', 1.0);
      b.boxCenter(-0.46, 0.28, 1.15, 0.12, 0.12, 0.52, '#ffffff', 1.0);
      b.boxCenter(0.46, 0.28, 1.15, 0.12, 0.12, 0.52, '#ffffff', 1.0);
    }),
  };
}
