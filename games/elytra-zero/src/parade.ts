import { applyEnemyDamage, castChiyoArrows, spawnParticles } from './weapons';
import type { Bullet, Enemy, SimulationEvents, SimulationState } from './types';

const ordinaryDamage = 0.85;
const specialDamage = 2.8;
const promises = ['jay 过来一下', 'chiyo 过来一下', '大家努努力', '多加班，现在正是闯的时候'];
const pool = [
  ['rex', 5], ['triceratops', 10], ['pterosaur', 10], ['stegosaur', 20],
  ['mosasaur', 15], ['dragon', 5], ['ankylosaur', 15], ['raptor', 20],
] as const;

export function fireParade(state: SimulationState, x: number, z: number, events: SimulationEvents) {
  const player = state.player;
  if (Math.random() >= Math.min(1, 0.05 + player.breadCount * 0.01)) {
    player.breadCount++;
    state.bullets.push({ x, z, vx: 0, vz: -29, dmg: ordinaryDamage, mesh: 'flatbread' });
    if (state.time - player.speechTime >= 6 && Math.random() < 0.02) {
      player.speechTime = state.time;
      const line = Math.floor(Math.random() * promises.length);
      player.speech = promises[line];
      if (line < 2 && player.envelopeTime > 0 && !player.assistUsed && Math.random() < 0.5) {
        player.assistUsed = true;
        const allyX = x + (x > 0 ? -2 : 2);
        const jay = line === 0;
        state.bullets.push({ x: allyX, z, vx: 0, vz: -1, dmg: 0, visualOnly: true,
          mesh: jay ? 'jayAssist' : 'chiyoAssist', ttl: 1.25 });
        if (jay) {
          events.onSfx('cannon');
          for (let i = -1; i <= 1; i++) {
            state.bullets.push({ x: allyX, z, vx: i * 5, vz: -26, dmg: 4.2,
              mesh: 'guidedMissile', homing: true, aoe: 2.2, missileTrail: true });
          }
        } else {
          castChiyoArrows(state, events, allyX, z);
        }
        events.onToast(jay ? 'Jay 助战 · 追踪齐射' : 'Chiyo 助战 · 箭阵');
      }
    }
    if (Math.random() < 0.001) {
      state.pickups.push({ x, z: z - 2, kind: 'envelope', startIdx: 0, age: 0 });
    }
    return;
  }

  player.breadCount = 0;
  let roll = Math.random() * 100;
  for (const [mesh, weight] of pool) {
    roll -= weight;
    if (roll >= 0) continue;
    launchDinosaur(state, x, z, mesh);
    return;
  }
}

export type Dinosaur = typeof pool[number][0];

export function launchDinosaur(state: SimulationState, x: number, z: number, mesh: Dinosaur) {
  const shot: Bullet = { x, z, vx: 0, vz: -16, dmg: specialDamage, mesh };
  switch (mesh) {
    case 'rex':
      shot.dmg *= 2.2;
      shot.pierce = 3;
      shot.paradeHits = new Set();
      break;
    case 'triceratops':
      shot.vz = -10;
      shot.sliceEnemyBullets = true;
      shot.pierce = 3;
      shot.paradeHits = new Set();
      break;
    case 'pterosaur':
      shot.dmg *= 0.7;
      shot.homing = true;
      shot.ttl = 5;
      shot.pierce = 3;
      shot.paradeHits = new Set();
      break;
    case 'stegosaur': {
      const volley = new Map<Enemy, number>();
      state.bullets.push({ ...shot, mesh: 'spine', dmg: specialDamage * 0.75, volley });
      shot.volley = volley;
      shot.spineDelay = 0.65;
      shot.visualOnly = true;
      shot.vz = -12;
      shot.ttl = 2.5;
      break;
    }
    case 'mosasaur': {
      let nearest: Enemy | undefined;
      let distance = Infinity;
      for (const e of state.enemies) {
        const gap = Math.hypot(e.x - x, e.z - z);
        if (e.hp > 0 && gap < distance) {
          nearest = e;
          distance = gap;
        }
      }
      shot.dmg *= 1.5;
      {
        shot.x = nearest?.x ?? x;
        shot.z = nearest?.z ?? Math.max(-17, z - 8);
        shot.vz = 0;
        shot.breachTarget = nearest;
        shot.breachDelay = 0.55;
        shot.ttl = 1.65;
        shot.visualOnly = true;
        state.shockwaves.push({ x: shot.x, z: shot.z, r: 0.2, maxR: 1.4, life: 0.32, tint: [0.2, 0.8, 1] });
      }
      break;
    }
    case 'dragon': {
      const targets = state.enemies.filter(e => e.hp > 0 && e.z >= -20 && e.z <= 18 && Math.abs(e.x) <= 16);
      const damage = specialDamage * Math.min(1.5, 5 / Math.max(1, targets.length));
      for (const target of targets) {
        applyEnemyDamage(target, damage);
        target.flash = 0.2;
        state.bullets.push({ x: target.x, z: target.z, vx: 0, vz: 0, dmg: 0,
          mesh: 'goldClaw', visualOnly: true, ttl: 0.65, markAngle: -0.56 });
        state.shockwaves.push({ x: target.x, z: target.z, r: 0, maxR: 1.6, life: 0.3, tint: [1, 0.8, 0.3] });
      }
      // The entrance seal is visible even when there are no targets.
      state.shockwaves.push({ x: -9, z: 0, r: 0.2, maxR: 3.8, life: 0.55, tint: [1, 0.76, 0.24] });
      spawnParticles(state, -9, 0.6, 0, '#fff0b3', 12, 4);
      shot.x = -13;
      shot.z = -2;
      shot.vx = 16;
      shot.vz = -1.6;
      shot.visualOnly = true;
      break;
    }
    case 'raptor':
      shot.dmg *= 0.8;
      shot.vz = -22;
      break;
    default:
      shot.dmg *= 1.5;
  }
  state.bullets.push(shot);
}

