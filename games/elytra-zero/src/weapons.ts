import { beginDive } from './dragonBattle';
import { BEST_KEY, hexToSrgbTuple, isBoss } from './constants';
import type { Enemy, PilotUpdate, SimulationEvents, SimulationState } from './types';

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

export function awardScore(state: SimulationState, score: number): void {
  state.score += score;
  if (state.score <= state.bestScore) return;
  state.bestScore = state.score;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(BEST_KEY, String(state.bestScore));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function applyEnemyDamage(enemy: Enemy, baseDmg: number, executeChance = 0.05): number {
  if (enemy.shields > 0 || (enemy.type === 'boss_flagship' && enemy.stun > 0)) return 0;
  if (enemy.dragon?.move === 'dive' || enemy.queen?.move === 'cocoon' || enemy.queen?.move === 'hatch') return 0;

  const armor = enemy.dragon ? 0.75 : enemy.type === 'boss_wither' && enemy.stage === 2 ? 0.72 : 1;
  const marked = (enemy.goldTime ?? 0) > 0;
  const boss = isBoss(enemy.type);
  const markMultiplier = marked && boss ? 1 + 0.05 * (enemy.goldMarks ?? 0) : 1;
  const dealt = baseDmg * armor * markMultiplier * (enemy.weakenTimer > 0 ? 1.35 : 1.0);
  if (enemy.dragon && !enemy.dragon.usedDive && enemy.hp - dealt <= enemy.maxHp * 0.1) {
    const applied = Math.max(0, enemy.hp - enemy.maxHp * 0.1);
    enemy.hp -= applied;
    beginDive(enemy.dragon);
    return applied;
  }
  enemy.hp -= dealt;
  if (marked && !boss && enemy.hp > 0 && Math.random() < executeChance) enemy.hp = 0;
  return dealt;
}

export function triggerResonanceBurst(
  state: SimulationState,
  events: SimulationEvents,
  enemy: Enemy,
): void {
  for (const other of state.enemies) {
    if (Math.hypot(other.x - enemy.x, other.z - enemy.z) < other.radius + 3.2) {
      applyEnemyDamage(other, 4.8);
      other.flash = Math.max(other.flash, 0.14);
    }
  }
  for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
    const eb = state.enemyBullets[i];
    if (Math.hypot(eb.x - enemy.x, eb.z - enemy.z) < 3.2) {
      state.enemyBullets.splice(i, 1);
    }
  }
  state.shockwaves.push({
    x: enemy.x,
    z: enemy.z,
    r: 0.5,
    maxR: 3.6,
    life: 0.32,
    tint: [0.92, 0.58, 0.92],
  });
  spawnParticles(state, enemy.x, 0.25, enemy.z, '#ff7da8', 6, 8);
  spawnParticles(state, enemy.x, 0.25, enemy.z, '#68dcff', 6, 8);
  events.onSfx('explode');
  enemy.resonanceCd = 0.9;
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
      applyEnemyDamage(e, 1.8);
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

export function projectileWeapon(
  shoot: (state: SimulationState, events: SimulationEvents, x: number, z: number, overdrive: number) => void,
): PilotUpdate {
  return (state, events, dt) => {
    state.player.fireCd -= dt;
    if (state.player.fireCd > 0) return;

    const overdrive = state.player.overdrive > 0 ? 1.45 : 1.0;
    shoot(state, events, state.player.x, state.player.z - 1.5, overdrive);
  };
}
