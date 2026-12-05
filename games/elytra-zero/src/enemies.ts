import { createDragonBattle, updateDragon } from './dragonBattle';
import { queenTransition, updateQueen } from './dragonQueen';
import { paradeImpact, specialDamage } from './parade';
import { BOSS_NAMES, getBiomeForWave, getLoop, isBoss, X_LIM } from './constants';
import { pickRandomPilotIndex } from './roster';
import type {
  BattleHazard,
  Enemy,
  EnemyBullet,
  EnemyBulletMeshId,
  EnemyType,
  PickupKind,
  SimulationEvents,
  SimulationState,
} from './types';
import { applyEnemyDamage, awardScore, detonateOnigiri, spawnParticles } from './weapons';

const TAU = Math.PI * 2;

interface EnemySpec {
  hp: number;
  radius: number;
  score: number;
  speed: number;
  color: string;
}

const UNITS: Record<EnemyType, EnemySpec> = {
  illager_glider: { hp: 6, radius: 1.1, score: 140, speed: 5.5, color: '#a76b47' },
  vex: { hp: 3, radius: 0.72, score: 100, speed: 4.1, color: '#81d5f2' },
  illager_tower: { hp: 11, radius: 1.3, score: 220, speed: 3.1, color: '#ad947c' },
  tnt_catapult: { hp: 10, radius: 1.3, score: 230, speed: 3.1, color: '#db6748' },
  tnt: { hp: 2.5, radius: 0.7, score: 80, speed: 5.5, color: '#ff883c' },
  blaze: { hp: 7, radius: 1.0, score: 180, speed: 4.8, color: '#ff9d2b' },
  ghast: { hp: 15, radius: 1.5, score: 320, speed: 3.2, color: '#e5eaef' },
  nether_turret: { hp: 13, radius: 1.4, score: 260, speed: 3.1, color: '#ff7d24' },
  wither_catapult: { hp: 12, radius: 1.3, score: 270, speed: 3.1, color: '#785d9e' },
  phantom: { hp: 5, radius: 0.95, score: 120, speed: 4.1, color: '#4c64ad' },
  phantom_rider: { hp: 8, radius: 1.1, score: 190, speed: 4.2, color: '#7686cb' },
  creeper: { hp: 4, radius: 0.85, score: 120, speed: 5.0, color: '#59d45a' },
  creeper_launcher: { hp: 11, radius: 1.3, score: 260, speed: 3.1, color: '#84b34c' },
  skeleton_tower: { hp: 10, radius: 1.3, score: 220, speed: 3.1, color: '#d8d8d4' },
  shulker: { hp: 8, radius: 1.0, score: 210, speed: 3.8, color: '#9f72b2' },
  blastling: { hp: 9, radius: 1.0, score: 240, speed: 4.9, color: '#e554d5' },
  end_skiff: { hp: 19, radius: 1.6, score: 340, speed: 3.4, color: '#be8be9' },
  end_crystal_tower: { hp: 13, radius: 1.35, score: 300, speed: 3.1, color: '#e855ff' },
  prism_weaver: { hp: 13, radius: 1.05, score: 250, speed: 4.1, color: '#ffcc75' },
  rift_glider: { hp: 9, radius: 0.95, score: 230, speed: 6.5, color: '#ffe6ac' },
  amber_obelisk: { hp: 17, radius: 1.45, score: 320, speed: 3.1, color: '#ffa947' },
  lich_shadow: { hp: 8, radius: 0.75, score: 60, speed: 0, color: '#ac84e9' },
  boss_flagship: { hp: 125, radius: 2.65, score: 1400, speed: 4.5, color: '#a18a80' },
  boss_wither: { hp: 175, radius: 2.5, score: 1650, speed: 4.8, color: '#77a8e7' },
  boss_lich: { hp: 152, radius: 1.7, score: 1850, speed: 4.5, color: '#f5cf75' },
  boss_dragon: { hp: 245, radius: 2.8, score: 2050, speed: 4.5, color: '#aa60e8' },
  boss_claude: { hp: 265, radius: 1.85, score: 2400, speed: 4.4, color: '#e79b57' },
};

