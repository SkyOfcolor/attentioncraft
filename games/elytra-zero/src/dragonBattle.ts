import { X_LIM, Z_BOT, Z_TOP } from './constants';
import type { Enemy, SimulationEvents, SimulationState } from './types';

type Move = 'ready' | 'wind' | 'dive' | 'breath';
interface Meteor { x: number; z: number; age: number; delay: number; radius: number; hatchling: boolean }
interface Wyrm { offsetX: number; offsetZ: number; x: number; z: number; angle: number }

const WINDS = [
  { label: '向前', x: 0, z: -1, down: false },
  { label: '向后', x: 0, z: 1, down: false },
  { label: '向左', x: -1, z: 0, down: false },
  { label: '向右', x: 1, z: 0, down: false },
  { label: '下压', x: 0, z: 0, down: true },
] as const;

export function activeWind(dragon?: DragonBattle) {
  return dragon?.move === 'wind' && dragon.age < 2 ? dragon.wind : undefined;
}

export function windSpeed(component: number, axis = 0, down = false) {
  if (down) return 0.5;
  const alignment = component * axis;
  return alignment > 0 ? 1.5 : alignment < 0 ? 0.5 : 1;
}

export interface DragonBattle {
  readonly formScale: number;
  breathScale: number;
  wind: typeof WINDS[number];
  move: Move;
  age: number;
  next: number;
  cd: number;
  usedDive: boolean;
  safeX: number;
  safeZ: number;
  sheltered: boolean;
  meteors: Meteor[];
  impacts: { x: number; z: number; age: number; radius: number }[];
  wyrms: Wyrm[];
}

export const SAFE_RADIUS = 1.55;
export const BREATH_LENGTH = 19;
export const BREATH_WIDTH = 0.75;

export function createDragonBattle(encounter = 2): DragonBattle {
  return { formScale: encounter === 3 ? 1.08 : 1, breathScale: 1, wind: WINDS[4], move: 'ready', age: 0, next: 0, cd: 1, usedDive: false,
    safeX: 0, safeZ: 0, sheltered: false, meteors: [], impacts: [], wyrms: [] };
}

export function beginDive(d: DragonBattle) {
  d.move = 'dive';
  d.usedDive = true;
  d.age = d.cd = 0;
  d.wyrms.length = d.meteors.length = 0;

}

export function clearWindShots(state: SimulationState) {
  state.bullets.length = state.enemyBullets.length = state.energyOrbs.length = 0;
}

function areaScale(boss: Enemy) {
  return 1 + 0.64 * (1 - Math.max(0, Math.min(1, boss.hp / boss.maxHp)));
}

