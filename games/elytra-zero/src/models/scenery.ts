import type * as THREE from 'three';
import { createVoxelGeometry, type VoxelMeshBuilder } from '@shared/voxel/meshBuilder';

export interface SceneryGeometries {
  cloud: THREE.BufferGeometry;
  oceanSurface: THREE.BufferGeometry;
  lavaSurface: THREE.BufferGeometry;
  groundOverworldA: THREE.BufferGeometry;
  groundOverworldB: THREE.BufferGeometry;
  groundNetherA: THREE.BufferGeometry;
  groundNetherB: THREE.BufferGeometry;
  islandA: THREE.BufferGeometry;
  islandB: THREE.BufferGeometry;
  groundEndA: THREE.BufferGeometry;
  groundEndB: THREE.BufferGeometry;
  portalNetherFrame: THREE.BufferGeometry;
  portalNetherCore: THREE.BufferGeometry;
  portalNightFrame: THREE.BufferGeometry;
  portalNightCore: THREE.BufferGeometry;
  portalRiftFrame: THREE.BufferGeometry;
  portalRiftCore: THREE.BufferGeometry;
  portalDawnFrame: THREE.BufferGeometry;
  portalDawnCore: THREE.BufferGeometry;
  portalEndFrame: THREE.BufferGeometry;
  portalEndCore: THREE.BufferGeometry;
}

const SURFACE_WIDTH = 84;
const SURFACE_DEPTH = 32;

function addTiledPatchZ(
  b: VoxelMeshBuilder,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  hex: string,
  emissive = 0,
): void {
  const half = SURFACE_DEPTH * 0.5;
  const wrappedCenter = ((((cz + half) % SURFACE_DEPTH) + SURFACE_DEPTH) % SURFACE_DEPTH) - half;
  const z0 = wrappedCenter - d * 0.5;
  const z1 = wrappedCenter + d * 0.5;

  if (z0 < -half) {
    const leftPart = -half - z0;
    const rightPart = d - leftPart;
    b.boxCenter(cx, cy, -half + rightPart * 0.5, w, h, rightPart, hex, emissive);
    b.boxCenter(cx, cy, half - leftPart * 0.5, w, h, leftPart, hex, emissive);
  } else if (z1 > half) {
    const overflow = z1 - half;
    const inside = d - overflow;
    b.boxCenter(cx, cy, half - inside * 0.5, w, h, inside, hex, emissive);
    b.boxCenter(cx, cy, -half + overflow * 0.5, w, h, overflow, hex, emissive);
  } else {
    b.boxCenter(cx, cy, wrappedCenter, w, h, d, hex, emissive);
  }
}

function createOceanSurfaceGeometry(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, -0.35, 0, SURFACE_WIDTH, 0.7, SURFACE_DEPTH, '#1a5c8a', 0.04);

    for (let xi = -36; xi <= 36; xi += 12) {
      const zOff = ((xi * 7) % 16) + 4;
      addTiledPatchZ(b, xi, 0.02, zOff, 10.5, 0.04, 14, '#1f6b9e', 0.06);
      addTiledPatchZ(b, xi + 5, 0.02, zOff - 16, 8.5, 0.04, 11, '#1f6b9e', 0.06);
    }

    const waveCols = [-35, -26, -18, -9, -1, 7, 15, 24, 33];
    for (let i = 0; i < waveCols.length; i++) {
      const wx = waveCols[i];
      const wz1 = -12 + ((i * 9) % 24);
      const wz2 = wz1 + 14;
      addTiledPatchZ(b, wx, 0.05, wz1, 7.6, 0.04, 4.4, '#2980b9', 0.09);
      addTiledPatchZ(b, wx + 1.8, 0.075, wz1 + 0.6, 5.4, 0.03, 2.4, '#3598c9', 0.13);
      addTiledPatchZ(b, wx + 2.2, 0.095, wz1 + 0.9, 3.4, 0.03, 1.1, '#56b4d9', 0.18);
      addTiledPatchZ(b, wx + 2.4, 0.115, wz1 + 1.0, 2.1, 0.03, 0.45, '#b8e8f8', 0.22);

      addTiledPatchZ(b, wx - 2.2, 0.05, wz2, 6.8, 0.04, 3.8, '#2980b9', 0.09);
      addTiledPatchZ(b, wx - 1.5, 0.075, wz2 - 0.5, 4.6, 0.03, 2.0, '#3598c9', 0.14);
      addTiledPatchZ(b, wx - 1.0, 0.095, wz2 - 0.8, 2.8, 0.03, 0.95, '#56b4d9', 0.18);
      addTiledPatchZ(b, wx - 0.8, 0.115, wz2 - 0.9, 1.6, 0.03, 0.4, '#b8e8f8', 0.22);
    }

    const foamSpots: ReadonlyArray<readonly [number, number, number]> = [
      [-31, -6, 1.8],
      [-21, 11, 1.5],
      [-13, -15, 2.0],
      [-5, 3, 1.4],
      [3, -10, 1.7],
      [11, 15, 1.9],
      [20, -2, 1.5],
      [29, 8, 1.8],
      [37, -13, 1.6],
    ];
    for (let i = 0; i < foamSpots.length; i++) {
      const [fx, fz, fw] = foamSpots[i];
      addTiledPatchZ(b, fx, 0.115, fz, fw, 0.03, 0.48, '#b8e8f8', 0.22);
    }
  });
}