export function addEnemy(
  state: SimulationState, type: EnemyType, x: number, z: number, ground = false, owner?: Enemy,
): Enemy {
  const spec = UNITS[type];
  const boss = isBoss(type);
  const loop = getLoop(state.wave);
  const hp = spec.hp * (1 + Math.min(loop, 30) * 0.17) + (boss ? 0 : Math.min(8, (state.wave - 1) % 15) * 0.45);
  const enemy: Enemy = {
    type, ground, owner, x, z, baseX: x, vx: 0, vz: spec.speed,
    hp, maxHp: hp, radius: spec.radius, score: spec.score, age: 0,
    fireCd: boss ? 3.7 : 1.05 + Math.random() * 0.3,
    specialCd: type === 'boss_dragon' ? 1.6 : 5.0,
    attack: 0, stage: 1, stun: 0, shields: type === 'boss_lich' ? 4 : 0, suppliesDropped: 0,
    targetX: x, targetZ: z, flash: 0, color: spec.color,
    slowTimer: 0, weakenTimer: 0, resonanceCd: 0,
  };
  state.enemies.push(enemy);
  return enemy;
}

export function spawnFormation(state: SimulationState, events: SimulationEvents): void {
  const biome = getBiomeForWave(state.wave);
  const i = state.formationsSpawned++;
  if (state.wave % 3 === 0) {
    const boss = addEnemy(state, biome.bossType, 0, -17.5);
    if (boss.type === 'boss_dragon' && ++state.dragonEncounters >= 2) {
      boss.dragon = createDragonBattle(state.dragonEncounters);
    }
    const form = boss.dragon ? ' · 紫焰形态' : '';
    events.onToast(`⚠ BOSS 降临 · ${BOSS_NAMES[biome.bossType]}${form}`);
    events.onHudDirty();
    return;
  }

  const side = i % 2 === 0 ? -1 : 1;
  const x = side * (3.5 + Math.random() * 3);
  const secondWave = state.wave % 3 === 2;
  if (i % 3 === 0) {
    addEnemy(state, biome.groundPool[(i / 3) % biome.groundPool.length], x, -15, true);
  }
  const type = biome.airPool[i % biome.airPool.length];
  addEnemy(state, type, x, -15.5);
  if (type === 'prism_weaver') {
    addEnemy(state, type, -x, -15.5);
    if (secondWave) addEnemy(state, type, 0, -17.5);
  } else if (type === 'illager_glider' || secondWave || getLoop(state.wave) > 0) {
    addEnemy(state, biome.airPool[(i + Number(secondWave)) % biome.airPool.length], -x, -17);
  }
}

function aim(state: SimulationState, x: number, z: number): number {
  return Math.atan2(state.player.x - x, state.player.z - z);
}

function shot(
  state: SimulationState, x: number, z: number, angle: number, speed: number,
  mesh: EnemyBulletMeshId, reflectable?: EnemyBullet['reflectable'],
): EnemyBullet {
  const bullet = { x, z, vx: Math.sin(angle) * speed, vz: Math.cos(angle) * speed, mesh, reflectable };
  state.enemyBullets.push(bullet);
  return bullet;
}

function fan(
  state: SimulationState, x: number, z: number, angle: number, count: number, step: number,
  speed: number, mesh: EnemyBulletMeshId,
): void {
  for (let i = 0; i < count; i++) {
    shot(state, x, z, angle + (i - (count - 1) / 2) * step, speed, mesh);
  }
}

function ring(
  state: SimulationState, x: number, z: number, count: number, spin: number,
  speed: number, mesh: EnemyBulletMeshId, alternate = mesh,
): void {
  for (let i = 0; i < count; i++) {
    shot(state, x, z, spin + i * TAU / count, speed, i % 2 ? alternate : mesh);
  }
}

function hazard(
  state: SimulationState, kind: BattleHazard['kind'], x: number, z: number,
  endX: number, endZ: number, radius: number, warn: number, active: number, owner?: Enemy,
): void {
  state.hazards.push({ kind, x, z, endX, endZ, radius, warn, active, age: 0, owner });
}

function burst(
  state: SimulationState, x: number, z: number, radius: number, color: string,
  tint: readonly [number, number, number], damage: number, clear: boolean, source: Enemy,
): void {
  state.shockwaves.push({ x, z, r: 0.5, maxR: radius, life: 0.55, tint });
  spawnParticles(state, x, 0.3, z, color, 14, 9);
  for (const other of state.enemies) {
    if (other !== source && other.hp > 0 && Math.hypot(other.x - x, other.z - z) < radius + other.radius) {
      applyEnemyDamage(other, damage);
      other.flash = 0.24;
    }
  }
  if (clear) {
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const b = state.enemyBullets[i];
      if (Math.hypot(b.x - x, b.z - z) < radius) state.enemyBullets.splice(i, 1);
    }
  }
}

