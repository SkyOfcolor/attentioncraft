import type { SimulationEvents, SimulationState } from '../types';
import { projectileWeapon, spawnParticles } from '../weapons';

export const fireOnigiri = projectileWeapon((state, events, x, z, od) => {
  events.onSfx('onigiri');
  state.bullets.push({
    x,
    z,
    vx: 0,
    vz: -18.5,
    dmg: 2.6,
    mesh: 'onigiri',
    onigiri: true,
    fuse: 0.72,
  });
  state.player.fireCd = 0.44 / od;
});

export function summonWhale(state: SimulationState, events: SimulationEvents): void {
  events.onSfx('whale');
  state.whales.push({
    x: Math.max(-7.5, Math.min(7.5, state.player.x)),
    z: 19,
    vz: -21,
    hitSet: new Set(),
  });
  state.shockwaves.push({
    x: state.player.x,
    z: state.player.z,
    r: 1,
    maxR: 14,
    life: 0.5,
    tint: [0.42, 0.78, 1.0],
  });
  spawnParticles(state, state.player.x, 0.4, state.player.z, '#68dcff', 24, 12);
}
