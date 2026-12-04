import { ROSTER } from './constants';
import { launchDinosaur, type Dinosaur } from './parade';
import type { ElytraSimulation } from './simulation';

const options: readonly [Dinosaur | 'envelope' | 'combo', string][] = [
  ['combo', '项目来了 × 红包'], ['envelope', '红包助战'], ['raptor', '迅猛龙'], ['dragon', '五爪金龙'], ['rex', '霸王龙'], ['triceratops', '三角龙'],
  ['pterosaur', '翼龙'], ['stegosaur', '剑龙'], ['mosasaur', '沧龙'], ['ankylosaur', '甲龙'],
];

export function replayDinosaur(sim: ElytraSimulation, dinosaur: Dinosaur | 'envelope' | 'combo') {
  const state = sim.state;
  state.player.charIdx = ROSTER.findIndex(p => p.weapon === 'parade');
  sim.resetGame();
  state.player.fireCd = Infinity;
  state.spawnTimer = Infinity;
  for (const [x, z] of [[0, -2], [-3, -6], [2, -8]]) {
    state.enemies.push({ x, z, vx: 0, vz: 0, hp: 100, maxHp: 100, fireCd: Infinity,
      slowTimer: 0, weakenTimer: 0, resonanceCd: 0, age: 0, flash: 0, radius: 0.85, type: 'skeleton_tower', score: 0, color: '#ddd5cb' });
  }
  if (dinosaur === 'rex') state.enemies[0].type = 'creeper';
  if (dinosaur === 'pterosaur') {
    for (const target of state.enemies) target.type = 'blaze';
  }
  if (dinosaur === 'triceratops') {
    for (const z of [1, 3, 5]) state.enemyBullets.push({ x: 0, z, vx: 0, vz: 1, mesh: 'enemyShot' });
  }
  if (dinosaur === 'combo') {
    state.player.fireCd = 0;
    for (const target of state.enemies) target.hp = target.maxHp = 10000;
    state.player.envelopeTime = 10;
    sim.triggerSkill();
    for (const x of [-3, 0, 3]) state.enemyBullets.push({ x, z: -6, vx: 0, vz: 4, mesh: 'enemyShot' });
    return;
  }
  if (dinosaur === 'envelope') {
    state.player.fireCd = 0;
    state.pickups.push({ kind: 'envelope', x: state.player.x, z: state.player.z - 3, age: 0, startIdx: 0 });
    return;
  }
  launchDinosaur(state, state.player.x, state.player.z, dinosaur);
}

export function mountParadePreview(sim: ElytraSimulation, cabinet: HTMLElement) {
  const panel = document.createElement('div');
  panel.className = 'parade-preview';
  const label = document.createElement('label');
  label.textContent = '本地特效模拟 ';
  const select = document.createElement('select');
  for (const [id, name] of options) select.add(new Option(name, id));
  label.append(select);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hud-btn';
  button.textContent = '重播';
  const exit = document.createElement('a');
  exit.href = '/games/elytra-zero/';
  exit.textContent = '返回游戏';
  panel.append(label, button, exit);
  cabinet.prepend(panel);
  const replay = () => replayDinosaur(sim, options[select.selectedIndex][0]);
  select.addEventListener('change', replay);
  button.addEventListener('click', replay);
  replay();
}
