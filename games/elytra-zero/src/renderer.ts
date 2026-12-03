import * as THREE from 'three';
import { prefersReducedMotion, type VoxelStage } from '@shared/engine/stage';
import {
  createVoxelMaterial,
  srgbTupleToColor,
  type VoxelMaterialOptions,
  type VoxelShaderMaterial,
} from '@shared/voxel/materials';
import { getBiomeForWave, ROSTER } from './constants';
import { createFlyerGeometries } from './models/flyers';
import { createMobGeometries } from './models/mobs';
import { createProjectileGeometries, disposeGeometries } from './models/projectiles';
import { createSceneryGeometries } from './models/scenery';
import type {
  EnemyBulletMeshId,
  PlayerBulletMeshId,
  RgbTuple,
  SimulationState,
} from './types';

export interface ElytraRenderer {
  render(state: SimulationState): void;
  resize(width: number, height: number): void;
  dispose(): void;
}

const MAX_ISLANDS = 8;
const MAX_CLOUDS = 12;
const MAX_BEAMS = 12;
const MAX_WHALES = 6;
const MAX_JETS = 8;
const MAX_PICKUPS = 16;
const MAX_ENEMIES = 40;
const MAX_SHOCKWAVES = 16;
const SHOCKWAVE_SEGMENTS = 12;
const MAX_PARTICLES = 512;
const MAX_BULLETS_PER_TYPE = 256;

const SHADOW_TINT: RgbTuple = [0.05, 0.08, 0.08];
const WHITE_TINT: RgbTuple = [1, 1, 1];
const LASER_SUPER_OUTER: RgbTuple = [0.85, 0.65, 1.0];
const LASER_NORMAL_OUTER: RgbTuple = [0.82, 0.76, 1.0];
const LASER_INNER: RgbTuple = [1.0, 0.98, 1.0];
const BEAM_ACTIVE_TINT: RgbTuple = [0.96, 0.52, 0.26];
const BEAM_WARN_TINT: RgbTuple = [1.0, 0.78, 0.55];
const DEFAULT_SW_TINT: RgbTuple = [1.0, 0.72, 0.35];

const PLAYER_BULLET_IDS: readonly PlayerBulletMeshId[] = [
  'arrowGold',
  'arrowRose',
  'arrowSky',
  'arrowAmethyst',
  'cannonRound',
  'guidedMissile',
  'onigiri',
  'triceratops',
  'stegosaur',
  'flowerFloat',
  'starFloat',
  'rex',
  'pterosaur',
  'mosasaur',
  'dragon',
  'ankylosaur',
  'raptor',
  'spine',
  'goldBread',
  'flatbread',
  'riceShard',
];

const ENEMY_BULLET_IDS: readonly EnemyBulletMeshId[] = [
  'enemyShot',
  'boneArrow',
  'enemyOrb',
  'shulkerOrb',
  'claudeShot',
  'claudeCreamShot',
];

// Reusable module-scoped scratch objects to keep render() zero-allocation.
const tmpPos = new THREE.Vector3();
const tmpScale = new THREE.Vector3();
const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const tmpQuat = new THREE.Quaternion();
const tmpMat4 = new THREE.Matrix4();
const tmpColor = new THREE.Color();

function setInstanceTRS(
  inst: THREE.InstancedMesh,
  index: number,
  tx: number,
  ty: number,
  tz: number,
  rx: number,
  ry: number,
  rz: number,
  sx: number,
  sy: number,
  sz: number,
): void {
  tmpPos.set(tx, ty, tz);
  tmpEuler.set(rx, ry, rz, 'YXZ');
  tmpQuat.setFromEuler(tmpEuler);
  tmpScale.set(sx, sy, sz);
  tmpMat4.compose(tmpPos, tmpQuat, tmpScale);
  inst.setMatrixAt(index, tmpMat4);
}

interface EnemySlot {
  root: THREE.Group;
  primary: THREE.Mesh;
  auxA: THREE.Mesh;
  auxB: THREE.Mesh;
  mat: VoxelShaderMaterial;
  auxMat: VoxelShaderMaterial;
}

interface BeamSlot {
  mesh: THREE.Mesh;
  mat: VoxelShaderMaterial;
}

interface JetSlot {
  body: THREE.Mesh;
  shadow: THREE.Mesh;
}

interface PickupSlot {
  mesh: THREE.Mesh;
  mat: VoxelShaderMaterial;
}

interface ShockwaveRingSlot {
  inst: THREE.InstancedMesh;
  mat: VoxelShaderMaterial;
}

/**
 * Create the Three.js renderer for Elytra Zero with pre-allocated object pools and InstancedMesh batches.
 */
