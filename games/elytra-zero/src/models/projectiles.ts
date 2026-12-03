import type * as THREE from 'three';
import { createVoxelGeometry } from '@shared/voxel/meshBuilder';

import { createParadeEffects } from './paradeEffects';

export interface ProjectileGeometries extends ReturnType<typeof createParadeEffects> {
  arrowGold: THREE.BufferGeometry;
  arrowRose: THREE.BufferGeometry;
  arrowSky: THREE.BufferGeometry;
  arrowAmethyst: THREE.BufferGeometry;
  cannonRound: THREE.BufferGeometry;
  guidedMissile: THREE.BufferGeometry;
  geminiJet: THREE.BufferGeometry;
  onigiri: THREE.BufferGeometry;
  triceratops: THREE.BufferGeometry;
  stegosaur: THREE.BufferGeometry;
  flowerFloat: THREE.BufferGeometry;
  starFloat: THREE.BufferGeometry;
  flatbread: THREE.BufferGeometry;
  riceShard: THREE.BufferGeometry;
  giantWhale: THREE.BufferGeometry;
  enemyShot: THREE.BufferGeometry;
  boneArrow: THREE.BufferGeometry;
  enemyOrb: THREE.BufferGeometry;
  shulkerOrb: THREE.BufferGeometry;
  claudeShot: THREE.BufferGeometry;
  claudeCreamShot: THREE.BufferGeometry;
  pickupTotem: THREE.BufferGeometry;
  pickupSkill: THREE.BufferGeometry;
  pickupApple: THREE.BufferGeometry;
  cube: THREE.BufferGeometry;
  laserBeam: THREE.BufferGeometry;
  energyOrbCore: THREE.BufferGeometry;
  energyOrbShell: THREE.BufferGeometry;
}

function createArrowGeometry(
  tipHex: string,
  shaftHex = '#8c6239',
  fletchHex = '#f2f2f2',
): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, 0.12, 0.12, 1.05, shaftHex, 0.15);
    b.boxCenter(0, 0, -0.58, 0.34, 0.14, 0.28, tipHex, 0.95);
    b.boxCenter(0, 0, -0.78, 0.18, 0.14, 0.22, tipHex, 1.0);
    b.boxCenter(0, 0, 0.48, 0.34, 0.08, 0.28, fletchHex, 0.25);
    b.boxCenter(0, 0, 0.48, 0.08, 0.34, 0.28, fletchHex, 0.25);
  });
}

function createDinosaur(horned: boolean): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    const hide = horned ? '#54bd99' : '#9b85dd';
    b.boxCenter(0, 0, 0, 0.65, 0.5, 1.05, hide);
    b.boxCenter(0, 0.1, -0.64, 0.5, 0.38, 0.45, hide);
    b.boxCenter(0, 0, 0.72, 0.23, 0.23, 0.62, hide);
    for (const x of [-0.25, 0.25]) {
      for (const z of [-0.32, 0.32]) b.boxCenter(x, -0.27, z, 0.19, 0.29, 0.2, hide);
    }
    for (const x of [-0.17, 0.17]) {
      b.boxCenter(x, 0.30, -0.70, 0.12, 0.06, 0.14, '#fff1bd');
      b.boxCenter(x, 0.34, -0.72, 0.07, 0.04, 0.08, '#252239');
    }
    if (horned) {
      b.boxCenter(0, 0.23, -0.44, 0.9, 0.46, 0.21, '#32997c');
      for (const x of [-0.21, 0.21]) b.boxCenter(x, 0.31, -0.78, 0.09, 0.12, 0.43, '#fff0c0');
      b.boxCenter(0, 0.23, -0.91, 0.1, 0.15, 0.17, '#fff0c0');
    } else {
      for (const z of [-0.32, 0, 0.32, 0.61]) b.boxCenter(0, 0.3, z, 0.15, 0.41, 0.21, '#ff9477');
    }
  });
}

function createFloat(floral: boolean): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, 0.82, 0.32, 1.25, floral ? '#f06c95' : '#5579cd');
    for (const x of [-0.43, 0.43]) {
      for (const z of [-0.4, 0.4]) b.boxCenter(x, -0.13, z, 0.18, 0.34, 0.31, '#373145');
    }
    const points = floral ? 4 : 5;
    for (let i = 0; i < points; i++) {
      const angle = i * Math.PI * 2 / points;
      b.boxCenter(Math.sin(angle) * 0.31, 0.31, Math.cos(angle) * 0.31,
        floral ? 0.36 : 0.21, 0.2, floral ? 0.36 : 0.21, floral ? '#ffe1ec' : '#ffe377');
    }
    b.boxCenter(0, 0.38, 0, 0.36, 0.23, 0.36, '#ffbc52');
  });
}

