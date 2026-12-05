import { X_LIM, Z_BOT, Z_TOP } from './constants';
import type { Enemy, SimulationEvents, SimulationState } from './types';

type QueenMove = 'cocoon' | 'egg' | 'hatch' | 'hunt' | 'aim' | 'rush' | 'recover';
export interface DragonQueen {
  move: QueenMove;
  bar: 1 | 2;
  barHp: number;
  age: number;
  targetX: number;
  targetZ: number;
  angle: number;
  followUp: boolean;
  turn: number;
}

export function queenTransition(e: Enemy, state: SimulationState, events: SimulationEvents): boolean {
  let q = e.queen;
  if (e.dragon && state.dragonEncounters === 3) {
    q = { move: 'cocoon', bar: 1, barHp: Math.ceil(e.maxHp*.65), age: 0,
      targetX: e.x, targetZ: e.z, angle: 0, followUp: false, turn: 0 };
    e.queen = q;
    e.dragon = undefined;
    e.radius = 1.2;
    e.suppliesDropped = 0;
    state.beams.length = 0;
    state.hazards.length = 0;
    e.maxHp = Math.ceil(e.maxHp*.12);
    events.onToast('紫焰凝聚 · 击破末影龙蛋');
  } else if (q?.move === 'egg') {
    q.move = 'hatch';
    e.maxHp = q.barHp;
    e.fireCd = 0.6;
    e.radius = 1.35;
    events.onToast('破壳 · 末影龙母');
  } else if (q?.bar === 1 && q.move !== 'cocoon' && q.move !== 'hatch') {
    q.bar = 2;
    q.move = 'recover';
    q.followUp = false;
    q.turn = 0;
    events.onToast('末影龙母 · 狂翼觉醒');
  } else return false;
  q.age = 0;
  e.hp = e.maxHp;
  e.fireCd = 0.6;
  e.stun = e.slowTimer = e.weakenTimer = e.swordStacks = e.goldMarks = 0;
  e.swordTime = e.goldTime = 0;
  state.enemyBullets.length = 0;
  events.onSfx('explode');
  events.onHudDirty();
  return true;
}

function lockDash(q: DragonQueen, e: Enemy, state: SimulationState) {
  q.move = 'aim';
  q.age = 0;
  const dx = state.player.x-e.x, dz = state.player.z-e.z;
  const length = Math.hypot(dx,dz) || 1;
  q.targetX = Math.max(-X_LIM,Math.min(X_LIM,state.player.x+3*dx/length));
  q.targetZ = Math.max(Z_TOP,Math.min(Z_BOT,state.player.z+3*dz/length));
  q.angle = Math.atan2(q.targetX-e.x,q.targetZ-e.z);
}

export function portalRipple(state: SimulationState, x: number, z: number) {
  state.shockwaves.push({ x,z,r:0,maxR:1.8,life:.45,tint:[.73,.34,1] });
}

export function updateQueen(e: Enemy, q: DragonQueen, state: SimulationState, dt: number) {
  q.age += dt;
  if (q.move === 'egg') return;
  if (q.move === 'cocoon' || q.move === 'hatch') {
    if (q.age >= 1) {
      q.move = q.move === 'cocoon' ? 'egg' : 'hunt';
      q.age = 0;
    }
    return;
  }
  const furious = q.bar === 2;
  if (q.move === 'recover') {
    if (q.age > .75) {
      portalRipple(state,e.x,e.z);
      e.x = state.player.x >= 0 ? -7 : 7;
      e.z = -9;
      portalRipple(state,e.x,e.z);
      q.move = 'hunt';
      q.age = 0;
    }
    return;
  }
  if (q.move === 'aim') {
    if (q.age >= (furious ? .55 : .8)) { q.move = 'rush'; q.age = 0; }
    return;
  }
  if (q.move === 'rush') {
    const dx=q.targetX-e.x, dz=q.targetZ-e.z, distance=Math.hypot(dx,dz);
    const step=Math.min(distance,(furious ? 32 : 24)*dt);
    e.x += dx/(distance||1)*step;
    e.z += dz/(distance||1)*step;
    if (step >= distance) {
      if (q.followUp) { q.followUp = false; lockDash(q,e,state); }
      else { q.move = 'recover'; q.age = 0; }
    }
    return;
  }

  const perchX = Math.sin(e.age*1.5)*8;
  e.x += Math.max(-11*dt,Math.min(11*dt,perchX-e.x));
  e.z += Math.max(-12*dt,Math.min(12*dt,-8-e.z));
  q.angle = Math.atan2(state.player.x-e.x,state.player.z-e.z);
  if (e.fireCd <= 0) {
    const spread = furious ? 2 : 1;
    for (let i=-spread;i<=spread;i++) {
      const angle=q.angle+i*.20;
      state.enemyBullets.push({ x:e.x,z:e.z,vx:Math.sin(angle)*13,vz:Math.cos(angle)*13,mesh:'shulkerOrb' });
    }
    state.enemyBullets.push({ x:e.x,z:e.z,vx:Math.sin(q.angle)*7,vz:Math.cos(q.angle)*7,
      mesh:'enemyOrb', riftAge:0 });
    e.fireCd = furious ? .7 : .95;
  }
  if (q.age >= (furious ? 1.65 : 2.4)) {
    q.followUp = furious && q.turn++ % 2 === 0;
    lockDash(q,e,state);
  }
}
