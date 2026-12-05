import { createVoxelGeometry } from '@shared/voxel/meshBuilder';

function catapultBase(base: string, rail: string) {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, -2.2, 0, 3, 0.7, 2.8, base);
    b.boxCenter(0, -1.55, 0, 2.1, 0.66, 2.1, rail);
    for (let side = -1; side <= 1; side += 2) {
      b.boxCenter(side * 1.05, -0.96, -0.23, 0.35, 1.35, 1.9, base);
      b.boxCenter(side * 1.37, -2.12, 0.86, 0.48, 0.82, 0.82, rail);
      b.boxCenter(side * 1.37, -2.12, -0.86, 0.48, 0.82, 0.82, rail);
    }
  });
}

function catapultArm(rail: string, payload: string) {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, -0.55, 0, 1.1, 0.36, 1.1, rail);
    b.boxCenter(0, -0.32, 0.17, 0.44, 0.45, 2, rail);
    b.boxCenter(0, 0.2, 0.92, 0.85, 0.75, 0.85, payload, 0.7);
  });
}

export function createRotationMobGeometries() {
  return {
    illager_glider: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.95, 0.66, 2.4, '#78533d');
      b.boxCenter(0, 0.38, 0.45, 0.62, 0.64, 0.72, '#c2a496');
      b.boxCenter(0, 0.34, 0.88, 0.27, 0.22, 0.36, '#a17e70');
      for (let side = -1; side <= 1; side += 2) {
        b.boxCenter(side * 1.12, 0.05, -0.12, 1.56, 0.12, 1.55, '#baa176');
        b.boxCenter(side * 1.95, 0.11, -0.42, 0.7, 0.12, 0.92, '#8b7352');
        b.boxCenter(side * 0.54, 0, 0.75, 0.28, 0.24, 0.65, '#54505b');
      }
    }),
    vex: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.13, 0.05, 0.65, 0.65, 0.95, '#7d9fc7');
      b.boxCenter(0, 0.51, 0.38, 0.57, 0.48, 0.49, '#cee8f0');
      for (let side = -1; side <= 1; side += 2) {
        b.boxCenter(side * 0.58, 0.32, -0.18, 0.73, 0.12, 0.57, '#a9d9ee', 0.7);
      }
      b.boxCenter(0.49, 0.08, 0.65, 0.13, 0.13, 1.07, '#edf7ff', 0.8);
    }),
    illager_tower: createVoxelGeometry((b) => {
      b.boxCenter(0, -2.6, 0, 2.85, 0.7, 2.85, '#68594e');
      b.boxCenter(0, -1.55, 0, 1.62, 1.6, 1.62, '#86684a');
      b.boxCenter(0, -0.58, 0, 2.32, 0.45, 2.32, '#9f8371');
      b.boxCenter(0, -0.48, -0.87, 0.85, 0.75, 0.13, '#a13c49');
    }),
    illagerTowerCrossbow: createVoxelGeometry((b) => {
      b.boxCenter(0, -0.07, 0, 0.4, 0.62, 1.7, '#534750');
      b.boxCenter(0, 0.10, 0.55, 1.95, 0.18, 0.23, '#c7a06d');
    }),
    tnt_catapult: catapultBase('#725044', '#a68158'),
    tntCatapultArm: catapultArm('#a68158', '#f36c52'),
    wither_catapult: catapultBase('#353143', '#635771'),
    witherCatapultArm: catapultArm('#635771', '#9671b2'),
    creeper_launcher: catapultBase('#485843', '#78865f'),
    creeperLauncherArm: catapultArm('#78865f', '#69cb4f'),
    tnt: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.3, 1.15, 1.3, '#af3c38');
      b.boxCenter(0, 0.03, 0, 1.34, 0.36, 1.34, '#f5deb0');
      b.boxCenter(0, 0.65, 0, 0.14, 0.44, 0.19, '#ffd582', 0.9);
      b.boxCenter(0, 0.9, 0, 0.22, 0.23, 0.23, '#ff9547', 1);
    }),
    phantomRider: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.7, 0.06, 0.52, 0.68, 0.36, '#9f9caa');
      b.boxCenter(0, 1.2, 0.16, 0.61, 0.52, 0.57, '#eee1c9');
      b.boxCenter(0, 1.23, 0.47, 0.45, 0.12, 0.06, '#504866');
      b.boxCenter(0.46, 0.69, 0.25, 0.17, 0.2, 0.92, '#bd8754');
    }),
    blastling: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.48, 0, 0.61, 1.76, 0.72, '#332443');
      b.boxCenter(0, 1.28, 0.24, 0.84, 0.67, 0.83, '#4c345e');
      b.boxCenter(0, 1.33, 0.67, 0.58, 0.14, 0.08, '#f66bce', 1);
      for (let side = -1; side <= 1; side += 2) {
        b.boxCenter(side * 0.63, 0.25, 0.2, 0.32, 1.04, 0.43, '#654279');
        b.boxCenter(side * 0.63, 0.16, 0.5, 0.28, 0.27, 0.42, '#f55cb8', 0.95);
      }
    }),
    end_skiff: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 2.9, 0.9, 2.8, '#79599f');
      b.boxCenter(0, 0.15, -0.46, 2.2, 0.92, 2.8, '#be8ebd');
      b.boxCenter(0, 0.36, 1.66, 0.88, 0.55, 1.35, '#4b305b');
      b.boxCenter(0, 0.52, 2.29, 0.74, 0.14, 0.14, '#ff8cd9', 0.9);
      for (let side = -1; side <= 1; side += 2) {
        b.boxCenter(side * 1.43, 0.2, 0.08, 0.64, 0.48, 1.6, '#5b457b');
        b.boxCenter(side * 1.53, 0.19, 0.95, 0.34, 0.2, 0.53, '#f7a7ff', 0.9);
      }
    }),
    prism_weaver: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.96, 0.96, 0.96, '#ffc263', 0.75);
      for (let side = -1; side <= 1; side += 2) {
        b.boxCenter(side * 0.82, 0, 0, 0.35, 0.35, 1.19, '#fff1d2', 0.92);
        b.boxCenter(0, side * 0.67, 0, 0.45, 0.35, 0.45, '#ea8645', 0.7);
      }
    }),
    rift_glider: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 0.46, 0.37, 2.2, '#ffe2ab', 0.7);
      for (let side = -1; side <= 1; side += 2) {
        for (let step = 1; step <= 3; step++) {
          b.boxCenter(side * step * 0.45, 0, -step * 0.31, 0.48, 0.22, 1.0, step % 2 ? '#c47344' : '#ffc978', 0.65);
        }
      }
    }),
    amber_obelisk: createVoxelGeometry((b) => {
      b.boxCenter(0, -2.65, 0, 3.6, 0.58, 3.1, '#524061');
      b.boxCenter(-0.3, -3.22, 0, 2.4, 0.65, 2.3, '#302637');
      b.boxCenter(0, -1.65, 0, 1.0, 1.45, 1.0, '#775146');
    }),
    amberObeliskCrystal: createVoxelGeometry((b) => {
      b.boxCenter(0, -0.57, 0, 0.72, 1.35, 0.72, '#eba94f', 0.74);
      b.boxCenter(0, 0.28, 0, 0.43, 0.55, 0.43, '#fff0b7', 1);
      b.boxCenter(0, -0.32, 0, 1.25, 0.17, 1.25, '#ffd289', 0.92);
    }),
    boss_flagship: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 4.9, 0.92, 4.65, '#665962');
      b.boxCenter(0, 0, 2.29, 2.35, 0.65, 1.24, '#987d78');
      b.boxCenter(0, -0.55, -0.29, 3.48, 0.73, 3.65, '#493a42');
      b.boxCenter(0, 1.26, -0.78, 2.92, 0.51, 2.2, '#8d705c');
      b.boxCenter(0, 2.39, -1.23, 0.45, 2.56, 0.42, '#7f6455');
      b.boxCenter(0, 2.68, -1.13, 2.34, 1.27, 0.23, '#a58479');
      b.boxCenter(0, 2.68, -0.95, 0.76, 0.48, 0.15, '#685258');
      for (let side = -1; side <= 1; side += 2) {
        b.boxCenter(side * 2.37, 0.36, 0.58, 0.74, 0.57, 2.64, '#99796c');
        b.boxCenter(side * 2.23, 0.61, 1.65, 0.44, 0.42, 1.25, '#b1a49f');
      }
    }),
    boss_wither: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.11, -0.28, 0.69, 0.69, 3.1, '#3c3a4e');
      b.boxCenter(0, 0.62, 0.58, 4.7, 0.35, 0.51, '#575468');
      for (let rib = 0; rib < 3; rib++) {
        b.boxCenter(0, 0.08, -0.25 - rib * 0.55, 1.37 - rib * 0.19, 0.21, 0.18, '#766c84');
      }
    }),
    witherHead: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.24, 0.96, 1.17, '#393646');
      b.boxCenter(0, -0.39, 0.51, 0.74, 0.24, 0.28, '#524960');
      b.boxCenter(-0.24, 0.12, 0.61, 0.23, 0.16, 0.09, '#91c8ff', 1);
      b.boxCenter(0.24, 0.12, 0.61, 0.23, 0.16, 0.09, '#91c8ff', 1);
    }),
    boss_lich: createVoxelGeometry((b) => {
      b.boxCenter(0, 0.58, 0, 1.17, 1.45, 0.8, '#664887');
      b.boxCenter(0, -0.04, -0.16, 1.52, 0.38, 1.43, '#a57cac');
      b.boxCenter(0, 1.62, 0.25, 0.83, 0.71, 0.84, '#eee0bd');
      b.boxCenter(0, 1.67, 0.69, 0.66, 0.16, 0.06, '#4f3359');
      b.boxCenter(0, 2.08, 0.24, 1.01, 0.22, 0.91, '#e4ad51', 0.75);
      for (let side = -1; side <= 1; side += 2) {
        b.boxCenter(side * 0.36, 2.25, 0.5, 0.19, 0.23, 0.15, '#ffdb88', 0.85);
      }
      b.boxCenter(0.92, 0.98, 0.19, 0.19, 1.98, 0.19, '#bb8b63');
      b.boxCenter(0.92, 2.03, 0.19, 0.41, 0.42, 0.41, '#f9ba76', 0.95);
    }),
  };
}