function createLavaSurfaceGeometry(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, -0.35, 0, SURFACE_WIDTH, 0.7, SURFACE_DEPTH, '#d94414', 0.62);

    const riverCols = [-34, -22, -11, 0, 11, 22, 34];
    for (let i = 0; i < riverCols.length; i++) {
      const rx = riverCols[i];
      const zShift = (i % 2 === 0 ? 1 : -1) * 6;
      addTiledPatchZ(b, rx, 0.03, zShift, 4.6, 0.04, 18, '#ff7a1c', 0.88);
      addTiledPatchZ(b, rx + 2.4, 0.03, zShift + 16, 4.2, 0.04, 16, '#ff7a1c', 0.88);
      addTiledPatchZ(b, rx + 0.4, 0.06, zShift - 2, 2.1, 0.03, 11, '#ffae34', 0.95);
      addTiledPatchZ(b, rx + 2.4, 0.06, zShift + 16, 1.8, 0.03, 9, '#ffae34', 0.95);
    }

    const crustBlocks: ReadonlyArray<readonly [number, number, number, number]> = [
      [-38, -8, 5.2, 7.4],
      [-28, 6, 5.6, 8.0],
      [-16, -12, 4.8, 7.2],
      [-17, 7, 5.2, 6.4],
      [-5, -4, 5.4, 8.2],
      [-6, 13, 4.6, 6.2],
      [6, -11, 5.0, 7.6],
      [5, 5, 5.4, 7.0],
      [17, -3, 5.2, 8.4],
      [16, 14, 4.6, 6.0],
      [28, -9, 5.4, 7.8],
      [29, 9, 4.8, 6.6],
      [38, 1, 5.0, 7.4],
    ];
    for (let i = 0; i < crustBlocks.length; i++) {
      const [cx, cz, cw, cd] = crustBlocks[i];
      addTiledPatchZ(b, cx, 0.055, cz, cw, 0.05, cd, '#6b1d14', 0.15);
      addTiledPatchZ(b, cx + 0.4, 0.09, cz - 0.5, cw * 0.55, 0.035, cd * 0.55, '#4a130e', 0.08);
    }

    for (let i = 0; i < 8; i++) {
      const hx = -30 + i * 8.5;
      const hz = -13 + ((i * 11) % 26);
      addTiledPatchZ(b, hx, 0.08, hz, 1.6, 0.03, 3.2, '#ffae34', 0.95);
    }
  });
}