export function explodeSkull(state: SimulationState, b: EnemyBullet): void {
  ring(state, b.x, b.z, 4, 0, 9.0, 'enemyOrb');
  hazard(state, 'wither', b.x, b.z, b.x, b.z, 2.15, 0.22, 2.25);
}

function launch(state: SimulationState, e: Enemy, type: 'tnt' | 'creeper'): void {
  const payload = addEnemy(state, type, e.x, e.z + 0.8);
  payload.fireCd = type === 'tnt' ? 2.35 : 4.2;
  payload.vx = Math.max(-5, Math.min(5, (state.player.x - e.x) * 0.8));
}

function lockDive(state: SimulationState, e: Enemy): void {
  e.targetX = state.player.x;
  e.targetZ = state.player.z;
  hazard(state, 'charge', e.x, e.z, e.targetX, e.targetZ, 0.22, 0.52, 0, e);
}

function updateRegular(state: SimulationState, e: Enemy, moveDt: number, events: SimulationEvents): void {
  if (e.type === 'lich_shadow') {
    const owner = e.owner;
    if (!owner || owner.hp <= 0 || owner.shields === 0) { e.z = 18; return; }
    e.x = owner.x + e.baseX;
    e.z = owner.z + 2.2;
    if (e.fireCd <= 0) {
      fan(state, e.x, e.z, aim(state, e.x, e.z), 3, 0.23, 8.6, 'enemyOrb');
      e.fireCd = 1.95;
    }
    return;
  }

  if (e.type === 'tnt' || e.type === 'creeper') {
    if (e.type === 'creeper') {
      e.vx += (Math.max(-5, Math.min(5, (state.player.x - e.x) * 2)) - e.vx) * moveDt * 3;
      if (e.fireCd > 0.54 && Math.hypot(state.player.x - e.x, state.player.z - e.z) < 2.7) {
        e.fireCd = 0.54;
      }
    }
    e.x += e.vx * moveDt;
    e.vx *= Math.max(0, 1 - moveDt * 0.55);
    e.z += e.vz * moveDt * (e.fireCd < 0.65 ? 0.22 : 1);
    if (e.fireCd <= 0) {
      const tnt = e.type === 'tnt';
      ring(state, e.x, e.z, tnt ? 15 : 18, e.age, tnt ? 8.3 : 10, tnt ? 'enemyShot' : 'creeperShot');
      spawnParticles(state, e.x, 0.2, e.z, e.color, 18, 9);
      events.onSfx('explode');
      e.z = 18;
    }
    return;
  }

  if (e.type === 'phantom' || e.type === 'phantom_rider' || e.type === 'vex') {
    if (e.attack === 1 && e.fireCd <= 0) {
      const angle = Math.atan2(e.targetX - e.x + (e.type === 'phantom_rider' ? Math.sign(e.baseX) * 2.8 : 0), e.targetZ - e.z);
      e.vx = Math.sin(angle) * 13;
      e.vz = Math.max(5, Math.cos(angle) * 14);
      e.attack = 2;
      e.fireCd = 1;
    } else if (e.attack === 0 && e.fireCd <= 0) {
      lockDive(state, e);
      if (e.type === 'phantom_rider') fan(state, e.x, e.z, aim(state, e.x, e.z), 3, 0.19, 12, 'boneArrow');
      if (e.type === 'phantom' && Math.random() < 0.3) launch(state, e, 'creeper');
      e.attack = 1;
      e.fireCd = 0.52;
    }
    if (e.attack === 2) {
      if (e.type !== 'vex' && e.fireCd > 0) e.vx += Math.sign(e.baseX) * moveDt * 5.4;
      e.x += e.vx * moveDt;
    } else {
      e.x += Math.cos(e.age * 4) * 3.0 * moveDt;
    }
    e.z += e.vz * moveDt * (e.attack === 1 ? 0.20 : 1);
    return;
  }

  e.z += e.vz * moveDt;
  if (e.type === 'illager_glider') e.x += (-Math.sign(e.baseX) * 3.3 + Math.cos(e.age * 3)) * moveDt;
  if (e.type === 'ghast' || e.type === 'blaze' || e.type === 'shulker') e.x += Math.cos(e.age * 2.1) * 2.1 * moveDt;
  if (e.type === 'rift_glider') {
    if (e.stage === 1 && e.age > 0.52) {
      spawnParticles(state, e.x, 0.3, e.z, e.color, 8, 6);
      e.x -= Math.sign(e.baseX) * 4.7;
      e.stage = 2;
      spawnParticles(state, e.x, 0.3, e.z, e.color, 9, 6);
    }
    e.x -= Math.sign(e.baseX) * 3.7 * Math.cos(e.age * 1.45) * moveDt;
  }
  if (e.ground && e.type === 'amber_obelisk') {
    for (const other of state.enemies) {
      if (!other.ground && !isBoss(other.type) && other.hp > 0 && Math.hypot(other.x - e.x, other.z - e.z) < 5) {
        other.z += moveDt * 1.25;
      }
    }
  }

  if (e.fireCd > 0 || e.z > 9 || e.z < -13) return;
  const angle = aim(state, e.x, e.z);
  switch (e.type) {
    case 'illager_glider': fan(state, e.x, e.z, angle, 3, 0.17, 11.5, 'boneArrow'); e.fireCd = 1.7; break;
    case 'illager_tower': fan(state, e.x, e.z, angle, 5, 0.16, 9.5, 'boneArrow'); e.fireCd = 1.6; break;
    case 'tnt_catapult': launch(state, e, 'tnt'); e.fireCd = 2.8; break;
    case 'blaze': fan(state, e.x, e.z, angle, state.wave % 3 === 2 ? 5 : 3, 0.16, 10.5, 'enemyShot'); e.fireCd = 1.65; break;
    case 'ghast': shot(state, e.x, e.z + 0.6, angle, 5.6, 'fireball', 'fireball'); e.fireCd = 2.65; break;
    case 'nether_turret':
      if (e.attack === 0) {
        e.targetX = state.player.x;
        e.targetZ = state.player.z;
        hazard(state, 'charge', e.x, e.z, e.targetX, e.targetZ, 0.21, 0.45, 0, e);
      } else {
        const locked = Math.atan2(e.targetX - e.x, e.targetZ - e.z);
        shot(state, e.x, e.z, locked + (e.attack - 2) * 0.1, 16, 'boneArrow');
      }
      e.fireCd = e.attack === 0 ? 0.45 : e.attack === 3 ? 1.7 : 0.13;
      e.attack = (e.attack + 1) % 4;
      break;
    case 'wither_catapult':
      shot(state, e.x, e.z, angle, 7.4, 'witherSkull').skullFuse = 0.86;
      e.fireCd = 2.2;
      break;
    case 'creeper_launcher': launch(state, e, 'creeper'); e.fireCd = 2.75; break;
    case 'skeleton_tower': fan(state, e.x, e.z, angle, 2, 0.13, 13.0, 'boneArrow'); e.fireCd = 1.65; break;
    case 'shulker': {
      const orb = shot(state, e.x, e.z, angle, 5.5, 'shulkerOrb');
      orb.homing = true;
      orb.homeTime = 2.8;
      e.fireCd = 2.1;
      break;
    }
    case 'blastling':
      if (e.attack === 0) {
        spawnParticles(state, e.x, 0.3, e.z, e.color, 8, 6);
        e.x = Math.max(-8.6, Math.min(8.6, e.x + Math.sign(state.player.x - e.x) * 3.6));
        spawnParticles(state, e.x, 0.3, e.z, e.color, 8, 6);
      }
      shot(state, e.x + (e.attack % 2 ? 0.42 : -0.42), e.z, aim(state, e.x, e.z), 14, 'plasmaShot');
      e.attack = (e.attack + 1) % 5;
      e.fireCd = e.attack === 0 ? 1.8 : 0.12;
      break;
    case 'end_skiff':
      for (let side = -1; side <= 1; side += 2) fan(state, e.x + side, e.z, angle + side * 0.35, 4, 0.17, 9.5, 'plasmaShot');
      e.fireCd = 2.0;
      break;
    case 'end_crystal_tower':
      ring(state, e.x, e.z, 6, e.age, 7, 'enemyOrb');
      e.fireCd = 2.1;
      break;
    case 'prism_weaver':
      fan(state, e.x, e.z, angle, 5, 0.23, 9.6, 'claudeCreamShot');
      for (const other of state.enemies) {
        if (other.type === e.type && other.hp > 0 && other.x > e.x && Math.abs(other.z - e.z) < 3.5 && other.x - e.x < 16) {
          hazard(state, 'prism', e.x, e.z, other.x, other.z, 0.48, 0.65, 0.52, e);
          break;
        }
      }
      e.fireCd = 2.15;
      break;
    case 'rift_glider':
      fan(state, e.x, e.z, angle + Math.sin(e.age * 2) * 0.48, 5, 0.28, 8.5, 'claudeShot');
      e.fireCd = 0.9;
      break;
    case 'amber_obelisk':
      ring(state, e.x, e.z, 11, e.age * 1.3, 6.8, 'claudeShot', 'claudeCreamShot');
      e.fireCd = 2.35;
      break;
  }
}