function salvo(state: SimulationState, boss: Enemy, d: DragonBattle, count: number, delay: number) {
  const { x, z } = state.player;
  const radius = 1.25 * d.formScale * areaScale(boss);
  const minX = -X_LIM + radius, maxX = X_LIM - radius;
  const minZ = (Z_TOP + Z_BOT) / 2 + radius, maxZ = Z_BOT - radius;
  const anchorX = Math.max(minX, Math.min(maxX, x));
  const anchorZ = Math.max(minZ, Math.min(maxZ, z));
  function free(px: number, pz: number) {
    return px >= minX && px <= maxX && pz >= minZ && pz <= maxZ &&
      state.enemies.every(e => e.hp <= 0 || Math.hypot(px-e.x,pz-e.z) >= radius+e.radius);
  }
  // Project a lock outside the player half onto its nearest legal point.
  let lockX = anchorX, lockZ = anchorZ;
  let nearest = free(lockX,lockZ) ? 0 : Infinity;
  if (nearest !== 0) {
    for (let px=minX; px<=maxX; px+=.45) {
      for (let pz=minZ; pz<=maxZ; pz+=.45) {
        const distance = Math.hypot(px-x,pz-z);
        if (distance < nearest && free(px,pz)) {
          nearest=distance; lockX=px; lockZ=pz;
        }
      }
    }
    if (!Number.isFinite(nearest)) return;
  }
  d.meteors.push({x:lockX,z:lockZ,radius,delay,age:0,hatchling:false});
  if (count === 1) return;

  // Reserve a reachable pocket one body wide, including when the lock is clamped at an edge.
  let safeX=x, safeZ=z;
  if (Math.hypot(x-lockX,z-lockZ) < radius+1) {
    let clearance=-Infinity;
    for (let i=0;i<16;i++) {
      const angle=i*Math.PI/8;
      const px=Math.max(-X_LIM,Math.min(X_LIM,x+(radius+1.2)*Math.cos(angle)));
      const pz=Math.max(Z_TOP,Math.min(Z_BOT,z+(radius+1.2)*Math.sin(angle)));
      const gap=Math.hypot(px-lockX,pz-lockZ);
      if (gap>clearance) { clearance=gap; safeX=px; safeZ=pz; }
    }
  }
  type Point = { x: number; z: number; rank: number };
  let best: Point[] = [];
  let bestScore=Infinity;
  // Try several staggered layouts. Prioritize full salvos, then the cluster nearest the pilot.
  for (let layout=0;layout<12;layout++) {
    const points: Point[]=[];
    const rows=Math.floor((maxZ-minZ)/(Math.sqrt(3)*radius))+1;
    const shiftZ=Math.random()*Math.max(0,maxZ-minZ-(rows-1)*Math.sqrt(3)*radius);
    for (let row=0;row<rows;row++) {
      const pz=minZ+shiftZ+row*Math.sqrt(3)*radius;
      const offset=((row+layout)%2)*radius;
      const room=maxX-minX-offset;
      const columns=Math.floor(room/(2*radius))+1;
      const shiftX=(layout%3)/2*(room-(columns-1)*2*radius);
      for (let col=0;col<columns;col++) {
        const px=minX+offset+shiftX+col*2*radius;
        if (!free(px,pz) || Math.hypot(px-lockX,pz-lockZ)<2*radius ||
            Math.hypot(px-safeX,pz-safeZ)<radius+1) continue;
        points.push({x:px,z:pz,rank:Math.hypot(px-x,pz-z)+Math.random()*radius});
      }
    }
    points.sort((a,b)=>a.rank-b.rank);
    const chosen: Point[]=[];
    let score=0;
    for (const point of points) {
      if (chosen.some(other=>Math.hypot(point.x-other.x,point.z-other.z)<2*radius-1e-8)) continue;
      chosen.push(point); score+=point.rank;
      if (chosen.length===count-1) break;
    }
    if (chosen.length>best.length || (chosen.length===best.length && score<bestScore)) {
      best=chosen; bestScore=score;
    }
  }
  for (const point of best) d.meteors.push({x:point.x,z:point.z,radius,delay,age:0,hatchling:false});

}