function createPortalNetherFrame(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(-11, 0, 0, 2.0, 12.0, 2.4, '#1b1226');
    b.boxCenter(11, 0, 0, 2.0, 12.0, 2.4, '#1b1226');
    b.boxCenter(0, 6.75, 0, 24.0, 1.5, 2.4, '#1b1226');
    b.boxCenter(0, -6.75, 0, 24.0, 1.5, 2.4, '#1b1226');

    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        b.boxCenter(sx * 11.1, sy * 6.75, 0, 2.6, 2.1, 2.9, '#2d1e40');
        b.boxCenter(sx * 11.4, sy * 7.0, 0, 1.5, 1.3, 3.2, '#7b3fe4', 0.6);
      }
    }

    for (const py of [-4.2, -1.4, 1.4, 4.2]) {
      for (const sx of [-1, 1]) {
        b.boxCenter(sx * 11.2, py, 0, 2.35, 1.4, 2.7, '#2d1e40');
        b.boxCenter(sx * 10.6, py + 0.35, 0, 0.6, 0.55, 2.85, '#7b3fe4', 0.6);
        b.boxCenter(sx * 12.1, py - 0.3, 0, 0.55, 0.7, 1.9, '#120b1a');
      }
    }

    for (const px of [-7.5, -3.5, 0, 3.5, 7.5]) {
      b.boxCenter(px, 6.9, 0, 2.2, 1.75, 2.75, '#2d1e40');
      b.boxCenter(px, -6.9, 0, 2.2, 1.75, 2.75, '#2d1e40');
      if (px !== 0) {
        b.boxCenter(px, 6.45, 0, 0.9, 0.55, 2.9, '#7b3fe4', 0.6);
        b.boxCenter(px, -6.45, 0, 0.9, 0.55, 2.9, '#7b3fe4', 0.6);
      }
    }
    b.boxCenter(0, 7.9, 0, 5.2, 0.9, 2.6, '#2d1e40');
    b.boxCenter(0, 8.2, 0, 2.0, 0.7, 2.8, '#7b3fe4', 0.6);
  });
}

function createPortalNetherCore(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, 20.0, 12.0, 0.28, '#8c2eff', 0.95);

    for (let i = -3; i <= 3; i++) {
      const px = i * 2.6;
      const py = Math.sin(i * 1.1) * 1.8;
      b.boxCenter(px, py, 0.18, 3.0, 7.4, 0.24, '#b65cff', 0.95);
      b.boxCenter(px + 0.9, -py * 0.7, -0.18, 2.2, 5.2, 0.24, '#d896ff', 0.98);
    }
    b.boxCenter(-5.5, 2.2, 0.26, 4.8, 1.6, 0.2, '#d896ff', 0.98);
    b.boxCenter(5.5, -2.2, 0.26, 4.8, 1.6, 0.2, '#d896ff', 0.98);
    b.boxCenter(0, 0, -0.26, 7.2, 2.4, 0.2, '#d896ff', 0.98);
  });
}

function createPortalDawnFrame(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(-11, 0, 0, 2.0, 12.0, 2.4, '#e5b842', 0.6);
    b.boxCenter(11, 0, 0, 2.0, 12.0, 2.4, '#e5b842', 0.6);
    b.boxCenter(0, 6.75, 0, 24.0, 1.5, 2.4, '#e5b842', 0.6);
    b.boxCenter(0, -6.75, 0, 24.0, 1.5, 2.4, '#e5b842', 0.6);

    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        b.boxCenter(sx * 11.1, sy * 6.75, 0, 2.6, 2.1, 2.85, '#b88224', 0.55);
        b.boxCenter(sx * 11.1, sy * 6.75, 0, 1.6, 1.3, 3.05, '#ffd966', 0.78);
        b.boxCenter(sx * 11.1, sy * 6.75, 0, 0.75, 0.65, 3.2, '#fff1a8', 0.85);
      }
    }

    for (const py of [-4.4, -2.2, 0, 2.2, 4.4]) {
      for (const sx of [-1, 1]) {
        b.boxCenter(sx * 11.05, py, 0, 2.25, 1.4, 2.65, '#b88224', 0.55);
        b.boxCenter(sx * 10.85, py + 0.25, 0, 1.3, 0.9, 2.85, '#ffd966', 0.76);
        b.boxCenter(sx * 11.35, py - 0.2, 0, 0.65, 0.55, 2.95, '#fff1a8', 0.85);
      }
    }

    for (const px of [-8, -5, -2, 2, 5, 8]) {
      b.boxCenter(px, 6.8, 0, 2.1, 1.7, 2.65, '#b88224', 0.55);
      b.boxCenter(px, 6.8, 0, 1.25, 1.05, 2.85, '#ffd966', 0.76);
      b.boxCenter(px + 0.3, 6.95, 0, 0.55, 0.55, 2.95, '#fff1a8', 0.85);

      b.boxCenter(px, -6.8, 0, 2.1, 1.7, 2.65, '#b88224', 0.55);
      b.boxCenter(px, -6.8, 0, 1.25, 1.05, 2.85, '#ffd966', 0.76);
    }

    b.boxCenter(0, 7.75, 0, 4.4, 1.1, 2.8, '#ffd966', 0.8);
    b.boxCenter(0, 7.9, 0, 2.2, 0.8, 3.0, '#fff1a8', 0.85);
  });
}