function updateBoss(
  state: SimulationState, e: Enemy, dt: number, events: SimulationEvents, onDamagePlayer: (amount?: number) => void,
): void {
  const loop = Math.min(5, getLoop(state.wave));
  if (e.age < 2.2) {
    e.z = Math.min(-8, e.z + e.vz * dt);
    return;
  }
  if (e.stun > 0) return;
  e.specialCd -= dt;
  const armored = e.hp < e.maxHp * 0.5;
  const x = e.x;
  const z = e.z;
  const angle = aim(state, x, z);
  switch (e.type) {
    case 'boss_flagship':
      e.x = Math.sin(e.age * 0.68) * 4.7;
      if (e.fireCd <= 0) {
        const side = e.attack++ % 3 - 1;
        fan(state, x + side * 1.65, z + 1.2, angle + side * 0.11, e.stage === 2 ? 9 + loop * 2 : 6, 0.17, 12.0, 'boneArrow');
        if (side === 0) launch(state, e, 'tnt');
        e.fireCd = e.stage === 2 ? 0.62 : 0.95;
      }
      if (e.specialCd <= 0) {
        addEnemy(state, 'vex', x - 2.4, z);
        addEnemy(state, 'vex', x + 2.4, z);
        if (e.stage === 2) {
          const safe = Math.sin(e.age) * 2.5;
          state.beams.push({ x: safe - 4.1, age: 0, warn: 0.85, active: 0.85 });
          state.beams.push({ x: safe + 4.1, age: 0, warn: 0.85, active: 0.85 });
        }
        e.specialCd = 5.3;
      }
      break;
    case 'boss_wither':
      e.stage = armored ? 2 : 1;
      if (e.stage === 2 && e.specialCd < 0.75 && e.specialCd >= 0 && e.attack === 0) {
        e.targetX = x > 0 ? -8 : 8;
        e.targetZ = Math.max(-4.1, Math.min(3.8, state.player.z - 1.8));
        hazard(state, 'charge', x, z, e.targetX, e.targetZ, 0.55, 0.7, 0, e);
        e.attack = 1;
      }
      if (e.attack === 1 && e.specialCd <= 0) {
        const t = Math.min(1, dt * 4.2);
        e.x += (e.targetX - x) * t;
        e.z += (e.targetZ - z) * t;
        if (e.specialCd < -0.7) {
          e.attack = 0;
          e.specialCd = 5.1;
        }
      } else if (e.attack === 0) {
        e.x = Math.sin(e.age * 0.77) * 5.4;
        e.z += ((armored ? -4.6 : -8) - z) * dt;
        if (!armored) e.specialCd = 4.1;
      }
      if (e.fireCd <= 0) {
        fan(state, x, z + 0.65, angle, armored ? 3 + loop * 2 : 1, 0.21, 10.0, 'witherSkull');
        e.fireCd = armored ? 0.72 : 1.05;
      }
      if (Math.floor(e.age / 1.38) !== Math.floor((e.age - dt) / 1.38)) {
        fan(state, x - 1.65, z + 0.8, angle + 0.34, armored ? 3 : 2, 0.19, 12, 'witherBlue');
      }
      if (Math.floor((e.age + 0.63) / 1.57) !== Math.floor((e.age + 0.63 - dt) / 1.57)) {
        fan(state, x + 1.65, z + 0.8, angle - 0.34, armored ? 3 : 2, 0.19, 12, 'witherBlue');
      }
      break;
    case 'boss_lich':
      e.x = Math.sin(e.age * (e.shields ? 0.75 : 1.7)) * (e.shields ? 4.2 : 6.0);
      if (e.shields > 0) {
        if (e.fireCd <= 0) {
          shot(state, x, z + 0.75, angle, 5.8, 'counterOrb', 'counter');
          e.fireCd = 2.45;
        }
        if (e.specialCd <= 0 || e.stage === 1) {
          const hasShadows = state.enemies.some((other) => other.type === 'lich_shadow' && other.hp > 0);
          if (!hasShadows) {
            addEnemy(state, 'lich_shadow', -3.5, z, false, e).fireCd = 0.55;
            addEnemy(state, 'lich_shadow', 3.5, z, false, e).fireCd = 1.35;
          }
          e.stage = 2;
          e.specialCd = 4.4;
        }
      } else {
        e.z += (-5.2 + Math.sin(e.age * 2.1) * 2.6 - z) * dt * 2.2;
        if (e.fireCd <= 0) {
          fan(state, x, z, angle, 8 + loop * 2, 0.19, 13, 'plasmaShot');
          e.fireCd = 0.64;
        }
        if (e.specialCd <= 0) {
          addEnemy(state, 'phantom', x - 2, z);
          addEnemy(state, 'phantom_rider', x + 2, z);
          e.specialCd = 5;
        }
      }
      break;
    case 'boss_dragon': {
      const sweep = Math.sin(e.age * 0.78);
      e.x = sweep * 6.5;
      e.z = -8 + 6.1 * Math.pow(Math.max(0, Math.cos(e.age * 0.78)), 6);
      let towers = 0;
      for (const tower of state.enemies) {
        if (tower.type !== 'end_crystal_tower' || tower.hp <= 0) continue;
        towers++;
        if (tower.z > -12 && e.hp > 0) e.hp = Math.min(e.maxHp, e.hp + 3.1 * dt);
      }
      if (towers < 2 && e.specialCd <= 0 && e.dragon?.move !== 'dive') {
        const side = Math.sign(x) || 1;
        addEnemy(state, 'end_crystal_tower', -side * (5.6 + towers * 2.7), -14, true, e);
        e.specialCd = 6.3;
      }
      if (e.dragon) {
        updateDragon(state, e, e.dragon, events, dt, onDamagePlayer);
      } else if (e.fireCd <= 0) {
        fan(state, x, z + 1.8, angle, armored ? 10 + loop * 2 : 7, 0.18, 10.8, 'plasmaShot');
        const bx = state.player.x;
        const bz = state.player.z;
        hazard(state, 'breath', bx, bz, bx, bz, 2.05, 0.68, 1.65);
        e.fireCd = armored ? 1.05 : 1.48;
      }
      break;
    }
    case 'boss_claude':
      e.x = Math.sin(e.age * 0.72) * 5.8;
      if (e.fireCd <= 0) {
        const spin = e.age * (armored ? 1.7 : 1.15);
        ring(state, x, z + 0.4, armored ? 15 + loop * 2 : 11, spin, 8.6, 'claudeShot', 'claudeCreamShot');
        if (armored) ring(state, x, z + 0.4, 9, -spin, 6.3, 'claudeCreamShot');
        e.fireCd = armored ? 0.67 : 1.0;
      }
      if (e.specialCd <= 0) {
        const safeX = Math.sin(e.age) * 4.4;
        state.beams.push({ x: safeX - 4.0, age: 0, warn: 0.9, active: 1.0 });
        state.beams.push({ x: safeX + 4.0, age: 0, warn: 0.9, active: 1.0 });
        if (armored) {
          const side = e.attack++ % 2 === 0 ? 1 : -1;
          hazard(state, 'prism', x, z, side * 10.4, 8.8, 0.64, 0.92, 0.92, e);
          hazard(state, 'prism', x, z, -side * 8.7, 12.0, 0.64, 0.92, 0.92, e);
        }
        e.specialCd = armored ? 3.7 : 5.0;
      }
      break;
  }
}