export function createProjectileGeometries(): ProjectileGeometries {
  return {
    ...createParadeEffects(),
    triceratops: createDinosaur(true),
    stegosaur: createDinosaur(false),
    flowerFloat: createFloat(true),
    starFloat: createFloat(false),
    flatbread: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.05, 0.18, 0.75, '#dc9241');
      b.boxCenter(0, 0, 0, 0.75, 0.19, 1.05, '#edaf54');
      for (const x of [-0.24, 0, 0.24]) b.boxCenter(x, 0.11, x, 0.14, 0.04, 0.21, '#985523');
    }),
    arrowGold: createArrowGeometry('#ffe26a'),
    arrowRose: createArrowGeometry('#ff7da8'),
    arrowSky: createArrowGeometry('#68dcff'),
    arrowAmethyst: createArrowGeometry('#d87eff'),
    cannonRound: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.2, 0.18, 1.05, '#76e8ff', 1.0);
      b.boxCenter(0, 0.04, -0.1, 0.11, 0.12, 0.72, '#ffffff', 1.0);
    }),
    guidedMissile: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.3, 0.3, 1.25, '#eef2fa', 0.18);
      b.boxCenter(0, 0, -0.76, 0.24, 0.24, 0.34, '#ff5964', 0.55);
      b.boxCenter(0, 0, -0.2, 0.34, 0.34, 0.2, '#6f7ef2', 0.3);
      b.boxCenter(0, 0, 0.5, 0.72, 0.08, 0.32, '#3a4678');
      b.boxCenter(0, 0, 0.5, 0.08, 0.72, 0.32, '#3a4678');
      b.boxCenter(0, 0, 0.86, 0.22, 0.22, 0.42, '#ff9d3b', 1.0);
    }),
    geminiJet: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.2, 0, 1.15, 0.55, 3.6, '#eef2fa', 0.08);
      b.boxCenter(0, 0.22, -2.25, 0.62, 0.36, 1.1, '#dce4f5');
      b.boxCenter(0, 0.54, -0.75, 0.68, 0.36, 1.25, '#e8c468', 0.55);
      b.boxCenter(-1.55, 0.14, 0.35, 2.2, 0.18, 1.55, '#252d5e');
      b.boxCenter(1.55, 0.14, 0.35, 2.2, 0.18, 1.55, '#252d5e');
      b.boxCenter(-2.7, 0.14, 0.72, 0.75, 0.16, 1.15, '#9d78ea', 0.35);
      b.boxCenter(2.7, 0.14, 0.72, 0.75, 0.16, 1.15, '#9d78ea', 0.35);
      b.boxCenter(-0.82, 0.18, -1.25, 0.75, 0.12, 0.55, '#8ad8ff', 0.35);
      b.boxCenter(0.82, 0.18, -1.25, 0.75, 0.12, 0.55, '#8ad8ff', 0.35);
      b.boxCenter(-0.68, 0.68, 1.35, 0.18, 0.72, 0.95, '#343e78');
      b.boxCenter(0.68, 0.68, 1.35, 0.18, 0.72, 0.95, '#343e78');
      b.boxCenter(-0.36, 0.18, 2.02, 0.36, 0.32, 0.55, '#62e8ff', 1.0);
      b.boxCenter(0.36, 0.18, 2.02, 0.36, 0.32, 0.55, '#62e8ff', 1.0);
    }),
    onigiri: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0.16, 1.05, 0.62, 0.62, '#faf8f2', 0.12);
      b.boxCenter(0, 0, -0.24, 0.72, 0.56, 0.42, '#ffffff', 0.15);
      b.boxCenter(0, 0, -0.52, 0.38, 0.46, 0.28, '#ffffff', 0.15);
      b.boxCenter(0, 0, 0.24, 0.62, 0.68, 0.54, '#222629');
    }),
    riceShard: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.34, 0.24, 0.38, '#f5f7ff', 0.85);
    }),
    giantWhale: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.4, 0, 4.4, 2.4, 6.2, '#2d4e94', 0.12);
      b.boxCenter(0, 0.9, -1.2, 3.6, 1.3, 4.0, '#3e68ba', 0.15);
      b.boxCenter(0, -0.4, -0.4, 3.8, 0.9, 5.2, '#e4eef8', 0.1);
      b.boxCenter(0, 0.2, -3.7, 3.4, 1.8, 1.8, '#2d4e94', 0.12);
      b.boxCenter(-1.85, 0.6, -3.1, 0.35, 0.35, 0.35, '#92ebff', 1.0);
      b.boxCenter(1.85, 0.6, -3.1, 0.35, 0.35, 0.35, '#92ebff', 1.0);
      b.boxCenter(-3.4, -0.1, -0.6, 2.8, 0.4, 2.0, '#3860b0', 0.15);
      b.boxCenter(3.4, -0.1, -0.6, 2.8, 0.4, 2.0, '#3860b0', 0.15);
      b.boxCenter(0, 0.3, 4.1, 2.1, 1.3, 2.4, '#294685');
      b.boxCenter(-2.2, 0.35, 5.7, 3.8, 0.45, 1.8, '#4674cc', 0.2);
      b.boxCenter(2.2, 0.35, 5.7, 3.8, 0.45, 1.8, '#4674cc', 0.2);
      b.boxCenter(0, 1.9, -2.1, 0.7, 1.1, 0.7, '#9beeff', 0.95);
    }),
    enemyShot: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.46, 0.46, 0.46, '#ff6842', 0.95);
    }),
    boneArrow: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.14, 0.14, 0.95, '#d8d4c8', 0.35);
      b.boxCenter(0, 0, 0.52, 0.3, 0.16, 0.28, '#ffffff', 0.95);
    }),
    enemyOrb: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.54, 0.54, 0.54, '#e25eff', 0.95);
    }),
    shulkerOrb: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.5, 0.5, 0.5, '#f2e8ff', 0.95);
      b.boxCenter(0, 0, 0, 0.62, 0.22, 0.62, '#c87eff', 0.85);
    }),
    claudeShot: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.48, 0.48, 0.48, '#f08748', 0.98);
    }),
    claudeCreamShot: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.44, 0.44, 0.44, '#fff2d9', 0.98);
    }),
    pickupTotem: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.48, 0, 0.72, 0.58, 0.42, '#ffffff', 0.65);
      b.boxCenter(-0.18, 0.52, 0.22, 0.16, 0.16, 0.08, '#38e878', 1.0);
      b.boxCenter(0.18, 0.52, 0.22, 0.16, 0.16, 0.08, '#38e878', 1.0);
      b.boxCenter(0, -0.05, 0, 0.66, 0.68, 0.36, '#f4efe0', 0.6);
      b.boxCenter(-0.62, 0.08, 0, 0.58, 0.34, 0.26, '#ffffff', 0.7);
      b.boxCenter(0.62, 0.08, 0, 0.58, 0.34, 0.26, '#ffffff', 0.7);
      b.boxCenter(0, -0.52, 0, 0.44, 0.32, 0.3, '#e8dfc4', 0.55);
    }),
    pickupSkill: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.15, 0.3, 0.3, '#fff6cc', 0.95);
      b.boxCenter(0, 0, 0, 0.3, 1.15, 0.3, '#fff6cc', 0.95);
      b.boxCenter(0, 0, 0, 0.3, 0.3, 1.15, '#fff6cc', 0.95);
      b.boxCenter(0, 0, 0, 0.62, 0.62, 0.62, '#a8ecff', 1.0);
    }),
    pickupApple: createVoxelGeometry((b) => {
      b.boxCenter(0, -0.04, 0, 0.92, 0.84, 0.92, '#f5c838', 0.65);
      b.boxCenter(0, 0.02, 0, 1.02, 0.58, 0.76, '#ffe066', 0.72);
      b.boxCenter(0, 0.54, 0, 0.18, 0.36, 0.18, '#6e4726');
      b.boxCenter(0.26, 0.52, 0, 0.36, 0.18, 0.22, '#62c44b', 0.35);
    }),
    cube: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1, 1, 1, '#ffffff', 0);
    }),
    laserBeam: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, -0.5, 1, 0.35, 1, '#ffffff', 1.0);
    }),
    energyOrbCore: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.15, 1.15, 1.15, '#ffffff', 1.0);
      b.boxCenter(0, 0, 0, 1.7, 0.9, 0.9, '#e4d4ff', 0.95);
      b.boxCenter(0, 0, 0, 0.9, 1.7, 0.9, '#e4d4ff', 0.95);
      b.boxCenter(0, 0, 0, 0.9, 0.9, 1.7, '#e4d4ff', 0.95);
    }),
    energyOrbShell: createVoxelGeometry((b) => {
      // 4 equatorial frame bars
      b.boxCenter(0, 0, -1.06, 2.24, 0.2, 0.2, '#a87eff', 0.88);
      b.boxCenter(0, 0, 1.06, 2.24, 0.2, 0.2, '#a87eff', 0.88);
      b.boxCenter(-1.06, 0, 0, 0.2, 0.2, 1.92, '#d0b2ff', 0.88);
      b.boxCenter(1.06, 0, 0, 0.2, 0.2, 1.92, '#d0b2ff', 0.88);
      // 4 meridian frame bars
      b.boxCenter(0, 1.06, 0, 2.24, 0.2, 0.2, '#d0b2ff', 0.88);
      b.boxCenter(0, -1.06, 0, 2.24, 0.2, 0.2, '#d0b2ff', 0.88);
      b.boxCenter(-1.06, 0, 0, 0.2, 1.92, 0.2, '#a87eff', 0.88);
      b.boxCenter(1.06, 0, 0, 0.2, 1.92, 0.2, '#a87eff', 0.88);
    }),
  };
}

export function disposeGeometries<T extends Record<keyof T, THREE.BufferGeometry | null>>(
  map: T,
): void {
  for (const key of Object.keys(map) as Array<keyof T>) {
    map[key]?.dispose();
  }
}
