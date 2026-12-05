import type { BufferGeometry } from 'three';
import { bakeFlyerCharacter } from '@shared/characters/rig';
import { createVoxelGeometry, type VoxelMeshBuilder } from '@shared/voxel/meshBuilder';

const ivory = '#ffebbb';

function eyes(b: VoxelMeshBuilder, x: number, y: number, z: number) {
  for (const side of [-1, 1]) {
    b.boxCenter(side * x, y, z, 0.14, 0.10, 0.17, ivory);
    b.boxCenter(side * x, y + 0.055, z - 0.03, 0.08, 0.035, 0.09, '#28223a');
  }
}

function runningDinosaur(light: boolean) {
  const hide = light ? '#8fcb48' : '#df5642';
  const stripe = light ? '#3e803d' : '#923d46';
  const width = light ? 0.48 : 0.85;
  return createVoxelGeometry(b => {
    b.boxCenter(0, 0.18, 0, width, 0.52, 1.05, hide);
    b.boxCenter(0, 0.39, -0.57, width * 0.72, 0.46, 0.53, hide);
    b.boxCenter(0, 0.53, -0.93, width * 0.91, 0.35, 0.61, hide);
    b.boxCenter(0, 0.27, -0.95, width * 0.75, 0.10, 0.46, '#f0b16d');
    eyes(b, width * 0.29, 0.71, -0.84);
    for (const side of [-1, 1]) {
      b.boxCenter(side * width * 0.31, 0.34, -1.13, 0.075, 0.14, 0.08, ivory);
      b.boxCenter(side * width * 0.54, 0, 0.24 * side, 0.25, 0.52, 0.43, stripe);
      b.boxCenter(side * width * 0.54, -0.23, 0.24 * side - 0.17, 0.24, 0.14, 0.39, hide);
      b.boxCenter(side * width * 0.62, 0.18, -0.40, 0.13, 0.12, 0.33, hide);
    }
    for (let i = 0; i < 5; i++) {
      const w = width * (0.72 - 0.12 * i);
      b.boxCenter(0.045 * i, 0.22 + 0.035 * i, 0.51 + 0.18 * i, w, w * 0.72, 0.30, i % 2 ? stripe : hide);
    }
    // Three tapered claw streaks follow the hind feet.
    for (let claw = 0; claw < 3; claw++) {
      for (let step = 0; step < 3; step++) {
        const x = -width * 0.58 + claw * 0.14 + 0.045 * step;
        b.boxCenter(x, -0.13, 0.50 + step * 0.22 + claw * 0.08,
          0.065 - step * 0.016, 0.035, 0.25,
          light ? '#c8f97c' : '#ff9a68', 0.42);
      }
    }
    for (let i = 0; i < 3; i++) b.boxCenter(0, 0.45, i * 0.28 - 0.25, width * 0.76, 0.05, 0.10, stripe);
  });
}

function dragon() {
  return createVoxelGeometry(b => {
    for (let i = 0; i < 17; i++) {
      const x = 0.53 * Math.sin(i * 0.39);
      const y = 0.18 * Math.sin(i * 0.47);
      const z = -1.1 + i * 0.17;
      const w = 0.46 - i * 0.018;
      b.boxCenter(x, y, z, w, w * 0.83, 0.31, i % 3 ? '#ffc34e' : '#df8331');
      b.boxCenter(x, y + w * 0.46, z, w * 0.35, 0.13, 0.13, '#e85632');
    }
    b.boxCenter(0, 0.14, -1.24, 0.64, 0.40, 0.55, '#ffbb3b');
    b.boxCenter(0, 0.08, -1.58, 0.44, 0.22, 0.38, '#ffdc80');
    eyes(b, 0.22, 0.35, -1.37);
    for (const segment of [3, 10]) {
      const x = 0.53 * Math.sin(segment * 0.39);
      const z = -1.1 + segment * 0.17;
      for (const side of [-1, 1]) {
        b.boxCenter(x + side * 0.26, 0.12, z, 0.42, 0.14, 0.15, '#ef9f35');
        for (let toe = -2; toe <= 2; toe++) {
          b.boxCenter(x + side * (0.46 + 0.04 * (2 - Math.abs(toe))), 0.07, z + toe * 0.075,
            0.18, 0.06, 0.045, '#ffed9e', 0.35);
        }
      }
    }
    for (const side of [-1, 1]) {
      b.boxCenter(side * 0.27, 0.48, -1.10, 0.10, 0.36, 0.14, ivory);
      b.boxCenter(side * 0.33, 0.62, -1.00, 0.20, 0.10, 0.24, ivory);
      b.boxCenter(side * 0.40, 0.08, -1.51, 0.47, 0.06, 0.07, '#fff1a6');
    }
  });
}

function wingedOrMarine(marine: boolean) {
  const hide = marine ? '#158ca0' : '#468cd2';
  return createVoxelGeometry(b => {
    b.boxCenter(0, 0.14, 0, 0.47, 0.35, 1.02, hide);
    b.boxCenter(0, 0.22, -0.64, 0.34, 0.28, 0.44, hide);
    b.boxCenter(0, 0.18, -0.98, 0.19, 0.14, 0.41, marine ? '#a3eee3' : ivory);
    eyes(b, 0.11, 0.36, -0.68);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const dx = marine ? 0.105 : 0.22;
        b.boxCenter(side * (0.23 + dx * i), 0.13 + 0.03 * i, i * 0.095,
          dx * 1.65, 0.11, 0.62 - i * 0.115, i === 4 ? '#acedea' : hide);
        if (!marine) b.boxCenter(side * (0.23 + dx * i), 0.20 + 0.03 * i, i * 0.15 - 0.20, dx * 1.4, 0.06, 0.12, '#a0daff');
      }
    }
    for (let i = 0; i < 4; i++) b.boxCenter(i * 0.045, 0.12, 0.55 + 0.16 * i, 0.28 - i * 0.05, 0.16, 0.26, hide);
    if (marine) b.boxCenter(0.12, 0.14, 1.17, 0.58, 0.10, 0.16, '#57c7c4');
  });
}

