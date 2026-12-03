import { applyEnemyDamage } from './weapons';
import type { Bullet, Enemy, SimulationState } from './types';

const ordinaryDamage = 0.85;
const specialDamage = 2.8;
const promises = ['等项目成了，人人有份！', '下个季度，一定加薪！', '饼先画上，奖金在路上！', '加油！明年给大家分红！'];
const pool = [
  ['rex', 5], ['triceratops', 10], ['pterosaur', 10], ['stegosaur', 20],
  ['mosasaur', 15], ['dragon', 5], ['ankylosaur', 15], ['raptor', 20],
] as const;

export function fireParade(state: SimulationState, x: number, z: number) {
  const player = state.player;
  if (Math.random() >= Math.min(1, 0.001 + player.breadCount * 0.0002)) {
    player.breadCount++;
    state.bullets.push({ x, z, vx: 0, vz: -29, dmg: ordinaryDamage, mesh: 'flatbread' });
    if (state.time - player.speechTime >= 6 && Math.random() < 0.05) {
      player.speechTime = state.time;
      player.speech = promises[Math.floor(Math.random() * promises.length)];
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
      for (const vx of [-5.3, 0, 5.3]) {
        state.bullets.push({ ...shot, vx, mesh: 'spine', dmg: specialDamage * 0.75, volley });
      }
      shot.visualOnly = true;
      shot.vz = -8;
      shot.ttl = 0.65;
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
      if (nearest) {
        shot.x = nearest.x;
        shot.z = nearest.z;
        shot.vz = 0;
        shot.breachTarget = nearest;
        shot.breachDelay = 0.32;
        shot.ttl = 1.02;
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
        state.shockwaves.push({ x: target.x, z: target.z, r: 0, maxR: 1.6, life: 0.3, tint: [1, 0.8, 0.3] });
      }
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

export function paradeImpact(state: SimulationState, b: Bullet, enemy: Enemy) {
  if (b.mesh === 'triceratops' && b.paradeHits && !enemy.type.startsWith('boss')) {
    enemy.z = Math.min(enemy.z, Math.max(-19, enemy.z - enemy.radius * 2));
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
  state.shockwaves.push({ x: enemy.x, z: enemy.z, r: 0.2, maxR: water ? 2.3 : 1.6, life: 0.35,
    tint: water ? [0.3, 0.9, 1] : [1, 0.7, 0.35] });
  let remaining = water ? 3 : 2;
  for (const other of state.enemies) {
    if (other === enemy || other.hp <= 0 || (!water && other.z > enemy.z)) continue;
    if (Math.hypot(other.x - enemy.x, other.z - enemy.z) > other.radius + (water ? 2.3 : 1.6)) continue;
    applyEnemyDamage(other, specialDamage * 0.5);
    other.flash = 0.12;
    if (--remaining === 0) break;
  }
}
