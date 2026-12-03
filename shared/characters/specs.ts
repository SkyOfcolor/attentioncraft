import { VoxelMeshBuilder } from '@shared/voxel/meshBuilder';
import type { BoneSpec, CharacterId, CharacterSpec, Vec3Tuple } from './types';

/**
 * Build the 3D skeletal voxel specification for one of the 5 AttentionCraft characters.
 */
export function buildCharacterSpec(id: CharacterId): CharacterSpec {
  const cat = id === 'Nyaruko';
  const gem = id === 'Gemini';
  const gpt = id === 'ChatGPT';
  const ds = id === 'DeepSeek';
  const skin = gpt ? '#f9eeec' : gem || ds ? '#f7e3dd' : cat ? '#f5dfd8' : '#e8cbb7';
  const hair = gpt
    ? '#f1eff7'
    : ds
      ? '#3b62ab'
      : gem
        ? '#7c86db'
        : cat
          ? '#cbc3d6'
          : '#2d2c32';
  const hairHi = gpt
    ? '#ffffff'
    : ds
      ? '#5382cf'
      : gem
        ? '#9e95ea'
        : cat
          ? '#e2dae8'
          : '#433f4a';
  const hairLo = gpt
    ? '#d6d2e4'
    : ds
      ? '#29467e'
      : gem
        ? '#5a61a8'
        : cat
          ? '#aba1b8'
          : '#212026';
  const hairTip = ds ? '#72bce8' : '#c68fe8';
  const dark = gpt
    ? '#dcd8e8'
    : ds
      ? '#232c52'
      : gem
        ? '#20264c'
        : cat
          ? '#43404f'
          : '#2b2b31';
  const navy = '#28305e';
  const violet = '#9a72db';
  const white = '#f0ebea';
  const pureWhite = '#f8f7fc';
  const silver = '#c6c2d6';
  const gold = '#d4b26e';
  const goldDark = '#997c4d';
  const rose = '#e084aa';
  const sky = '#78b6dc';
  const starCyan = '#8ad4f5';

  const bones: BoneSpec[] = [];
  const addBone = (
    boneId: string,
    parent: string | null,
    pivot: Vec3Tuple,
    buildFn?: (m: VoxelMeshBuilder) => void,
  ): void => {
    const mb = new VoxelMeshBuilder();
    if (buildFn) buildFn(mb);
    const bone: BoneSpec = {
      id: boneId,
      parent,
      pivot,
      geometry: mb.build(),
    };
    if (boneId === 'faceMesh') {
      bone.isFace = true;
    }
    bones.push(bone);
  };

  addBone('root', null, [0, 0, 0]);
  addBone('pelvis', 'root', [0, 12, 0]);

  // Torso (pivot at waist y=12, local y=0..12)
  addBone('torso', 'pelvis', [0, 0, 0], (m) => {
    if (gpt) {
      m.boxCorner(-3.8, 8.2, -1.9, 7.6, 3.8, 3.8, skin, { aoBottom: 0.9 });
      m.boxCorner(-3.95, 0.2, -2.05, 7.9, 8.8, 4.1, pureWhite, { aoBottom: 0.86, spec: 0.16 });
      m.boxCorner(-1.8, 10.2, -1.95, 3.6, 2.2, 3.9, pureWhite);
      m.boxCorner(-1.9, 10.5, 1.92, 3.8, 0.35, 0.2, silver, { spec: 0.65 });
      m.boxCorner(-0.22, 2.2, 2.04, 0.44, 7.8, 0.18, silver, { spec: 0.65 });
      m.boxCorner(-0.65, 6.2, 2.12, 1.3, 1.3, 0.2, '#e2def0', { rz: 0.785, spec: 0.7 });
      m.boxCorner(-4.15, 0.7, -2.18, 8.3, 0.42, 4.36, silver, { spec: 0.75 });
      for (const hx of [-3.4, 2.1]) {
        m.boxCorner(hx, 0.3, 2.12, 1.35, 1.35, 0.34, '#e6e3f2', { rz: 0.785, spec: 0.75 });
        m.boxCorner(hx + 0.32, 0.62, 2.34, 0.7, 0.7, 0.22, '#9a94b4', { rz: 0.785 });
      }
      m.boxCorner(2.7, -1.8, 2.28, 0.38, 2.1, 0.24, silver, { spec: 0.7 });
      m.boxCorner(1.9, -1.4, 2.28, 0.32, 1.6, 0.22, silver, { spec: 0.65 });
    } else if (ds) {
      m.boxCorner(-3.8, 8.4, -1.9, 7.6, 3.6, 3.8, skin, { aoBottom: 0.9 });
      m.boxCorner(-4.05, 0.2, -2.1, 8.1, 8.8, 4.2, dark, { aoBottom: 0.82 });
      m.boxCorner(-2.45, 4.4, 2.02, 4.9, 5.2, 0.32, pureWhite);
      for (let i = 0; i < 3; i++) {
        m.boxCorner(-0.22, 5.2 + i * 1.25, 2.3, 0.44, 0.44, 0.16, '#485485');
      }
      m.boxCorner(-3.65, 8.2, -2.05, 1.15, 3.9, 4.2, pureWhite);
      m.boxCorner(2.5, 8.2, -2.05, 1.15, 3.9, 4.2, pureWhite);
      m.boxCorner(-1.65, 9.5, 2.22, 1.4, 1.15, 0.3, dark, { rz: 0.18 });
      m.boxCorner(0.25, 9.5, 2.22, 1.4, 1.15, 0.3, dark, { rz: -0.18 });
      m.boxCorner(-0.42, 9.65, 2.42, 0.84, 0.84, 0.24, '#79bce8', { spec: 0.7 });
      m.boxCorner(-1.1, 2.4, 2.15, 0.4, 0.4, 0.18, gold, { spec: 0.7 });
      m.boxCorner(0.7, 2.4, 2.15, 0.4, 0.4, 0.18, gold, { spec: 0.7 });
      m.boxCorner(-4.2, 0.5, -2.25, 8.4, 1.3, 4.5, pureWhite);
      m.boxCorner(-2.9, -0.4, -3.15, 2.6, 2.1, 0.9, pureWhite, { rz: 0.22 });
      m.boxCorner(0.3, -0.4, -3.15, 2.6, 2.1, 0.9, pureWhite, { rz: -0.22 });
      m.boxCorner(-0.7, 0.2, -3.35, 1.4, 1.3, 0.75, '#e8e6f0');
      m.boxCorner(-2.4, -4.6, -2.95, 1.3, 4.4, 0.45, pureWhite, { rz: -0.22 });
      m.boxCorner(1.1, -4.6, -2.95, 1.3, 4.4, 0.45, pureWhite, { rz: 0.22 });
    } else if (gem) {
      m.boxCorner(-3.8, 7.8, -1.9, 7.6, 4.2, 3.8, skin, { aoBottom: 0.9 });
      m.boxCorner(-3.95, 0.2, -2.05, 7.9, 8.6, 4.1, dark, { aoBottom: 0.82 });
      m.boxCorner(-1.85, 10.6, -2.0, 3.7, 1.8, 4.0, dark);
      m.boxCorner(-1.95, 10.6, 1.95, 3.9, 0.35, 0.22, gold, { spec: 0.75 });
      m.boxCorner(-2.4, 7.2, 1.96, 4.8, 3.4, 0.28, white);
      m.boxCorner(-1.15, 7.5, 2.18, 2.3, 2.3, 0.26, starCyan, { rz: 0.785, spec: 0.65 });
      m.boxCorner(-0.65, 8.0, 2.36, 1.3, 1.3, 0.2, '#ffffff', { rz: 0.785, spec: 0.8 });
      m.boxCorner(-1.1, 3.5, 2.15, 2.2, 2.2, 0.28, '#c6b4f2', { rz: 0.785, spec: 0.65 });
      m.boxCorner(-0.55, 4.05, 2.35, 1.1, 1.1, 0.18, starCyan, { rz: 0.785, spec: 0.85 });
      m.boxCorner(-4.2, 0.9, -2.25, 8.4, 2.3, 4.5, violet, { aoBottom: 0.8 });
      m.boxCorner(-4.28, 2.9, -2.32, 8.56, 0.36, 4.64, gold, { spec: 0.7 });
      m.boxCorner(-4.28, 0.8, -2.32, 8.56, 0.32, 4.64, goldDark, { spec: 0.55 });
      m.boxCorner(-4.3, -0.3, -2.35, 8.6, 1.3, 4.7, white, { aoBottom: 0.85 });
      m.boxCorner(1.5, 0.1, 2.38, 1.8, 1.8, 0.32, gold, { rz: 0.785, spec: 0.8 });
      m.boxCorner(1.85, 0.45, 2.6, 1.1, 1.1, 0.22, starCyan, { rz: 0.785, spec: 0.85 });
    } else if (cat) {
      m.boxCorner(-4.2, 0.2, -2.2, 8.4, 11.8, 4.4, '#ede8ee', { aoBottom: 0.82 });
      m.boxCorner(-4.35, 0.8, -2.38, 8.7, 1.3, 4.76, '#6d6676', { aoBottom: 0.78 });
      for (let i = 0; i < 8; i++) {
        m.boxCorner(-3.9 + i * 1.05, 0.9, 2.35, 0.3, 1.1, 0.14, '#9a8fa2');
      }
      m.boxCorner(-3.0, 2.6, 2.15, 6.0, 3.1, 0.55, '#dcd6e3', { aoBottom: 0.82 });
      m.boxCorner(-2.5, 2.9, 2.55, 5.0, 2.4, 0.25, '#f4eff5');
      m.boxCorner(-4.35, 9.6, -2.55, 8.7, 2.5, 5.1, '#dcd5e3', { aoBottom: 0.85 });
      m.boxCorner(-2.9, 9.7, 2.45, 5.8, 1.8, 0.35, '#b6abc0');
      m.boxCorner(-2.3, 9.6, 2.68, 4.6, 1.6, 0.25, '#faf3f6');
      m.boxCorner(-3.9, 7.6, -3.55, 7.8, 4.3, 1.35, '#d3cadb', { aoBottom: 0.78 });
      m.boxCorner(-3.2, 8.2, -3.95, 6.4, 3.2, 0.55, '#ebe4ef');
      m.boxCorner(-0.55, 6.5, -2.9, 1.1, 4.8, 0.45, '#b9afbf');
      for (const [dx, dc] of [
        [-2.25, rose],
        [1.95, sky],
      ] as const) {
        m.boxCorner(dx, 5.8, 2.68, 0.3, 4.3, 0.22, '#7d7285');
        m.boxCorner(dx - 0.35, 5.1, 2.68, 1.0, 1.0, 0.38, dc, { spec: 0.35 });
        m.boxCorner(dx - 0.1, 5.35, 2.98, 0.5, 0.5, 0.14, '#fff2f4', { spec: 0.4 });
      }
      m.boxCorner(2.35, 7.9, 2.55, 0.72, 1.25, 0.24, '#e594b3', { spec: 0.3 });
      m.boxCorner(3.08, 7.9, 2.55, 0.72, 1.25, 0.24, '#7cb3d8', { spec: 0.3 });
    } else {
      m.boxCorner(-3.95, 0.1, -1.95, 7.9, 11.9, 3.9, '#ece7e0', { aoBottom: 0.85 });
      m.boxCorner(-0.22, 2.2, 1.92, 0.44, 7.4, 0.16, '#c4b39d');
      for (let i = 0; i < 3; i++) {
        m.boxCorner(0.05, 3.8 + i * 1.85, 2.02, 0.42, 0.44, 0.2, gold, { spec: 0.65 });
      }
      m.boxCorner(-1.75, 10.2, -1.95, 3.5, 2.5, 3.95, '#2b2a30');
      m.boxCorner(-4.45, 0.2, -2.65, 8.9, 11.8, 1.2, '#322f36', { aoBottom: 0.8 });
      m.boxCorner(-4.55, 0.2, -1.65, 1.85, 11.8, 4.25, '#3b3740', { aoBottom: 0.82 });
      m.boxCorner(2.7, 0.2, -1.65, 1.85, 11.8, 4.25, '#3b3740', { aoBottom: 0.82 });
      m.boxCorner(-3.9, 7.4, 2.42, 2.0, 4.2, 0.52, '#4d4752', { rz: 0.12 });
      m.boxCorner(1.9, 7.4, 2.42, 2.0, 4.2, 0.52, '#4d4752', { rz: -0.12 });
      m.boxCorner(-2.45, 8.3, 2.04, 1.25, 2.5, 0.3, white, { rz: 0.1 });
      m.boxCorner(1.2, 8.3, 2.04, 1.25, 2.5, 0.3, white, { rz: -0.1 });
      m.boxCorner(-4.1, 6.8, -3.25, 8.2, 5.1, 0.75, '#413b44', { aoBottom: 0.78 });
      m.boxCorner(-0.5, 7.6, -3.75, 1.0, 1.0, 0.3, gold, { spec: 0.75 });
      m.boxCorner(-4.45, 0.8, -2.85, 8.9, 1.2, 5.7, '#242329', { aoBottom: 0.75 });
      m.boxCorner(-1.05, 0.65, 2.65, 2.1, 1.45, 0.42, gold, { spec: 0.8 });
      m.boxCorner(-0.62, 0.92, 2.86, 1.24, 0.88, 0.3, '#2e2c34');
      for (let i = 0; i < 6; i++) {
        m.boxCorner(1.2 + i * 0.24, 0.45 - i * 0.48, 2.78, 0.32, 0.36, 0.22, gold, { spec: 0.75 });
      }
      m.boxCorner(2.35, -2.8, 2.75, 0.95, 1.15, 0.32, gold, { spec: 0.8 });
      m.boxCorner(2.6, -2.55, 2.95, 0.45, 0.65, 0.18, '#4a414c');
    }
  });

  if (gpt) {
    addBone('skirt', 'torso', [0, 0.7, 0], (m) => {
      m.boxCorner(-4.35, -3.2, -2.4, 8.7, 3.8, 4.8, pureWhite, { aoBottom: 0.85 });
    });
    addBone('coatL', 'torso', [-3.95, 0.5, -0.2], (m) => {
      m.boxCorner(-1.25, -9.8, -2.2, 2.2, 10.0, 4.5, pureWhite, { rz: -0.14, aoBottom: 0.82 });
      m.boxCorner(-1.32, -9.8, 2.1, 0.45, 9.6, 0.32, silver, { rz: -0.14, spec: 0.6 });
      m.boxCorner(-0.95, -9.2, 2.22, 1.2, 1.2, 0.26, '#d9d5e8', { rz: 0.785, spec: 0.65 });
    });
    addBone('coatR', 'torso', [3.95, 0.5, -0.2], (m) => {
      m.boxCorner(-0.95, -9.8, -2.2, 2.2, 10.0, 4.5, pureWhite, { rz: 0.14, aoBottom: 0.82 });
      m.boxCorner(0.87, -9.8, 2.1, 0.45, 9.6, 0.32, silver, { rz: 0.14, spec: 0.6 });
      m.boxCorner(-0.25, -9.2, 2.22, 1.2, 1.2, 0.26, '#d9d5e8', { rz: 0.785, spec: 0.65 });
    });
    addBone('coatBack', 'torso', [0, 0.5, -2.35], (m) => {
      m.boxCorner(-4.5, -10.2, -0.65, 9.0, 10.4, 1.3, pureWhite, { aoBottom: 0.8 });
      m.boxCorner(-4.6, -10.3, -0.7, 9.2, 0.65, 1.4, '#e3dff0');
    });

    addBone('wingL', 'torso', [-2.2, 8.2, -2.3], (m) => {
      m.boxCorner(-6.8, 0.2, -0.45, 7.0, 0.95, 0.9, '#e7e4f2', { rz: -0.22, spec: 0.25 });
      m.boxCorner(-11.2, -2.2, -0.4, 5.2, 0.8, 0.78, '#dcd8ea', { rz: 0.42, spec: 0.25 });
      m.boxCorner(-6.4, -3.4, -0.18, 6.2, 4.2, 0.34, '#f3f1fa', { rz: -0.14, aoBottom: 0.84 });
      m.boxCorner(-10.4, -4.6, -0.18, 4.6, 3.8, 0.32, '#ebe8f5', { rz: 0.22, aoBottom: 0.82 });
    });
    addBone('wingR', 'torso', [2.2, 8.2, -2.3], (m) => {
      m.boxCorner(-0.2, 0.2, -0.45, 7.0, 0.95, 0.9, '#e7e4f2', { rz: 0.22, spec: 0.25 });
      m.boxCorner(6.0, -2.2, -0.4, 5.2, 0.8, 0.78, '#dcd8ea', { rz: -0.42, spec: 0.25 });
      m.boxCorner(0.2, -3.4, -0.18, 6.2, 4.2, 0.34, '#f3f1fa', { rz: 0.14, aoBottom: 0.84 });
      m.boxCorner(5.8, -4.6, -0.18, 4.6, 3.8, 0.32, '#ebe8f5', { rz: -0.22, aoBottom: 0.82 });
    });

    addBone('tail1', 'torso', [0.8, -0.2, -2.8], (m) => {
      m.boxCorner(-1.35, -4.4, -2.5, 2.7, 4.8, 2.8, '#f0eef7', { rx: 0.45, aoBottom: 0.82 });
      m.boxCorner(-0.35, -3.6, -2.7, 0.7, 1.2, 0.8, silver, { rx: 0.45 });
    });
    addBone('tail2', 'tail1', [0.5, -3.9, -2.2], (m) => {
      m.boxCorner(-1.15, -3.8, -2.3, 2.3, 4.2, 2.5, '#e8e5f2', { rx: 0.65, aoBottom: 0.8 });
      m.boxCorner(-0.3, -2.8, -2.5, 0.6, 1.0, 0.7, silver, { rx: 0.65 });
    });
    addBone('tail3', 'tail2', [0.4, -3.2, -1.9], (m) => {
      m.boxCorner(-0.85, -3.0, -2.0, 1.7, 3.4, 2.1, '#f4f2fa', { rx: 0.88, spec: 0.18 });
    });
  } else if (ds) {
    addBone('skirt', 'torso', [0, 0.6, 0], (m) => {
      m.boxCorner(-4.5, -8.8, -2.6, 9.0, 9.4, 5.2, '#3b5b96', { aoBottom: 0.8 });
      m.boxCorner(-4.65, -9.2, -2.75, 9.3, 1.15, 5.5, pureWhite, { aoBottom: 0.86 });
      m.boxCorner(-4.58, -7.8, -2.68, 9.16, 0.36, 5.36, gold, { spec: 0.65 });
      m.boxCorner(-3.2, -6.2, 2.62, 6.4, 6.6, 0.42, pureWhite, { aoBottom: 0.86 });
      m.boxCorner(-3.45, -6.5, 2.56, 6.9, 0.55, 0.38, '#e8e6f0');
      m.boxCorner(-0.7, -5.4, 2.98, 1.7, 0.95, 0.18, '#2b4782');
      m.boxCorner(0.85, -5.0, 2.98, 0.65, 0.6, 0.18, '#2b4782', { rz: 0.45 });
      m.boxCorner(-0.4, -5.15, 3.1, 0.25, 0.25, 0.12, '#ffffff');
    });
    addBone('coatL', 'torso', [-4.1, 0.4, 0], (m) => {
      m.boxCorner(-1.3, -8.8, -2.7, 2.3, 9.0, 5.4, dark, { rz: -0.1, aoBottom: 0.78 });
      m.boxCorner(-1.35, -7.6, 2.52, 2.2, 0.36, 0.26, gold, { rz: -0.1, spec: 0.68 });
    });
    addBone('coatR', 'torso', [4.1, 0.4, 0], (m) => {
      m.boxCorner(-1.0, -8.8, -2.7, 2.3, 9.0, 5.4, dark, { rz: 0.1, aoBottom: 0.78 });
      m.boxCorner(-0.85, -7.6, 2.52, 2.2, 0.36, 0.26, gold, { rz: 0.1, spec: 0.68 });
    });
    addBone('coatBack', 'torso', [0, 0.4, -2.6], (m) => {
      m.boxCorner(-4.6, -8.8, -0.6, 9.2, 9.0, 1.2, dark, { aoBottom: 0.76 });
      m.boxCorner(-4.68, -7.6, -0.66, 9.36, 0.36, 1.3, gold, { spec: 0.68 });
    });

    addBone('tail1', 'torso', [0, -0.4, -2.9], (m) => {
      m.boxCorner(-1.25, -4.0, -2.4, 2.5, 4.4, 2.6, '#2d4175', { rx: 0.48, aoBottom: 0.8 });
    });
    addBone('tail2', 'tail1', [0, -3.5, -2.2], (m) => {
      m.boxCorner(-0.95, -3.4, -2.1, 1.9, 3.8, 2.2, '#344c88', { rx: 0.68 });
    });
    addBone('tail3', 'tail2', [0, -2.9, -1.8], (m) => {
      m.boxCorner(-3.6, -1.6, -1.5, 3.5, 1.5, 1.4, '#3c589c', { rx: 0.75, ry: 0.28, rz: -0.25 });
      m.boxCorner(0.1, -1.6, -1.5, 3.5, 1.5, 1.4, '#3c589c', { rx: 0.75, ry: -0.28, rz: 0.25 });
    });
  } else if (gem) {
    addBone('skirt', 'torso', [0, 0.7, 0], (m) => {
      m.boxCorner(-4.45, -2.6, -2.55, 8.9, 3.3, 5.1, white, { aoBottom: 0.82 });
      for (let i = 0; i < 8; i++) {
        m.boxCorner(-4.15 + i * 1.12, -2.75, 2.45, 0.52, 3.1, 0.26, '#e2dce8');
      }
      m.boxCorner(-2.9, -3.1, 2.52, 4.0, 3.7, 0.36, dark, { aoBottom: 0.78 });
      m.boxCorner(-2.95, -3.18, 2.66, 4.1, 0.34, 0.28, gold, { spec: 0.75 });
    });

    addBone('coatL', 'torso', [-3.9, 0.4, -0.3], (m) => {
      m.boxCorner(-1.1, -7.8, -2.1, 1.9, 8.0, 4.2, dark, { rz: -0.1, aoBottom: 0.74 });
      m.boxCorner(-0.7, -7.4, -1.6, 1.1, 7.2, 3.2, violet, { rz: -0.1 });
      m.boxCorner(-1.18, -7.8, 1.9, 0.42, 7.8, 0.34, gold, { rz: -0.1, spec: 0.75 });
      m.boxCorner(-0.85, -8.3, 1.35, 1.4, 1.4, 0.32, '#b99cf2', { rz: 0.785, spec: 0.7 });
    });

    addBone('coatR', 'torso', [3.9, 0.4, -0.3], (m) => {
      m.boxCorner(-0.8, -7.8, -2.1, 1.9, 8.0, 4.2, dark, { rz: 0.1, aoBottom: 0.74 });
      m.boxCorner(-0.4, -7.4, -1.6, 1.1, 7.2, 3.2, violet, { rz: 0.1 });
      m.boxCorner(0.76, -7.8, 1.9, 0.42, 7.8, 0.34, gold, { rz: 0.1, spec: 0.75 });
      m.boxCorner(-0.55, -8.3, 1.35, 1.4, 1.4, 0.32, '#b99cf2', { rz: 0.785, spec: 0.7 });
    });

    addBone('coatBack', 'torso', [0, 0.5, -2.4], (m) => {
      m.boxCorner(-4.35, -7.8, -0.5, 8.7, 8.0, 1.1, dark, { aoBottom: 0.72 });
      m.boxCorner(-3.8, -7.4, -0.1, 7.6, 7.2, 0.4, violet);
      m.boxCorner(-4.4, -7.9, -0.56, 8.8, 0.42, 1.2, gold, { spec: 0.7 });
    });

    addBone('tail1', 'torso', [1.5, 0.1, -2.7], (m) => {
      m.boxCorner(-0.7, -3.2, -2.0, 1.45, 3.6, 1.75, hair, { rx: 0.42, aoBottom: 0.8 });
    });
    addBone('tail2', 'tail1', [0.35, -2.8, -1.7], (m) => {
      m.boxCorner(-0.72, -2.8, -1.8, 1.5, 3.2, 1.9, hairHi, { rx: 0.65 });
    });
    addBone('tail3', 'tail2', [0.25, -2.3, -1.4], (m) => {
      m.boxCorner(-0.8, -2.2, -1.65, 1.7, 2.5, 2.0, hairTip, { rx: 0.85, spec: 0.15 });
    });
  } else if (cat) {
    addBone('skirt', 'torso', [0, 0.8, 0], (m) => {
      m.boxCorner(-4.5, -2.7, -2.7, 9.0, 3.6, 5.4, '#383645', { aoBottom: 0.78 });
      for (let i = 0; i < 8; i++) {
        m.boxCorner(-4.2 + i * 1.12, -2.6, 2.55, 0.46, 3.4, 0.32, '#5d5568');
        m.boxCorner(-4.2 + i * 1.12, -2.6, -2.87, 0.46, 3.4, 0.32, '#4e4858');
      }
      m.boxCorner(-4.58, -2.4, -2.78, 9.16, 0.38, 5.56, '#d9cbd6');
    });

    addBone('tail1', 'torso', [1.8, 0.2, -2.6], (m) => {
      m.boxCorner(-0.7, -3.2, -2.0, 1.5, 3.6, 1.8, hair, { rx: 0.42, aoBottom: 0.82 });
    });
    addBone('tail2', 'tail1', [0.4, -2.8, -1.7], (m) => {
      m.boxCorner(-0.75, -2.8, -1.8, 1.6, 3.2, 2.0, hairHi, { rx: 0.65 });
      m.boxCorner(-0.95, -1.5, -1.9, 2.0, 0.8, 2.1, '#4c4250', { rx: 0.65 });
      m.boxCorner(-1.35, -2.4, -2.15, 0.72, 1.65, 0.68, rose, { rz: 0.25, spec: 0.25 });
      m.boxCorner(0.72, -2.4, -2.15, 0.72, 1.65, 0.68, sky, { rz: -0.25, spec: 0.25 });
    });
    addBone('tail3', 'tail2', [0.3, -2.3, -1.4], (m) => {
      m.boxCorner(-0.9, -2.2, -1.7, 1.9, 2.5, 2.2, '#ebe3ed', { rx: 0.85, spec: 0.12 });
    });
  } else {
    addBone('coatL', 'torso', [-3.6, 0.6, 0.2], (m) => {
      m.boxCorner(-1.05, -8.2, -2.0, 2.0, 8.5, 4.4, '#39353e', { aoBottom: 0.76 });
      m.boxCorner(-1.12, -8.2, 2.15, 0.45, 8.4, 0.36, goldDark, { spec: 0.45 });
      for (let i = 0; i < 5; i++) {
        m.boxCorner(-0.2, -7.2 + i * 1.35, 2.25, 0.45, 0.55, 0.22, gold, { spec: 0.7 });
      }
    });
    addBone('coatR', 'torso', [3.6, 0.6, 0.2], (m) => {
      m.boxCorner(-0.95, -8.2, -2.0, 2.0, 8.5, 4.4, '#39353e', { aoBottom: 0.76 });
      m.boxCorner(0.67, -8.2, 2.15, 0.45, 8.4, 0.36, goldDark, { spec: 0.45 });
      for (let i = 0; i < 5; i++) {
        m.boxCorner(-0.25, -7.2 + i * 1.35, 2.25, 0.45, 0.55, 0.22, gold, { spec: 0.7 });
      }
    });
    addBone('coatBack', 'torso', [0, 0.6, -2.4], (m) => {
      m.boxCorner(-4.45, -8.2, -0.45, 8.9, 8.5, 1.15, '#312e36', { aoBottom: 0.74 });
      for (const sx of [-2.9, 2.3] as const) {
        m.boxCorner(sx, -7.4, -0.78, 0.6, 7.6, 0.42, '#222127');
        m.boxCorner(sx - 0.12, -7.5, -0.96, 0.85, 0.95, 0.26, gold, { spec: 0.72 });
      }
    });
  }

  addBone('neck', 'torso', [0, 12.0, 0], (m) => {
    m.boxCorner(-1.55, -0.3, -1.55, 3.1, 1.8, 3.1, skin, { aoBottom: 0.72, aoTop: 0.82 });
  });

  addBone('head', 'neck', [0, 1.2, 0], (m) => {
    m.boxCorner(-4, 0, -4, 8, 8, 8, skin, { aoBottom: 0.88 });
    m.boxCorner(-4.35, 5.8, -4.35, 8.7, 2.65, 8.7, hair, { aoBottom: 0.86 });
    m.boxCorner(-3.6, 8.1, -3.7, 7.2, 0.55, 7.4, hairHi);
    if (!cat) {
      m.boxCorner(1.1, 8.15, -3.6, 1.25, 0.62, 7.4, '#c2bbc4', { spec: 0.16 });
      m.boxCorner(2.25, 8.12, -2.6, 0.72, 0.58, 6.4, '#e4dfe4', { spec: 0.2 });
    }
    m.boxCorner(-4.45, -0.3, -4.5, 8.9, 8.6, 1.5, hairLo, { aoBottom: 0.78 });
    for (let i = 0; i < 7; i++) {
      const strandX = -4.1 + i * 1.24;
      const drop =
        gpt || ds
          ? -6.2 - (i % 3) * 0.85
          : gem
            ? -5.8 - (i % 3) * 0.8
            : cat
              ? -1.0 - (i % 3) * 0.4
              : -3.4 - (i % 3) * 0.65;
      m.boxCorner(
        strandX,
        drop,
        -4.85 - (i % 2) * 0.18,
        1.05,
        7.4 - drop * 0.65,
        0.75,
        i % 2 ? hairHi : hair,
        { rx: 0.08, aoBottom: 0.75 },
      );
      if (gem || ds) {
        m.boxCorner(strandX - 0.05, drop - 1.2, -5.05, 1.15, 2.8, 0.85, hairTip, { rx: 0.12 });
      }
    }
    m.boxCorner(-4.58, -0.4, -3.8, 0.9, 8.2, 7.7, hair, { aoBottom: 0.8 });
    m.boxCorner(3.68, -0.4, -3.8, 0.9, 8.2, 7.7, hair, { aoBottom: 0.8 });

    if (gpt) {
      const locks = [
        [-4.35, 3.1, 1.25, 5.2, 0.9, 0.09, hairHi],
        [-3.15, 4.35, 1.35, 3.95, 0.96, 0.04, hair],
        [-1.9, 5.05, 1.35, 3.3, 0.92, -0.04, hairHi],
        [-0.65, 4.75, 1.4, 3.65, 1.0, 0.02, hair],
        [0.7, 5.1, 1.35, 3.3, 0.94, -0.05, hairHi],
        [2.0, 4.4, 1.3, 3.95, 0.98, 0.04, hair],
        [3.15, 3.1, 1.25, 5.2, 0.9, -0.09, hairHi],
      ] as const;
      for (const [lx, ly, lw, lh, ld, rz, lc] of locks) {
        m.boxCorner(lx, ly, 3.88, lw, lh, ld, lc, { rx: -0.09, rz, aoBottom: 0.84 });
      }
      m.boxCorner(-5.6, 2.8, 0.2, 1.5, 0.95, 0.7, skin, { rz: -0.25 });
      m.boxCorner(4.1, 2.8, 0.2, 1.5, 0.95, 0.7, skin, { rz: 0.25 });
      m.boxCorner(3.55, 5.4, 2.2, 1.3, 1.3, 0.55, '#e8e5f4', { rz: 0.785, spec: 0.75 });
      m.boxCorner(3.85, 5.7, 2.45, 0.7, 0.7, 0.35, '#9d97b8', { rz: 0.785 });
    } else if (ds) {
      const locks = [
        [-4.35, 3.3, 1.25, 5.0, 0.9, 0.09, hairHi],
        [-3.15, 4.5, 1.35, 3.8, 0.96, 0.04, hair],
        [-1.9, 5.15, 1.35, 3.2, 0.92, -0.04, hairHi],
        [-0.65, 4.85, 1.4, 3.55, 1.0, 0.02, hair],
        [0.7, 5.15, 1.35, 3.2, 0.94, -0.05, hairHi],
        [2.0, 4.5, 1.3, 3.8, 0.98, 0.04, hair],
        [3.15, 3.3, 1.25, 5.0, 0.9, -0.09, hairHi],
      ] as const;
      for (const [lx, ly, lw, lh, ld, rz, lc] of locks) {
        m.boxCorner(lx, ly, 3.88, lw, lh, ld, lc, { rx: -0.09, rz, aoBottom: 0.82 });
      }
      m.boxCorner(-4.65, 6.2, -0.9, 0.8, 2.8, 2.0, pureWhite);
      m.boxCorner(3.85, 6.2, -0.9, 0.8, 2.8, 2.0, pureWhite);
      m.boxCorner(-4.2, 8.35, -1.0, 8.4, 1.15, 2.2, pureWhite);
      for (let i = 0; i < 6; i++) {
        m.boxCorner(-3.8 + i * 1.4, 9.2, -0.8, 0.95, 0.65, 1.8, '#e6e8f2');
      }
      m.boxCorner(-4.95, 5.0, 0.6, 0.9, 0.8, 0.8, '#74bde8', { spec: 0.35 });
      m.boxCorner(4.05, 5.0, 0.6, 0.9, 0.8, 0.8, '#74bde8', { spec: 0.35 });
    } else if (gem) {
      const locks = [
        [-4.35, 3.2, 1.25, 5.1, 0.9, 0.09, hairHi],
        [-3.2, 4.4, 1.35, 3.9, 0.96, 0.04, hair],
        [-1.95, 5.1, 1.35, 3.3, 0.92, -0.04, hairHi],
        [-0.65, 4.7, 1.4, 3.7, 1.0, 0.02, hair],
        [0.7, 5.15, 1.35, 3.25, 0.94, -0.05, hairHi],
        [2.0, 4.5, 1.3, 3.9, 0.98, 0.04, hair],
        [3.15, 3.2, 1.25, 5.1, 0.9, -0.09, hairHi],
      ] as const;
      for (const [lx, ly, lw, lh, ld, rz, lc] of locks) {
        m.boxCorner(lx, ly, 3.88, lw, lh, ld, lc, { rx: -0.09, rz, aoBottom: 0.82 });
      }
      m.boxCorner(-5.3, 5.5, -1.3, 1.7, 2.2, 2.2, hair, { aoBottom: 0.82 });
      m.boxCorner(3.6, 5.5, -1.3, 1.7, 2.2, 2.2, hair, { aoBottom: 0.82 });
      m.boxCorner(2.05, 5.65, 4.82, 2.1, 2.1, 0.34, gold, { rz: 0.785, spec: 0.8 });
      m.boxCorner(2.35, 5.95, 4.98, 1.5, 1.5, 0.28, '#9aaeff', { rz: 0.785, spec: 0.75 });
      m.boxCorner(2.65, 6.25, 5.12, 0.9, 0.9, 0.2, '#e6d8ff', { rz: 0.785, spec: 0.9 });
    } else if (cat) {
      const locks = [
        [-4.35, 3.7, 1.2, 4.6, 0.85, 0.08, hairHi],
        [-3.2, 4.7, 1.3, 3.6, 0.95, 0.03, hair],
        [-2.0, 5.2, 1.35, 3.2, 0.9, -0.04, hairHi],
        [-0.7, 4.8, 1.4, 3.6, 1.0, 0.02, hair],
        [0.65, 5.25, 1.35, 3.15, 0.92, -0.05, hairHi],
        [1.95, 4.75, 1.3, 3.65, 0.98, 0.04, hair],
        [3.15, 3.65, 1.2, 4.65, 0.88, -0.08, hairHi],
      ] as const;
      for (const [lx, ly, lw, lh, ld, rz, lc] of locks) {
        m.boxCorner(lx, ly, 3.88, lw, lh, ld, lc, { rx: -0.09, rz, aoBottom: 0.82 });
      }
      m.boxCorner(1.15, 5.65, 4.86, 2.2, 0.55, 0.35, sky, { rz: -0.78, spec: 0.4 });
      m.boxCorner(1.15, 5.65, 4.92, 2.2, 0.55, 0.35, rose, { rz: 0.78, spec: 0.4 });
      m.boxCorner(4.42, 4.9, 1.0, 0.32, 2.2, 0.38, '#857d8f');
      m.boxCorner(4.25, 4.2, 0.95, 0.72, 0.82, 0.42, '#ebd0a2', { spec: 0.75 });
    } else {
      const locks = [
        [-4.35, 3.35, 1.35, 4.95, 0.92, 0.09, hair],
        [-3.1, 4.45, 1.45, 3.95, 1.02, 0.14, hairHi],
        [-1.75, 5.05, 1.5, 3.35, 0.95, 0.1, hair],
        [-0.3, 5.7, 1.55, 2.7, 0.88, -0.06, hairLo],
        [1.15, 5.15, 1.2, 3.35, 0.98, -0.14, '#dcd7dc'],
        [2.25, 4.65, 1.1, 3.75, 0.92, -0.12, '#a7a0aa'],
        [3.15, 3.3, 1.25, 5.0, 0.9, -0.08, hair],
      ] as const;
      for (const [lx, ly, lw, lh, ld, rz, lc] of locks) {
        m.boxCorner(lx, ly, 3.9, lw, lh, ld, lc, { rx: -0.09, rz, aoBottom: 0.82 });
      }
      m.boxCorner(4.15, -1.1, 2.15, 0.38, 2.1, 0.38, gold, { spec: 0.8 });
      m.boxCorner(3.85, -2.0, 2.1, 0.95, 1.25, 0.45, gold, { spec: 0.85 });
      m.boxCorner(4.08, -1.78, 2.48, 0.48, 0.78, 0.16, '#f2ead4', { spec: 0.5 });
    }
  });

  if (id === 'chenzong') {
    addBone('paradeHat', 'head', [0, 8.6, 0], (m) => {
      m.boxCenter(0, 0.4, 0, 10, 1, 10, '#11756f');
      m.boxCenter(0, 2, 0, 7.8, 3, 7.8, '#18998a');
      m.boxCenter(0, 1.2, 0, 8, 0.7, 8, '#f5bd58');
      for (const z of [-2.3, 0, 2.3]) m.boxCenter(0, 4.1, z, 1.3, 1.8, 1.6, '#ffae54');
    });
  }

  addBone('faceMesh', 'head', [0, 0, 0], (m) => {
    m.faceQuad(-4, 0, 4.035, 8, 8);
  });

  addBone('browL', 'head', [-2.1, 4.55, 4.22], (m) => {
    m.boxCorner(
      -1.05,
      -0.18,
      -0.08,
      2.1,
      0.36,
      0.24,
      gpt ? '#b2adc4' : ds ? '#2d4d88' : gem ? '#6066a8' : cat ? '#8b7788' : '#524441',
    );
  });
  addBone('browR', 'head', [2.1, 4.55, 4.22], (m) => {
    m.boxCorner(
      -1.05,
      -0.18,
      -0.08,
      2.1,
      0.36,
      0.24,
      gpt ? '#b2adc4' : ds ? '#2d4d88' : gem ? '#6066a8' : cat ? '#8b7788' : '#524441',
    );
  });

  addBone('sideHairL', 'head', [-4.25, 2.4, 2.55], (m) => {
    const len = gpt || ds ? 6.4 : gem ? 6.2 : cat ? 4.4 : 5.4;
    m.boxCorner(-0.62, -len, -0.9, 1.2, len + 0.6, 1.9, hair, { aoBottom: 0.78 });
    m.boxCorner(-0.35, -len - 0.6, -0.45, 0.82, 1.6, 1.2, gem || ds ? hairTip : hairHi);
  });
  addBone('sideHairR', 'head', [4.25, 2.4, 2.55], (m) => {
    const len = gpt || ds ? 6.4 : gem ? 6.2 : cat ? 4.4 : 5.4;
    m.boxCorner(-0.58, -len, -0.9, 1.2, len + 0.6, 1.9, hair, { aoBottom: 0.78 });
    m.boxCorner(-0.4, -len - 0.6, -0.45, 0.82, 1.6, 1.2, gem || ds ? hairTip : hairHi);
  });

  if (gpt) {
    addBone('hornL', 'head', [-2.8, 7.8, 0.4], (m) => {
      m.boxCorner(-1.1, -0.2, -0.8, 1.9, 1.5, 1.6, '#d9d4e4', { rz: 0.35, spec: 0.35 });
      m.boxCorner(-1.6, 1.1, -0.65, 1.45, 1.6, 1.3, '#e4e0ef', { rz: 0.15, spec: 0.35 });
      m.boxCorner(-1.55, 2.5, -0.5, 1.0, 1.5, 1.0, '#f2effa', { rz: -0.2, spec: 0.4 });
    });
    addBone('hornR', 'head', [2.8, 7.8, 0.4], (m) => {
      m.boxCorner(-0.8, -0.2, -0.8, 1.9, 1.5, 1.6, '#d9d4e4', { rz: -0.35, spec: 0.35 });
      m.boxCorner(0.15, 1.1, -0.65, 1.45, 1.6, 1.3, '#e4e0ef', { rz: -0.15, spec: 0.35 });
      m.boxCorner(0.55, 2.5, -0.5, 1.0, 1.5, 1.0, '#f2effa', { rz: 0.2, spec: 0.4 });
    });
    addBone('ahoge', 'head', [-0.15, 8.4, -0.4], (m) => {
      m.boxCorner(-0.32, -0.2, -0.32, 0.65, 1.9, 0.7, '#f7f5fc', { rz: -0.15 });
      m.boxCorner(0.05, 1.4, -0.3, 1.25, 0.52, 0.65, '#ffffff', { rz: -0.28 });
    });
  } else if (ds) {
    addBone('finL', 'head', [-4.3, 4.4, 0.2], (m) => {
      m.boxCorner(-2.8, -0.5, -0.7, 3.0, 1.1, 1.5, '#344c88', { rz: 0.28 });
      m.boxCorner(-2.6, -0.75, -0.55, 2.6, 0.45, 1.2, '#e6edf7', { rz: 0.28 });
    });
    addBone('finR', 'head', [4.3, 4.4, 0.2], (m) => {
      m.boxCorner(-0.2, -0.5, -0.7, 3.0, 1.1, 1.5, '#344c88', { rz: -0.28 });
      m.boxCorner(0.0, -0.75, -0.55, 2.6, 0.45, 1.2, '#e6edf7', { rz: -0.28 });
    });
    addBone('ahoge', 'head', [-0.2, 9.2, -0.4], (m) => {
      m.boxCorner(-0.35, -0.2, -0.35, 0.72, 2.1, 0.78, hairHi, { rz: -0.18 });
      m.boxCorner(0.1, 1.6, -0.35, 1.65, 0.62, 0.74, hairTip, { rz: -0.32 });
    });
  } else if (cat || gem) {
    const earBase = gem ? '#7c85d8' : '#cfc6d8';
    const earMid = gem ? '#9890e4' : '#dcd2e2';
    const earTip = gem ? '#b49ce8' : '#e8dfec';
    const earIn = gem ? '#f0d8e6' : '#df8aaa';
    const earInHi = gem ? '#f5b2cc' : '#f3b7c6';

    addBone('earL', 'head', [-2.7, 8.15, 0.3], (m) => {
      m.boxCorner(-1.35, -0.2, -1.15, 2.7, 1.3, 2.4, earBase, { aoBottom: 0.85 });
      m.boxCorner(-0.98, 1.0, -0.9, 1.96, 1.15, 1.95, earMid);
      m.boxCorner(-0.55, 2.05, -0.6, 1.1, 1.0, 1.35, earTip);
      m.boxCorner(-0.68, 0.1, 1.12, 1.36, 1.55, 0.32, earIn);
      m.boxCorner(-0.35, 1.55, 0.92, 0.7, 0.72, 0.28, earInHi);
    });
    addBone('earR', 'head', [2.7, 8.15, 0.3], (m) => {
      m.boxCorner(-1.35, -0.2, -1.15, 2.7, 1.3, 2.4, earBase, { aoBottom: 0.85 });
      m.boxCorner(-0.98, 1.0, -0.9, 1.96, 1.15, 1.95, earMid);
      m.boxCorner(-0.55, 2.05, -0.6, 1.1, 1.0, 1.35, earTip);
      m.boxCorner(-0.68, 0.1, 1.12, 1.36, 1.55, 0.32, earIn);
      m.boxCorner(-0.35, 1.55, 0.92, 0.7, 0.72, 0.28, earInHi);
    });
    addBone('ahoge', 'head', [-0.2, 8.4, -0.7], (m) => {
      m.boxCorner(-0.35, -0.2, -0.35, 0.72, 2.1, 0.78, earMid, { rz: -0.15 });
      m.boxCorner(0.1, 1.55, -0.35, 1.55, 0.62, 0.74, earTip, { rz: -0.28 });
    });
  }

  for (const side of [-1, 1]) {
    const sTag = side < 0 ? 'L' : 'R';
    const shX = side < 0 ? -5.9 : 5.9;
    const sleeve = gem ? skin : cat ? '#e5e0ea' : '#39363e';

    addBone(`arm${sTag}U`, 'torso', [shX, 10.6, 0], (m) => {
      if (gpt) {
        m.boxCorner(-1.55, -5.8, -1.75, 3.1, 6.8, 3.5, skin, { aoBottom: 0.88 });
        m.boxCorner(-1.85, -5.9, -2.05, 3.7, 3.4, 4.1, pureWhite, { aoBottom: 0.85 });
        m.boxCorner(-1.92, -2.7, -2.12, 3.84, 0.45, 4.24, silver, { spec: 0.65 });
      } else if (ds) {
        m.boxCorner(-1.55, -5.8, -1.75, 3.1, 6.8, 3.5, skin, { aoBottom: 0.88 });
        m.boxCorner(-1.95, -5.8, -2.1, 3.9, 4.2, 4.2, dark, { aoBottom: 0.82 });
      } else if (gem) {
        m.boxCorner(-1.55, -5.8, -1.75, 3.1, 6.8, 3.5, skin, { aoBottom: 0.88 });
        m.boxCorner(-1.82, -5.9, -2.02, 3.64, 3.2, 4.04, white, { aoBottom: 0.84 });
        m.boxCorner(-1.92, -3.1, -2.12, 3.84, 0.55, 4.24, gold, { spec: 0.7 });
      } else {
        m.boxCorner(-1.75, -5.8, -1.95, 3.5, 7.0, 3.9, sleeve, { aoBottom: 0.84 });
        if (cat) {
          m.boxCorner(-1.82, -2.5, 1.88, 0.55, 3.2, 0.16, '#cbc5d6');
          m.boxCorner(-1.55, -0.8, 1.88, 3.1, 0.55, 0.16, '#c1b9cc');
        } else {
          m.boxCorner(-1.35, 1.1, -1.45, 2.7, 0.38, 2.9, goldDark, { spec: 0.55 });
          m.boxCorner(-0.35, 1.35, 0.9, 0.7, 0.24, 0.7, gold, { spec: 0.8 });
        }
      }
    });

    addBone(`arm${sTag}L`, `arm${sTag}U`, [0, -5.2, 0], (m) => {
      if (gpt) {
        m.boxCorner(-2.05, -4.7, -2.2, 4.1, 5.4, 4.4, pureWhite, { aoBottom: 0.84 });
        m.boxCorner(-2.12, -4.85, -2.26, 4.24, 0.55, 4.52, '#e2def0');
        m.boxCorner(-1.6, -4.5, -1.7, 3.2, 0.8, 3.4, silver, { spec: 0.65 });
        m.boxCorner(-1.32, -6.35, -1.42, 2.64, 1.85, 2.84, skin, { aoBottom: 0.86 });
      } else if (ds) {
        m.boxCorner(-1.65, -4.4, -1.85, 3.3, 5.0, 3.7, dark, { aoBottom: 0.82 });
        m.boxCorner(-1.82, -3.7, -2.0, 3.64, 0.4, 4.0, gold, { spec: 0.68 });
        m.boxCorner(-1.98, -4.85, -2.14, 3.96, 1.25, 4.28, pureWhite, { aoBottom: 0.85 });
        m.boxCorner(-1.32, -6.35, -1.42, 2.64, 1.85, 2.84, skin, { aoBottom: 0.86 });
      } else if (gem) {
        m.boxCorner(-1.9, -4.6, -2.1, 3.8, 5.2, 4.2, navy, { aoBottom: 0.8 });
        m.boxCorner(-2.02, -4.75, -2.22, 4.04, 1.4, 4.44, white, { aoBottom: 0.82 });
        m.boxCorner(-2.08, -3.55, -2.28, 4.16, 0.42, 4.56, gold, { spec: 0.75 });
        m.boxCorner(-1.32, -6.35, -1.42, 2.64, 1.85, 2.84, skin, { aoBottom: 0.86 });
        if (side < 0) {
          m.boxCorner(-0.4, -7.2, 1.1, 2.8, 4.2, 0.7, '#8ec84b', { rz: -0.22, spec: 0.35 });
          m.boxCorner(-0.05, -6.5, 1.68, 2.1, 2.5, 0.2, '#e6f4f8', { rz: -0.22, spec: 0.65 });
          m.boxCorner(0.2, -3.8, 1.62, 0.35, 0.35, 0.22, '#ffffff', { rz: -0.22 });
          m.boxCorner(1.3, -3.55, 1.62, 0.35, 0.35, 0.22, '#ffffff', { rz: -0.22 });
          m.boxCorner(-0.15, -3.1, 1.25, 0.28, 0.85, 0.28, '#8ec84b', { rz: 0.25 });
          m.boxCorner(1.55, -2.75, 1.25, 0.28, 0.85, 0.28, '#8ec84b', { rz: -0.55 });
        }
      } else {
        m.boxCorner(-1.7, -4.6, -1.9, 3.4, 5.3, 3.8, sleeve, { aoBottom: 0.82 });
        m.boxCorner(-1.88, -4.75, -2.08, 3.76, 1.45, 4.16, dark, { aoBottom: 0.76 });
        if (!cat) {
          m.boxCorner(-1.82, -3.1, 1.85, 3.64, 0.52, 0.22, gold, { spec: 0.75 });
          m.boxCorner(-1.35, -3.02, 1.98, 2.7, 0.28, 0.14, '#2d2b32');
        }
        m.boxCorner(-1.32, -6.35, -1.42, 2.64, 1.85, 2.84, skin, { aoBottom: 0.86 });
      }
    });
  }

  for (const side of [-1, 1]) {
    const sTag = side < 0 ? 'L' : 'R';
    const hipX = side < 0 ? -2.05 : 2.05;

    addBone(`leg${sTag}U`, 'pelvis', [hipX, 0, 0], (m) => {
      m.boxCorner(
        -1.72,
        -6.2,
        -1.85,
        3.44,
        6.6,
        3.7,
        ds ? pureWhite : cat || gem || gpt ? skin : '#3c3940',
        { aoBottom: 0.84 },
      );
      if (gpt && side < 0) {
        m.boxCorner(-1.84, -3.7, -1.96, 3.68, 0.55, 3.92, silver, { spec: 0.65 });
      } else if (gem && side < 0) {
        m.boxCorner(-1.84, -3.9, -1.96, 3.68, 0.65, 3.92, dark);
        m.boxCorner(-0.55, -4.0, 1.86, 1.1, 1.1, 0.26, '#a9b4ff', { rz: 0.785, spec: 0.7 });
      } else if (cat) {
        m.boxCorner(-1.76, -6.25, -1.9, 3.52, 2.8, 3.8, '#f1ecf0');
        m.boxCorner(-1.8, -3.7, -1.94, 3.6, 0.62, 3.88, side < 0 ? rose : sky, { spec: 0.2 });
      } else if (!gem && !gpt && !ds) {
        m.boxCorner(-1.35, -5.8, 1.82, 0.55, 5.2, 0.14, '#4b4750');
      }
    });

    addBone(`leg${sTag}L`, `leg${sTag}U`, [0, -5.8, 0], (m) => {
      m.boxCorner(
        -1.7,
        -4.7,
        -1.85,
        3.4,
        5.3,
        3.7,
        ds ? pureWhite : gem || gpt ? skin : cat ? '#f1ecf0' : '#3a383f',
        { aoBottom: 0.82 },
      );
      if (gpt) {
        m.boxCorner(-1.84, -3.5, -1.98, 3.68, 0.45, 3.96, silver, { spec: 0.65 });
        m.boxCorner(-1.88, -6.2, -2.1, 3.76, 2.05, 4.65, pureWhite, { aoBottom: 0.8, spec: 0.22 });
        m.boxCorner(-1.92, -6.2, -2.15, 3.84, 0.48, 4.75, '#d5d0e4');
      } else if (ds) {
        m.boxCorner(-1.88, -6.2, -2.1, 3.76, 2.1, 4.65, dark, { aoBottom: 0.74, spec: 0.28 });
        m.boxCorner(-1.84, -4.1, -1.96, 3.68, 0.42, 3.96, dark);
        m.boxCorner(-1.92, -6.2, -2.15, 3.84, 0.5, 4.75, '#3b487a');
        m.boxCorner(-0.4, -4.15, 1.96, 0.8, 0.5, 0.2, gold, { spec: 0.75 });
      } else if (gem) {
        m.boxCorner(-1.86, -4.6, -2.02, 3.72, 2.5, 4.04, navy, { aoBottom: 0.78 });
        m.boxCorner(-1.92, -2.3, -2.08, 3.84, 0.42, 4.16, gold, { spec: 0.75 });
        m.boxCorner(-1.92, -6.2, -2.15, 3.84, 2.15, 4.75, dark, { aoBottom: 0.72, spec: 0.28 });
        m.boxCorner(-1.96, -6.2, -2.2, 3.92, 0.52, 4.86, '#485086', { aoBottom: 0.68 });
        m.boxCorner(-0.55, -5.0, 2.48, 1.1, 1.1, 0.24, gold, { rz: 0.785, spec: 0.8 });
      } else {
        m.boxCorner(-1.9, -6.2, -2.15, 3.8, 2.25, 4.75, cat ? '#e8e2e8' : '#25242c', {
          aoBottom: 0.72,
          spec: cat ? 0.15 : 0.25,
        });
        m.boxCorner(-1.95, -6.2, -2.2, 3.9, 0.58, 4.88, cat ? '#a8a2b2' : '#4a4952', {
          aoBottom: 0.68,
        });
        if (cat) {
          m.boxCorner(-0.75, -5.2, 2.48, 1.5, 0.75, 0.22, '#bdb6c6');
          m.boxCorner(-0.9, -4.4, 2.48, 1.8, 0.35, 0.22, '#fff9f5');
        } else {
          m.boxCorner(-1.1, -5.15, 2.48, 2.2, 0.78, 0.26, gold, { spec: 0.8 });
          m.boxCorner(-0.72, -5.0, 2.66, 1.44, 0.48, 0.16, '#2d2b32');
        }
      }
    });
  }

  const rimColor = gpt
    ? '#ebe6ff'
    : ds
      ? '#a3d6ff'
      : gem
        ? '#bdccff'
        : cat
          ? '#f2c7f0'
          : '#f5d699';

  return {
    id,
    rimColor,
    bones,
  };
}
