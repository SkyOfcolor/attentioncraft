import { rollEnvelopeCall, launchDinosaur, launchRandomDinosaur, forwardTarget, paradeImpact, swordWave } from './parade';
import {
  BEST_KEY,
  BIOMES,
  getBiomeForWave,
  PORTAL_LABELS,
  resolvePortalKind,
  ROSTER,
  X_LIM,
  Z_BOT,
  Z_TOP,
} from './constants';
import { portalRipple } from './dragonQueen';
import { activeWind, clearWindShots, windSpeed } from './dragonBattle';
import { spawnEnemy, updateEnemiesAndCollisions } from './enemies';
import type { SimulationEvents, SimulationInput, SimulationState } from './types';
import {
  applyEnemyDamage,
  detonateOnigiri,
  firePrimaryWeapon,
  spawnParticles,
  triggerPlayerSkill,
  triggerResonanceBurst,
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
    dragonEncounters: 0,
    waveQuota: 10,
    spawnTimer: 0,
    shake: 0,
    time: 0,
    lastBiomeIdx: 0,
    visualBiomeIdx: 0,
    surfaceScroll: 0,
    portal: null,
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
      rexBonus: 0, breadCount: 0, envelopeBonusStacks: 0, floatTime: 0, envelopeTime: 0, burstCd: 0, speechTime: -10, speech: '',
      fireCd: 0,
      laserTickCd: 0,
      invuln: 0,
      overdrive: 0,
      dragonBeam: 0,
      catDomainTimer: 0,
      gptOrbCharge: 0,
      gptOrbAbsorbed: 0,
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
    energyOrbs: [],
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
    state.dragonEncounters = 0;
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
    Object.assign(state.player, { rexBonus: 0, breadCount: 0, envelopeBonusStacks: 0, floatTime: 0, envelopeTime: 0, burstCd: 0, speechTime: -10, speech: '' });
    state.player.fireCd = 0;
    state.player.laserTickCd = 0;
    state.player.invuln = 1.0;
    state.player.overdrive = 0;
    state.player.dragonBeam = 0;
    state.player.catDomainTimer = 0;
    state.player.gptOrbCharge = 0;
    state.player.gptOrbAbsorbed = 0;
    state.bullets = [];
    state.enemyBullets = [];
    state.enemies = [];
    state.pickups = [];
    state.particles = [];
    state.shockwaves = [];
    state.whales = [];
    state.jets = [];
    state.beams = [];
    state.energyOrbs = [];
    state.lastBiomeIdx = 0;
    state.visualBiomeIdx = 0;
    state.surfaceScroll = 0;
    state.portal = null;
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
    events.onToast('✦ 进入维度：主世界海域');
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
    state.player.floatTime = 0;
    state.player.charIdx = (state.player.charIdx + 1) % ROSTER.length;
    state.player.dragonBeam = 0;
    state.player.catDomainTimer = 0;
    state.player.gptOrbCharge = 0;
    state.player.gptOrbAbsorbed = 0;
    if (!silent) {
      const ch = ROSTER[state.player.charIdx] ?? ROSTER[0];
      events.onToast(`切换出战：${ch.label}`);
    }
    events.onHudDirty();
  }

  function damagePlayer(amount = 1): void {
    state.player.hp = Math.max(0, state.player.hp - amount);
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
      const prevIdx = state.lastBiomeIdx;
      state.lastBiomeIdx = bmIdx;
      const kind = resolvePortalKind(BIOMES[prevIdx].id, BIOMES[bmIdx].id);
      state.portal = {
        kind,
        fromBiomeIdx: prevIdx,
        toBiomeIdx: bmIdx,
        z: -26,
        vz: 22,
        passed: false,
      };
      events.onToast(`✦ 前方出现 ${PORTAL_LABELS[kind]} → ${BIOMES[bmIdx].name}`);
      events.onHudDirty();
    }
    const visualBm = BIOMES[state.visualBiomeIdx] ?? bm;
    const lerpT = Math.min(1, dt * (state.portal?.passed ? 3.2 : 1.6));
    for (let k = 0; k < 3; k++) {
      state.curSky[k] += (visualBm.sky[k] - state.curSky[k]) * lerpT;
      state.curFog[k] += (visualBm.fog[k] - state.curFog[k]) * lerpT;
    }

    state.surfaceScroll += 3.1 * dt;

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
        isl.y = visualBm.groundY - Math.random() * 2.5;
        isl.kind = visualBm.terrains[Math.floor(Math.random() * visualBm.terrains.length)];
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

    if (state.portal) {
      const portal = state.portal;
      portal.z += portal.vz * dt;
      if (!portal.passed && portal.z >= state.player.z) {
        portal.passed = true;
        state.visualBiomeIdx = portal.toBiomeIdx;
        state.shake = Math.max(state.shake, 0.38);
        events.onSfx('swap');
        events.onToast(
          `✦ 穿越${PORTAL_LABELS[portal.kind]} · 进入${BIOMES[portal.toBiomeIdx].name}`,
        );
        const nextBm = BIOMES[state.visualBiomeIdx] ?? bm;
        if (portal.kind === 'nether') {
          state.shockwaves.push({
            x: state.player.x,
            z: state.player.z,
            r: 1,
            maxR: 16,
            life: 0.5,
            tint: [0.72, 0.32, 1.0],
          });
          spawnParticles(state, state.player.x, 0.3, state.player.z, '#c06cff', 20, 11);
        } else if (portal.kind === 'aether') {
          state.shockwaves.push({
            x: state.player.x,
            z: state.player.z,
            r: 1,
            maxR: 16,
            life: 0.5,
            tint: [0.45, 0.85, 1.0],
          });
          spawnParticles(state, state.player.x, 0.3, state.player.z, '#7ce8ff', 14, 11);
          spawnParticles(state, state.player.x, 0.3, state.player.z, '#ffe066', 6, 10);
        } else {
          state.shockwaves.push({
            x: state.player.x,
            z: state.player.z,
            r: 1,
            maxR: 16,
            life: 0.5,
            tint: [0.35, 0.95, 0.72],
          });
          spawnParticles(state, state.player.x, 0.3, state.player.z, '#4effb8', 20, 11);
        }
        for (const isl of state.islands) {
          if (isl.z < state.player.z - 2) {
            isl.y = nextBm.groundY - Math.random() * 2.5;
            isl.kind = nextBm.terrains[Math.floor(Math.random() * nextBm.terrains.length)];
          }
        }
      }
      if (portal.z > 22) {
        state.portal = null;
      }
    }

    const activeBoss = state.enemies.find(
      (e) => e.type === 'boss_dragon' || e.type === 'boss_claude',
    );
    const wind = activeWind(activeBoss?.dragon);
    const driftX = (wind?.x ?? 0) * 5;
    const mx = input.moveX;
    const mz = input.moveZ;
    const speed = state.player.overdrive > 0 ? 19.5 : 15.5;
    if (mx !== 0 || mz !== 0) {
      const len = Math.hypot(mx, mz);
      const scale = len > 1 ? 1 / len : 1;
      state.player.vx = mx * scale * speed * windSpeed(mx, wind?.x, wind?.down);
      state.player.vz = mz * scale * speed * windSpeed(mz, wind?.z, wind?.down);
      state.player.x = Math.max(-X_LIM, Math.min(X_LIM, state.player.x + state.player.vx * dt));
      state.player.z = Math.max(Z_TOP, Math.min(Z_BOT, state.player.z + state.player.vz * dt));
    } else if (input.pointerActive) {
      const dx = (input.pointerX - state.player.x) * windSpeed(input.pointerX - state.player.x, wind?.x, wind?.down);
      const dz = (input.pointerZ - state.player.z) * windSpeed(input.pointerZ - state.player.z, wind?.z, wind?.down);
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

    const prevBossHp = activeBoss ? activeBoss.hp : -1;

    if (wind?.down) clearWindShots(state);
    else firePrimaryWeapon(state, events, dt);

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
          applyEnemyDamage(e, e.type.startsWith('boss') ? 32 : 99);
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

    if (state.player.catDomainTimer > 0) {
      state.player.catDomainTimer = Math.max(0, state.player.catDomainTimer - dt);
      const elapsed = 4.5 - state.player.catDomainTimer;
      if (elapsed <= 0.4) {
        const ringR = (elapsed / 0.4) * 8.5;
        for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
          const eb = state.enemyBullets[i];
          if (Math.abs(Math.hypot(eb.x - state.player.x, eb.z - state.player.z) - ringR) <= 1.2) {
            spawnParticles(state, eb.x, 0.2, eb.z, '#ff7da8', 1, 4);
            spawnParticles(state, eb.x, 0.2, eb.z, '#68dcff', 1, 4);
            state.enemyBullets.splice(i, 1);
          }
        }
      }
      for (const e of state.enemies) {
        if (Math.hypot(e.x - state.player.x, e.z - state.player.z) < 8.5) {
          e.slowTimer = Math.max(e.slowTimer, 0.4);
          if (e.slowTimer > 0 && e.weakenTimer > 0 && e.resonanceCd <= 0) {
            triggerResonanceBurst(state, events, e);
          }
        }
      }
    }

    if (state.player.gptOrbCharge > 0) {
      const orbX = state.player.x;
      const orbZ = state.player.z - 2.2;
      let orbRadius = Math.min(2.6, 0.85 + state.player.gptOrbAbsorbed * 0.045);
      for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
        const eb = state.enemyBullets[i];
        const dist = Math.hypot(orbX - eb.x, orbZ - eb.z);
        if (dist < 20.0) {
          const pullSpeed = 18 + (1 - dist / 20) * 8;
          const l = dist || 1;
          const targetVx = ((orbX - eb.x) / l) * pullSpeed;
          const targetVz = ((orbZ - eb.z) / l) * pullSpeed;
          const t = Math.min(1, dt * 10);
          eb.vx += (targetVx - eb.vx) * t;
          eb.vz += (targetVz - eb.vz) * t;
          if (dist < orbRadius + 0.5) {
            spawnParticles(state, eb.x, 0.25, eb.z, '#e8dcff', 2, 5);
            state.enemyBullets.splice(i, 1);
            state.player.gptOrbAbsorbed++;
            orbRadius = Math.min(2.6, 0.85 + state.player.gptOrbAbsorbed * 0.045);
          }
        }
      }
      state.player.gptOrbCharge -= dt;
      if (state.player.gptOrbCharge <= 0) {
        state.player.gptOrbCharge = 0;
        const dmg = Math.min(68, 16 + state.player.gptOrbAbsorbed * 1.4);
        state.energyOrbs.push({
          x: orbX,
          z: orbZ,
          vz: -28,
          radius: orbRadius,
          dmg,
          hitSet: new Set(),
        });
        state.player.gptOrbAbsorbed = 0;
        state.shake = Math.max(state.shake, 0.55);
        events.onSfx('explode');
        state.shockwaves.push({
          x: orbX,
          z: orbZ,
          r: 0.8,
          maxR: 6 + orbRadius * 2,
          life: 0.42,
          tint: [0.88, 0.78, 1.0],
        });
        spawnParticles(state, orbX, 0.3, orbZ, '#ede6ff', 16, 10);
      }
    }

    for (let i = state.energyOrbs.length - 1; i >= 0; i--) {
      const orb = state.energyOrbs[i];
      orb.x += driftX * dt;
      orb.z += orb.vz * windSpeed(orb.vz, wind?.z) * dt;
      for (let j = state.enemyBullets.length - 1; j >= 0; j--) {
        const eb = state.enemyBullets[j];
        if (Math.hypot(eb.x - orb.x, eb.z - orb.z) < orb.radius + 0.6) {
          spawnParticles(state, eb.x, 0.25, eb.z, '#e8dcff', 2, 4);
          state.enemyBullets.splice(j, 1);
        }
      }
      for (const e of state.enemies) {
        if (
          !orb.hitSet.has(e) &&
          Math.hypot(e.x - orb.x, e.z - orb.z) < e.radius + orb.radius
        ) {
          orb.hitSet.add(e);
          applyEnemyDamage(e, orb.dmg);
          e.flash = 0.25;
          state.shake = Math.max(state.shake, 0.45);
          events.onSfx('explode');
          state.shockwaves.push({
            x: e.x,
            z: e.z,
            r: 0.6,
            maxR: 4.5 + orb.radius,
            life: 0.38,
            tint: [0.92, 0.82, 1.0],
          });
          spawnParticles(state, e.x, 0.4, e.z, '#e6d8ff', 14, 10);
        }
      }
      if (Math.random() < 0.7) {
        spawnParticles(
          state,
          orb.x + (Math.random() - 0.5) * orb.radius,
          0.25,
          orb.z + orb.radius * 0.6,
          '#e6d8ff',
          1,
          4,
        );
      }
      if (orb.z < -20) state.energyOrbs.splice(i, 1);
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

    if (state.player.envelopeTime > 0) {
      state.player.burstCd -= dt;
      if (state.player.burstCd <= 0) {
        state.player.burstCd += state.player.floatTime > 0 ? 1.3 : 0.65;
        for (const vx of [-8, 0, 8]) {
          if (state.player.floatTime > 0) {
            launchRandomDinosaur(state, state.player.x, state.player.z - 1, (vx / 8) * Math.PI / 7.2);
            continue;
          }
          state.bullets.push({ x: state.player.x, z: state.player.z - 1, vx, vz: -30,
            dmg: 2.8, mesh: 'goldCoin' });
        }
      }
      state.player.envelopeTime = Math.max(0, state.player.envelopeTime - dt);
    }
    state.player.floatTime = Math.max(0, state.player.floatTime - dt);
    if (wind?.down) clearWindShots(state);
    const hasBoss = state.enemies.some(
      (e) => e.type === 'boss_dragon' || e.type === 'boss_claude',
    );
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && (!hasBoss || state.enemies.length < 2)) {
      spawnEnemy(state, events);
      state.spawnTimer = hasBoss ? 3.2 : Math.max(0.45, 1.25 - state.wave * 0.06);
    }

    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      if (b.ttl !== undefined) {
        const previousTtl = b.ttl;
        b.ttl -= dt;
        if (b.mesh === 'mosasaur' && previousTtl > 0.42 && b.ttl <= 0.42) {
          state.shockwaves.push({ x: b.x, z: b.z, r: 0, maxR: 4.6, life: 0.55, tint: [0.18, 0.68, 1] });
        }
        if (b.ttl <= 0) {
          if (b.paradeLaunch) launchDinosaur(state, b.x, b.z, b.paradeLaunch, b.heading, 1.25);
          state.bullets.splice(i, 1);
          continue;
        }
      }
      if (b.attached) {
        const e = b.attached;
        if (e.hp <= 0 || !state.enemies.includes(e)) { state.bullets.splice(i, 1); continue; }
        b.x = e.x;
        b.z = e.z;
        if (b.mesh === 'goldClaw') {
          b.pulseCd = (b.pulseCd ?? 1) - dt;
          if (b.pulseCd <= 0) {
            b.pulseCd += 1;
            applyEnemyDamage(e, 0.8, 0.10);
          }
        }
      }
      if (b.strikes !== undefined) {
        b.pulseCd = (b.pulseCd ?? 0) - dt;
        if (b.mesh === 'ankylosaur' && b.pulseCd <= 0) {
          for (const e of state.enemies) {
            if (Math.hypot(e.x - b.x, e.z - b.z) <= 7 + e.radius) applyEnemyDamage(e, b.dmg);
          }
          state.shockwaves.push({ x:b.x, z:b.z, r:0, maxR:7, life:0.55, tint:[1,0.7,0.3] });
          b.strikes--; b.pulseCd = 0.55;
        } else if (b.mesh === 'raptor') {
          let target = b.chainTarget;
          if (!target || target.hp <= 0 || !state.enemies.includes(target) || Math.hypot(target.x-b.x,target.z-b.z)>4) {
            target = undefined;
            let range = 4;
            for (const e of state.enemies) {
              const dist = Math.hypot(e.x-b.x,e.z-b.z);
              if (e.hp > 0 && e.carriedTime === undefined && dist < range) { target=e; range=dist; }
            }
            b.chainTarget = target;
          }
          if (target) {
            const dx=target.x-b.x, dz=target.z-b.z, dist=Math.hypot(dx,dz);
            const speed=Math.min(22 * (b.flightBoost ?? 1), dist/dt);
            b.vx=dx/(dist||1)*speed; b.vz=dz/(dist||1)*speed;
            if (dist < target.radius+0.6 && b.pulseCd <= 0) {
              applyEnemyDamage(target,b.dmg); paradeImpact(state,b,target);
              b.strikes--; b.pulseCd=0.16;
            }
          } else if (b.strikes < 5 || !state.enemies.some(e => e.hp > 0 && e.z <= b.z)) b.strikes=0;
        }
        if (b.strikes <= 0) { state.bullets.splice(i,1); continue; }
      }
      if (b.leapTime !== undefined) {
        b.leapTime -= dt;
        const target = b.chainTarget;
        if (target && b.leapTime > 0) {
          b.vx=(target.x-b.x)/Math.max(dt,b.leapTime);
          b.vz=(target.z-b.z)/Math.max(dt,b.leapTime);
          for (const e of state.enemies) {
            if (!b.paradeHits?.has(e) && Math.hypot(e.x-b.x,e.z-b.z)<e.radius+1) {
              applyEnemyDamage(e,b.dmg*0.6); b.paradeHits?.add(e);
            }
          }
        } else {
          for (const e of state.enemies) if (Math.hypot(e.x-b.x,e.z-b.z)<e.radius+4.6) applyEnemyDamage(e,b.dmg);
          state.shockwaves.push({x:b.x,z:b.z,r:0,maxR:4.6,life:0.55,tint:[0.3,0.85,1]});
          b.leapTime=undefined; b.vx=0; b.vz=0;
        }
      }
      if (b.spineDelay !== undefined) {
        b.spineDelay -= dt;
        if (b.spineDelay <= 0) {
          swordWave(state, b);
          b.spineDelay = undefined;
        }
      }
      if (b.breachDelay !== undefined) {
        const target = b.breachTarget;
        if (target) {
          b.x = target.x;
          b.z = target.z;
        }
        b.breachDelay -= dt;
        if (b.breachDelay <= 0) {
          if (target && target.hp > 0 && state.enemies.includes(target)) {
            applyEnemyDamage(target, b.dmg);
            target.flash = 0.15;
            paradeImpact(state, b, target);
            events.onSfx('hit');
          }
          let count = 0;
          for (const e of state.enemies) {
            if (e !== target && e.hp > 0 && Math.abs(e.x)<=X_LIM && e.z>=Z_TOP && e.z<=Z_BOT && Math.random()<1/++count) b.chainTarget=e;
          }
          b.leapTime=0.65;
          b.paradeHits=new Set();
          state.shockwaves.push({ x: b.x, z: b.z, r: 0.2, maxR: 3.4, life: 0.55, tint: [0.4, 0.96, 1] });
          b.breachDelay = undefined;
          b.breachTarget = undefined;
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
      if (b.homing && b.mesh === 'pterosaur') {
        const target = forwardTarget(state, b);
        const dx = target ? target.x - b.x : 0;
        const dz = target ? Math.min(-0.1, target.z - b.z) : -1;
        const length = Math.hypot(dx, dz);
        const speed = 17 * (b.flightBoost ?? 1);
        b.vx += (speed * dx / length - b.vx) * Math.min(1, dt * 8);
        b.vz += (speed * dz / length - b.vz) * Math.min(1, dt * 8);
      } else if (b.homing && state.enemies.length > 0) {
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
        const speed = b.mesh === 'pterosaur' ? 17 : 30;
        b.vx += ((dx / l) * speed - b.vx) * Math.min(1, dt * 6);
        b.vz += ((dz / l) * speed - b.vz) * Math.min(1, dt * 6);
      }
      // Leave short, spaced marks behind the silhouette, clear of the head.
      if (Math.floor(state.time * 9) !== Math.floor((state.time - dt) * 9)) {
        if (b.mesh === 'triceratops') {
          spawnParticles(state, b.x - 0.7, 0.1, b.z + 1.2, '#d0ac78', 2, 2);
          spawnParticles(state, b.x + 0.7, 0.1, b.z + 1.2, '#e5c693', 2, 2);
        } else if (b.mesh === 'pterosaur' || b.mesh === 'dragon') {
          const speed = Math.hypot(b.vx, b.vz) || 1;
          const gold = b.mesh === 'dragon';
          spawnParticles(state, b.x - 1.2 * b.vx / speed, 0.3, b.z - 1.2 * b.vz / speed,
            gold ? '#ffc44c' : '#72cfff', gold ? 3 : 2, gold ? 2.2 : 1.2);
        }
      }
      if (b.missileTrail && Math.random() < 0.55) {
        spawnParticles(state, b.x, 0.15, b.z + 0.5, '#ffaa4d', 1, 3);
      }
      if (
        b.waveOriginX !== undefined &&
        b.waveSign !== undefined &&
        b.waveAmp !== undefined &&
        b.waveFreq !== undefined
      ) {
        const prevAge = b.waveAge ?? 0;
        const nextAge = prevAge + dt;
        b.waveAge = nextAge;
        b.waveOriginX += driftX * dt;
        b.x = b.waveOriginX + b.waveSign * b.waveAmp * Math.sin(b.waveFreq * nextAge);
        b.z += b.vz * windSpeed(b.vz, wind?.z) * dt;
        b.vx = b.waveSign * b.waveAmp * b.waveFreq * Math.cos(b.waveFreq * nextAge);
        if (state.player.catDomainTimer > 0 && b.waveSign === 1) {
          const prevNode = Math.floor((b.waveFreq * prevAge) / Math.PI);
          const nextNode = Math.floor((b.waveFreq * nextAge) / Math.PI);
          if (nextNode > prevNode) {
            b.waveNodesTriggered = nextNode;
            for (const e of state.enemies) {
              if (Math.hypot(e.x - b.waveOriginX, e.z - b.z) < e.radius + 1.8) {
                applyEnemyDamage(e, 0.85);
                e.flash = Math.max(e.flash, 0.06);
              }
            }
            spawnParticles(state, b.waveOriginX, 0.25, b.z, '#ff7da8', 3, 5);
            spawnParticles(state, b.waveOriginX, 0.25, b.z, '#68dcff', 3, 5);
          }
        }
      } else {
        const airborne = !b.attached && (b.vx !== 0 || b.vz !== 0);
        b.x += (b.vx + (airborne ? driftX : 0)) * dt;
        b.z += b.vz * windSpeed(b.vz, wind?.z) * dt;
      }
      if (b.sliceEnemyBullets) {
        for (let j = state.enemyBullets.length - 1; j >= 0; j--) {
          const eb = state.enemyBullets[j];
          if (Math.hypot(eb.x - b.x, eb.z - b.z) < (b.mesh === 'triceratops' ? 2.2 : 1.0)) {
            spawnParticles(state, eb.x, 0.2, eb.z, '#ffe26a', 2, 4);
            state.enemyBullets.splice(j, 1);
          }
        }
      }
      if (b.goldenTrail && Math.random() < 0.65) {
        spawnParticles(state, b.x, 0.15, b.z, '#ffe26a', 1, 2.5);
      }
      if (b.bouncesLeft && b.bouncesLeft > 0) {
        const hitX = b.x < -X_LIM || b.x > X_LIM;
        const hitZ = b.z < Z_TOP || b.z > Z_BOT;
        if (hitX || hitZ) {
          b.x = Math.max(-X_LIM, Math.min(X_LIM, b.x));
          b.z = Math.max(Z_TOP, Math.min(Z_BOT, b.z));
          b.bouncesLeft -= 1;
          b.lastHit = null;
          if (state.enemies.length > 0) {
            let nearest = state.enemies[0];
            let bestD = Infinity;
            for (const e of state.enemies) {
              const d = Math.hypot(e.x - b.x, e.z - b.z);
              if (d < bestD) {
                bestD = d;
                nearest = e;
              }
            }
            const dx = nearest.x - b.x;
            const dz = nearest.z - b.z;
            const l = Math.hypot(dx, dz) || 1;
            b.vx = (dx / l) * 38;
            b.vz = (dz / l) * 38;
          } else {
            if (hitX) b.vx = -b.vx;
            if (hitZ) b.vz = -b.vz;
          }
          spawnParticles(state, b.x, 0.2, b.z, '#ffe26a', 5, 6);
        }
      }
      if (!(b.bouncesLeft && b.bouncesLeft > 0)) {
        if (b.z < -20 || b.z > 18 || Math.abs(b.x) > 16) state.bullets.splice(i, 1);
      }
    }

    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      const ebDt =
        state.player.catDomainTimer > 0 &&
        Math.hypot(eb.x - state.player.x, eb.z - state.player.z) < 8.5
          ? dt * 0.3
          : dt;
      if (eb.riftAge !== undefined) {
        const previous = eb.riftAge;
        eb.riftAge += ebDt;
        if (previous < .5 && eb.riftAge >= .5) {
          portalRipple(state,eb.x,eb.z);
          const lateral = eb.x >= 0 ? -1 : 1;
          eb.x += lateral*2.4;
          portalRipple(state,eb.x,eb.z);
          spawnParticles(state,eb.x,.25,eb.z,'#bf72ff',6,4);
        }
        if (eb.riftAge >= 1.05) {
          spawnParticles(state,eb.x,.3,eb.z,'#f0abff',12,7);
          portalRipple(state,eb.x,eb.z);
          events.onSfx('explode');
          for (let k=0;k<6;k++) {
            const angle=k*Math.PI/3;
            state.enemyBullets.push({x:eb.x,z:eb.z,vx:Math.sin(angle)*9,vz:Math.cos(angle)*9,mesh:'shulkerOrb'});
          }
          state.enemyBullets.splice(i,1);
          continue;
        }
      }
      if (eb.homing && eb.homeTime !== undefined && eb.homeTime > 0) {
        eb.homeTime -= ebDt;
        const dx = state.player.x - eb.x;
        const dz = state.player.z - eb.z;
        const l = Math.hypot(dx, dz) || 1;
        eb.vx += ((dx / l) * 6.5 - eb.vx) * Math.min(1, ebDt * 1.8);
        eb.vz += ((dz / l) * 6.5 - eb.vz) * Math.min(1, ebDt * 1.8);
      }
      eb.x += (eb.vx + driftX) * ebDt;
      eb.z += eb.vz * windSpeed(eb.vz, wind?.z) * ebDt;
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
    if (activeWind(activeBoss?.dragon)?.down) clearWindShots(state);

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
            state.player.floatTime = 0;
    state.player.charIdx = targetIdx;
            state.player.dragonBeam = 0;
            state.player.catDomainTimer = 0;
            state.player.gptOrbCharge = 0;
            state.player.gptOrbAbsorbed = 0;
            events.onSfx('swap');
            events.onToast(`✦ 不死图腾 · 切换：${target.label}${target.skillName ? `（${target.skillName}）` : ''}`);
          }
          spawnParticles(state, p.x, 0.3, p.z, target.tokenHex, 14, 7);
        } else if (p.kind === 'envelope') {
          const kind = Math.random() < 0.5 ? 'heart' : 'skill';
          state.pickups.push({ ...p, kind, age: 0 });
          if (state.player.envelopeTime <= 0) {
            state.player.burstCd = 0;
          }
          state.player.envelopeTime = 10;
          if (ROSTER[state.player.charIdx]?.weapon === 'parade') rollEnvelopeCall(state, events);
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