function dropBossSupply(state: SimulationState, e: Enemy): void {
  if (e.suppliesDropped >= 2) return;
  const healthFraction = e.hp / e.maxHp;
  const firstMilestone = e.type === 'boss_lich' ? e.shields <= 2 : healthFraction <= 0.72;
  const secondMilestone = e.type === 'boss_lich' ? e.shields === 0 :
    e.type === 'boss_flagship' ? e.stage === 2 : healthFraction <= 0.5;
  const reached = secondMilestone ? 2 : firstMilestone ? 1 : 0;

  while (e.suppliesDropped < reached) {
    const index = e.suppliesDropped++;
    const injured = state.player.hp < state.player.maxHp;
    const kind: PickupKind = injured && (index === 1 || state.player.skills >= 5) ? 'heart' : 'skill';
    const side = index === 0 ? -1 : 1;
    const x = Math.max(-8, Math.min(8, e.x + side * 1.6));
    const z = Math.min(e.z + 1.8, state.player.z - 2.4);
    state.pickups.push({ x, z, kind, bossSupply: true, age: 0, startIdx: 0 });
    spawnParticles(state, x, 0.4, z, kind === 'heart' ? '#ffd26d' : '#a8ecff', 10, 5.5);
  }
}

function handleDeath(state: SimulationState, events: SimulationEvents, e: Enemy, boss: boolean): void {
  awardScore(state, e.score);
  events.onSfx('explode');
  state.shake = Math.max(state.shake, boss ? 0.65 : 0.14);
  spawnParticles(state, e.x, 0.2, e.z, e.color, boss ? 38 : 12, boss ? 13 : 8);
  switch (e.type) {
    case 'tnt':
      burst(state, e.x, e.z, 5.5, '#ffab48', [1, 0.56, 0.22], 22, false, e);
      break;
    case 'creeper':
      burst(state, e.x, e.z, 5.1, '#72f16d', [0.40, 1, 0.35], 14, true, e);
      break;
    case 'end_crystal_tower':
      burst(state, e.x, e.z, 5.8, '#ed8cff', [0.92, 0.42, 1], 12, true, e);
      for (const dragon of state.enemies) {
        if (dragon.type === 'boss_dragon' && !dragon.queen && dragon.hp > 0) {
          dragon.stun = Math.max(dragon.stun, 1.15);
          applyEnemyDamage(dragon, 13);
          dragon.flash = 0.28;
        }
      }
      break;
    case 'amber_obelisk':
      burst(state, e.x, e.z, 5.5, '#ffc35b', [1, 0.69, 0.3], 8, true, e);
      break;
  }
  if (e.type === 'boss_wither') {
    state.pickups.push({ x: e.x, z: e.z, kind: 'nether_star', age: 0, startIdx: 0 });
  } else if (boss || ((!e.owner || e.type === 'end_crystal_tower') && e.type !== 'tnt' && Math.random() < (e.ground ? 0.49 : 0.21))) {
    const roll = Math.random();
    state.pickups.push({
      x: e.x, z: e.z, age: 0, startIdx: pickRandomPilotIndex(),
      kind: roll < 0.56 ? 'swap' : roll < 0.83 ? 'skill' : 'heart',
    });
  }
  events.onHudDirty();
}

