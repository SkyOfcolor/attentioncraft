import { updateQueen, queenTransition } from './dragonQueen';
import { activeWind, createDragonBattle, updateDragon, windSpeed } from './dragonBattle';
import { paradeImpact, specialDamage } from './parade';
import { BEST_KEY, getBiomeForWave, ROSTER, X_LIM } from './constants';
import type { Enemy, PickupKind, SimulationEvents, SimulationState } from './types';
import { applyEnemyDamage, detonateOnigiri, spawnParticles } from './weapons';

function saveBestScore(bestScore: number): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(BEST_KEY, String(bestScore));
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function spawnEnemy(state: SimulationState, events: SimulationEvents): void {
  const wave = state.wave;
  const hasBoss = state.enemies.some(
    (e) => e.type === 'boss_dragon' || e.type === 'boss_claude',
  );
  if (wave % 3 === 0 && !hasBoss) {
    const isClaude = wave % 6 === 0;
    if (isClaude) {
      const hp = 85 + wave * 18;
      state.enemies.push({
        type: 'boss_claude',
        x: 0,
        z: -19,
        vx: 0,
        vz: 0,
        hp,
        maxHp: hp,
        radius: 1.85,
        score: 2200,
        age: 0,
        fireCd: 1.2,
        beamCd: 4.2,
        flash: 0,
        color: '#e0723b',
        slowTimer: 0,
        weakenTimer: 0,
        resonanceCd: 0,
      });
      events.onToast('⚠ BOSS 降临：CLAUDE · 琥珀星芒魔女');
    } else {
      const hp = 68 + wave * 16;
      state.enemies.push({
        type: 'boss_dragon',
        dragon: ++state.dragonEncounters >= 2 ? createDragonBattle(state.dragonEncounters) : undefined,
        x: 0,
        z: -19,
        vx: 0,
        vz: 0,
        hp,
        maxHp: hp,
        radius: 3.1,
        score: 1600,
        age: 0,
        fireCd: 1.3,
        flash: 0,
        color: '#2d2440',
        slowTimer: 0,
        weakenTimer: 0,
        resonanceCd: 0,
      });
      events.onToast(state.dragonEncounters >= 2 ? '末影龙母舰 · 紫焰形态' : '⚠ BOSS 降临：末影龙母舰');
    }
    events.onHudDirty();
    return;
  }

  const bm = getBiomeForWave(wave);
  const r = Math.random();
  const x = (Math.random() - 0.5) * 18;

  const groundCount = state.enemies.filter((e) => e.ground).length;
  if (groundCount < 2 && r < 0.24) {
    const gx = (Math.random() - 0.5) * 16;
    if (bm.id === 'nether') {
      const hp = 8 + wave * 1.6;
      state.enemies.push({
        type: 'nether_turret',
        ground: true,
        x: gx,
        z: -18.5,
        vx: 0,
        vz: 3.1,
        hp,
        maxHp: hp,
        radius: 1.4,
        score: 260,
        age: 0,
        fireCd: 1.1,
        flash: 0,
        color: '#ff7d24',
        slowTimer: 0,
        weakenTimer: 0,
        resonanceCd: 0,
      });
    } else if (bm.id === 'end') {
      const hp = 7 + wave * 1.4;
      state.enemies.push({
        type: 'end_crystal_tower',
        ground: true,
        x: gx,
        z: -18.5,
        vx: 0,
        vz: 3.0,
        hp,
        maxHp: hp,
        radius: 1.4,
        score: 300,
        age: 0,
        fireCd: 1.35,
        flash: 0,
        color: '#e855ff',
        slowTimer: 0,
        weakenTimer: 0,
        resonanceCd: 0,
      });
    } else {
      const hp = 6 + wave * 1.2;
      state.enemies.push({
        type: 'skeleton_tower',
        ground: true,
        x: gx,
        z: -18.5,
        vx: 0,
        vz: 3.1,
        hp,
        maxHp: hp,
        radius: 1.35,
        score: 220,
        age: 0,
        fireCd: 1.05,
        flash: 0,
        color: '#d8d8d4',
        slowTimer: 0,
        weakenTimer: 0,
        resonanceCd: 0,
      });
    }
    return;
  }

  if ((bm.id === 'end' && r < 0.56) || (bm.id === 'sky' && r < 0.36)) {
    const hp = 5 + Math.floor(wave * 0.9);
    state.enemies.push({
      type: 'shulker',
      x,
      z: -17.5,
      vx: (Math.random() - 0.5) * 2.5,
      vz: 4.2,
      hp,
      maxHp: hp,
      radius: 1.0,
      score: 210,
      age: Math.random() * 4,
      fireCd: 1.35,
      flash: 0,
      color: '#9f72b2',
      slowTimer: 0,
      weakenTimer: 0,
      resonanceCd: 0,
    });
  } else if ((bm.id === 'nether' && r < 0.52) || (wave >= 2 && r < 0.38)) {
    const hp = 11 + wave * 2;
    state.enemies.push({
      type: 'ghast',
      x: Math.max(-8, Math.min(8, x)),
      z: -18,
      vx: (Math.random() - 0.5) * 2.2,
      vz: 3.3,
      hp,
      maxHp: hp,
      radius: 1.55,
      score: 320,
      age: 0,
      fireCd: 1.3,
      flash: 0,
      color: '#e5eaef',
      slowTimer: 0,
      weakenTimer: 0,
      resonanceCd: 0,
    });
  } else if ((bm.id === 'nether' && r < 0.85) || (wave >= 2 && r < 0.6)) {
    const hp = 5 + Math.floor(wave * 1.0);
    state.enemies.push({
      type: 'blaze',
      x,
      z: -17.5,
      vx: 0,
      vz: 5.0,
      hp,
      maxHp: hp,
      radius: 1.05,
      score: 180,
      age: Math.random() * 4,
      fireCd: 1.1,
      flash: 0,
      color: '#ff9d2b',
      slowTimer: 0,
      weakenTimer: 0,
      resonanceCd: 0,
    });
  } else if (r < 0.8) {
    const hp = 3 + Math.floor(wave * 0.55);
    state.enemies.push({
      type: 'creeper',
      x,
      z: -17,
      vx: 0,
      vz: 7.2 + wave * 0.3,
      hp,
      maxHp: hp,
      radius: 0.95,
      score: 120,
      age: 0,
      fireCd: 99,
      flash: 0,
      color: '#59a848',
      slowTimer: 0,
      weakenTimer: 0,
      resonanceCd: 0,
    });
  } else {
    const hp = 2 + Math.floor(wave * 0.45);
    state.enemies.push({
      type: 'phantom',
      x,
      z: -17,
      baseX: x,
      vx: 0,
      vz: 6.6 + wave * 0.28,
      hp,
      maxHp: hp,
      radius: 0.95,
      score: 100,
      age: Math.random() * 5,
      fireCd: 1.0 + Math.random() * 0.8,
      flash: 0,
      color: '#4c64ad',
      slowTimer: 0,
      weakenTimer: 0,
      resonanceCd: 0,
    });
  }
}

