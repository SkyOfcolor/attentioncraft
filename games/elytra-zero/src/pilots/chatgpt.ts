import type { PlayerState, SimulationEvents, SimulationState } from '../types';
import { applyEnemyDamage, spawnParticles } from '../weapons';

export function isDragonLaserActive(player: PlayerState): boolean {
  return player.gptOrbCharge <= 0;
}

export function fireDragonLaser(state: SimulationState, events: SimulationEvents, dt: number): void {
  if (!isDragonLaserActive(state.player)) return;
  const od = state.player.overdrive > 0 ? 1.45 : 1.0;
  state.player.laserTickCd -= dt;
  if (state.player.laserTickCd <= 0) {
    const halfW = 0.9;
    const tickDmg = 0.38 * od;
    let hitAny = false;

    for (const e of state.enemies) {
      if (e.z < state.player.z - 0.3 && Math.abs(e.x - state.player.x) < e.radius + halfW) {
        applyEnemyDamage(e, tickDmg);
        e.flash = 0.05;
        hitAny = true;
        if (Math.random() < 0.4) {
          spawnParticles(state, e.x, 0.2, e.z + 0.4, '#e6d8ff', 1, 5);
        }
      }
    }

    if (hitAny) events.onSfx('laserTick');
    state.player.laserTickCd = 0.055;
  }
}

export function activateDragonOrb(state: SimulationState, events: SimulationEvents): void {
  events.onSfx('skill');
  state.player.gptOrbCharge = 2.0;
  state.player.gptOrbAbsorbed = 0;
  state.player.dragonBeam = 0;
  state.player.invuln = Math.max(state.player.invuln, 2.3);
  spawnParticles(state, state.player.x, 0.3, state.player.z - 2.2, '#ede6ff', 18, 10);
}

export function updateDragonOrb(state: SimulationState, events: SimulationEvents, dt: number): void {
  if (isDragonLaserActive(state.player)) return;

  const orbX = state.player.x;
  const orbZ = state.player.z - 2.2;
  let orbRadius = Math.min(2.6, 0.85 + state.player.gptOrbAbsorbed * 0.045);
  for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
    const eb = state.enemyBullets[i];
    const dist = Math.hypot(orbX - eb.x, orbZ - eb.z);
    if (dist < 20.0) {
      const pullSpeed = 18 + (1 - dist / 20) * 8;
      const l = dist || 1;
      const targetVx = ((orbX - eb.x) / l) * pullSpeed;
      const targetVz = ((orbZ - eb.z) / l) * pullSpeed;
      const t = Math.min(1, dt * 10);
      eb.vx += (targetVx - eb.vx) * t;
      eb.vz += (targetVz - eb.vz) * t;
      if (dist < orbRadius + 0.5) {
        spawnParticles(state, eb.x, 0.25, eb.z, '#e8dcff', 2, 5);
        state.enemyBullets.splice(i, 1);
        state.player.gptOrbAbsorbed++;
        orbRadius = Math.min(2.6, 0.85 + state.player.gptOrbAbsorbed * 0.045);
      }
    }
  }
  state.player.gptOrbCharge -= dt;
  if (state.player.gptOrbCharge <= 0) {
    state.player.gptOrbCharge = 0;
    const dmg = Math.min(68, 16 + state.player.gptOrbAbsorbed * 1.4);
    state.energyOrbs.push({
      x: orbX,
      z: orbZ,
      vz: -28,
      radius: orbRadius,
      dmg,
      hitSet: new Set(),
    });
    state.player.gptOrbAbsorbed = 0;
    state.shake = Math.max(state.shake, 0.55);
    events.onSfx('explode');
    state.shockwaves.push({
      x: orbX,
      z: orbZ,
      r: 0.8,
      maxR: 6 + orbRadius * 2,
      life: 0.42,
      tint: [0.88, 0.78, 1.0],
    });
    spawnParticles(state, orbX, 0.3, orbZ, '#ede6ff', 16, 10);
  }
}

export function clearDragonCharge({ player }: SimulationState): void {
  player.dragonBeam = 0;
  player.gptOrbCharge = 0;
  player.gptOrbAbsorbed = 0;
}
