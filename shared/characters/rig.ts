import * as THREE from 'three';
import { createVoxelMaterial } from '@shared/voxel/materials';
import { VoxelMeshBuilder } from '@shared/voxel/meshBuilder';
import { createFaceTexture } from './faceTexture';
import { evaluatePose } from './pose';
import { buildCharacterSpec } from './specs';
import type {
  BakedFlyerMeshes,
  CharacterExpression,
  CharacterId,
  CharacterRig,
  CharacterSpec,
  FlyerBakeOptions,
  PoseInputState,
} from './types';

const DEG = Math.PI / 180;
const DEFAULT_EXPR: CharacterExpression = { blink: 0, happy: 0, lookX: 0, lookY: 0 };

const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const tmpQuat = new THREE.Quaternion();
const tmpPos = new THREE.Vector3();
const tmpScale = new THREE.Vector3(1, 1, 1);
const tmpLocalMat = new THREE.Matrix4();
const tmpRyPi = new THREE.Matrix4().makeRotationY(Math.PI);
const tmpShiftY = new THREE.Matrix4().makeTranslation(0, -16.5, 0);

/**
 * Instantiate an articulated Three.js character rig with dynamic face texture and pose updates.
 */
export function createCharacterRig(
  id: CharacterId,
  fogColor?: THREE.Color,
  spec: CharacterSpec = buildCharacterSpec(id),
): CharacterRig {
  const face = createFaceTexture(id);
  face.update(DEFAULT_EXPR);

  const bodyMat = createVoxelMaterial({ fogColor });
  const faceMat = createVoxelMaterial({ fogColor, map: face.texture });

  const bones: Record<string, THREE.Group> = {};
  const geometries: THREE.BufferGeometry[] = [];

  for (const boneSpec of spec.bones) {
    const group = new THREE.Group();
    group.name = boneSpec.id;
    group.rotation.order = 'YXZ';
    group.position.set(boneSpec.pivot[0], boneSpec.pivot[1], boneSpec.pivot[2]);
    bones[boneSpec.id] = group;

    if (boneSpec.parent) {
      const parentGroup = bones[boneSpec.parent];
      if (parentGroup) {
        parentGroup.add(group);
      }
    }

    const posAttr = boneSpec.geometry.getAttribute('position');
    if (posAttr && posAttr.count > 0) {
      const mesh = new THREE.Mesh(boneSpec.geometry, boneSpec.isFace ? faceMat : bodyMat);
      mesh.name = `${boneSpec.id}Mesh`;
      group.add(mesh);
      geometries.push(boneSpec.geometry);
    } else {
      boneSpec.geometry.dispose();
    }
  }

  const root = bones['root'] ?? new THREE.Group();

  return {
    id,
    root,
    bones,
    faceTexture: face.texture,
    updatePose(time: number, state?: PoseInputState): void {
      const result = evaluatePose(id, time, state);
      const pose = result.pose;
      for (const boneId in pose) {
        const bone = bones[boneId];
        const rot = pose[boneId];
        if (bone && rot) {
          bone.rotation.set(rot[0], rot[1], rot[2]);
        }
      }
      face.update(result.expr);
    },
    setExpression(expr: CharacterExpression): void {
      face.update(expr);
    },
    dispose(): void {
      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
      bodyMat.dispose();
      faceMat.dispose();
      face.dispose();
    },
  };
}

/**
 * Bake a showcase 3D character rig into a prone gliding flight BufferGeometry (plus flapping wings for ChatGPT).
 */
