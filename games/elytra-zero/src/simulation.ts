import {
  BEST_KEY,
  BIOMES,
  getBiomeForWave,
  ROSTER,
  X_LIM,
  Z_BOT,
  Z_TOP,
} from './constants';
import { spawnEnemy, updateEnemiesAndCollisions } from './enemies';
import type { SimulationEvents, SimulationInput, SimulationState } from './types';
import {
  detonateOnigiri,
  firePrimaryWeapon,
  spawnParticles,
  triggerPlayerSkill,
} from './weapons';

export interface ElytraSimulation {
  readonly state: SimulationState;
  resetGame(): void;
  togglePause(): void;
  resumeGame(): void;
  triggerSkill(): void;
  cyclePilot(silent?: boolean): void;
  update(dt: number, input: SimulationInput): void;
}

function readBestScore(): number {
  try {
    if (typeof localStorage !== 'undefined') {
      return Number(localStorage.getItem(BEST_KEY) || 0);
    }
  } catch {
    // Ignore storage access errors
  }
  return 0;
}

function saveBestScore(bestScore: number): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(BEST_KEY, String(bestScore));
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function createElytraSimulation(events: SimulationEvents): ElytraSimulation {
  const state: SimulationState = {
    phase: 'title',
    score: 0,
    bestScore: readBestScore(),
    wave: 1,
    waveKills: 0,
    waveQuota: 9,
    spawnTimer: 0,
    shake: 0,
    time: 0,
    lastBiomeIdx: 0,
    curSky: [BIOMES[0].sky[0], BIOMES[0].sky[1], BIOMES[0].sky[2]],
    curFog: [BIOMES[0].fog[0], BIOMES[0].fog[1], BIOMES[0].fog[2]],
    player: {
      charIdx: 0,
      x: 0,
      z: 7.5,
      vx: 0,
      vz: 0,
      roll: 0,
      hp: 5,
      maxHp: 5,
      skills: 2,
      breadCount: 0, burstLeft: 0, burstCd: 0, speechTime: -10, speech: '',
      fireCd: 0,
      laserTickCd: 0,
      invuln: 0,
      overdrive: 0,
      dragonBeam: 0,
    },
    bullets: [],
    enemyBullets: [],
    enemies: [],
    pickups: [],
    particles: [],
    shockwaves: [],
    whales: [],
    jets: [],
    beams: [],
    clouds: [],
    islands: [],
  };

  function initScenery(): void {
    const bm = getBiomeForWave(state.wave);
    state.clouds = [];
    for (let i = 0; i < 10; i++) {
      state.clouds.push({
        x: (Math.random() - 0.5) * 32,
        y: -4.5 - Math.random() * 4.5,
        z: -24 + i * 5.2,
        speed: 3.2 + Math.random() * 2.2,
        scale: 0.75 + Math.random() * 0.75,
      });
    }
    state.islands = [];
    for (let i = 0; i < 6; i++) {
      state.islands.push({
        x: (i % 2 === 0 ? -1 : 1) * (4.5 + Math.random() * 10.5),
        y: bm.groundY - Math.random() * 2.5,
        z: -28 + i * 10.5,
        kind: bm.terrains[i % bm.terrains.length],
        rot: Math.floor(Math.random() * 4) * (Math.PI / 2),
        scale: 0.9 + Math.random() * 0.45,
      });
    }
  }

  function resetGame(): void {
    state.score = 0;
    state.wave = 1;
    state.waveKills = 0;
    state.waveQuota = 9;
    state.spawnTimer = 0.6;
    state.shake = 0;
    state.player.x = 0;
    state.player.z = 7.5;
    state.player.vx = 0;
    state.player.vz = 0;
    state.player.roll = 0;
    state.player.hp = 5;
    state.player.skills = 2;
    Object.assign(state.player, { breadCount: 0, burstLeft: 0, burstCd: 0, speechTime: -10, speech: '' });
    state.player.fireCd = 0;
    state.player.laserTickCd = 0;
    state.player.invuln = 1.0;
    state.player.overdrive = 0;
    state.player.dragonBeam = 0;
    state.bullets = [];
    state.enemyBullets = [];
    state.enemies = [];
    state.pickups = [];
    state.particles = [];
    state.shockwaves = [];
    state.whales = [];
    state.jets = [];
    state.beams = [];
    state.lastBiomeIdx = 0;
    state.curSky[0] = BIOMES[0].sky[0];
    state.curSky[1] = BIOMES[0].sky[1];
    state.curSky[2] = BIOMES[0].sky[2];
    state.curFog[0] = BIOMES[0].fog[0];
    state.curFog[1] = BIOMES[0].fog[1];
    state.curFog[2] = BIOMES[0].fog[2];
    initScenery();
    state.phase = 'playing';
    events.onHideOverlay();
    events.onHudDirty();
    events.onToast('✦ 进入维度：主世界地面');
  }

  function togglePause(): void {
    if (state.phase !== 'playing' && state.phase !== 'paused') return;
    state.phase = state.phase === 'playing' ? 'paused' : 'playing';
    if (state.phase === 'paused') {
      events.onOverlay('PAUSED', '按 P 或点击继续飞行', '继续');
    } else {
      events.onHideOverlay();
    }
  }

  function resumeGame(): void {
    if (state.phase !== 'paused') return;
    state.phase = 'playing';
    events.onHideOverlay();
  }

  function triggerSkill(): void {
    triggerPlayerSkill(state, events);
  }

  function cyclePilot(silent = false): void {
    state.player.charIdx = (state.player.charIdx + 1) % ROSTER.length;
    if (!silent) {
      const ch = ROSTER[state.player.charIdx] ?? ROSTER[0];
      events.onToast(`切换出战：${ch.label}`);
    }
    events.onHudDirty();
  }

  function damagePlayer(): void {
    state.player.hp--;
    state.player.invuln = 1.6;
    state.shake = 0.45;
    events.onSfx('hurt');
    spawnParticles(state, state.player.x, 0.3, state.player.z, '#ff6868', 16, 9);
    if (state.player.hp <= 0) {
      state.phase = 'gameover';
      events.onOverlay(
        'GAME OVER',
        `得分 ${state.score} · 抵达第 ${state.wave} 波 · 最高 ${state.bestScore}`,
        '再来一局',
      );
    }
    events.onHudDirty();
  }

  function update(dt: number, input: SimulationInput): void {
    state.time += dt;

    const bm = getBiomeForWave(state.wave);
    const bmIdx = Math.floor((Math.max(1, state.wave) - 1) / 3) % BIOMES.length;
    if (state.phase === 'playing' && bmIdx !== state.lastBiomeIdx) {
      state.lastBiomeIdx = bmIdx;
      events.onToast(`✦ 切换维度：${bm.name}`);
      events.onHudDirty();
    }
    const lerpT = Math.min(1, dt * 1.4);
    for (let k = 0; k < 3; k++) {
      state.curSky[k] += (bm.sky[k] - state.curSky[k]) * lerpT;
      state.curFog[k] += (bm.fog[k] - state.curFog[k]) * lerpT;
    }

    for (const c of state.clouds) {
      c.z += c.speed * dt;
      if (c.z > 24) {
        c.z = -28;
        c.x = (Math.random() - 0.5) * 32;
      }
    }
    for (const isl of state.islands) {
      isl.z += 3.1 * dt;
      if (isl.z > 26) {
        isl.z = -34;
        isl.x = (Math.random() < 0.5 ? -1 : 1) * (4.5 + Math.random() * 10.5);
        isl.y = bm.groundY - Math.random() * 2.5;
        isl.kind = bm.terrains[Math.floor(Math.random() * bm.terrains.length)];
      }
    }

    if (state.phase !== 'playing') {
      state.player.x = Math.sin(state.time * 0.9) * 2.2;
      state.player.z = 7.2 + Math.cos(state.time * 1.1) * 0.6;
      state.player.roll = -Math.cos(state.time * 0.9) * 0.25;
      return;
    }

    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 1.6);
    if (state.player.invuln > 0) state.player.invuln = Math.max(0, state.player.invuln - dt);
    if (state.player.overdrive > 0) {
      state.player.overdrive = Math.max(0, state.player.overdrive - dt);
    }
    if (state.player.dragonBeam > 0) {
      state.player.dragonBeam = Math.max(0, state.player.dragonBeam - dt);
    }

    const mx = input.moveX;
    const mz = input.moveZ;
    const speed = state.player.overdrive > 0 ? 19.5 : 15.5;
    if (mx !== 0 || mz !== 0) {
      const len = Math.hypot(mx, mz);
      state.player.vx = (mx / len) * speed;
      state.player.vz = (mz / len) * speed;
      state.player.x = Math.max(-X_LIM, Math.min(X_LIM, state.player.x + state.player.vx * dt));
      state.player.z = Math.max(Z_TOP, Math.min(Z_BOT, state.player.z + state.player.vz * dt));
    } else if (input.pointerActive) {
      const dx = input.pointerX - state.player.x;
      const dz = input.pointerZ - state.player.z;
      state.player.vx = dx * 12;
      state.player.vz = dz * 12;
      state.player.x = Math.max(
        -X_LIM,
        Math.min(X_LIM, state.player.x + dx * Math.min(1, dt * 14)),
      );
      state.player.z = Math.max(
        Z_TOP,
        Math.min(Z_BOT, state.player.z + dz * Math.min(1, dt * 14)),
      );
    } else {
      state.player.vx *= 0.8;
      state.player.vz *= 0.8;
    }

    const targetRoll = Math.max(-0.48, Math.min(0.48, -state.player.vx * 0.032));
    state.player.roll += (targetRoll - state.player.roll) * Math.min(1, dt * 12);

    const ch = ROSTER[state.player.charIdx] ?? ROSTER[0];
    if (ch.hasJetpack && Math.random() < 0.35) {
      spawnParticles(
        state,
        state.player.x + (Math.random() < 0.5 ? -0.45 : 0.45),
        0.15,
        state.player.z + 1.3,
        '#6ceaff',
        1,
        3,
      );
    }

    const activeBoss = state.enemies.find(
      (e) => e.type === 'boss_dragon' || e.type === 'boss_claude',
    );
    const prevBossHp = activeBoss ? activeBoss.hp : -1;

    firePrimaryWeapon(state, events, dt);

    for (let i = state.whales.length - 1; i >= 0; i--) {
      const wh = state.whales[i];
      wh.z += wh.vz * dt;
      for (let j = state.enemyBullets.length - 1; j >= 0; j--) {
        const eb = state.enemyBullets[j];
        if (Math.abs(eb.x - wh.x) < 4.4 && Math.abs(eb.z - wh.z) < 5.2) {
          spawnParticles(state, eb.x, 0.3, eb.z, '#8ce6ff', 2, 5);
          state.enemyBullets.splice(j, 1);
        }
      }
      for (const e of state.enemies) {
        if (
          !wh.hitSet.has(e) &&
          Math.abs(e.x - wh.x) < e.radius + 4.2 &&
          Math.abs(e.z - wh.z) < e.radius + 4.8
        ) {
          wh.hitSet.add(e);
          e.hp -= e.type.startsWith('boss') ? 32 : 99;
          e.flash = 0.25;
          state.shake = Math.max(state.shake, 0.45);
          spawnParticles(state, e.x, 0.4, e.z, '#72d8ff', 14, 10);
        }
      }
      if (Math.random() < 0.6) {
        spawnParticles(state, wh.x + (Math.random() - 0.5) * 4, 0.2, wh.z + 3.2, '#b0f0ff', 1, 5);
      }
      if (wh.z < -24) state.whales.splice(i, 1);
    }

    for (let i = state.jets.length - 1; i >= 0; i--) {
      const jt = state.jets[i];
      jt.z += jt.vz * dt;
      for (let j = state.enemyBullets.length - 1; j >= 0; j--) {
        const eb = state.enemyBullets[j];
        if (Math.abs(eb.x - jt.x) < 2.8 && Math.abs(eb.z - jt.z) < 2.6) {
          spawnParticles(state, eb.x, 0.2, eb.z, '#7ce8ff', 2, 5);
          state.enemyBullets.splice(j, 1);
        }
      }
      jt.salvoCd -= dt;
      if (jt.salvoLeft > 0 && jt.salvoCd <= 0 && jt.z < 14 && jt.z > -12) {
        jt.salvoLeft--;
        jt.salvoCd = 0.14;
        events.onSfx('cannon');
        state.bullets.push({
          x: jt.x + jt.side * 0.9,
          z: jt.z - 0.6,
          vx: jt.side * (6 + Math.random() * 5),
          vz: -24,
          dmg: 5.2,
          mesh: 'guidedMissile',
          homing: true,
          aoe: 3.0,
          missileTrail: true,
        });
      }
      if (Math.random() < 0.7) {
        spawnParticles(
          state,
          jt.x + (Math.random() - 0.5) * 0.8,
          0.2,
          jt.z + 2.1,
          '#7ce8ff',
          1,
          4,
        );
      }
      if (jt.z < -24) state.jets.splice(i, 1);
    }

    for (let i = state.beams.length - 1; i >= 0; i--) {
      const beam = state.beams[i];
      beam.age += dt;
      if (beam.age > beam.warn && beam.age < beam.warn + beam.active) {
        if (Math.abs(state.player.x - beam.x) < 1.15 && state.player.invuln <= 0) {
          damagePlayer();
        }
      }
      if (beam.age >= beam.warn + beam.active) state.beams.splice(i, 1);
    }

    if (state.player.burstLeft > 0) {
      state.player.burstCd -= dt;
      if (state.player.burstCd <= 0) {
        state.player.burstLeft--;
        state.player.burstCd = 0.2;
        state.bullets.push({ x: state.player.x, z: state.player.z - 1, vx: 0, vz: -32, dmg: 2.24, mesh: 'goldBread' });
      }
    }
    const hasBoss = state.enemies.some(
      (e) => e.type === 'boss_dragon' || e.type === 'boss_claude',
    );
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && (!hasBoss || state.enemies.length < 2)) {
      spawnEnemy(state, events);
      state.spawnTimer = hasBoss ? 3.2 : 1.65 - 0.55 * (state.wave - 1) / (state.wave + 7);
    }

    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      if (b.ttl !== undefined) {
        b.ttl -= dt;
        if (b.ttl <= 0) {
          state.bullets.splice(i, 1);
          continue;
        }
      }
      if (b.onigiri && b.fuse !== undefined) {
        b.fuse -= dt;
        if (b.fuse <= 0) {
          detonateOnigiri(state, events, b.x, b.z);
          state.bullets.splice(i, 1);
          continue;
        }
      }
      if (b.homing && state.enemies.length > 0) {
        let best = state.enemies[0];
        let bestD = Infinity;
        for (const e of state.enemies) {
          const d = Math.hypot(e.x - b.x, e.z - b.z);
          if (!b.paradeHits?.has(e) && e.hp > 0 && d < bestD) {
            bestD = d;
            best = e;
          }
        }
        if (bestD === Infinity && b.paradeHits?.size) { state.bullets.splice(i, 1); continue; }
        const dx = best.x - b.x;
        const dz = best.z - b.z;
        const l = Math.hypot(dx, dz) || 1;
        b.vx += ((dx / l) * 30 - b.vx) * Math.min(1, dt * 6);
        b.vz += ((dz / l) * 30 - b.vz) * Math.min(1, dt * 6);
      }
      if (b.missileTrail && Math.random() < 0.55) {
        spawnParticles(state, b.x, 0.15, b.z + 0.5, '#ffaa4d', 1, 3);
      }
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      if (b.z < -20 || b.z > 18 || Math.abs(b.x) > 16) state.bullets.splice(i, 1);
    }

    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      if (eb.homing && eb.homeTime !== undefined && eb.homeTime > 0) {
        eb.homeTime -= dt;
        const dx = state.player.x - eb.x;
        const dz = state.player.z - eb.z;
        const l = Math.hypot(dx, dz) || 1;
        eb.vx += ((dx / l) * 6.5 - eb.vx) * Math.min(1, dt * 1.8);
        eb.vz += ((dz / l) * 6.5 - eb.vz) * Math.min(1, dt * 1.8);
      }
      eb.x += eb.vx * dt;
      eb.z += eb.vz * dt;
      if (
        Math.hypot(eb.x - state.player.x, eb.z - state.player.z) < 0.72 &&
        state.player.invuln <= 0
      ) {
        state.enemyBullets.splice(i, 1);
        damagePlayer();
        continue;
      }
      if (eb.z < -20 || eb.z > 18 || Math.abs(eb.x) > 16) state.enemyBullets.splice(i, 1);
    }

    updateEnemiesAndCollisions(state, events, dt, damagePlayer);

    if (activeBoss && activeBoss.hp !== prevBossHp) {
      events.onHudDirty();
    }

    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const p = state.pickups[i];
      p.age += dt;
      p.z += 3.8 * dt;
      if (Math.hypot(p.x - state.player.x, p.z - state.player.z) < 1.65) {
        if (p.kind === 'swap') {
          const targetIdx = (p.startIdx + Math.floor(p.age / 1.45)) % ROSTER.length;
          const target = ROSTER[targetIdx] ?? ROSTER[0];
          if (targetIdx === state.player.charIdx) {
            state.player.skills = Math.min(5, state.player.skills + 1);
            state.player.overdrive = Math.max(state.player.overdrive, 3.0);
            state.score += 200;
            if (state.score > state.bestScore) {
              state.bestScore = state.score;
              saveBestScore(state.bestScore);
            }
            events.onSfx('pickup');
            events.onToast(`✦ 不死图腾 · ${target.label} 超频 + 技能充能！`);
          } else {
            state.player.charIdx = targetIdx;
            state.player.dragonBeam = 0;
            events.onSfx('swap');
            events.onToast(`✦ 不死图腾 · 切换：${target.label}${target.skillName ? `（${target.skillName}）` : ''}`);
          }
          spawnParticles(state, p.x, 0.3, p.z, target.tokenHex, 14, 7);
        } else if (p.kind === 'envelope') {
          const kind = Math.random() < 0.5 ? 'heart' : 'skill';
          state.pickups.push({ ...p, kind, age: 0 });
          state.player.burstLeft += 3;
          events.onSfx('pickup');
        } else if (p.kind === 'skill') {
          events.onSfx('pickup');
          state.player.skills = Math.min(5, state.player.skills + 1);
          events.onToast('✦ 下界之星 · 技能充能 +1');
        } else if (p.kind === 'heart') {
          events.onSfx('pickup');
          state.player.hp = Math.min(state.player.maxHp, state.player.hp + 1);
          events.onToast('♥ 金苹果 · 生命恢复 +1');
        }
        state.pickups.splice(i, 1);
        events.onHudDirty();
        continue;
      }
      if (p.z > 17) state.pickups.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      pt.vy -= 12 * dt;
      pt.rx += pt.vrx * dt;
      pt.ry += pt.vry * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.life -= dt;
      sw.r = sw.maxR * (1 - sw.life / 0.55);
      if (sw.life <= 0) state.shockwaves.splice(i, 1);
    }
  }

  initScenery();

  return {
    state,
    resetGame,
    togglePause,
    resumeGame,
    triggerSkill,
    cyclePilot,
    update,
  };
}