function createPortalDawnCore(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, 20.0, 12.0, 0.28, '#bb6334', 0.92);

    for (let i = -3; i <= 3; i++) {
      const py = i * 1.5;
      b.boxCenter(i * 1.2, py, 0.18, 13.5, 0.95, 0.22, '#fcb159', 0.94);
      b.boxCenter(-i * 1.4, py + 0.5, -0.18, 8.5, 0.55, 0.22, '#ffe3a3', 0.96);
    }
    b.boxCenter(-4.2, -1.8, 0.26, 5.2, 2.0, 0.2, '#ffe3a3', 0.96);
    b.boxCenter(4.2, 1.8, 0.26, 5.2, 2.0, 0.2, '#ffe3a3', 0.96);
  });
}

function createPortalNightFrame(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    for (let side = -1; side <= 1; side += 2) {
      b.boxCenter(side * 10.8, -1, 0, 1.8, 11.2, 2.1, '#202a53');
      for (let step = 0; step < 4; step++) {
        b.boxCenter(side * (10.8 - step * 2.35), 4.5 + step * 0.9, 0, 2.55, 1.65, 2.15, '#354670');
        b.boxCenter(side * (10.8 - step * 2.35), 4.5 + step * 0.9, 1.15, 1.45, 0.34, 0.2, '#a4cbff', 0.8);
      }
    }
    b.boxCenter(0, 8.0, 0, 5.4, 2.1, 2.2, '#364972');
    b.boxCenter(0, 8.2, 1.25, 0.85, 0.85, 0.23, '#e1ebff', 0.95);
    b.boxCenter(0, -6.8, 0, 23.2, 1.6, 2.1, '#253455');
  });
}

function createPortalNightCore(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, -0.4, 0, 19.8, 11, 0.22, '#182651', 0.4);
    for (let i = 0; i < 22; i++) {
      const x = ((i * 43) % 101) * 0.18 - 9;
      const y = ((i * 31) % 59) * 0.16 - 4;
      const size = i % 4 === 0 ? 0.34 : 0.19;
      b.boxCenter(x, y, 0.21, size, size, 0.13, '#b9d8ff', 0.95);
    }
    b.boxCenter(2.5, 1.9, 0.15, 1.8, 2.7, 0.14, '#e2ecff', 1);
    b.boxCenter(3.25, 2.25, 0.27, 1.65, 2.5, 0.14, '#182651', 0.65);
  });
}

function createPortalRiftFrame(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    for (let i = 0; i < 26; i++) {
      const angle = i / 26 * Math.PI * 2;
      const x = Math.cos(angle) * (10.9 + (i % 3) * 0.52);
      const y = Math.sin(angle) * (6.45 + (i % 4) * 0.38);
      b.boxCenter(x, y, (i % 5) * 0.22, 1.9 + (i % 3) * 0.52, 0.95, 1.5, '#6b3b8f', 0.5);
      b.boxCenter(x, y, 1.06, 1.25, 0.29, 0.22, i % 2 ? '#fca2dd' : '#b79aff', 0.98);
    }
  });
}

