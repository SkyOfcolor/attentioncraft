import { isMuted, toggleMuted, unlockAudio } from '@shared/audio/synth';
import { createGameInput } from '@shared/engine/input';
import { startGameLoop } from '@shared/engine/loop';
import { createVoxelStage } from '@shared/engine/stage';
import { X_LIM, Z_BOT, Z_TOP } from './constants';
import { createFlightHud } from './hud';
import { createElytraRenderer } from './renderer';
import { playSfx } from './sfx';
import { createElytraSimulation, type ElytraSimulation } from './simulation';
import type { SimulationInput } from './types';

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

const canvas = document.querySelector<HTMLCanvasElement>('[data-flight-canvas]');

if (canvas) {
  const stage = createVoxelStage(canvas);
  const hud = createFlightHud();
  const renderer = createElytraRenderer(stage);

  const stopResize = stage.onResize((width, height) => {
    renderer.resize(width, height);
  });

  hud.syncMute(isMuted());

  let simRef: ElytraSimulation | null = null;
  let hudDirty = false;

  const sim = createElytraSimulation({
    onSfx: playSfx,
    onToast: (text) => hud.showToast(text),
    onHudDirty: () => {
      if (simRef) {
        hud.sync(simRef.state);
      } else {
        hudDirty = true;
      }
    },
    onOverlay: (title, sub, btnText) => hud.showOverlay(title, sub, btnText),
    onHideOverlay: () => hud.hideOverlay(),
  });
  simRef = sim;

  const inputState: SimulationInput = {
    moveX: 0,
    moveZ: 0,
    pointerActive: false,
    pointerX: 0,
    pointerZ: 7.5,
  };

  const updatePointerTarget = (nx: number, ny: number): void => {
    inputState.pointerX = clamp(nx * 11.2, -X_LIM, X_LIM);
    inputState.pointerZ = clamp(ny * 13.8 - 1.0, Z_TOP, Z_BOT);
  };

  const gameInput = createGameInput({
    canvas,
    isGameActive: () => sim.state.phase === 'playing',
    onKeyDown: (event, keyLower) => {
      unlockAudio();
      if (event.repeat) return;
      if (event.key === ' ' && sim.state.phase === 'playing') {
        sim.triggerSkill();
        return;
      }
      if (keyLower === 'q' && sim.state.phase !== 'playing') {
        sim.cyclePilot(true);
        return;
      }
      if (
        (keyLower === 'p' || event.key === 'Escape') &&
        (sim.state.phase === 'playing' || sim.state.phase === 'paused')
      ) {
        sim.togglePause();
      }
    },
    onPointerDown: (nx, ny) => {
      unlockAudio();
      updatePointerTarget(nx, ny);
    },
    onPointerMove: updatePointerTarget,
    onSecondaryClick: () => {
      unlockAudio();
      sim.triggerSkill();
    },
  });

  const { startBtn, muteBtn, skillBtn, leadBtn } = hud.elements;

  startBtn?.addEventListener('click', () => {
    unlockAudio();
    if (sim.state.phase === 'paused') {
      sim.resumeGame();
    } else {
      sim.resetGame();
    }
  });

  muteBtn?.addEventListener('click', () => {
    unlockAudio();
    hud.syncMute(toggleMuted());
  });

  skillBtn?.addEventListener('click', () => {
    unlockAudio();
    sim.triggerSkill();
  });

  leadBtn?.addEventListener('click', () => {
    unlockAudio();
    sim.cyclePilot(false);
  });

  hud.sync(sim.state);
  hudDirty = false;
  hud.showOverlay(
    'ELYTRA ZERO',
    '单自机弹幕挑战 · 看准信物颜色换人 · 空格释放角色专属符卡',
    '开始挑战',
  );

  const stopLoop = startGameLoop((dt) => {
    const keys = gameInput.keys;
    let mx = 0;
    let mz = 0;
    if (keys.has('arrowleft') || keys.has('a')) mx -= 1;
    if (keys.has('arrowright') || keys.has('d')) mx += 1;
    if (keys.has('arrowup') || keys.has('w')) mz -= 1;
    if (keys.has('arrowdown') || keys.has('s')) mz += 1;

    inputState.moveX = mx;
    inputState.moveZ = mz;
    inputState.pointerActive = gameInput.pointer.active;

    hud.tickToast(dt);
    sim.update(dt, inputState);
    if (hudDirty) {
      hudDirty = false;
      hud.sync(sim.state);
    }
    renderer.render(sim.state);
  });

  window.addEventListener(
    'pagehide',
    () => {
      stopLoop();
      stopResize();
      gameInput.dispose();
      renderer.dispose();
      stage.dispose();
    },
    { once: true },
  );
}