export function createElytraRenderer(stage: VoxelStage): ElytraRenderer {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, stage.aspect, 1, 120);
  camera.position.set(0, 36.5, 11.2);
  camera.lookAt(0, 0, -1.2);

  const fogColor = new THREE.Color(0x1a2e29);
  const skyColor = new THREE.Color(0x172924);
  const materials: VoxelShaderMaterial[] = [];

  const trackMat = (opts: VoxelMaterialOptions = {}): VoxelShaderMaterial => {
    const mat = createVoxelMaterial({ ...opts, fogColor });
    materials.push(mat);
    return mat;
  };

  const flyerGeoms = createFlyerGeometries();
  const projGeoms = createProjectileGeometries();
  const lengths = {
    raptor: 1, pterosaur: 1.45, ankylosaur: 1.85, triceratops: 2.2,
    stegosaur: 2.4, rex: 3, mosasaur: 3.8, dragon: 5,
  } as const;
  const dinosaurScale: Partial<Record<PlayerBulletMeshId, number>> = {};
  const diameter: Partial<Record<PlayerBulletMeshId, number>> = {};
  const dimensions = new THREE.Vector3();
  flyerGeoms.chenzong.computeBoundingBox();
  flyerGeoms.chenzong.boundingBox!.getSize(dimensions);
  const pilotLength = Math.max(dimensions.x, dimensions.z) * 1.06;
  for (const id of Object.keys(lengths) as (keyof typeof lengths)[]) {
    const geom = projGeoms[id];
    geom.computeBoundingBox();
    geom.boundingBox!.getSize(dimensions);
    dinosaurScale[id] = pilotLength * lengths[id] / Math.max(dimensions.x, dimensions.z);
    geom.computeBoundingSphere();
    diameter[id] = geom.boundingSphere!.radius * 2;
  }
  const mobGeoms = createMobGeometries();
  const sceneryGeoms = createSceneryGeometries();

  const islandMat = trackMat();
  const islandPool: THREE.Mesh[] = [];
  for (let i = 0; i < MAX_ISLANDS; i++) {
    const mesh = new THREE.Mesh(sceneryGeoms.groundOverworldA, islandMat);
    mesh.rotation.order = 'YXZ';
    mesh.visible = false;
    scene.add(mesh);
    islandPool.push(mesh);
  }

  const cloudMat = trackMat({ transparent: true, depthWrite: false, opacity: 0.72 });
  const cloudPool: THREE.Mesh[] = [];
  for (let i = 0; i < MAX_CLOUDS; i++) {
    const mesh = new THREE.Mesh(sceneryGeoms.cloud, cloudMat);
    mesh.rotation.order = 'YXZ';
    mesh.visible = false;
    scene.add(mesh);
    cloudPool.push(mesh);
  }

  const beamPool: BeamSlot[] = [];
  for (let i = 0; i < MAX_BEAMS; i++) {
    const mat = trackMat({ transparent: true, depthWrite: false, opacity: 0.35, flash: 0.4 });
    const mesh = new THREE.Mesh(projGeoms.laserBeam, mat);
    mesh.rotation.order = 'YXZ';
    mesh.visible = false;
    scene.add(mesh);
    beamPool.push({ mesh, mat });
  }

  const whaleMat = trackMat();
  const whalePool: THREE.Mesh[] = [];
  for (let i = 0; i < MAX_WHALES; i++) {
    const mesh = new THREE.Mesh(projGeoms.giantWhale, whaleMat);
    mesh.rotation.order = 'YXZ';
    mesh.visible = false;
    scene.add(mesh);
    whalePool.push(mesh);
  }

  const jetMat = trackMat();
  const jetShadowMat = trackMat({
    tint: srgbTupleToColor(SHADOW_TINT, new THREE.Color()),
    opacity: 0.32,
    transparent: true,
    depthWrite: false,
  });
  const jetPool: JetSlot[] = [];
  for (let i = 0; i < MAX_JETS; i++) {
    const shadow = new THREE.Mesh(projGeoms.geminiJet, jetShadowMat);
    shadow.rotation.order = 'YXZ';
    shadow.visible = false;
    scene.add(shadow);

    const body = new THREE.Mesh(projGeoms.geminiJet, jetMat);
    body.rotation.order = 'YXZ';
    body.visible = false;
    scene.add(body);

    jetPool.push({ body, shadow });
  }

  const playerBodyMat = trackMat();
  const elytraMat = trackMat();
  const playerShadowMat = trackMat({
    tint: srgbTupleToColor(SHADOW_TINT, new THREE.Color()),
    opacity: 0.34,
    transparent: true,
    depthWrite: false,
  });

  const playerShadowMesh = new THREE.Mesh(flyerGeoms.Chiyo, playerShadowMat);
  playerShadowMesh.rotation.order = 'YXZ';
  scene.add(playerShadowMesh);

  const playerRoot = new THREE.Group();
  playerRoot.rotation.order = 'YXZ';
  scene.add(playerRoot);

  const pilotMeshes: THREE.Mesh[] = ROSTER.map((entry, idx) => {
    const mesh = new THREE.Mesh(flyerGeoms[entry.id], playerBodyMat);
    mesh.rotation.order = 'YXZ';
    mesh.visible = idx === 0;
    playerRoot.add(mesh);
    return mesh;
  });

  const gptWingLMesh = flyerGeoms.gptWingL
    ? new THREE.Mesh(flyerGeoms.gptWingL, playerBodyMat)
    : null;
  const gptWingRMesh = flyerGeoms.gptWingR
    ? new THREE.Mesh(flyerGeoms.gptWingR, playerBodyMat)
    : null;
  if (gptWingLMesh && gptWingRMesh) {
    gptWingLMesh.rotation.order = 'YXZ';
    gptWingLMesh.position.set(0.22, 0.28, -0.18);
    gptWingLMesh.visible = false;
    playerRoot.add(gptWingLMesh);

    gptWingRMesh.rotation.order = 'YXZ';
    gptWingRMesh.position.set(-0.22, 0.28, -0.18);
    gptWingRMesh.visible = false;
    playerRoot.add(gptWingRMesh);
  }

  const dragonWingLMesh = new THREE.Mesh(flyerGeoms.dragonWingL, playerBodyMat);
  dragonWingLMesh.rotation.order = 'YXZ';
  dragonWingLMesh.position.set(-0.28, 0.22, -0.1);
  dragonWingLMesh.visible = false;
  playerRoot.add(dragonWingLMesh);

  const dragonWingRMesh = new THREE.Mesh(flyerGeoms.dragonWingR, playerBodyMat);
  dragonWingRMesh.rotation.order = 'YXZ';
  dragonWingRMesh.position.set(0.28, 0.22, -0.1);
  dragonWingRMesh.visible = false;
  playerRoot.add(dragonWingRMesh);

  const elytraLMesh = new THREE.Mesh(flyerGeoms.elytraL, elytraMat);
  elytraLMesh.rotation.order = 'YXZ';
  elytraLMesh.position.set(-0.2, 0.34, -0.12);
  playerRoot.add(elytraLMesh);

  const elytraRMesh = new THREE.Mesh(flyerGeoms.elytraR, elytraMat);
  elytraRMesh.rotation.order = 'YXZ';
  elytraRMesh.position.set(0.2, 0.34, -0.12);
  playerRoot.add(elytraRMesh);

  const geminiJetpackMesh = new THREE.Mesh(flyerGeoms.geminiJetpack, playerBodyMat);
  geminiJetpackMesh.rotation.order = 'YXZ';
  geminiJetpackMesh.visible = false;
  playerRoot.add(geminiJetpackMesh);

  const jetFlameMesh = new THREE.Mesh(flyerGeoms.jetFlame, playerBodyMat);
  jetFlameMesh.rotation.order = 'YXZ';
  jetFlameMesh.visible = false;
  playerRoot.add(jetFlameMesh);

  const laserOuterMat = trackMat({
    transparent: true,
    depthWrite: false,
    opacity: 0.46,
    flash: 0.5,
  });
  const laserOuterMesh = new THREE.Mesh(projGeoms.laserBeam, laserOuterMat);
  laserOuterMesh.rotation.order = 'YXZ';
  laserOuterMesh.visible = false;
  scene.add(laserOuterMesh);

  const laserInnerMat = trackMat({
    transparent: true,
    depthWrite: false,
    opacity: 0.92,
    flash: 0.95,
    tint: srgbTupleToColor(LASER_INNER, new THREE.Color()),
  });
  const laserInnerMesh = new THREE.Mesh(projGeoms.laserBeam, laserInnerMat);
  laserInnerMesh.rotation.order = 'YXZ';
  laserInnerMesh.visible = false;
  scene.add(laserInnerMesh);

  const enemyPool: EnemySlot[] = [];
  for (let i = 0; i < MAX_ENEMIES; i++) {
    const mat = trackMat();
    const auxMat = trackMat();
    const root = new THREE.Group();
    root.rotation.order = 'YXZ';
    root.visible = false;

    const primary = new THREE.Mesh(mobGeoms.phantomBody, mat);
    primary.rotation.order = 'YXZ';
    root.add(primary);

    const auxA = new THREE.Mesh(mobGeoms.phantomWingL, auxMat);
    auxA.rotation.order = 'YXZ';
    auxA.visible = false;
    root.add(auxA);

    const auxB = new THREE.Mesh(mobGeoms.phantomWingR, auxMat);
    auxB.rotation.order = 'YXZ';
    auxB.visible = false;
    root.add(auxB);

    scene.add(root);
    enemyPool.push({ root, primary, auxA, auxB, mat, auxMat });
  }

  const bulletMat = trackMat();
  const playerBulletInsts: Record<PlayerBulletMeshId, THREE.InstancedMesh> = {
    arrowGold: new THREE.InstancedMesh(projGeoms.arrowGold, bulletMat, MAX_BULLETS_PER_TYPE),
    arrowRose: new THREE.InstancedMesh(projGeoms.arrowRose, bulletMat, MAX_BULLETS_PER_TYPE),
    arrowSky: new THREE.InstancedMesh(projGeoms.arrowSky, bulletMat, MAX_BULLETS_PER_TYPE),
    arrowAmethyst: new THREE.InstancedMesh(projGeoms.arrowAmethyst, bulletMat, MAX_BULLETS_PER_TYPE),
    cannonRound: new THREE.InstancedMesh(projGeoms.cannonRound, bulletMat, MAX_BULLETS_PER_TYPE),
    guidedMissile: new THREE.InstancedMesh(projGeoms.guidedMissile, bulletMat, MAX_BULLETS_PER_TYPE),
    onigiri: new THREE.InstancedMesh(projGeoms.onigiri, bulletMat, MAX_BULLETS_PER_TYPE),
    triceratops: new THREE.InstancedMesh(projGeoms.triceratops, bulletMat, MAX_BULLETS_PER_TYPE),
    stegosaur: new THREE.InstancedMesh(projGeoms.stegosaur, bulletMat, MAX_BULLETS_PER_TYPE),
    flowerFloat: new THREE.InstancedMesh(projGeoms.flowerFloat, bulletMat, MAX_BULLETS_PER_TYPE),
    starFloat: new THREE.InstancedMesh(projGeoms.starFloat, bulletMat, MAX_BULLETS_PER_TYPE),
    rex: new THREE.InstancedMesh(projGeoms.rex, bulletMat, MAX_BULLETS_PER_TYPE),
    pterosaur: new THREE.InstancedMesh(projGeoms.pterosaur, bulletMat, MAX_BULLETS_PER_TYPE),
    mosasaur: new THREE.InstancedMesh(projGeoms.mosasaur, bulletMat, MAX_BULLETS_PER_TYPE),
    dragon: new THREE.InstancedMesh(projGeoms.dragon, bulletMat, MAX_BULLETS_PER_TYPE),
    ankylosaur: new THREE.InstancedMesh(projGeoms.ankylosaur, bulletMat, MAX_BULLETS_PER_TYPE),
    raptor: new THREE.InstancedMesh(projGeoms.raptor, bulletMat, MAX_BULLETS_PER_TYPE),
    spine: new THREE.InstancedMesh(projGeoms.spine, bulletMat, MAX_BULLETS_PER_TYPE),
    goldBread: new THREE.InstancedMesh(projGeoms.goldBread, bulletMat, MAX_BULLETS_PER_TYPE),
    flatbread: new THREE.InstancedMesh(projGeoms.flatbread, bulletMat, MAX_BULLETS_PER_TYPE),
    riceShard: new THREE.InstancedMesh(projGeoms.riceShard, bulletMat, MAX_BULLETS_PER_TYPE),
  };
  const playerBulletCounts: Record<PlayerBulletMeshId, number> = {
    arrowGold: 0,
    arrowRose: 0,
    arrowSky: 0,
    arrowAmethyst: 0,
    cannonRound: 0,
    guidedMissile: 0,
    onigiri: 0,
    triceratops: 0,
    stegosaur: 0,
    flowerFloat: 0,
    starFloat: 0,
    rex: 0,
    pterosaur: 0,
    mosasaur: 0,
    dragon: 0,
    ankylosaur: 0,
    raptor: 0,
    spine: 0,
    goldBread: 0,
    flatbread: 0,
    riceShard: 0,
  };
  for (const id of PLAYER_BULLET_IDS) {
    const inst = playerBulletInsts[id];
    inst.frustumCulled = false;
    inst.count = 0;
    scene.add(inst);
  }

  const enemyBulletInsts: Record<EnemyBulletMeshId, THREE.InstancedMesh> = {
    enemyShot: new THREE.InstancedMesh(projGeoms.enemyShot, bulletMat, MAX_BULLETS_PER_TYPE),
    boneArrow: new THREE.InstancedMesh(projGeoms.boneArrow, bulletMat, MAX_BULLETS_PER_TYPE),
    enemyOrb: new THREE.InstancedMesh(projGeoms.enemyOrb, bulletMat, MAX_BULLETS_PER_TYPE),
    shulkerOrb: new THREE.InstancedMesh(projGeoms.shulkerOrb, bulletMat, MAX_BULLETS_PER_TYPE),
    claudeShot: new THREE.InstancedMesh(projGeoms.claudeShot, bulletMat, MAX_BULLETS_PER_TYPE),
    claudeCreamShot: new THREE.InstancedMesh(
      projGeoms.claudeCreamShot,
      bulletMat,
      MAX_BULLETS_PER_TYPE,
    ),
  };
  const enemyBulletCounts: Record<EnemyBulletMeshId, number> = {
    enemyShot: 0,
    boneArrow: 0,
    enemyOrb: 0,
    shulkerOrb: 0,
    claudeShot: 0,
    claudeCreamShot: 0,
  };
  for (const id of ENEMY_BULLET_IDS) {
    const inst = enemyBulletInsts[id];
    inst.frustumCulled = false;
    inst.count = 0;
    scene.add(inst);
  }

  const pickupPool: PickupSlot[] = [];
  for (let i = 0; i < MAX_PICKUPS; i++) {
    const mat = trackMat();
    const mesh = new THREE.Mesh(projGeoms.pickupTotem, mat);
    mesh.rotation.order = 'YXZ';
    mesh.visible = false;
    scene.add(mesh);
    pickupPool.push({ mesh, mat });
  }

  const shockwavePool: ShockwaveRingSlot[] = [];
  for (let i = 0; i < MAX_SHOCKWAVES; i++) {
    const mat = trackMat({ flash: 0.75, transparent: true, depthWrite: false });
    const inst = new THREE.InstancedMesh(projGeoms.cube, mat, SHOCKWAVE_SEGMENTS);
    inst.frustumCulled = false;
    inst.count = 0;
    inst.visible = false;
    scene.add(inst);
    shockwavePool.push({ inst, mat });
  }

  const particleMat = trackMat({
    flash: 0.25,
    opacity: 0.95,
    transparent: true,
    depthWrite: false,
  });
  const particleInst = new THREE.InstancedMesh(projGeoms.cube, particleMat, MAX_PARTICLES);
  particleInst.frustumCulled = false;
  particleInst.count = 0;
  tmpColor.setRGB(1, 1, 1);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    particleInst.setColorAt(i, tmpColor);
  }
  scene.add(particleInst);

  const bubble = document.createElement('span');
  bubble.className = 'parade-speech';
  const surface = stage.renderer.domElement;
  surface.parentElement?.append(bubble);
  const speechPoint = new THREE.Vector3();
  function render(state: SimulationState): void {
    const { time, player } = state;
    const biome = getBiomeForWave(state.wave);

    srgbTupleToColor(state.curFog, fogColor);
    srgbTupleToColor(state.curSky, skyColor);
    stage.renderer.setClearColor(skyColor, 1);

    const reduceMotion = prefersReducedMotion();
    const sx = !reduceMotion && state.shake > 0 ? (Math.random() - 0.5) * state.shake * 1.1 : 0;
    const sz = !reduceMotion && state.shake > 0 ? (Math.random() - 0.5) * state.shake * 1.1 : 0;
    camera.position.set(sx, 36.5, 11.2 + sz);
    camera.lookAt(sx * 0.4, 0, -1.2 + sz * 0.4);

    // 1. Islands
    const islandCount = Math.min(islandPool.length, state.islands.length);
    for (let i = 0; i < islandPool.length; i++) {
      const mesh = islandPool[i];
      if (i < islandCount) {
        const isl = state.islands[i];
        const geom = sceneryGeoms[isl.kind];
        if (mesh.geometry !== geom) mesh.geometry = geom;
        mesh.position.set(isl.x, isl.y, isl.z);
        mesh.rotation.set(0, isl.rot, 0);
        mesh.scale.setScalar(isl.scale);
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    }

    // 2. Clouds
    srgbTupleToColor(biome.cloudTint, cloudMat.uniforms.uTint.value);
    cloudMat.uniforms.uOpacity.value = biome.cloudAlpha;
    const cloudCount = Math.min(cloudPool.length, state.clouds.length);
    for (let i = 0; i < cloudPool.length; i++) {
      const mesh = cloudPool[i];
      if (i < cloudCount) {
        const c = state.clouds[i];
        mesh.position.set(c.x, c.y, c.z);
        mesh.scale.setScalar(c.scale);
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    }

    // 3. Claude Guardrail Beams
    const beamCount = Math.min(beamPool.length, state.beams.length);
    for (let i = 0; i < beamPool.length; i++) {
      const slot = beamPool[i];
      if (i < beamCount) {
        const bm = state.beams[i];
        const active = bm.age > bm.warn;
        const bw = active ? 1.85 : 0.28 + Math.sin(time * 28) * 0.1;
        const alpha = active ? 0.72 : 0.35;
        slot.mesh.position.set(bm.x, 0.15, 17);
        slot.mesh.scale.set(bw, 0.5, 36);
        if (active) {
          srgbTupleToColor(BEAM_ACTIVE_TINT, slot.mat.uniforms.uTint.value);
          slot.mat.uniforms.uFlash.value = 0.85;
        } else {
          srgbTupleToColor(BEAM_WARN_TINT, slot.mat.uniforms.uTint.value);
          slot.mat.uniforms.uFlash.value = 0.4;
        }
        slot.mat.uniforms.uOpacity.value = alpha;
        slot.mesh.visible = true;
      } else {
        slot.mesh.visible = false;
      }
    }

    // 4. DeepSeek's Whales & Gemini's Stealth Jets
    const whaleCount = Math.min(whalePool.length, state.whales.length);
    for (let i = 0; i < whalePool.length; i++) {
      const mesh = whalePool[i];
      if (i < whaleCount) {
        const wh = state.whales[i];
        mesh.position.set(wh.x, 0.45, wh.z);
        mesh.rotation.set(Math.sin(time * 7) * 0.08, 0, 0);
        mesh.scale.setScalar(1.05);
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    }

    const jetCount = Math.min(jetPool.length, state.jets.length);
    for (let i = 0; i < jetPool.length; i++) {
      const slot = jetPool[i];
      if (i < jetCount) {
        const jt = state.jets[i];
        slot.shadow.position.set(jt.x + 0.8, -2.0, jt.z + 1.0);
        slot.shadow.rotation.set(0, 0, -jt.side * 0.18);
        slot.shadow.scale.set(0.9, 0.08, 0.9);
        slot.shadow.visible = true;

        slot.body.position.set(jt.x, 0.65, jt.z);
        slot.body.rotation.set(0, 0, -jt.side * 0.22);
        slot.body.scale.setScalar(1.02);
        slot.body.visible = true;
      } else {
        slot.shadow.visible = false;
        slot.body.visible = false;
      }
    }

    // 5. Active Player Character & Dragon-Roar Laser
    const chIdx = player.charIdx;
    const ch = ROSTER[chIdx] ?? ROSTER[0];
    const blinkHide = player.invuln > 0 && Math.floor(time * 18) % 2 === 0;

    playerRoot.visible = !blinkHide;
    playerShadowMesh.visible = !blinkHide;

    if (!blinkHide) {
      const bob = Math.sin(time * 5.2) * 0.14;
      playerRoot.position.set(player.x, bob, player.z);
      playerRoot.rotation.set(-player.vz * 0.01, 0, player.roll);
      playerRoot.scale.setScalar(1.06);

      const activeGeom = flyerGeoms[ch.id];
      if (playerShadowMesh.geometry !== activeGeom) {
        playerShadowMesh.geometry = activeGeom;
      }
      playerShadowMesh.position.set(player.x + 0.65, -2.2, player.z + 0.9);
      playerShadowMesh.rotation.set(0, 0, player.roll);
      playerShadowMesh.scale.set(0.94, 0.08, 0.94);

      for (let i = 0; i < pilotMeshes.length; i++) {
        pilotMeshes[i].visible = i === chIdx;
      }

      const useGptWings = Boolean(ch.hasDragonWings && gptWingLMesh && gptWingRMesh);
      const useFallbackWings = Boolean(ch.hasDragonWings && !useGptWings);
      const useJetpack = Boolean(ch.hasJetpack);
      const useElytra = !ch.hasDragonWings && !useJetpack;

      if (gptWingLMesh && gptWingRMesh) {
        gptWingLMesh.visible = useGptWings;
        gptWingRMesh.visible = useGptWings;
      }
      dragonWingLMesh.visible = useFallbackWings;
      dragonWingRMesh.visible = useFallbackWings;
      geminiJetpackMesh.visible = useJetpack;
      jetFlameMesh.visible = useJetpack;
      elytraLMesh.visible = useElytra;
      elytraRMesh.visible = useElytra;

      if (ch.hasDragonWings) {
        const flap =
          Math.sin(time * (player.dragonBeam > 0 ? 15 : 7.8)) *
          (player.dragonBeam > 0 ? 0.42 : 0.28);
        if (useGptWings && gptWingLMesh && gptWingRMesh) {
          gptWingLMesh.rotation.set(0, 0, -flap);
          gptWingRMesh.rotation.set(0, 0, flap);
        } else {
          dragonWingLMesh.rotation.set(0, 0, flap);
          dragonWingRMesh.rotation.set(0, 0, -flap);
        }
      } else if (useJetpack) {
        const flameStretch = 0.85 + Math.sin(time * 42) * 0.25;
        jetFlameMesh.scale.set(1, 1, flameStretch);
      } else {
        const glideFlex = Math.sin(time * 4.5) * 0.08;
        srgbTupleToColor(ch.elytraTint ?? WHITE_TINT, elytraMat.uniforms.uTint.value);
        elytraLMesh.rotation.set(0, 0.18, glideFlex);
        elytraRMesh.rotation.set(0, -0.18, -glideFlex);
      }
    }

    if (!blinkHide && state.phase === 'playing' && ch.weapon === 'laser') {
      const isSuper = player.dragonBeam > 0;
      const pulse = 0.85 + Math.sin(time * 36) * 0.15;
      const outerW = (isSuper ? 3.8 : 1.15) * pulse;
      const innerW = (isSuper ? 1.8 : 0.48) * pulse;
      const len = player.z + 20;

      laserOuterMesh.position.set(player.x, 0.12, player.z - 1.35);
      laserOuterMesh.scale.set(outerW, 0.7, len);
      srgbTupleToColor(
        isSuper ? LASER_SUPER_OUTER : LASER_NORMAL_OUTER,
        laserOuterMat.uniforms.uTint.value,
      );
      laserOuterMesh.visible = true;

      laserInnerMesh.position.set(player.x, 0.25, player.z - 1.35);
      laserInnerMesh.scale.set(innerW, 0.8, len);
      laserInnerMesh.visible = true;
    } else {
      laserOuterMesh.visible = false;
      laserInnerMesh.visible = false;
    }

    // 6. Enemies & Bosses
    const enemyCount = Math.min(enemyPool.length, state.enemies.length);
    for (let i = 0; i < enemyPool.length; i++) {
      const slot = enemyPool[i];
      if (i >= enemyCount) {
        slot.root.visible = false;
        continue;
      }

      const e = state.enemies[i];
      const fl = e.flash > 0 ? 0.85 : 0;
      slot.mat.uniforms.uFlash.value = fl;
      slot.auxMat.uniforms.uFlash.value = e.type === 'boss_claude' ? fl * 0.5 : fl;

      slot.root.visible = true;
      slot.primary.position.set(0, 0, 0);
      slot.primary.rotation.set(0, 0, 0);
      slot.primary.scale.set(1, 1, 1);
      slot.auxA.visible = false;
      slot.auxB.visible = false;

      if (e.type === 'skeleton_tower') {
        const aim = Math.atan2(player.x - e.x, player.z - e.z);
        if (slot.primary.geometry !== mobGeoms.skeletonTower) {
          slot.primary.geometry = mobGeoms.skeletonTower;
        }
        slot.root.position.set(e.x, -3.2, e.z);
        slot.root.rotation.set(0, aim, 0);
        slot.root.scale.setScalar(1);
      } else if (e.type === 'nether_turret') {
        if (slot.primary.geometry !== mobGeoms.netherTurret) {
          slot.primary.geometry = mobGeoms.netherTurret;
        }
        slot.root.position.set(e.x, -3.2, e.z);
        slot.root.rotation.set(0, e.age * 1.2, 0);
        slot.root.scale.setScalar(1);
      } else if (e.type === 'end_crystal_tower') {
        if (slot.primary.geometry !== mobGeoms.endCrystalTower) {
          slot.primary.geometry = mobGeoms.endCrystalTower;
        }
        slot.root.position.set(e.x, -3.2, e.z);
        slot.root.rotation.set(0, e.age * 1.8, 0);
        slot.root.scale.setScalar(1);
      } else if (e.type === 'shulker') {
        if (slot.primary.geometry !== mobGeoms.shulker) {
          slot.primary.geometry = mobGeoms.shulker;
        }
        slot.root.position.set(e.x, Math.sin(e.age * 4) * 0.25, e.z);
        slot.root.rotation.set(0, Math.sin(e.age * 1.5) * 0.4, 0);
        slot.root.scale.setScalar(1);
      } else if (e.type === 'phantom') {
        const flap = Math.sin(e.age * 11) * 0.52;
        if (slot.primary.geometry !== mobGeoms.phantomBody) {
          slot.primary.geometry = mobGeoms.phantomBody;
        }
        if (slot.auxA.geometry !== mobGeoms.phantomWingL) {
          slot.auxA.geometry = mobGeoms.phantomWingL;
        }
        if (slot.auxB.geometry !== mobGeoms.phantomWingR) {
          slot.auxB.geometry = mobGeoms.phantomWingR;
        }
        slot.root.position.set(e.x, 0, e.z);
        slot.root.rotation.set(0, 0, Math.cos(e.age * 2.6) * 0.18);
        slot.root.scale.setScalar(1);
        slot.auxA.position.set(-0.3, 0, 0);
        slot.auxA.rotation.set(0, 0, flap);
        slot.auxA.visible = true;
        slot.auxB.position.set(0.3, 0, 0);
        slot.auxB.rotation.set(0, 0, -flap);
        slot.auxB.visible = true;
      } else if (e.type === 'creeper') {
        const wobble = Math.sin(e.age * 8) * 0.14;
        if (slot.primary.geometry !== mobGeoms.creeper) {
          slot.primary.geometry = mobGeoms.creeper;
        }
        slot.root.position.set(e.x, 0, e.z);
        slot.root.rotation.set(0, wobble, wobble * 0.8);
        slot.root.scale.setScalar(1);
      } else if (e.type === 'blaze') {
        if (slot.primary.geometry !== mobGeoms.blazeCore) {
          slot.primary.geometry = mobGeoms.blazeCore;
        }
        if (slot.auxA.geometry !== mobGeoms.blazeRods) {
          slot.auxA.geometry = mobGeoms.blazeRods;
        }
        slot.root.position.set(e.x, 0, e.z);
        slot.root.rotation.set(0, 0, 0);
        slot.root.scale.setScalar(1);
        slot.primary.position.set(0, Math.sin(e.age * 5) * 0.25, 0);
        slot.primary.rotation.set(0, e.age * 1.4, 0);
        slot.auxA.position.set(0, 0, 0);
        slot.auxA.rotation.set(0, -e.age * 3.8, 0);
        slot.auxA.visible = true;
      } else if (e.type === 'ghast') {
        if (slot.primary.geometry !== mobGeoms.ghast) {
          slot.primary.geometry = mobGeoms.ghast;
        }
        slot.root.position.set(e.x, Math.sin(e.age * 2.5) * 0.35, e.z);
        slot.root.rotation.set(0, Math.sin(e.age) * 0.12, 0);
        slot.root.scale.setScalar(1);
      } else if (e.type === 'boss_dragon') {
        const flap = Math.sin(e.age * 4.5) * 0.42;
        if (slot.primary.geometry !== mobGeoms.bossBody) {
          slot.primary.geometry = mobGeoms.bossBody;
        }
        if (slot.auxA.geometry !== mobGeoms.bossWingL) {
          slot.auxA.geometry = mobGeoms.bossWingL;
        }
        if (slot.auxB.geometry !== mobGeoms.bossWingR) {
          slot.auxB.geometry = mobGeoms.bossWingR;
        }
        slot.root.position.set(e.x, Math.sin(e.age * 2.2) * 0.4, e.z);
        slot.root.rotation.set(0, Math.sin(e.age * 0.9) * 0.12, 0);
        slot.root.scale.setScalar(1);
        slot.auxA.position.set(-1.1, 0.3, 0);
        slot.auxA.rotation.set(0, 0, flap);
        slot.auxA.visible = true;
        slot.auxB.position.set(1.1, 0.3, 0);
        slot.auxB.rotation.set(0, 0, -flap);
        slot.auxB.visible = true;
      } else if (e.type === 'boss_claude') {
        const hover = Math.sin(e.age * 2.6) * 0.35;
        if (slot.primary.geometry !== mobGeoms.claudeBody) {
          slot.primary.geometry = mobGeoms.claudeBody;
        }
        if (slot.auxA.geometry !== mobGeoms.claudeHalo) {
          slot.auxA.geometry = mobGeoms.claudeHalo;
        }
        slot.root.position.set(e.x, 0.7 + hover, e.z);
        slot.root.rotation.set(-0.58, Math.sin(e.age * 0.72) * 0.16, 0);
        slot.root.scale.setScalar(0.95);
        slot.auxA.position.set(0, 0.65, -1.05);
        slot.auxA.rotation.set(0, 0, e.age * 1.15);
        slot.auxA.visible = true;
      }
    }

    // 7. Player Projectiles (InstancedMesh batches)
    for (let i = 0; i < PLAYER_BULLET_IDS.length; i++) {
      playerBulletCounts[PLAYER_BULLET_IDS[i]] = 0;
    }
    for (let i = 0; i < state.bullets.length; i++) {
      const b = state.bullets[i];
      const count = playerBulletCounts[b.mesh];
      if (count >= MAX_BULLETS_PER_TYPE) continue;
      const spinningBread = !reduceMotion && (b.mesh === 'flatbread' || b.mesh === 'goldBread');
      const yaw = b.onigiri || spinningBread ? time * 7 : Math.atan2(b.vx, -b.vz);
      let scale = dinosaurScale[b.mesh] ?? 1;
      const span = diameter[b.mesh];
      if (span) {
        const view = camera.matrixWorldInverse.elements;
        const depth = -(view[2] * b.x + view[6] * 0.15 + view[10] * b.z + view[14]);
        const halfView = Math.tan(camera.fov * Math.PI / 360) * Math.min(camera.aspect, 1);
        scale = Math.min(scale, depth * halfView / ((1 + halfView) * span));
      }
      setInstanceTRS(
        playerBulletInsts[b.mesh],
        count,
        b.x,
        0.15,
        b.z,
        b.onigiri ? time * 4 : spinningBread ? 0.25 * Math.sin(time * 7 + b.z * 0.18) : 0,
        -yaw,
        0,
        scale,
        scale,
        scale,
      );
      playerBulletCounts[b.mesh] = count + 1;
    }
    for (let i = 0; i < PLAYER_BULLET_IDS.length; i++) {
      const id = PLAYER_BULLET_IDS[i];
      const inst = playerBulletInsts[id];
      const count = playerBulletCounts[id];
      inst.count = count;
      inst.visible = count > 0;
      if (count > 0) inst.instanceMatrix.needsUpdate = true;
    }

    // 8. Enemy Bullets (InstancedMesh batches)
    for (let i = 0; i < ENEMY_BULLET_IDS.length; i++) {
      enemyBulletCounts[ENEMY_BULLET_IDS[i]] = 0;
    }
    for (let i = 0; i < state.enemyBullets.length; i++) {
      const eb = state.enemyBullets[i];
      const count = enemyBulletCounts[eb.mesh];
      if (count >= MAX_BULLETS_PER_TYPE) continue;
      if (eb.mesh === 'boneArrow') {
        const yaw = Math.atan2(eb.vx, eb.vz);
        setInstanceTRS(enemyBulletInsts[eb.mesh], count, eb.x, 0.12, eb.z, 0, yaw, 0, 1, 1, 1);
      } else {
        setInstanceTRS(
          enemyBulletInsts[eb.mesh],
          count,
          eb.x,
          0.12,
          eb.z,
          time * 5,
          time * 4,
          0,
          1,
          1,
          1,
        );
      }
      enemyBulletCounts[eb.mesh] = count + 1;
    }
    for (let i = 0; i < ENEMY_BULLET_IDS.length; i++) {
      const id = ENEMY_BULLET_IDS[i];
      const inst = enemyBulletInsts[id];
      const count = enemyBulletCounts[id];
      inst.count = count;
      inst.visible = count > 0;
      if (count > 0) inst.instanceMatrix.needsUpdate = true;
    }

    // 9. Pickups
    const pickupCount = Math.min(pickupPool.length, state.pickups.length);
    for (let i = 0; i < pickupPool.length; i++) {
      const slot = pickupPool[i];
      if (i >= pickupCount) {
        slot.mesh.visible = false;
        continue;
      }
      const p = state.pickups[i];
      if (p.kind === 'swap') {
        const targetIdx = (p.startIdx + Math.floor(p.age / 1.45)) % ROSTER.length;
        if (slot.mesh.geometry !== projGeoms.pickupTotem) {
          slot.mesh.geometry = projGeoms.pickupTotem;
        }
        slot.mesh.position.set(p.x, 0.35 + Math.sin(p.age * 6) * 0.2, p.z);
        slot.mesh.rotation.set(-0.35, p.age * 2.6, 0);
        slot.mesh.scale.setScalar(1.1);
        srgbTupleToColor(ROSTER[targetIdx].tokenRgb, slot.mat.uniforms.uTint.value);
      } else {
        const geom = p.kind === 'envelope' ? projGeoms.envelope : p.kind === 'skill' ? projGeoms.pickupSkill : projGeoms.pickupApple;
        if (slot.mesh.geometry !== geom) {
          slot.mesh.geometry = geom;
        }
        slot.mesh.position.set(p.x, 0.3 + Math.sin(p.age * 6) * 0.2, p.z);
        slot.mesh.rotation.set(p.age * 1.1, p.age * 2.6, 0);
        slot.mesh.scale.setScalar(0.96);
        slot.mat.uniforms.uTint.value.setRGB(1, 1, 1);
      }
      slot.mesh.visible = true;
    }

    // 10. Shockwaves
    const swCount = Math.min(shockwavePool.length, state.shockwaves.length);
    for (let idx = 0; idx < shockwavePool.length; idx++) {
      const slot = shockwavePool[idx];
      if (idx >= swCount) {
        slot.inst.count = 0;
        slot.inst.visible = false;
        continue;
      }
      const sw = state.shockwaves[idx];
      const alpha = Math.max(0, sw.life / 0.55);
      srgbTupleToColor(sw.tint ?? DEFAULT_SW_TINT, slot.mat.uniforms.uTint.value);
      slot.mat.uniforms.uOpacity.value = alpha;
      for (let seg = 0; seg < SHOCKWAVE_SEGMENTS; seg++) {
        const a = (seg / SHOCKWAVE_SEGMENTS) * Math.PI * 2 + time * 2;
        setInstanceTRS(
          slot.inst,
          seg,
          sw.x + Math.cos(a) * sw.r,
          0.2,
          sw.z + Math.sin(a) * sw.r,
          time * 4,
          a,
          0,
          0.65,
          0.65,
          0.65,
        );
      }
      slot.inst.count = SHOCKWAVE_SEGMENTS;
      slot.inst.visible = true;
      slot.inst.instanceMatrix.needsUpdate = true;
    }

    // 11. Particles
    const ptCount = Math.min(MAX_PARTICLES, state.particles.length);
    for (let i = 0; i < ptCount; i++) {
      const pt = state.particles[i];
      const sc = pt.size * Math.max(0.1, pt.life / pt.maxLife);
      setInstanceTRS(particleInst, i, pt.x, pt.y, pt.z, pt.rx, pt.ry, 0, sc, sc, sc);
      srgbTupleToColor(pt.rgb, tmpColor);
      particleInst.setColorAt(i, tmpColor);
    }
    particleInst.count = ptCount;
    particleInst.visible = ptCount > 0;
    if (ptCount > 0) {
      particleInst.instanceMatrix.needsUpdate = true;
      if (particleInst.instanceColor) {
        particleInst.instanceColor.needsUpdate = true;
      }
    }

    stage.renderer.render(scene, camera);
    bubble.hidden = state.phase !== 'playing' || state.time - player.speechTime >= 1.8 || !player.speech;
    if (!bubble.hidden) {
      speechPoint.set(player.x, 1.8, player.z).project(camera);
      bubble.textContent = player.speech;
      bubble.style.left = (surface.offsetLeft + (speechPoint.x + 1) * surface.clientWidth / 2) + 'px';
      bubble.style.top = (surface.offsetTop + (1 - speechPoint.y) * surface.clientHeight / 2) + 'px';
    }
  }

  function resize(width: number, height: number): void {
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  }

  function dispose(): void {
    bubble.remove();
    disposeGeometries(flyerGeoms);
    disposeGeometries(projGeoms);
    disposeGeometries(mobGeoms);
    disposeGeometries(sceneryGeoms);
    for (let i = 0; i < materials.length; i++) {
      materials[i].dispose();
    }
    scene.clear();
  }

  return {
    render,
    resize,
    dispose,
  };
}
