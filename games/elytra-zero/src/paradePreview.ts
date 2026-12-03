import { ROSTER } from './constants';
import { launchDinosaur, type Dinosaur } from './parade';
import type { ElytraSimulation } from './simulation';

const options: readonly [Dinosaur, string][] = [
  ['raptor', '迅猛龙'], ['dragon', '中国龙'], ['rex', '霸王龙'], ['triceratops', '三角龙'],
  ['pterosaur', '翼龙'], ['stegosaur', '剑龙'], ['mosasaur', '沧龙'], ['ankylosaur', '甲龙'],
];

export function replayDinosaur(sim: ElytraSimulation, dinosaur: Dinosaur) {
  const state = sim.state;
  state.player.charIdx = ROSTER.findIndex(p => p.weapon === 'parade');
  sim.resetGame();
  state.player.fireCd = Infinity;
  state.spawnTimer = Infinity;
  for (const [x, z] of [[0, -2], [-3, -6], [2, -8]]) {
    state.enemies.push({ x, z, vx: 0, vz: 0, hp: 100, maxHp: 100, fireCd: Infinity,
      slowTimer: 0, weakenTimer: 0, resonanceCd: 0, age: 0, flash: 0, radius: 0.85, type: 'skeleton_tower', score: 0, color: '#ddd5cb' });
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