export function maybeDropPickup(state: SimulationState, enemy: Enemy): void {
  const isBoss = enemy.type === 'boss_dragon' || enemy.type === 'boss_claude';
  const chance = isBoss ? 1.0 : enemy.type === 'ghast' ? 0.9 : enemy.ground ? 0.55 : 0.24;
  if (Math.random() > chance) return;
  const roll = Math.random();
  const kind: PickupKind = roll < 0.58 ? 'swap' : roll < 0.82 ? 'skill' : 'heart';
  state.pickups.push({
    x: enemy.x,
    z: enemy.z,
    kind,
    age: 0,
    startIdx: Math.floor(Math.random() * ROSTER.length),
  });
}

export function updateEnemiesAndCollisions(
  state: SimulationState,
  events: SimulationEvents,
  dt: number,
  onDamagePlayer: (amount?: number) => void,
): void {
  const downwash = activeWind(state.enemies.find(enemy => enemy.dragon)?.dragon)?.down;
  const movementDt = dt * windSpeed(0, 0, downwash);
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.carriedTime !== undefined) {
      e.carriedTime += dt;
      e.z -= 8 * dt;
      if (e.carriedTime < 0.65) continue;
      e.hp = 0;
    }
    if (e.goldTime && (e.goldTime -= dt) <= 0) e.goldMarks = 0;
    if (e.swordTime && (e.swordTime -= dt) <= 0) e.swordStacks = 0;
    e.slowTimer = Math.max(0, e.slowTimer - dt);
    e.weakenTimer = Math.max(0, e.weakenTimer - dt);
    e.resonanceCd = Math.max(0, e.resonanceCd - dt);
    const isBossType = e.type === 'boss_dragon' || e.type === 'boss_claude';
    const moveDt = movementDt * (1 - 0.12 * (e.swordStacks ?? 0)) * (e.slowTimer > 0 ? (isBossType ? 0.72 : 0.55) : 1.0);
    const fireDt = dt * (e.slowTimer > 0 ? (isBossType ? 0.82 : 0.70) : 1.0);

    e.age += moveDt;
    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
    if (e.slowTimer > 0 && Math.random() < dt * 3.5) {
      spawnParticles(state, e.x, 0.3, e.z, '#68dcff', 1, 3.5);
    }
    if (e.weakenTimer > 0 && Math.random() < dt * 3.5) {
      spawnParticles(state, e.x, 0.3, e.z, '#ff7da8', 1, 3.5);
    }

    if (
      e.type === 'skeleton_tower' ||
      e.type === 'nether_turret' ||
      e.type === 'end_crystal_tower'
    ) {
      e.z += e.vz * moveDt;
      e.fireCd -= fireDt;
      if (e.fireCd <= 0 && e.z > -15 && e.z < 9) {
        const dx = state.player.x - e.x;
        const dz = state.player.z - e.z;
        const l = Math.hypot(dx, dz) || 1;
        if (e.type === 'skeleton_tower') {
          state.enemyBullets.push({
            x: e.x,
            z: e.z,
            vx: (dx / l) * 8.4,
            vz: (dz / l) * 8.4,
            mesh: 'boneArrow',
          });
          e.fireCd = 1.65;
        } else if (e.type === 'nether_turret') {
          for (const spread of [-0.18, 0.18]) {
            const ang = Math.atan2(dx, dz) + spread;
            state.enemyBullets.push({
              x: e.x,
              z: e.z,
              vx: Math.sin(ang) * 8.2,
              vz: Math.cos(ang) * 8.2,
              mesh: 'enemyShot',
            });
          }
          e.fireCd = 1.95;
        } else {
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + e.age;
            state.enemyBullets.push({
              x: e.x,
              z: e.z,
              vx: Math.cos(a) * 7.6,
              vz: Math.sin(a) * 7.6,
              mesh: 'enemyOrb',
            });
          }
          e.fireCd = 2.05;
        }
      }
    } else if (e.type === 'shulker') {
      e.z += e.vz * moveDt;
      e.x += e.vx * moveDt;
      if (Math.abs(e.x) > 9.2) e.vx *= -1;
      e.fireCd -= fireDt;
      if (e.fireCd <= 0 && e.z < 6) {
        const dx = state.player.x - e.x;
        const dz = state.player.z - e.z;
        const l = Math.hypot(dx, dz) || 1;
        state.enemyBullets.push({
          x: e.x,
          z: e.z + 0.5,
          vx: (dx / l) * 6.2,
          vz: (dz / l) * 6.2,
          mesh: 'shulkerOrb',
          homing: true,
          homeTime: 1.5,
        });
        e.fireCd = 2.25;
      }
    } else if (e.type === 'phantom') {
      e.z += e.vz * moveDt;
      e.x = Math.max(-X_LIM, Math.min(X_LIM, (e.baseX ?? 0) + Math.sin(e.age * 2.6) * 2.8));
      e.fireCd -= fireDt;
      if (e.fireCd <= 0 && e.z < 5) {
        const dx = state.player.x - e.x;
        const dz = state.player.z - e.z;
        const l = Math.hypot(dx, dz) || 1;
        state.enemyBullets.push({
          x: e.x,
          z: e.z + 0.6,
          vx: (dx / l) * 9.8,
          vz: (dz / l) * 9.8,
          mesh: 'enemyShot',
        });
        e.fireCd = 2.1;
      }
    } else if (e.type === 'creeper') {
      const dx = state.player.x - e.x;
      e.x += Math.sign(dx) * Math.min(Math.abs(dx), 3.6 * moveDt);
      e.z += e.vz * moveDt;
    } else if (e.type === 'blaze') {
      e.z += e.vz * moveDt;
      e.x += Math.cos(e.age * 2.1) * 3.5 * moveDt;
      e.fireCd -= fireDt;
      if (e.fireCd <= 0 && e.z < 6) {
        for (const ang of [-0.26, 0, 0.26]) {
          state.enemyBullets.push({
            x: e.x,
            z: e.z + 0.6,
            vx: Math.sin(ang) * 10.2,
            vz: Math.cos(ang) * 10.2,
            mesh: 'enemyShot',
          });
        }
        e.fireCd = 1.9;
      }
    } else if (e.type === 'ghast') {
      e.z += e.vz * moveDt;
      e.x += e.vx * moveDt;
      if (Math.abs(e.x) > 8.5) e.vx *= -1;
      e.fireCd -= fireDt;
      if (e.fireCd <= 0 && e.z < 5) {
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + e.age;
          state.enemyBullets.push({
            x: e.x,
            z: e.z + 0.5,
            vx: Math.cos(a) * 8.0,
            vz: Math.sin(a) * 8.0,
            mesh: 'enemyShot',
          });
        }
        e.fireCd = 2.2;
      }
    } else if (e.queen) {
      updateQueen(e,e.queen,state,dt);
      if (e.queen.move === 'cocoon' || e.queen.move === 'hatch') continue;
    } else if (e.type === 'boss_dragon') {
      if (e.z < -8.2) e.z += 4.5 * moveDt;
      else e.x = Math.sin(e.age * 0.9) * 6.2;
      if (e.dragon && e.hp > 0) {
        updateDragon(state,e,e.dragon,events,dt,onDamagePlayer);
        if (e.dragon.move === 'dive') continue;
      }
      e.fireCd -= fireDt;
      if (!e.dragon && e.fireCd <= 0) {
        const count = 7;
        for (let k = 0; k < count; k++) {
          const a = -0.85 + (k / (count - 1)) * 1.7 + Math.sin(e.age * 2) * 0.16;
          state.enemyBullets.push({
            x: e.x,
            z: e.z + 3.2,
            vx: Math.sin(a) * 10.0,
            vz: Math.cos(a) * 10.0,
            mesh: 'enemyOrb',
          });
        }
        e.fireCd = 1.15;
      }
    } else if (e.type === 'boss_claude') {
      if (e.z < -8.6) e.z += 4.4 * moveDt;
      else e.x = Math.sin(e.age * 0.72) * 5.8;

      const phase2 = e.hp < e.maxHp * 0.55;
      e.fireCd -= fireDt;
      if (e.fireCd <= 0) {
        const spokes = phase2 ? 12 : 10;
        const spin = e.age * (phase2 ? 1.15 : 0.8);
        for (let k = 0; k < spokes; k++) {
          const a = (k / spokes) * Math.PI * 2 + spin;
          state.enemyBullets.push({
            x: e.x,
            z: e.z + 0.4,
            vx: Math.cos(a) * 8.6,
            vz: Math.sin(a) * 8.6,
            mesh: k % 2 === 0 ? 'claudeShot' : 'claudeCreamShot',
          });
        }
        e.fireCd = phase2 ? 0.85 : 1.08;
      }

      if (phase2) {
        e.beamCd = (e.beamCd ?? 0) - fireDt;
        if (e.beamCd <= 0) {
          const safeX = (Math.random() - 0.5) * 8;
          state.beams.push({ x: safeX - 4.4, age: 0, warn: 0.9, active: 0.95 });
          state.beams.push({ x: safeX + 4.4, age: 0, warn: 0.9, active: 0.95 });
          e.beamCd = 4.6;
        }
      }
    }

    for (let j = state.bullets.length - 1; j >= 0; j--) {
      const b = state.bullets[j];
      if (e.carriedTime !== undefined || (b.mesh === 'pterosaur' && e.z > b.z + 0.45)) continue;
      if (b.visualOnly || b.lastHit === e || b.paradeHits?.has(e)) continue;
      if (Math.hypot(b.x - e.x, b.z - e.z) < e.radius + 0.5) {
        if (b.applySlow) {
          if (e.goldTime && (e.goldTime -= dt) <= 0) e.goldMarks = 0;
    if (e.swordTime && (e.swordTime -= dt) <= 0) e.swordStacks = 0;
    e.slowTimer = Math.max(e.slowTimer, b.applySlow);
        }
        if (b.applyWeaken) {
          e.weakenTimer = Math.max(e.weakenTimer, b.applyWeaken);
        }
        const hits = b.volley?.get(e) ?? 0;
        if (hits >= 2) continue;
        b.volley?.set(e, hits + 1);
        applyEnemyDamage(e, hits === 1 ? b.dmg / 2 : b.dmg);
        paradeImpact(state, b, e);
        b.paradeHits?.add(e);
        if (b.mesh === 'rex') b.dmg = specialDamage * (b.pierce === 3 ? 1.2 : 0.8) + state.player.rexBonus;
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

    if (e.hp <= 0) {
      if ((e.dragon || e.queen) && queenTransition(e,state,events)) continue;
      state.score += e.score;
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        saveBestScore(state.bestScore);
      }
      const isBoss = e.type === 'boss_dragon' || e.type === 'boss_claude';
      events.onSfx('explode');
      state.shake = Math.max(state.shake, isBoss ? 0.65 : e.type === 'ghast' ? 0.35 : 0.14);
      spawnParticles(state, e.x, 0.2, e.z, e.color, isBoss ? 34 : 12, isBoss ? 13 : 8);
      spawnParticles(state, e.x, 0.2, e.z, '#ff9d3b', isBoss ? 18 : 6, 9);
      if (e.type === 'end_crystal_tower') {
        state.shockwaves.push({
          x: e.x,
          z: e.z,
          r: 0.6,
          maxR: 6.5,
          life: 0.4,
          tint: [0.92, 0.42, 1.0],
        });
        for (const other of state.enemies) {
          if (other !== e && Math.hypot(other.x - e.x, other.z - e.z) < other.radius + 5.8) {
            applyEnemyDamage(other, 12);
            other.flash = 0.2;
          }
        }
      }
      maybeDropPickup(state, e);
      state.enemies.splice(i, 1);
      if (isBoss) {
        state.enemyBullets = [];
        state.beams = [];
      }
      state.waveKills++;
      if (isBoss || (state.waveKills >= state.waveQuota && !state.enemies.some(mob => mob.type.startsWith('boss')))) {
        state.wave++;
        state.waveKills = 0;
        state.waveQuota = 9 + state.wave * 2;
      }
      events.onHudDirty();
      continue;
    }

    if (
      !e.ground && e.queen?.move !== 'egg' && e.queen?.move !== 'aim' && e.queen?.move !== 'recover' &&
      Math.hypot(e.x - state.player.x, e.z - state.player.z) < e.radius + 0.65 &&
      state.player.invuln <= 0
    ) {
      onDamagePlayer();
      if (!e.type.startsWith('boss')) e.hp = 0;
    }

    if (e.z > 17) state.enemies.splice(i, 1);
  }
}