function createPortalRiftCore(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    for (let i = -5; i <= 5; i++) {
      const x = i * 1.8;
      const h = 11.2 - Math.abs(i) * 1.32;
      b.boxCenter(x, Math.sin(i) * 0.36, 0.1, 1.87, h, 0.25, i % 2 ? '#3f1b6a' : '#582069', 0.68);
      b.boxCenter(x + 0.25, Math.sin(i) * 1.05, 0.34, 1.72, 0.24, 0.21, '#eaa1e8', 0.96);
    }
  });
}

function createPortalEndFrame(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(-11, 0, 0, 2.0, 12.0, 2.4, '#c9d09c');
    b.boxCenter(11, 0, 0, 2.0, 12.0, 2.4, '#c9d09c');
    b.boxCenter(0, 6.75, 0, 24.0, 1.5, 2.4, '#c9d09c');
    b.boxCenter(0, -6.75, 0, 24.0, 1.5, 2.4, '#c9d09c');

    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        b.boxCenter(sx * 11.1, sy * 6.75, 0, 2.6, 2.1, 2.85, '#b3bc86');
        b.boxCenter(sx * 11.1, sy * 6.75, 0, 1.7, 1.3, 3.05, '#2e6e64');
        b.boxCenter(sx * 11.1, sy * 6.75, 0, 0.85, 0.75, 3.25, '#4effb8', 0.95);
      }
    }

    for (const py of [-4.0, -1.35, 1.35, 4.0]) {
      for (const sx of [-1, 1]) {
        b.boxCenter(sx * 11.0, py, 0, 2.25, 1.4, 2.65, '#2e6e64');
        b.boxCenter(sx * 11.0, py, 0, 1.55, 1.0, 2.85, '#3d8a7e');
        b.boxCenter(sx * 11.0, py, 0, 1.0, 0.7, 3.0, '#163d34');
        b.boxCenter(sx * 11.0, py, 0, 0.65, 0.5, 3.15, '#4effb8', 0.95);
      }
    }

    for (const px of [-7.5, -3.75, 0, 3.75, 7.5]) {
      b.boxCenter(px, 6.8, 0, 2.2, 1.7, 2.65, '#2e6e64');
      b.boxCenter(px, 6.8, 0, 1.5, 1.15, 2.85, '#3d8a7e');
      b.boxCenter(px, 6.8, 0, 0.95, 0.75, 3.0, '#163d34');
      b.boxCenter(px, 6.8, 0, 0.65, 0.5, 3.15, '#4effb8', 0.95);

      b.boxCenter(px, -6.8, 0, 2.2, 1.7, 2.65, '#2e6e64');
      b.boxCenter(px, -6.8, 0, 1.4, 1.0, 2.85, '#3d8a7e');
      b.boxCenter(px, -6.8, 0, 0.65, 0.5, 3.05, '#4effb8', 0.95);
    }

    b.boxCenter(0, 7.9, 0, 4.6, 0.95, 2.6, '#b3bc86');
    b.boxCenter(0, 8.2, 0, 1.4, 0.7, 2.85, '#4effb8', 0.95);
  });
}

