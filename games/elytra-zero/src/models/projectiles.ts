import type * as THREE from 'three';
import { createParadeEffects } from './paradeEffects';
import { createVoxelGeometry } from '@shared/voxel/meshBuilder';

export interface ProjectileGeometries extends ReturnType<typeof createParadeEffects> {
  arrowGold: THREE.BufferGeometry;
  arrowRose: THREE.BufferGeometry;
  arrowSky: THREE.BufferGeometry;
  arrowAmethyst: THREE.BufferGeometry;
  cannonRound: THREE.BufferGeometry;
  guidedMissile: THREE.BufferGeometry;
  geminiJet: THREE.BufferGeometry;
  onigiri: THREE.BufferGeometry;
  riceShard: THREE.BufferGeometry;
  giantWhale: THREE.BufferGeometry;
  enemyShot: THREE.BufferGeometry;
  boneArrow: THREE.BufferGeometry;
  enemyOrb: THREE.BufferGeometry;
  shulkerOrb: THREE.BufferGeometry;
  claudeShot: THREE.BufferGeometry;
  claudeCreamShot: THREE.BufferGeometry;
  fireball: THREE.BufferGeometry;
  counterOrb: THREE.BufferGeometry;
  witherSkull: THREE.BufferGeometry;
  witherBlue: THREE.BufferGeometry;
  plasmaShot: THREE.BufferGeometry;
  creeperShot: THREE.BufferGeometry;
  reflectedFireball: THREE.BufferGeometry;
  reflectedCounter: THREE.BufferGeometry;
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

function createOrb(size: number, core: string, edge: string, spark: string): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, size, size, size, core, 0.85);
    b.boxCenter(0, 0, 0, size * 1.38, size * 0.55, size * 0.55, edge, 0.9);
    b.boxCenter(0, 0, 0, size * 0.56, size * 0.57, size * 1.42, edge, 0.87);
    b.boxCenter(0, size * 0.52, 0, size * 0.49, size * 0.16, size * 0.49, spark, 1);
  });
}

export function createProjectileGeometries(): ProjectileGeometries {
  return {
    ...createParadeEffects(),
    fireball: createOrb(1.25, '#f35834', '#ff8b39', '#ffe282'),
    counterOrb: createOrb(0.89, '#d384ff', '#ffdc75', '#ffffff'),
    witherBlue: createOrb(0.55, '#618cc7', '#96ddff', '#edfaff'),
    witherSkull: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.08, 0, 0.73, 0.67, 0.74, '#453651', 0.45);
      b.boxCenter(0, -0.28, 0.09, 0.48, 0.21, 0.43, '#795880', 0.55);
      b.boxCenter(0, 0.45, 0.03, 0.58, 0.15, 0.24, '#d3a4fc', 0.85);
    }),
    plasmaShot: createOrb(0.36, '#e848a8', '#ff82d0', '#ffd5ff'),
    creeperShot: createOrb(0.39, '#4aaa47', '#93f45f', '#d6ffb4'),
    reflectedFireball: createOrb(1.13, '#fff27e', '#76f3dd', '#ffffff'),
    reflectedCounter: createOrb(0.95, '#fff4bf', '#78ffe1', '#ffffff'),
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
