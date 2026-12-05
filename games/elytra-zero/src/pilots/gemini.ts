import type { SimulationEvents, SimulationState } from '../types';
import { projectileWeapon, spawnParticles } from '../weapons';

export const fireTwinCannons = projectileWeapon((state, events, x, z, od) => {
  events.onSfx('cannon');
  state.bullets.push({
    x: x - 0.66,
    z: z - 0.25,
    vx: 0,
    vz: -44,
    dmg: 1.18,
    mesh: 'cannonRound',
  });
  state.bullets.push({
    x: x + 0.66,
    z: z - 0.25,
    vx: 0,
    vz: -44,
    dmg: 1.18,
    mesh: 'cannonRound',
  });
  if (state.player.overdrive > 0) {
    state.bullets.push({ x, z: z - 0.45, vx: 0, vz: -46, dmg: 1.1, mesh: 'cannonRound' });
  }
  state.player.fireCd = 0.115 / od;
});

export function activateAirstrike(state: SimulationState, events: SimulationEvents): void {
  events.onSfx('airstrike');
  state.enemyBullets = [];
  state.shockwaves.push({
    x: state.player.x,
    z: state.player.z,
    r: 1,
    maxR: 16,
    life: 0.45,
    tint: [0.58, 0.84, 1.0],
  });
  const baseX = Math.max(-5.8, Math.min(5.8, state.player.x));
  state.jets.push(
    { x: baseX - 4.2, z: 18.5, vz: -26, salvoLeft: 4, salvoCd: 0.12, side: -1 },
    { x: baseX + 4.2, z: 19.8, vz: -26, salvoLeft: 4, salvoCd: 0.18, side: 1 },
  );
  spawnParticles(state, state.player.x, 0.3, state.player.z, '#7ce8ff', 20, 11);
}