function createPortalEndCore(): THREE.BufferGeometry {
  return createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, 20.0, 12.0, 0.28, '#061218', 0.15);

    const stars: ReadonlyArray<readonly [number, number, number, number, string]> = [
      [-8.2, 4.1, 0.22, 0.42, '#4effd2'],
      [-6.1, -3.4, -0.22, 0.36, '#9ad8ff'],
      [-4.8, 1.2, 0.24, 0.48, '#ffffff'],
      [-2.9, 4.5, -0.2, 0.34, '#d8b4ff'],
      [-1.8, -2.1, 0.22, 0.45, '#4effd2'],
      [-0.4, 0.4, 0.26, 0.56, '#ffffff'],
      [1.3, 3.8, -0.22, 0.38, '#9ad8ff'],
      [2.6, -4.2, 0.2, 0.42, '#d8b4ff'],
      [4.5, 1.9, -0.24, 0.48, '#4effd2'],
      [6.2, -1.4, 0.24, 0.36, '#ffffff'],
      [7.8, 3.2, -0.2, 0.44, '#9ad8ff'],
      [8.4, -3.6, 0.22, 0.38, '#4effd2'],
      [-7.2, 0.3, -0.22, 0.32, '#d8b4ff'],
      [0.8, -0.9, -0.24, 0.34, '#9ad8ff'],
      [-3.7, -4.6, 0.22, 0.34, '#ffffff'],
      [3.1, 4.7, 0.22, 0.34, '#d8b4ff'],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, sz, size, hex] = stars[i];
      b.boxCenter(sx, sy, sz, size, size, 0.24, hex, 1.0);
    }
  });
}

