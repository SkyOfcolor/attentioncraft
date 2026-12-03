import type * as THREE from 'three';
import { createVoxelGeometry } from '@shared/voxel/meshBuilder';

export interface MobGeometries {
  phantomBody: THREE.BufferGeometry;
  phantomWingL: THREE.BufferGeometry;
  phantomWingR: THREE.BufferGeometry;
  creeper: THREE.BufferGeometry;
  blazeCore: THREE.BufferGeometry;
  blazeRods: THREE.BufferGeometry;
  ghast: THREE.BufferGeometry;
  shulker: THREE.BufferGeometry;
  skeletonTowerBase: THREE.BufferGeometry;
  skeletonTowerTop: THREE.BufferGeometry;
  netherTurretBase: THREE.BufferGeometry;
  netherTurretTop: THREE.BufferGeometry;
  endCrystalTowerBase: THREE.BufferGeometry;
  endCrystalTowerTop: THREE.BufferGeometry;
  bossBody: THREE.BufferGeometry;
  bossWingL: THREE.BufferGeometry;
  bossWingR: THREE.BufferGeometry;
  claudeBody: THREE.BufferGeometry;
  claudeHalo: THREE.BufferGeometry;
}

export function createMobGeometries(): MobGeometries {
  return {
    phantomBody: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.72, 0.38, 1.25, '#3b4e8c');
      b.boxCenter(0, 0.02, 0.85, 0.46, 0.26, 0.55, '#2b396b');
      b.boxCenter(-0.22, 0.14, 0.55, 0.18, 0.14, 0.18, '#66ff99', 1.0);
      b.boxCenter(0.22, 0.14, 0.55, 0.18, 0.14, 0.18, '#66ff99', 1.0);
      b.boxCenter(0, 0.0, -0.95, 0.3, 0.22, 0.8, '#2b396b');
    }),
    phantomWingL: createVoxelGeometry((b) => {
      b.boxCenter(-0.75, 0, -0.05, 1.4, 0.16, 0.95, '#4c64ad');
      b.boxCenter(-1.55, -0.04, -0.15, 0.65, 0.14, 0.7, '#344782');
    }),
    phantomWingR: createVoxelGeometry((b) => {
      b.boxCenter(0.75, 0, -0.05, 1.4, 0.16, 0.95, '#4c64ad');
      b.boxCenter(1.55, -0.04, -0.15, 0.65, 0.14, 0.7, '#344782');
    }),
    creeper: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.35, 1.35, 1.35, '#59a848');
      b.boxCenter(0, 0.7, 0, 1.1, 0.15, 1.1, '#71c45e');
      b.boxCenter(-0.3, 0.78, 0.15, 0.32, 0.12, 0.32, '#1b2419');
      b.boxCenter(0.3, 0.78, 0.15, 0.32, 0.12, 0.32, '#1b2419');
      b.boxCenter(0, 0.78, 0.44, 0.34, 0.12, 0.26, '#1b2419');
      b.boxCenter(-0.24, 0.78, 0.56, 0.2, 0.12, 0.24, '#1b2419');
      b.boxCenter(0.24, 0.78, 0.56, 0.2, 0.12, 0.24, '#1b2419');
      b.boxCenter(-0.78, -0.15, -0.2, 0.32, 0.45, 0.7, '#3e7832');
      b.boxCenter(0.78, -0.15, -0.2, 0.32, 0.45, 0.7, '#3e7832');
    }),
    blazeCore: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.2, 0, 1.05, 1.05, 1.05, '#f2b830', 0.35);
      b.boxCenter(-0.26, 0.42, 0.54, 0.22, 0.18, 0.12, '#fff5a8', 1.0);
      b.boxCenter(0.26, 0.42, 0.54, 0.22, 0.18, 0.12, '#fff5a8', 1.0);
    }),
    blazeRods: createVoxelGeometry((b) => {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        b.boxCenter(
          Math.cos(a) * 1.15,
          0,
          Math.sin(a) * 1.15,
          0.26,
          1.2,
          0.26,
          '#ff9824',
          0.7,
        );
      }
    }),
    ghast: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.3, 0, 2.6, 2.3, 2.5, '#eceff2');
      b.boxCenter(0, 1.48, 0, 2.2, 0.14, 2.1, '#ffffff');
      b.boxCenter(-0.65, 0.55, 1.28, 0.48, 0.24, 0.12, '#3a3b42');
      b.boxCenter(0.65, 0.55, 1.28, 0.48, 0.24, 0.12, '#3a3b42');
      b.boxCenter(0, 0.05, 1.28, 0.52, 0.42, 0.14, '#c73a3a', 0.65);
      for (let i = -2; i <= 2; i++) {
        b.boxCenter(
          i * 0.48,
          -0.55,
          -1.3 - Math.abs(i % 2) * 0.3,
          0.3,
          0.3,
          1.35,
          '#d5dade',
        );
      }
    }),
    bossBody: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.2, 0, 2.4, 1.5, 4.2, '#1d1926');
      for (let i = -1; i <= 1; i++) {
        b.boxCenter(0, 1.1, i * 1.1, 0.45, 0.5, 0.65, '#4b435c');
      }
      b.boxCenter(0, 0.35, 2.8, 1.7, 1.25, 1.9, '#231e2e');
      b.boxCenter(0, 0.2, 4.1, 1.15, 0.85, 1.0, '#181420');
      b.boxCenter(-0.52, 0.72, 3.65, 0.36, 0.22, 0.22, '#e855ff', 1.0);
      b.boxCenter(0.52, 0.72, 3.65, 0.36, 0.22, 0.22, '#e855ff', 1.0);
      b.boxCenter(0, 0.15, -2.7, 1.2, 0.9, 1.6, '#231e2e');
      b.boxCenter(0, 0.1, -4.1, 0.75, 0.65, 1.4, '#2d263b');
      b.boxCenter(0, 1.3, 0.2, 0.9, 0.9, 0.9, '#d85eff', 0.9);
    }),
    bossWingL: createVoxelGeometry((b) => {
      b.boxCenter(-2.4, 0.2, 0.2, 4.6, 0.35, 2.2, '#292238');
      b.boxCenter(-5.2, 0.1, -0.2, 2.4, 0.28, 1.7, '#382e4d');
      b.boxCenter(-2.5, 0.4, 1.15, 4.8, 0.28, 0.4, '#564c6b');
    }),
    bossWingR: createVoxelGeometry((b) => {
      b.boxCenter(2.4, 0.2, 0.2, 4.6, 0.35, 2.2, '#292238');
      b.boxCenter(5.2, 0.1, -0.2, 2.4, 0.28, 1.7, '#382e4d');
      b.boxCenter(2.5, 0.4, 1.15, 4.8, 0.28, 0.4, '#564c6b');
    }),
    claudeBody: createVoxelGeometry((b) => {
      const s = 0.135;
      const c = (
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        hex: string,
        emit = 0,
      ): void => {
        b.boxCenter(x * s, (y - 16) * s, z * s, w * s, h * s, d * s, hex, emit);
      };

      const skin = '#f7e4db';
      const hair = '#db6b34';
      const hairHi = '#ee854a';
      const hairLo = '#bd5222';
      const cream = '#f5efe4';
      const creamShade = '#e5dccb';
      const black = '#232026';
      const terra = '#de6d35';
      const gold = '#e0b768';

      for (const side of [-1, 1]) {
        const lx = side * 1.9;
        c(lx, 5.2, 0, 3.0, 9.5, 3.0, '#f3ebe1');
        c(lx, 1.3, 0.25, 3.3, 2.8, 3.8, creamShade);
        c(lx, 0.3, 0.25, 3.4, 0.7, 3.9, '#8c6e58');
        c(lx, 2.0, 2.05, 0.9, 1.8, 0.25, '#8c6e58');
      }

      c(0, 3.2, 0, 12.6, 1.6, 7.6, '#ffffff');
      c(0, 7.8, 0, 11.4, 8.8, 6.8, cream);
      for (let i = -3; i <= 3; i++) {
        c(i * 1.45, 7.6, 3.45, 0.35, 8.2, 0.25, creamShade);
      }
      c(0, 4.3, 3.48, 11.2, 0.55, 0.25, terra, 0.15);
      c(0, 5.0, 3.48, 10.6, 0.28, 0.22, gold, 0.25);

      for (const side of [-1, 1]) {
        c(side * 5.2, 7.6, -0.1, 3.4, 8.8, 6.9, black);
        c(side * 4.9, 4.4, 3.42, 2.6, 0.45, 0.25, gold, 0.3);
        c(side * 3.1, 8.4, 3.58, 1.9, 7.8, 0.42, terra);
        c(side * 3.1, 8.4, 3.82, 0.35, 7.4, 0.2, gold, 0.25);
        c(side * 4.3, 9.6, 3.85, 1.8, 1.2, 0.55, black);
        c(side * 4.3, 10.1, 4.12, 1.25, 1.25, 0.35, terra, 0.35);
        c(side * 4.3, 10.1, 4.3, 0.55, 0.55, 0.22, gold, 0.5);
        c(side * 4.3, 7.8, 3.92, 0.45, 2.4, 0.25, gold, 0.35);
      }
      c(0, 8.0, -3.65, 5.2, 8.6, 0.6, black);
      c(0, 8.4, -3.95, 2.8, 7.8, 0.45, terra);

      c(0, 14.2, 0, 7.8, 4.2, 4.4, black);
      for (const side of [-1, 1]) {
        c(side * 1.15, 13.4, 2.32, 0.45, 0.45, 0.22, gold, 0.45);
        c(side * 1.15, 14.9, 2.32, 0.45, 0.45, 0.22, gold, 0.45);
      }
      c(0, 12.6, 2.3, 7.9, 0.32, 0.28, gold, 0.4);

      c(0, 19.2, 0, 8.2, 6.2, 4.5, cream);
      c(0, 20.6, 0, 10.6, 3.8, 5.2, '#faf5ec');
      c(-4.6, 20.4, 2.65, 1.2, 1.2, 0.2, terra, 0.3);
      c(4.6, 20.4, 2.65, 1.2, 1.2, 0.2, terra, 0.3);
      c(0, 22.8, 0, 3.4, 2.2, 3.6, cream);
      c(0, 22.4, 2.35, 1.5, 1.5, 0.45, terra, 0.45);
      c(0, 22.4, 2.6, 0.65, 0.65, 0.24, gold, 0.6);
      c(0, 20.5, 2.42, 1.8, 2.4, 0.38, black);

      for (const side of [-1, 1]) {
        c(side * 6.4, 19.6, 0.3, 3.4, 3.8, 3.6, cream);
        c(side * 8.6, 17.8, 1.2, 3.2, 2.4, 2.6, '#f2eadc');
        c(side * 9.8, 17.5, 1.8, 1.4, 2.6, 2.8, '#ffffff');
        c(side * 10.9, 17.4, 2.4, 1.8, 1.8, 1.8, skin);
      }

      c(0, 24.4, 0, 2.8, 1.6, 2.8, skin);
      c(0, 28.8, 0, 8.0, 8.0, 8.0, skin);

      for (const side of [-1, 1]) {
        const ex = side * 2.05;
        c(ex, 28.9, 4.06, 2.1, 1.6, 0.16, '#fbf6f0');
        c(ex + side * -0.1, 28.9, 4.14, 1.4, 1.45, 0.16, '#d4692c', 0.25);
        c(ex + side * -0.1, 29.25, 4.18, 1.4, 0.55, 0.16, '#7a3312');
        c(ex + side * -0.1, 28.45, 4.18, 1.0, 0.42, 0.16, '#ffd096', 0.6);
        c(ex + side * -0.1, 28.9, 4.22, 0.6, 0.65, 0.16, '#2b1b16');
        c(ex - 0.38, 29.3, 4.26, 0.38, 0.38, 0.16, '#ffffff', 0.95);
        c(ex, 29.85, 4.18, 2.35, 0.42, 0.22, '#2d211e');
        c(ex, 30.65, 4.22, 1.9, 0.28, 0.22, hairLo);
        c(side * 2.95, 27.6, 4.06, 1.1, 0.45, 0.12, '#f0b6b2');
      }
      c(0, 26.85, 4.08, 1.1, 0.24, 0.14, '#a66b60');

      c(0, 32.1, -0.2, 8.7, 2.4, 8.7, hair);
      c(0, 33.4, -0.2, 7.2, 0.6, 7.4, hairHi);
      const bangs: readonly [number, number, number, number, string][] = [
        [-3.6, 29.5, 1.3, 4.8, hairHi],
        [-2.4, 30.8, 1.35, 3.6, hair],
        [-1.2, 31.3, 1.35, 3.1, hairHi],
        [0.0, 31.0, 1.4, 3.4, hair],
        [1.2, 31.3, 1.35, 3.1, hairHi],
        [2.4, 30.7, 1.35, 3.7, hair],
        [3.6, 29.4, 1.3, 4.9, hairHi],
      ];
      for (const [bx, by, bw, bh, bc] of bangs) {
        c(bx, by, 4.35, bw, bh, 0.85, bc);
      }
      for (const side of [-1, 1]) {
        c(side * 4.3, 28.4, 0.1, 1.0, 8.2, 7.8, hair);
        c(side * 4.5, 22.8, 2.2, 1.3, 9.6, 1.9, hairHi);
      }
      c(0, 22.0, -4.5, 9.4, 19.5, 1.8, hairLo);
      for (let i = -3; i <= 3; i++) {
        c(
          i * 1.35,
          19.0 - Math.abs(i % 2) * 1.4,
          -5.2,
          1.15,
          21.5,
          1.1,
          i % 2 ? hairHi : hair,
        );
      }

      c(4.2, 32.0, 1.6, 2.2, 2.2, 0.9, terra, 0.35);
      c(4.5, 32.0, 1.8, 1.2, 1.2, 0.7, gold, 0.55);
      c(4.6, 29.8, 1.3, 1.2, 2.6, 0.7, black);
      c(4.6, 27.9, 1.4, 0.9, 1.8, 0.6, cream);
    }),
    claudeHalo: createVoxelGeometry((b) => {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = 2.15;
        b.boxCenter(Math.cos(a) * r, Math.sin(a) * r, 0, 0.38, 0.38, 0.24, '#e88248', 0.95);
        b.boxCenter(
          Math.cos(a) * (r + 0.78),
          Math.sin(a) * (r + 0.78),
          0,
          0.22,
          0.22,
          0.18,
          '#ffd49e',
          1.0,
        );
      }
    }),
    shulker: createVoxelGeometry((b) => {
      b.boxCenter(0, -0.22, 0, 1.32, 0.62, 1.32, '#8b629c');
      b.boxCenter(0, 0.42, 0, 1.32, 0.56, 1.32, '#9f72b2');
      b.boxCenter(0, 0.08, 0, 0.74, 0.62, 0.74, '#f0e4b8', 0.25);
      b.boxCenter(-0.18, 0.12, 0.38, 0.16, 0.14, 0.08, '#2b2030');
      b.boxCenter(0.18, 0.12, 0.38, 0.16, 0.14, 0.08, '#2b2030');
    }),
    skeletonTowerBase: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 2.2, 3.2, 2.2, '#72787d');
      b.boxCenter(0, 1.75, 0, 2.6, 0.45, 2.6, '#5c6268');
      b.boxCenter(-1.05, 2.15, -1.05, 0.5, 0.5, 0.5, '#868d94');
      b.boxCenter(1.05, 2.15, -1.05, 0.5, 0.5, 0.5, '#868d94');
      b.boxCenter(-1.05, 2.15, 1.05, 0.5, 0.5, 0.5, '#868d94');
      b.boxCenter(1.05, 2.15, 1.05, 0.5, 0.5, 0.5, '#868d94');
    }),
    skeletonTowerTop: createVoxelGeometry((b) => {
      b.boxCenter(0, 2.6, 0, 0.75, 1.0, 0.55, '#d8d8d4');
      b.boxCenter(0, 3.45, 0, 0.82, 0.82, 0.82, '#ecece6');
      b.boxCenter(-0.2, 3.5, 0.42, 0.18, 0.16, 0.08, '#222222');
      b.boxCenter(0.2, 3.5, 0.42, 0.18, 0.16, 0.08, '#222222');
      b.boxCenter(0.58, 2.95, 0.42, 0.2, 0.95, 0.2, '#7a5230');
    }),
    netherTurretBase: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 2.3, 3.2, 2.3, '#3c1e24');
      b.boxCenter(0, 1.75, 0, 2.7, 0.48, 2.7, '#2b1419');
    }),
    netherTurretTop: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.35, 1.35, 1.35, '#2b242c');
      b.boxCenter(0, 0, 0, 0.82, 0.82, 0.82, '#ff7d24', 0.95);
    }),
    endCrystalTowerBase: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 2.1, 3.6, 2.1, '#1c1528');
      b.boxCenter(0, 1.9, 0, 2.4, 0.4, 2.4, '#362b4a');
    }),
    endCrystalTowerTop: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.15, 1.15, 1.15, '#e855ff', 0.95);
      b.boxCenter(0, 0, 0, 1.45, 0.32, 1.45, '#ffffff', 0.85);
    }),
  };
}
