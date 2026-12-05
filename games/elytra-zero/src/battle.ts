import { activeWind, windSpeed } from './dragonBattle';
import { portalRipple } from './dragonQueen';
import { X_LIM } from './constants';
import { explodeSkull } from './enemies';
import type { Enemy, SimulationEvents, SimulationState } from './types';
import { spawnParticles } from './weapons';

export function reflectProjectiles(state: SimulationState, events: SimulationEvents, laser: boolean, dt = 0): void {
  for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
    const hostile = state.enemyBullets[i];
    const kind = hostile.reflectable;
    if (!kind) continue;

    const radius = kind === 'fireball' ? 1.15 : 0.88;
    let hit = laser && hostile.z < state.player.z - 0.3 && Math.abs(hostile.x - state.player.x) < radius + 0.75;
    for (let j = state.bullets.length - 1; !hit && j >= 0; j--) {
      const b = state.bullets[j];
      if (b.reflected || b.visualOnly) continue;
      const dx = b.x - hostile.x;
      const dz = b.z - hostile.z;
      const speedSq = b.vx * b.vx + b.vz * b.vz;
      const t = speedSq ? Math.max(0, Math.min(dt, (dx * b.vx + dz * b.vz) / speedSq)) : 0;
      if (Math.hypot(dx - b.vx * t, dz - b.vz * t) > radius) continue;
      hit = true;
      if (b.pierce && b.pierce > 1) b.pierce--;
      else state.bullets.splice(j, 1);
    }
    if (!hit) continue;

    let target: Enemy | undefined;
    let best = Infinity;
    for (const e of state.enemies) {
      if (e.hp <= 0) continue;
      if (kind === 'counter' ? e.type !== 'boss_lich' : e.z >= hostile.z + 0.6) continue;
      const weight = e.type === 'boss_wither' ? 0.35 : e.ground ? 0.6 : 1;
      const distance = Math.hypot(e.x - hostile.x, e.z - hostile.z) * weight;
      if (distance < best) {
        best = distance;
        target = e;
      }
    }

    const dx = target ? target.x - hostile.x : -hostile.vx;
    const dz = target ? target.z - hostile.z : -hostile.vz;
    const d = Math.hypot(dx, dz) || 1;
    state.enemyBullets.splice(i, 1);
    state.bullets.push({
      x: hostile.x, z: hostile.z, vx: dx / d * 22, vz: dz / d * 22,
      mesh: kind === 'counter' ? 'reflectedCounter' : 'reflectedFireball',
      dmg: kind === 'counter' ? 16 : 29, reflected: kind, reflectionTarget: target, ttl: 2.2,
    });
    spawnParticles(state, hostile.x, 0.25, hostile.z, '#fff4b6', 9, 7);
    events.onSfx('hit');
  }
}

export function updateBattleHazards(state: SimulationState, dt: number, damagePlayer: () => void): void {
  for (let i = state.hazards.length - 1; i >= 0; i--) {
    const h = state.hazards[i];
    h.age += dt;
    if (h.age >= h.warn + h.active || (h.owner && h.owner.hp <= 0)) {
      state.hazards.splice(i, 1);
      continue;
    }
    if (h.age < h.warn || state.player.invuln > 0) continue;
    const dx = h.endX - h.x;
    const dz = h.endZ - h.z;
    const length = dx * dx + dz * dz;
    const t = length ? Math.max(0, Math.min(1, ((state.player.x - h.x) * dx + (state.player.z - h.z) * dz) / length)) : 0;
    if (Math.hypot(state.player.x - h.x - t * dx, state.player.z - h.z - t * dz) < h.radius) {
      damagePlayer();
    }
  }
}

export function updateHostileProjectiles(
  state: SimulationState, dt: number, damagePlayer: () => void, events?: SimulationEvents,
  wind?: ReturnType<typeof activeWind>,
): void {
  for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
    const eb = state.enemyBullets[i];
    const dist = Math.hypot(eb.x - state.player.x, eb.z - state.player.z);
    const step = state.player.catDomainTimer > 0 && dist < 8.5 ? dt * 0.3 : dt;
    if (eb.riftAge !== undefined) {
      const previous = eb.riftAge;
      eb.riftAge += step;
      if (previous < 0.5 && eb.riftAge >= 0.5) {
        portalRipple(state, eb.x, eb.z);
        eb.x += eb.x >= 0 ? -2.4 : 2.4;
        portalRipple(state, eb.x, eb.z);
        spawnParticles(state, eb.x, 0.25, eb.z, '#bf72ff', 6, 4);
      }
      if (eb.riftAge >= 1.05) {
        portalRipple(state, eb.x, eb.z);
        spawnParticles(state, eb.x, 0.3, eb.z, '#f0abff', 12, 7);
        events?.onSfx('explode');
        for (let k = 0; k < 6; k++) {
          const angle = k * Math.PI / 3;
          state.enemyBullets.push({
            x: eb.x, z: eb.z, vx: Math.sin(angle) * 9, vz: Math.cos(angle) * 9, mesh: 'shulkerOrb',
          });
        }
        state.enemyBullets.splice(i, 1);
        continue;
      }
    }
    if (eb.homing && eb.homeTime !== undefined && eb.homeTime > 0) {
      eb.homeTime -= step;
      const dx = state.player.x - eb.x;
      const dz = state.player.z - eb.z;
      const d = dist || 1;
      eb.vx += ((dx / d) * 6.5 - eb.vx) * Math.min(1, step * 1.8);
      eb.vz += ((dz / d) * 6.5 - eb.vz) * Math.min(1, step * 1.8);
    }
    eb.x += (eb.vx + (wind?.x ?? 0) * 5) * step;
    eb.z += eb.vz * windSpeed(eb.vz, wind?.z) * step;
    if (eb.skullFuse !== undefined) {
      eb.skullFuse -= step;
      if (eb.skullFuse <= 0) {
        state.enemyBullets.splice(i, 1);
        explodeSkull(state, eb);
        continue;
      }
    }
    if (eb.z < -22 || eb.z > 18 || Math.abs(eb.x) > X_LIM + 5.4) {
      state.enemyBullets.splice(i, 1);
      continue;
    }
    const radius = eb.reflectable === 'fireball' ? 1.05 : 0.72;
    if (state.player.invuln <= 0 && Math.hypot(eb.x - state.player.x, eb.z - state.player.z) < radius) {
      state.enemyBullets.splice(i, 1);
      damagePlayer();
    }
  }
}