export function createSceneryGeometries(): SceneryGeometries {
  return {
    cloud: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 4.4, 0.8, 2.8, '#dce8de', 0.05);
      b.boxCenter(-1.1, 0.45, 0.2, 2.2, 0.65, 1.8, '#eef5f0', 0.08);
      b.boxCenter(1.2, 0.35, -0.3, 1.9, 0.55, 1.6, '#e7f0e9', 0.06);
    }),
    oceanSurface: createOceanSurfaceGeometry(),
    lavaSurface: createLavaSurfaceGeometry(),
    groundOverworldA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.1, 0, 10.8, 2.2, 10.4, '#c9ba84');
      b.boxCenter(0, 0.35, 0, 9.6, 1.1, 9.2, '#d9cb96');
      b.boxCenter(-0.4, 1.25, -0.2, 8.2, 0.9, 7.8, '#d9cb96');
      b.boxCenter(-0.4, 1.9, -0.2, 7.8, 0.55, 7.4, '#5ca34e');
      b.boxCenter(-1.4, 2.25, -0.8, 4.4, 0.4, 4.6, '#6ab55a');
      b.boxCenter(3.8, 0.6, 2.8, 1.4, 0.9, 1.4, '#6e7b85');
      b.boxCenter(4.3, 0.8, -2.5, 1.1, 0.8, 1.2, '#e86a82', 0.16);
      b.boxCenter(-4.2, 0.55, 3.1, 1.2, 0.75, 1.1, '#46b8a6', 0.16);
      b.boxCenter(2.9, 0.95, 3.5, 0.8, 0.6, 0.8, '#f0a848', 0.15);
      b.boxCenter(-2.0, 2.85, -1.6, 2.1, 1.4, 2.1, '#4a3728');
      b.boxCenter(-2.0, 4.05, -1.6, 1.7, 1.2, 1.7, '#e8e2d5');
      b.boxCenter(-2.0, 5.05, -1.6, 1.6, 0.9, 1.6, '#c84b3e');
      b.boxCenter(-2.0, 5.85, -1.6, 1.2, 0.8, 1.2, '#ffe27a', 0.9);
      b.boxCenter(-2.0, 6.45, -1.6, 1.5, 0.45, 1.5, '#6e4e32');
      b.boxCenter(1.4, 2.85, -1.1, 2.2, 1.5, 2.2, '#c7a474');
      b.boxCenter(1.4, 3.85, -1.1, 2.7, 0.65, 2.7, '#6e4e32');
      b.boxCenter(1.4, 4.4, -1.1, 1.7, 0.55, 1.7, '#5e4229');
      b.boxCenter(-1.4, 2.9, 1.9, 0.7, 1.8, 0.7, '#664a32');
      b.boxCenter(-1.4, 4.05, 1.9, 2.4, 1.35, 2.4, '#44823b');
      b.boxCenter(-1.4, 4.85, 1.9, 1.5, 0.8, 1.5, '#569948');
    }),
    groundOverworldB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.1, 0, 10.2, 2.2, 9.8, '#c9ba84');
      b.boxCenter(0, 0.35, 0, 9.0, 1.1, 8.6, '#d9cb96');
      b.boxCenter(0.2, 1.25, 0, 7.6, 0.9, 7.4, '#d9cb96');
      b.boxCenter(0.2, 1.9, 0, 7.2, 0.55, 7.0, '#559648');
      b.boxCenter(-0.8, 2.25, 0.6, 3.8, 0.35, 3.8, '#62a852');
      b.boxCenter(-3.7, 0.7, -2.8, 1.5, 1.0, 1.4, '#7a848c');
      b.boxCenter(-4.0, 0.85, 2.2, 1.1, 0.8, 1.1, '#5e676e');
      b.boxCenter(3.9, 0.7, -2.4, 1.1, 0.75, 1.1, '#ff738a', 0.18);
      b.boxCenter(3.7, 0.65, 2.7, 1.0, 0.7, 1.0, '#5ad2c8', 0.18);
      b.boxCenter(3.9, 1.25, 0.2, 2.6, 0.28, 1.3, '#87603a');
      b.boxCenter(4.8, 1.65, 0.2, 0.45, 0.9, 0.45, '#664a32');
      b.boxCenter(4.8, 2.25, 0.2, 0.45, 0.45, 0.45, '#ffcf66', 0.85);
      b.boxCenter(1.3, 3.0, -1.4, 0.7, 2.0, 0.7, '#59402b');
      b.boxCenter(1.3, 4.0, -1.4, 2.5, 1.1, 2.5, '#35683a');
      b.boxCenter(1.3, 4.9, -1.4, 1.6, 1.0, 1.6, '#407c45');
      b.boxCenter(-1.8, 2.85, 1.4, 0.65, 1.7, 0.65, '#664a32');
      b.boxCenter(-1.8, 3.95, 1.4, 2.1, 1.3, 2.1, '#4c8f41');
    }),
    groundNetherA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.1, 0, 10.6, 2.2, 10.2, '#3b3238');
      b.boxCenter(0, 0.35, 0, 9.4, 1.1, 9.2, '#5c2224');
      b.boxCenter(0, 1.35, 0, 8.2, 1.0, 8.0, '#782b2c');
      b.boxCenter(1.8, 2.1, 1.1, 3.8, 0.7, 4.0, '#5c2224');
      b.boxCenter(2.6, 3.2, 1.8, 1.4, 2.2, 1.4, '#3b3238');
      b.boxCenter(2.6, 4.6, 1.8, 0.9, 1.0, 0.9, '#4f434b');
      b.boxCenter(-1.9, 2.75, 0, 2.6, 1.9, 7.6, '#361a20');
      b.boxCenter(-1.9, 4.2, -2.4, 2.4, 1.6, 2.4, '#47232b');
      b.boxCenter(-1.9, 5.2, -2.4, 2.7, 0.5, 2.7, '#361a20');
      b.boxCenter(-1.9, 3.95, 2.8, 0.55, 0.65, 0.55, '#ff9838', 0.88);
      b.boxCenter(-1.9, 5.75, -2.4, 0.6, 0.65, 0.6, '#ff9838', 0.88);
    }),
    groundNetherB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.1, 0, 9.8, 2.2, 9.6, '#3b3238');
      b.boxCenter(0, 0.35, 0, 8.8, 1.1, 8.6, '#572022');
      b.boxCenter(0, 1.35, 0, 7.6, 1.0, 7.6, '#73292b');
      b.boxCenter(0.5, 2.0, 0.4, 5.4, 0.5, 5.4, '#8a2434');
      b.boxCenter(-2.0, 3.1, -1.5, 1.5, 2.3, 1.5, '#3b3238');
      b.boxCenter(-2.0, 4.5, -1.5, 1.0, 1.1, 1.0, '#4f434b');
      b.boxCenter(-1.2, 2.7, -0.6, 0.5, 0.6, 0.5, '#ff9838', 0.85);
      b.boxCenter(1.5, 3.25, 1.1, 0.85, 2.3, 0.85, '#7a2538');
      b.boxCenter(1.5, 4.55, 1.1, 3.0, 1.2, 3.0, '#a62639');
      b.boxCenter(1.5, 5.25, 1.1, 1.8, 0.6, 1.8, '#8f1f30');
      b.boxCenter(1.5, 4.15, 1.1, 1.35, 0.55, 1.35, '#ffb84d', 0.88);
      b.boxCenter(-1.4, 2.85, 1.9, 0.55, 1.3, 0.55, '#7a2538');
      b.boxCenter(-1.4, 3.65, 1.9, 1.7, 0.8, 1.7, '#a62639');
      b.boxCenter(-1.4, 3.4, 1.9, 0.8, 0.4, 0.8, '#ffb84d', 0.82);
    }),
    islandA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.6, 0, 5.2, 2.2, 5.2, '#6d757a');
      b.boxCenter(0, -0.25, 0, 5.6, 0.9, 5.6, '#7a593f');
      b.boxCenter(0, 0.35, 0, 5.7, 0.45, 5.7, '#5fa352');
      b.boxCenter(-1.1, 1.4, -0.6, 0.75, 2.0, 0.75, '#664a32');
      b.boxCenter(-1.1, 2.6, -0.6, 2.3, 1.4, 2.3, '#46823d');
      b.boxCenter(-1.1, 3.4, -0.6, 1.4, 0.8, 1.4, '#569948');
      b.boxCenter(1.1, 0.54, 0.9, 1.8, 0.14, 1.6, '#4389b8', 0.12);
    }),
    islandB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.4, 0, 4.2, 1.9, 4.2, '#666e75');
      b.boxCenter(0, -0.2, 0, 4.5, 0.8, 4.5, '#7a593f');
      b.boxCenter(0, 0.35, 0, 4.6, 0.42, 4.6, '#58964c');
      b.boxCenter(0.5, 1.3, 0.2, 0.65, 1.8, 0.65, '#59402b');
      b.boxCenter(0.5, 2.1, 0.2, 2.2, 0.9, 2.2, '#35663a');
      b.boxCenter(0.5, 2.9, 0.2, 1.5, 0.9, 1.5, '#3f7844');
      b.boxCenter(0.5, 3.6, 0.2, 0.8, 0.7, 0.8, '#4a8a50');
    }),
    groundEndA: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.5, 0, 7.6, 2.4, 7.6, '#c7c28f');
      b.boxCenter(0, 0.0, 0, 7.8, 0.6, 7.8, '#ded9a4');
      b.boxCenter(-1.8, 2.2, -1.2, 1.8, 4.2, 1.8, '#1a1326');
      b.boxCenter(-1.8, 4.6, -1.2, 0.8, 0.8, 0.8, '#e855ff', 0.9);
      b.boxCenter(2.0, 1.3, 1.4, 0.55, 2.4, 0.55, '#6b4778');
      b.boxCenter(2.0, 2.7, 1.4, 0.8, 0.8, 0.8, '#a66ebf', 0.35);
    }),
    groundEndB: createVoxelGeometry((b) => {
      b.boxCenter(0, -1.4, 0, 6.4, 2.1, 6.4, '#c2bd8a');
      b.boxCenter(0, 0.0, 0, 6.6, 0.55, 6.6, '#dbd6a0');
      b.boxCenter(1.2, 1.6, 0.4, 1.5, 3.1, 1.5, '#201730');
      b.boxCenter(-1.5, 1.2, -1.0, 0.5, 2.1, 0.5, '#6b4778');
      b.boxCenter(-1.5, 2.4, -1.0, 0.75, 0.75, 0.75, '#b278cc', 0.35);
    }),
    portalNetherFrame: createPortalNetherFrame(),
    portalNetherCore: createPortalNetherCore(),
    portalNightFrame: createPortalNightFrame(),
    portalNightCore: createPortalNightCore(),
    portalRiftFrame: createPortalRiftFrame(),
    portalRiftCore: createPortalRiftCore(),
    portalDawnFrame: createPortalDawnFrame(),
    portalDawnCore: createPortalDawnCore(),
    portalEndFrame: createPortalEndFrame(),
    portalEndCore: createPortalEndCore(),
  };
}