function armored() {
  return createVoxelGeometry(b => {
    b.boxCenter(0, 0.12, 0, 0.91, 0.42, 1.16, '#ba884a');
    b.boxCenter(0, 0.16, -0.74, 0.49, 0.28, 0.39, '#dba557');
    eyes(b, 0.16, 0.30, -0.80);
    for (const side of [-1, 1]) {
      for (const z of [-0.37, 0.36]) b.boxCenter(side * 0.44, -0.07, z, 0.26, 0.36, 0.32, '#89683e');
      for (let i = 0; i < 4; i++) {
        b.boxCenter(side * 0.23, 0.36, i * 0.24 - 0.38, 0.30, 0.17, 0.22, i % 2 ? '#e9af60' : '#d39a52');
        b.boxCenter(side * 0.48, 0.24, i * 0.24 - 0.38, 0.20, 0.14, 0.12, ivory);
      }
    }
    b.boxCenter(0.12, 0.10, 0.80, 0.22, 0.17, 0.57, '#b18447');
    b.boxCenter(0.22, 0.13, 1.11, 0.53, 0.31, 0.38, '#ecbf76');
  });
}

const shapes = {
  spine: ['..t..','..t..','.ata.','.aaa.','..a..'],
  envelope: ['aaaaaaa','attaata','aaattaa','aaatbaa','aaaaaaa'],
  goldCoin: ['..ttt..','.taaat.','tatttat','tat.tat','tatttat','.taaat.','..ttt..'],
};
function stamp(rows: string[], hide: string, accent: string, size = 0.17) {
  return createVoxelGeometry((b) => {
    rows.forEach((row, z) => {
      for (let x = 0; x < row.length; x++) {
        const cell = row[x];
        if (cell === '.') continue;
        const px = (x - (row.length - 1) / 2) * size;
        const pz = (z - (rows.length - 1) / 2) * size;
        b.boxCenter(px, 0, pz,
          size, cell === 'a' ? 0.19 : 0.29, size, cell === 'a' ? hide : accent);
      }
    });
  });
}
function createDinosaur(horned: boolean): BufferGeometry {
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

function createFloat(floral: boolean): BufferGeometry {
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

export function createParadeEffects() {
  return {
    triceratops: createDinosaur(true),
    stegosaur: createDinosaur(false),
    flowerFloat: createFloat(true),
    flatbread: createVoxelGeometry((b) => {
      b.boxCenter(0, 0, 0, 1.05, 0.18, 0.75, '#dc9241');
      b.boxCenter(0, 0, 0, 0.75, 0.19, 1.05, '#edaf54');
      for (const x of [-0.24, 0, 0.24]) b.boxCenter(x, 0.11, x, 0.14, 0.04, 0.21, '#985523');
    }),
    rex: runningDinosaur(false),
    raptor: runningDinosaur(true),
    dragon: dragon(),
    pterosaur: wingedOrMarine(false),
    mosasaur: wingedOrMarine(true),
    ankylosaur: armored(),
    spine: createVoxelGeometry(b => {
      b.boxCenter(0, 0, -0.32, 0.21, 0.12, 1.32, '#ddd3ff', 0.4);
      b.boxCenter(0, 0, -1.06, 0.10, 0.1, 0.22, '#fff3ff', 0.7);
      b.boxCenter(0, 0, 0.36, 0.57, 0.16, 0.14, '#bd80e5');
      b.boxCenter(0, 0, 0.61, 0.13, 0.12, 0.44, '#976643');
    }),
    envelope: stamp(shapes.envelope, '#dc343c', '#ffc956'),
    goldClaw: createVoxelGeometry(b => {
      for (let i = -2; i <= 2; i++) {
        const length = 2.5 - 0.25 * Math.abs(i);
        for (let j = 0; j < 4; j++) {
          const x = i * (0.30 + j * 0.035) + 0.06 * j;
          b.boxCenter(x, 0.48, (j - 1.5) * length / 4, 0.16 - j * 0.026,
            0.09, length / 4 + 0.06, j === 3 ? '#fff5be' : '#ffbd41', 0.7);
        }
      }
    }),
    clawMark: createVoxelGeometry(b => {
      for (const x of [-0.30, 0, 0.30]) {
        b.boxCenter(x, 0.45, 0, 0.10, 0.07, 1.9, '#a9f554', 0.65);
        b.boxCenter(x + 0.03, 0.50, -0.85, 0.06, 0.05, 0.65, '#efffc3', 0.75);
      }
    }),
    chiyoAssist: bakeFlyerCharacter('Chiyo', { hasCrossbow: true }).body,
    jayAssist: bakeFlyerCharacter('Chiyo', { hasCannon: true }).body,
    goldCoin: stamp(shapes.goldCoin, '#f5ab31', '#fff095'),
  };
}