export function forwardTarget(state: SimulationState, b: Bullet, exclude?: Enemy) {
  let best: Enemy | undefined;
  let distance = Infinity;
  for (const e of state.enemies) {
    if (e === exclude || e.hp <= 0 || e.carriedTime !== undefined || e.z >= b.z || b.paradeHits?.has(e)) continue;
    const gap = Math.hypot(e.x - b.x, e.z - b.z);
    if (gap < distance) { best = e; distance = gap; }
  }
  return best;
}

export function paradeImpact(state: SimulationState, b: Bullet, enemy: Enemy) {
  if (b.mesh === 'rex') {
    spawnParticles(state, enemy.x, 0.5, enemy.z, '#ff7045', 5 + 2 * (b.paradeHits?.size ?? 0), 5);
  } else if (b.mesh === 'triceratops') {
    state.shockwaves.push({ x: enemy.x, z: enemy.z, r: 0, maxR: 1.9, life: 0.28, tint: [0.55, 0.91, 0.68] });
  } else if (b.mesh === 'pterosaur') {
    spawnParticles(state, enemy.x, 0.8, enemy.z, '#9af5ff', 8, 3);
    if (b.pierce === 1 || !forwardTarget(state, b, enemy)) {
      b.pierce = 1;
      if (enemy.hp > 0 && !enemy.type.startsWith('boss') && !enemy.ground &&
          !enemy.type.includes('tower') && !enemy.type.includes('turret') && Math.random() < 0.25) {
        enemy.carriedTime = 0;
        state.bullets.push({ x: enemy.x, z: enemy.z, vx: 0, vz: -8, dmg: 0,
          mesh: 'pterosaur', visualOnly: true, ttl: 0.65 });
      }
    }
  } else if (b.mesh === 'ankylosaur' || b.mesh === 'mosasaur') {
    spawnParticles(state, enemy.x, 0.2, enemy.z, b.mesh === 'mosasaur' ? '#64e9ff' : '#ce965b', 12, 5);
  } else if (b.mesh === 'raptor') {
    spawnParticles(state, enemy.x, 0.3, enemy.z, '#beef62', 4, 3);
  }
  if (b.mesh === 'triceratops' && b.paradeHits && !enemy.type.startsWith('boss')) {
    enemy.z = Math.min(enemy.z, Math.max(-19, enemy.z - enemy.radius * 10));
  }
  if (b.mesh === 'raptor') {
    applyEnemyDamage(enemy, b.dmg);
    for (const angle of [-0.65, 0.65]) {
      state.bullets.push({ x: enemy.x, z: enemy.z, vx: 0, vz: 0, dmg: 0, mesh: 'clawMark',
        visualOnly: true, ttl: angle < 0 ? 0.46 : 0.56, markAngle: angle });
    }
  }
  if (b.mesh !== 'mosasaur' && b.mesh !== 'ankylosaur') return;
  const water = b.mesh === 'mosasaur';
  state.shockwaves.push({ x: enemy.x, z: enemy.z, r: 0.2, maxR: water ? 4.6 : 1.6, life: 0.35,
    tint: water ? [0.3, 0.9, 1] : [1, 0.7, 0.35] });
  let remaining = water ? 3 : 2;
  for (const other of state.enemies) {
    if (other === enemy || other.hp <= 0 || (!water && other.z > enemy.z)) continue;
    if (Math.hypot(other.x - enemy.x, other.z - enemy.z) > other.radius + (water ? 4.6 : 1.6)) continue;
    applyEnemyDamage(other, specialDamage * 0.5);
    other.flash = 0.12;
    if (--remaining === 0) break;
  }
}
