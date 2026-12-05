import type { Enemy, SimulationEvents, SimulationState } from '../types';
import { projectileWeapon, spawnParticles } from '../weapons';

export const fireCrossbow = projectileWeapon((state, events, x, z, od) => {
  events.onSfx('arrow');
  let dirX = 0;
  let dirZ = -1;
  const maxRange = 18.0;
  const maxAngle = (48 * Math.PI) / 180;
  if (state.enemies.length > 0) {
    let nearest: Enemy | null = null;
    let bestD = maxRange;
    for (const e of state.enemies) {
      const dx = e.x - x;
      const dz = e.z - z;
      if (dz >= -0.5) continue;
      const d = Math.hypot(dx, dz);
      if (d < bestD && Math.abs(Math.atan2(dx, -dz)) <= maxAngle) {
        bestD = d;
        nearest = e;
      }
    }
    if (nearest) {
      const dx = nearest.x - x;
      const dz = nearest.z - z;
      const l = Math.hypot(dx, dz) || 1;
      dirX = dx / l;
      dirZ = dz / l;
    }
  }
  const spd = 36;
  state.bullets.push({
    x,
    z,
    vx: dirX * spd,
    vz: dirZ * spd,
    dmg: state.player.overdrive > 0 ? 2.5 : 2.1,
    mesh: 'arrowGold',
  });
  state.player.fireCd = 0.165 / od;
});

export function activateRicochetArrows(state: SimulationState, events: SimulationEvents): void {
  castChiyoArrows(state, events, state.player.x, state.player.z);
}

export function castChiyoArrows(state: SimulationState, events: SimulationEvents, x: number, z: number) {
  events.onSfx('skill');
  state.enemyBullets = state.enemyBullets.filter(
    (eb) => Math.hypot(eb.x - x, eb.z - z) > 9.5,
  );
  state.shockwaves.push({
    x: x,
    z: z,
    r: 1,
    maxR: 12,
    life: 0.45,
    tint: [0.95, 0.82, 0.42],
  });
  for (let i = 0; i < 8; i++) {
    const a = -1.05 + (i / 7) * 2.1;
    state.bullets.push({
      x: x,
      z: z - 1.2,
      vx: Math.sin(a) * 38,
      vz: -Math.cos(a) * 38,
      dmg: 3.4,
      mesh: 'arrowGold',
      pierce: 99,
      bouncesLeft: 3,
      ttl: 3.2,
      sliceEnemyBullets: true,
      goldenTrail: true,
    });
  }
  spawnParticles(state, x, 0.3, z, '#ffe26a', 20, 11);
}
