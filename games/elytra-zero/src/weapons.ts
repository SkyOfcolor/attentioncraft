import { fireParade } from './parade';
import { hexToSrgbTuple, ROSTER } from './constants';
import type { Enemy, SimulationEvents, SimulationState } from './types';

export function spawnParticles(
  state: SimulationState,
  x: number,
  y: number,
  z: number,
  hexColor: string,
  count = 10,
  speed = 7,
): void {
  const rgb = hexToSrgbTuple(hexColor);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({
      x,
      y,
      z,
      vx: Math.cos(a) * sp,
      vy: 1.5 + Math.random() * 4.5,
      vz: Math.sin(a) * sp,
      rx: Math.random() * 6,
      ry: Math.random() * 6,
      vrx: (Math.random() - 0.5) * 10,
      vry: (Math.random() - 0.5) * 10,
      size: 0.26 + Math.random() * 0.34,
      rgb,
      life: 0.42 + Math.random() * 0.42,
      maxLife: 0.85,
    });
  }
}

export function detonateOnigiri(
  state: SimulationState,
  events: SimulationEvents,
  x: number,
  z: number,
): void {
  events.onSfx('explode');
  state.shockwaves.push({
    x,
    z,
    r: 0.5,
    maxR: 3.4,
    life: 0.28,
    tint: [0.95, 0.97, 1.0],
  });
  spawnParticles(state, x, 0.2, z, '#ffffff', 8, 7);
  spawnParticles(state, x, 0.2, z, '#24292e', 4, 6);

  for (const e of state.enemies) {
    if (Math.hypot(e.x - x, e.z - z) < e.radius + 3.2) {
      e.hp -= 1.8;
      e.flash = 0.12;
    }
  }

  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + state.time * 1.7;
    state.bullets.push({
      x,
      z,
      vx: Math.cos(a) * 19,
      vz: Math.sin(a) * 19,
      dmg: 0.9,
      mesh: 'riceShard',
      ttl: 0.34,
    });
  }
}

export function triggerPlayerSkill(state: SimulationState, events: SimulationEvents): void {
  if (state.phase !== 'playing' || state.player.skills <= 0) return;

  const ch = ROSTER[state.player.charIdx] ?? ROSTER[0];
  if (!ch.skillName) return;
  state.player.skills--;
  state.shake = 0.45;
  events.onToast(`✦ 符卡发动：${ch.label} · ${ch.skillName}`);

  if (ch.id === 'Chiyo') {
    events.onSfx('skill');
    state.enemyBullets = state.enemyBullets.filter(
      (eb) => Math.hypot(eb.x - state.player.x, eb.z - state.player.z) > 9.5,
    );
    state.shockwaves.push({
      x: state.player.x,
      z: state.player.z,
      r: 1,
      maxR: 12,
      life: 0.45,
      tint: [0.95, 0.82, 0.42],
    });
    for (let i = 0; i < 15; i++) {
      const a = -0.85 + (i / 14) * 1.7;
      state.bullets.push({
        x: state.player.x,
        z: state.player.z - 1.2,
        vx: Math.sin(a) * 34,
        vz: -Math.cos(a) * 34,
        dmg: 3.2,
        mesh: 'arrowGold',
        pierce: 3,
      });
    }
    spawnParticles(state, state.player.x, 0.3, state.player.z, '#ffe26a', 20, 11);
  } else if (ch.id === 'nyaruko') {
    events.onSfx('skill');
    state.enemyBullets = [];
    state.player.overdrive = 4.2;
    state.shockwaves.push({
      x: state.player.x,
      z: state.player.z,
      r: 1,
      maxR: 22,
      life: 0.55,
      tint: [0.95, 0.55, 0.78],
    });
    spawnParticles(state, state.player.x, 0.3, state.player.z, '#ff7da8', 18, 12);
    spawnParticles(state, state.player.x, 0.3, state.player.z, '#68dcff', 18, 12);
  } else if (ch.id === 'Gemini') {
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
  } else if (ch.id === 'ChatGPT') {
    events.onSfx('skill');
    state.player.dragonBeam = 2.4;
    state.player.invuln = Math.max(state.player.invuln, 1.0);
    spawnParticles(state, state.player.x, 0.3, state.player.z - 1.2, '#ede6ff', 22, 11);
  } else if (ch.id === 'DeepSeek') {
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

  events.onHudDirty();
}

export function firePrimaryWeapon(
  state: SimulationState,
  events: SimulationEvents,
  dt: number,
): void {
  const ch = ROSTER[state.player.charIdx] ?? ROSTER[0];
  const od = state.player.overdrive > 0 ? 1.45 : 1.0;

  if (ch.weapon === 'laser') {
    state.player.laserTickCd -= dt;
    if (state.player.laserTickCd <= 0) {
      const isSuper = state.player.dragonBeam > 0;
      const halfW = isSuper ? 2.6 : 0.9;
      const tickDmg = (isSuper ? 0.95 : 0.38) * od;
      let hitAny = false;

      if (isSuper) {
        for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
          const eb = state.enemyBullets[i];
          if (eb.z < state.player.z && Math.abs(eb.x - state.player.x) < halfW + 0.45) {
            spawnParticles(state, eb.x, 0.2, eb.z, '#e8dcff', 2, 4);
            state.enemyBullets.splice(i, 1);
          }
        }
      }

      for (const e of state.enemies) {
        if (e.z < state.player.z - 0.3 && Math.abs(e.x - state.player.x) < e.radius + halfW) {
          e.hp -= tickDmg;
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
    return;
  }

  state.player.fireCd -= dt;
  if (state.player.fireCd > 0) return;

  const x = state.player.x;
  const z = state.player.z - 1.5;

  if (ch.weapon === 'crossbow') {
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
    const perpX = -dirZ * 0.34;
    const perpZ = dirX * 0.34;
    const spd = 36;
    state.bullets.push({
      x: x - perpX,
      z: z - perpZ,
      vx: dirX * spd,
      vz: dirZ * spd,
      dmg: 1.3,
      mesh: 'arrowGold',
    });
    state.bullets.push({
      x: x + perpX,
      z: z + perpZ,
      vx: dirX * spd,
      vz: dirZ * spd,
      dmg: 1.3,
      mesh: 'arrowGold',
    });
    if (state.player.overdrive > 0) {
      state.bullets.push({
        x,
        z,
        vx: dirX * (spd + 2),
        vz: dirZ * (spd + 2),
        dmg: 1.2,
        mesh: 'arrowGold',
      });
    }
    state.player.fireCd = 0.165 / od;
  } else if (ch.weapon === 'spread') {
    events.onSfx('arrow');
    state.bullets.push({ x, z: z - 0.15, vx: 0, vz: -35, dmg: 1.0, mesh: 'arrowRose' });
    state.bullets.push({ x: x - 0.3, z, vx: -5.4, vz: -33, dmg: 0.95, mesh: 'arrowRose' });
    state.bullets.push({ x: x + 0.3, z, vx: 5.4, vz: -33, dmg: 0.95, mesh: 'arrowSky' });
    state.player.fireCd = 0.15 / od;
  } else if (ch.weapon === 'cannon') {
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
  } else if (ch.weapon === 'parade') {
    fireParade(state, x, z);
    events.onSfx('arrow');
    state.player.fireCd = 0.28 / od;
  } else if (ch.weapon === 'onigiri') {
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
  }
}