export function bakeFlyerCharacter(
  id: CharacterId,
  opts: FlyerBakeOptions = {},
  spec: CharacterSpec = buildCharacterSpec(id),
): BakedFlyerMeshes {
  const s = opts.scale ?? 0.095;
  const isGpt = id === 'ChatGPT';

  // Prone Elytra / Dragon-flight pose in showcase space (before tilting -76° into flight plane)
  const pose: Record<string, readonly [number, number, number]> = {
    root: [0, 0, 0],
    pelvis: [0, 0, 0],
    torso: [4 * DEG, 0, 0],
    head: [-42 * DEG, 0, 0],
    armLU: [
      opts.hasCrossbow || opts.hasCannon ? -145 * DEG : -28 * DEG,
      0,
      opts.hasCrossbow ? 10 * DEG : opts.hasCannon ? -4 * DEG : -16 * DEG,
    ],
    armLL: [opts.hasCrossbow || opts.hasCannon ? -18 * DEG : -22 * DEG, 0, 0],
    armRU: [
      opts.hasCrossbow || opts.hasCannon ? -145 * DEG : -28 * DEG,
      0,
      opts.hasCrossbow ? -10 * DEG : opts.hasCannon ? 4 * DEG : 16 * DEG,
    ],
    armRL: [opts.hasCrossbow || opts.hasCannon ? -18 * DEG : -22 * DEG, 0, 0],
    legLU: [10 * DEG, 0, -4 * DEG],
    legLL: [8 * DEG, 0, 0],
    legRU: [14 * DEG, 0, 4 * DEG],
    legRL: [10 * DEG, 0, 0],
    coatL: [8 * DEG, 0, -6 * DEG],
    coatR: [8 * DEG, 0, 6 * DEG],
    coatBack: [12 * DEG, 0, 0],
  };

  // Belly-down Elytra orientation: Ry(180°) then Rx(-76°) so back/wings face +Y (camera) & head points -Z (up)
  tmpEuler.set(-76 * DEG, 0, 0, 'YXZ');
  tmpQuat.setFromEuler(tmpEuler);
  tmpPos.set(0, 0, 0);
  tmpScale.set(s, s, s);
  const flightRot = new THREE.Matrix4().compose(tmpPos, tmpQuat, tmpScale);
  flightRot.multiply(tmpRyPi);

  const baseMat = flightRot.clone().multiply(tmpShiftY);

  const worldMats: Record<string, THREE.Matrix4> = {};
  const bodyBuilder = new VoxelMeshBuilder();
  const wingLBuilder = new VoxelMeshBuilder();
  const wingRBuilder = new VoxelMeshBuilder();

  try {
    for (const bone of spec.bones) {
      const rot = pose[bone.id];
      tmpEuler.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0, 'YXZ');
      tmpQuat.setFromEuler(tmpEuler);
      tmpPos.set(bone.pivot[0], bone.pivot[1], bone.pivot[2]);
      tmpScale.set(1, 1, 1);
      tmpLocalMat.compose(tmpPos, tmpQuat, tmpScale);

      const parentMat = (bone.parent ? worldMats[bone.parent] : undefined) ?? baseMat;
      const world = new THREE.Matrix4().multiplyMatrices(parentMat, tmpLocalMat);
      worldMats[bone.id] = world;

      const posAttr = bone.geometry.getAttribute('position');
      if (!posAttr || posAttr.count === 0 || bone.id === 'faceMesh') continue;

      if (isGpt && (bone.id === 'wingL' || bone.id === 'wingR')) {
        // Bake ChatGPT's showcase dragon wings in local wing pivot space so they can flap
        const wingBuilder = bone.id === 'wingL' ? wingLBuilder : wingRBuilder;
        wingBuilder.appendGeometry(bone.geometry, flightRot);
      } else {
        bodyBuilder.appendGeometry(bone.geometry, world);
      }
    }
  } finally {
    for (const bone of spec.bones) {
      bone.geometry.dispose();
    }
  }

  // Add 3D Crossbow (Chiyo/Nyaruko) or Dual Starlight Autocannon (Gemini)
  if (opts.hasCrossbow) {
    const bowAccent = opts.bowAccent || '#e2bd68';
    bodyBuilder.boxCenter(0, 0.12, -1.92, 1.18, 0.14, 0.16, '#7a5230');
    bodyBuilder.boxCenter(0, 0.14, -1.72, 0.18, 0.14, 0.58, '#5c3c22');
    bodyBuilder.boxCenter(-0.58, 0.12, -1.86, 0.16, 0.16, 0.2, bowAccent, 0.45);
    bodyBuilder.boxCenter(0.58, 0.12, -1.86, 0.16, 0.16, 0.2, bowAccent, 0.45);
  } else if (opts.hasCannon) {
    for (const sx of [-0.66, 0.66]) {
      bodyBuilder.boxCenter(sx, 0.1, -1.65, 0.28, 0.26, 0.95, '#2b3468');
      bodyBuilder.boxCenter(sx, 0.14, -1.75, 0.16, 0.14, 1.05, '#dce4f5');
      bodyBuilder.boxCenter(sx, 0.1, -2.26, 0.2, 0.2, 0.22, '#7ce8ff', 0.95);
    }
  }

  return {
    body: bodyBuilder.build(),
    wingL: wingLBuilder.isEmpty ? null : wingLBuilder.build(),
    wingR: wingRBuilder.isEmpty ? null : wingRBuilder.build(),
  };
}
