import type { SimulationEvents, SimulationState } from '../types';
import { projectileWeapon, spawnParticles, triggerResonanceBurst } from '../weapons';

const CAT_DOMAIN_DURATION = 4.5;

export const fireInterferenceArrows = projectileWeapon((state, events, x, z, od) => {
  events.onSfx('arrow');
  const inDomain = state.player.catDomainTimer > 0;
  const amp = inDomain ? 1.65 : 1.15;
  const domainRate = inDomain ? 1.3 : 1.0;
  state.bullets.push({
    x,
    z,
    vx: 0,
    vz: -34,
    dmg: 1.05,
    mesh: 'arrowSky',
    waveOriginX: x,
    waveSign: 1,
    waveAmp: amp,
    waveFreq: 13.5,
    waveAge: 0,
    waveNodesTriggered: 0,
    applySlow: 2.6,
  });
  state.bullets.push({
    x,
    z,
    vx: 0,
    vz: -34,
    dmg: 1.15,
    mesh: 'arrowRose',
    waveOriginX: x,
    waveSign: -1,
    waveAmp: amp,
    waveFreq: 13.5,
    waveAge: 0,
    waveNodesTriggered: 0,
    applyWeaken: 2.8,
  });
  state.player.fireCd = 0.175 / (od * domainRate);
});

export function activateCatDomain(state: SimulationState, events: SimulationEvents): void {
  events.onSfx('skill');
  state.enemyBullets = state.enemyBullets.filter(
    (eb) => Math.hypot(eb.x - state.player.x, eb.z - state.player.z) > 6.5,
  );
  state.player.catDomainTimer = CAT_DOMAIN_DURATION;
  state.shockwaves.push(
    {
      x: state.player.x,
      z: state.player.z,
      r: 1,
      maxR: 10,
      life: 0.45,
      tint: [0.95, 0.55, 0.78],
    },
    {
      x: state.player.x,
      z: state.player.z,
      r: 1,
      maxR: 12,
      life: 0.55,
      tint: [0.42, 0.82, 1.0],
    },
  );
  spawnParticles(state, state.player.x, 0.3, state.player.z, '#ff7da8', 16, 12);
  spawnParticles(state, state.player.x, 0.3, state.player.z, '#68dcff', 16, 12);
  for (const e of state.enemies) {
    if (e.slowTimer > 0 && e.weakenTimer > 0) {
      triggerResonanceBurst(state, events, e);
    }
  }
}

export function updateCatDomain(state: SimulationState, events: SimulationEvents, dt: number): void {
  if (state.player.catDomainTimer <= 0) return;

  state.player.catDomainTimer = Math.max(0, state.player.catDomainTimer - dt);
  const elapsed = CAT_DOMAIN_DURATION - state.player.catDomainTimer;
  if (elapsed <= 0.4) {
    const ringR = (elapsed / 0.4) * 8.5;
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      if (Math.abs(Math.hypot(eb.x - state.player.x, eb.z - state.player.z) - ringR) <= 1.2) {
        spawnParticles(state, eb.x, 0.2, eb.z, '#ff7da8', 1, 4);
        spawnParticles(state, eb.x, 0.2, eb.z, '#68dcff', 1, 4);
        state.enemyBullets.splice(i, 1);
      }
    }
  }
  for (const e of state.enemies) {
    if (Math.hypot(e.x - state.player.x, e.z - state.player.z) < 8.5) {
      e.slowTimer = Math.max(e.slowTimer, 0.4);
      if (e.slowTimer > 0 && e.weakenTimer > 0 && e.resonanceCd <= 0) {
        triggerResonanceBurst(state, events, e);
      }
    }
  }
}

export function clearCatDomain({ player }: SimulationState): void {
  player.catDomainTimer = 0;
}