function hitEnemies(state: SimulationState, events: SimulationEvents, e: Enemy): void {
  for (let j = state.bullets.length - 1; j >= 0; j--) {
    const b = state.bullets[j];
    if (b.visualOnly || b.paradeHits?.has(e) || b.lastHit === e || (b.reflected === 'counter' && e.type !== 'boss_lich')) continue;
    if (Math.hypot(b.x - e.x, b.z - e.z) >= e.radius + 0.5) continue;

    if (b.reflected === 'counter' && e.shields > 0) {
      e.shields--;
      e.stun = e.shields ? 0.55 : 2.0;
      e.fireCd = Math.max(e.fireCd, 0.55);
      for (const shadow of state.enemies) {
        if (shadow.owner === e) shadow.fireCd = Math.max(shadow.fireCd, 1.9);
      }
      awardScore(state, 240);
      events.onToast(e.shields ? `✦ 法球击返 · 剩余护盾 ${e.shields}` : '✦ 护盾全破 · 趁硬直集火！');
      burst(state, e.x, e.z, 3.2, '#ffd880', [1, 0.72, 0.35], 0, true, e);
      events.onHudDirty();
    } else {
      if (b.applySlow) e.slowTimer = Math.max(e.slowTimer, b.applySlow);
      if (b.applyWeaken) e.weakenTimer = Math.max(e.weakenTimer, b.applyWeaken);
      const dealt = applyEnemyDamage(e, b.dmg);
      if (dealt > 0) {
        paradeImpact(state, b, e);
        b.paradeHits?.add(e);
        if (b.mesh === 'rex') b.dmg = specialDamage * (b.pierce === 3 ? 1.2 : 0.8) + state.player.parade.rexBonus;
      }
      if (dealt > 0 && b.reflected === 'fireball') {
        awardScore(state, e.ground || e.type === 'boss_wither' ? 280 : 140);
        burst(state, e.x, e.z, 3.25, '#ffaa49', [1, 0.56, 0.24], 9, false, e);
        events.onToast('✦ 恶魂火球击返命中');
        events.onHudDirty();
      }
    }

    e.flash = 0.09;
    if (b.onigiri) {
      detonateOnigiri(state, events, b.x, b.z);
      state.bullets.splice(j, 1);
    } else {
      if (b.aoe) {
        for (const other of state.enemies) {
          if (other !== e && Math.hypot(other.x - b.x, other.z - b.z) < b.aoe) {
            applyEnemyDamage(other, b.dmg * 0.5);
            other.flash = 0.08;
          }
        }
      }
      spawnParticles(state, b.x, 0.2, b.z, '#ffe47a', 3, 4.5);
      events.onSfx('hit');
      if (b.pierce && b.pierce > 1) {
        b.pierce--;
        b.lastHit = e;
      } else {
        state.bullets.splice(j, 1);
      }
    }
    if (e.hp <= 0) break;
  }
}