export function updateDragon(state: SimulationState, e: Enemy, d: DragonBattle, events: SimulationEvents,
  dt: number, hurt: (amount?: number) => void) {
  const p = state.player;
  if (!d.usedDive && e.hp <= 0.1 * e.maxHp) beginDive(d);
  if (d.move === 'dive' && d.age === 0) events.onToast('俯冲轰炸 · 避开紫色落点');
  d.age += dt;
  d.cd -= dt;
  for (let i = d.impacts.length - 1; i >= 0; i--) {
    d.impacts[i].age += dt;
    if (d.impacts[i].age >= 0.32) d.impacts.splice(i, 1);
  }
  let exploded = false;
  for (let i = d.meteors.length - 1; i >= 0; i--) {
    const m = d.meteors[i];
    m.age += dt;
    if (m.age < m.delay) continue;
    exploded = true;
    d.impacts.push({ x: m.x, z: m.z, radius: m.radius, age: 0 });
    state.shockwaves.push({ x: m.x, z: m.z, r: 0.1, maxR: m.radius, life: 0.24, tint: [0.95,0.36,1] });
    if (p.invuln <= 0 && Math.hypot(p.x-m.x,p.z-m.z) <= m.radius) hurt();
    d.meteors.splice(i,1);
  }

  if (exploded) events.onSfx('explode');

  if (d.move === 'ready') {
    if (d.cd > 0) return;
    if (e.hp > e.maxHp * 0.65) {
      const extra = Math.min(6, Math.floor(20*(1-e.hp/e.maxHp) + 1e-8));
      salvo(state,e,d,1+extra,0.8);
      d.cd = 1/(1-0.05*extra);
      return;
    }
    if (!d.usedDive && Math.random() < 0.2) { beginDive(d); return; }
    const turn = d.next++ % 3;
    d.age = 0;
    if (turn === 0) { salvo(state,e,d,8,0.5); d.cd = 1.5; return; }
    if (turn === 1) {
      d.move = 'wind';
      d.sheltered = false;
      d.wind = WINDS[Math.floor(Math.random() * WINDS.length)];
      if (d.wind.down) clearWindShots(state);
      events.onToast(`翼击 · ${d.wind.label}气流`);
    } else {
      d.move = 'breath';
      d.breathScale = areaScale(e);
      for (const [x,offsetX,offsetZ] of [[-10,-2.4,0],[-5,0,-2.4],[0,0,0],[5,0,2.4],[10,2.4,0]]) {
        const z = -10 + Math.abs(x)*0.55;
        d.wyrms.push({ x,z,offsetX,offsetZ,angle: Math.atan2(p.x-x,p.z-z) });
      }
      events.onToast('龙息 · 避开紫色射线');
    }
    return;
  }

  if (d.move === 'wind') {
    if (activeWind(d)?.down) clearWindShots(state);
    if (d.age >= 1.5 && d.age-dt < 1.5) {
      const a = Math.random()*Math.PI*2;
      d.safeX = Math.max(-X_LIM+SAFE_RADIUS,Math.min(X_LIM-SAFE_RADIUS,p.x+Math.cos(a)*4));
      d.safeZ = Math.max(Z_TOP+SAFE_RADIUS,Math.min(Z_BOT-SAFE_RADIUS,p.z+Math.sin(a)*4));
    }
    if (d.age >= 2 && Math.hypot(p.x-d.safeX,p.z-d.safeZ) <= SAFE_RADIUS) d.sheltered = true;
    if (d.age < 2.5) return;
    if (!d.sheltered) hurt(2);
  } else if (d.move === 'dive') {
    if (d.cd <= 0 && d.age < 4.3) {
      // One bomber per sector keeps eight simultaneous warnings legible.
      const radius = 2.15 * areaScale(e);
      for (let i=0; i<8; i++) {
        const x = -X_LIM + (i%4 + .2 + Math.random()*.6)*X_LIM/2;
        const z = Z_TOP + (Math.floor(i/4) + .15 + Math.random()*.7)*(Z_BOT-Z_TOP)/2;
        d.meteors.push({x,z,radius,age:0,delay:.6,hatchling:true});
      }
      d.cd += 1.1;
    }
    if (d.age < 5) return;
  } else {
    for (const w of d.wyrms) {
      const dx = p.x-w.x, dz = p.z-w.z;
      if (d.age >= 0.65 && d.age < 1.65) {
        const along = dx*Math.sin(w.angle)+dz*Math.cos(w.angle);
        if (along >= 0 && along <= BREATH_LENGTH * d.breathScale && Math.abs(dx*Math.cos(w.angle)-dz*Math.sin(w.angle)) < BREATH_WIDTH * d.breathScale * d.formScale && p.invuln<=0) hurt();
      } else if (d.age >= 1.65) {
        if (d.age-dt < 1.65) w.angle = Math.atan2(dx+w.offsetX,dz+w.offsetZ);
        w.x += Math.sin(w.angle)*19*dt;
        w.z += Math.cos(w.angle)*19*dt;
        if (p.invuln <= 0 && Math.hypot(p.x-w.x,p.z-w.z)<1.2 * d.breathScale * d.formScale) hurt();
      }
    }
    if (d.age < 3.2) return;
    d.wyrms.length = 0;
  }
  d.move = 'ready';
  d.cd = 0.9;
}
