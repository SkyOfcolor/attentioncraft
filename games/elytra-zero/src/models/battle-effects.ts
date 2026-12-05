import * as THREE from 'three';
import { createVoxelGeometry } from '@shared/voxel/meshBuilder';
import type { SimulationState } from '../types';

const HAZARD_COLORS = { wither: 0x8256cb, breath: 0xe56bff, prism: 0xffd486, charge: 0xffaa65 };
const MAX_HAZARDS = 32;
const MAX_LINKS = 3;

export function createBattleEffects(scene: THREE.Scene) {
  const root = new THREE.Group();
  scene.add(root);
  const bar = new THREE.PlaneGeometry(1, 1);
  bar.rotateX(-Math.PI / 2);
  const disc = new THREE.CircleGeometry(1, 32);
  disc.rotateX(-Math.PI / 2);
  const ring = new THREE.RingGeometry(0.8, 1, 32);
  ring.rotateX(-Math.PI / 2);

  const hazards: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = Array.from({ length: MAX_HAZARDS }, () => {
    const material = new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(bar, material);
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  });

  const linkMaterial = new THREE.MeshBasicMaterial({ color: 0xed67ff, transparent: true, opacity: 0.63, depthWrite: false });
  const linkGeometry = new THREE.CylinderGeometry(0.12, 0.12, 1, 6);
  const links = Array.from({ length: MAX_LINKS }, () => {
    const mesh = new THREE.Mesh(linkGeometry, linkMaterial);
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  });

  const shieldGeometry = createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, 0.85, 1.09, 0.2, '#ffb94f', 0.8);
    b.boxCenter(0, -0.57, 0, 0.52, 0.25, 0.18, '#ffb94f', 0.8);
    b.boxCenter(0, 0, 0.13, 0.52, 0.7, 0.11, '#ffe2a4', 1);
  });
  const gold = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xffe8b6 });
  const shields = Array.from({ length: 4 }, () => {
    const mesh = new THREE.Mesh(shieldGeometry, gold);
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  });

  const totemGeometry = createVoxelGeometry((b) => {
    b.boxCenter(0, 0, 0, 0.72, 1.24, 0.38, '#ffca6c', 0.9);
    b.boxCenter(0, 0.64, 0, 0.84, 0.63, 0.47, '#ffe298', 0.9);
    b.boxCenter(0, 0.27, 0, 1.57, 0.25, 0.27, '#ffecaa', 0.85);
    b.boxCenter(0, 0.63, 0.28, 0.45, 0.14, 0.1, '#aaffb9', 1);
  });
  const totemMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  const totem = new THREE.Mesh(totemGeometry, totemMat);
  totem.rotation.x = -0.65;
  root.add(totem);

  const armorMat = new THREE.MeshBasicMaterial({
    color: 0x9de8ff, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const armor = new THREE.Mesh(ring, armorMat);
  root.add(armor);

  const vector = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  function update(state: SimulationState, reducedMotion: boolean): void {
    for (let i = 0; i < hazards.length; i++) {
      const mesh = hazards[i];
      const h = state.hazards[i];
      mesh.visible = Boolean(h);
      if (!h) continue;
      const active = h.age >= h.warn;
      mesh.material.color.setHex(HAZARD_COLORS[h.kind]);
      mesh.material.opacity = active ? 0.45 : 0.25 + Math.min(0.14, h.age * 0.18);
      if (h.kind === 'prism' || h.kind === 'charge') {
        mesh.geometry = bar;
        mesh.position.set((h.x + h.endX) / 2, 0.25, (h.z + h.endZ) / 2);
        mesh.rotation.y = Math.atan2(h.endX - h.x, h.endZ - h.z);
        mesh.scale.set(h.radius * (active ? 2 : 1.15), 1, Math.hypot(h.endX - h.x, h.endZ - h.z));
      } else {
        mesh.geometry = active ? disc : ring;
        mesh.position.set(h.x, 0.15, h.z);
        mesh.rotation.y = 0;
        mesh.scale.set(h.radius, 1, h.radius);
      }
    }

    let dragon;
    let lich;
    let flagship;
    let wither;
    for (const e of state.enemies) {
      if (e.type === 'boss_dragon') dragon = e;
      if (e.type === 'boss_lich') lich = e;
      if (e.type === 'boss_flagship') flagship = e;
      if (e.type === 'boss_wither') wither = e;
    }

    let linkCount = 0;
    if (dragon) {
      for (const e of state.enemies) {
        if (e.type !== 'end_crystal_tower' || e.z <= -12 || e.hp <= 0 || linkCount >= MAX_LINKS) continue;
        const mesh = links[linkCount++];
        vector.set(dragon.x - e.x, 0.5, dragon.z - e.z);
        mesh.position.set((dragon.x + e.x) * 0.5, 0.27, (dragon.z + e.z) * 0.5);
        mesh.scale.set(1, vector.length(), 1);
        mesh.quaternion.setFromUnitVectors(up, vector.normalize());
        mesh.visible = true;
      }
    }
    for (let i = linkCount; i < links.length; i++) links[i].visible = false;

    for (let i = 0; i < shields.length; i++) {
      const mesh = shields[i];
      mesh.visible = Boolean(lich && i < lich.shields);
      if (!lich || i >= lich.shields) continue;
      const angle = i * Math.PI / 2 + (reducedMotion ? 0 : state.time * 1.35);
      mesh.position.set(lich.x + Math.sin(angle) * 2.35, 0.8, lich.z + Math.cos(angle) * 2.35);
      mesh.rotation.set(-0.42, angle, 0);
    }

    totem.visible = Boolean(flagship && flagship.stage === 2 && flagship.stun > 0);
    if (flagship && totem.visible) {
      totem.position.set(flagship.x, 2.5, flagship.z + 2.8);
      totem.rotation.y = reducedMotion ? 0 : state.time * 6;
      totem.scale.setScalar(1.45 + (2.05 - flagship.stun) * 0.25);
      totemMat.opacity = Math.min(1, flagship.stun * 2);
    }

    armor.visible = Boolean(wither && wither.stage === 2);
    if (wither && armor.visible) {
      armor.position.set(wither.x, 0.28, wither.z);
      armor.scale.set(2.66, 1, 2.66);
      armorMat.opacity = reducedMotion ? 0.53 : 0.53 + Math.sin(state.time * 4.2) * 0.17;
    }
  }

  function dispose(): void {
    for (const mesh of hazards) mesh.material.dispose();
    bar.dispose();
    disc.dispose();
    ring.dispose();
    linkGeometry.dispose();
    linkMaterial.dispose();
    shieldGeometry.dispose();
    gold.dispose();
    totemGeometry.dispose();
    totemMat.dispose();
    armorMat.dispose();
    root.removeFromParent();
  }

  return { update, dispose };
}