export function updateEnemiesAndCollisions(
  state: SimulationState, events: SimulationEvents, dt: number, onDamagePlayer: (amount?: number) => void,
): boolean {
  let bossDefeated = false;
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    const boss = isBoss(e.type);
    if (e.type === 'end_crystal_tower' && e.owner?.queen) {
      state.enemies.splice(i, 1);
      continue;
    }
    if (e.carriedTime !== undefined) {
      e.carriedTime += dt;
      e.z -= 8 * dt;
      if (e.carriedTime < 0.65 && e.hp > 0) continue;
      e.hp = 0;
    }
    if (e.goldTime && e.goldTime > 0) {
      e.goldTime = Math.max(0, e.goldTime - dt);
      if (e.goldTime === 0) e.goldMarks = 0;
    }
    if (e.swordTime && e.swordTime > 0) {
      e.swordTime = Math.max(0, e.swordTime - dt);
      if (e.swordTime === 0) e.swordStacks = 0;
    }
    e.slowTimer = Math.max(0, e.slowTimer - dt);
    e.weakenTimer = Math.max(0, e.weakenTimer - dt);
    e.resonanceCd = Math.max(0, e.resonanceCd - dt);
    e.stun = Math.max(0, e.stun - dt);
    e.flash = Math.max(0, e.flash - dt);
    const moveDt = dt * (1 - 0.12 * (e.swordStacks ?? 0)) * (e.slowTimer > 0 ? (boss ? 0.72 : 0.55) : 1);
    e.age += moveDt;
    if (e.stun <= 0) e.fireCd -= dt * (e.slowTimer > 0 ? (boss ? 0.82 : 0.7) : 1);
    if (e.hp > 0) hitEnemies(state, events, e);

    if (e.hp <= 0 && e.type === 'boss_flagship' && e.stage === 1) {
      e.stage = 2;
      e.hp = e.maxHp * 0.58;
      e.stun = 2.05;
      e.flash = 1.75;
      e.specialCd = 0;
      dropBossSupply(state, e);
      state.enemyBullets.length = 0;
      state.beams.length = 0;
      state.shake = Math.max(state.shake, 0.68);
      burst(state, e.x, e.z, 14, '#ffd771', [1, 0.75, 0.28], 0, false, e);
      events.onSfx('skill');
      events.onToast('✦ 不死图腾启动 · 灾厄旗舰进入第二阶段');
      events.onHudDirty();
      continue;
    }

    if (e.hp <= 0) {
      if ((e.dragon || e.queen) && queenTransition(e, state, events)) continue;
      handleDeath(state, events, e, boss);
      state.enemies.splice(i, 1);
      bossDefeated ||= boss;
      continue;
    }

    if (e.queen) {
      if (e.queen.move !== 'egg' && e.queen.move !== 'cocoon' && e.queen.move !== 'hatch') {
        dropBossSupply(state, e);
      }
      updateQueen(e, e.queen, state, moveDt);
    } else if (boss) {
      dropBossSupply(state, e);
      updateBoss(state, e, moveDt, events, onDamagePlayer);
    } else if (e.stun <= 0) {
      updateRegular(state, e, moveDt, events);
    }
    if (e.z > 17 || Math.abs(e.x) > X_LIM + 8) {
      state.enemies.splice(i, 1);
      continue;
    }

    if (!e.ground && e.type !== 'tnt' && e.type !== 'creeper' &&
      (!e.queen || e.queen.move === 'rush') && e.dragon?.move !== 'dive' &&
      Math.hypot(e.x - state.player.x, e.z - state.player.z) < e.radius + 0.65 &&
      state.player.invuln <= 0) {
      onDamagePlayer();
      if (!boss) state.enemies.splice(i, 1);
    }
  }
  return bossDefeated;
}
