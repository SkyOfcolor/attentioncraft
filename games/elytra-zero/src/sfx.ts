import { playTone } from '@shared/audio/synth';
import type { SfxCue } from './types';

export const sfx: Record<SfxCue, () => void> = {
  arrow: () =>
    playTone({ freq: 320, endFreq: 680, duration: 0.055, type: 'triangle', volume: 0.038 }),
  cannon: () =>
    playTone({ freq: 720, endFreq: 240, duration: 0.045, type: 'square', volume: 0.028 }),
  onigiri: () =>
    playTone({ freq: 260, endFreq: 140, duration: 0.09, type: 'sine', volume: 0.055 }),
  laserTick: () =>
    playTone({ freq: 740, endFreq: 860, duration: 0.03, type: 'sine', volume: 0.018 }),
  hit: () =>
    playTone({ freq: 210, endFreq: 110, duration: 0.05, type: 'triangle', volume: 0.04 }),
  explode: () =>
    playTone({ freq: 140, endFreq: 38, duration: 0.22, type: 'sawtooth', volume: 0.075 }),
  skill: () => {
    playTone({ freq: 220, endFreq: 660, duration: 0.24, type: 'sawtooth', volume: 0.07 });
    playTone({
      freq: 440,
      endFreq: 880,
      duration: 0.28,
      type: 'triangle',
      volume: 0.07,
      delaySec: 0.09,
    });
  },
  airstrike: () => {
    playTone({ freq: 190, endFreq: 520, duration: 0.38, type: 'sawtooth', volume: 0.075 });
    playTone({
      freq: 620,
      endFreq: 180,
      duration: 0.35,
      type: 'triangle',
      volume: 0.07,
      delaySec: 0.16,
    });
  },
  whale: () => {
    playTone({ freq: 130, endFreq: 68, duration: 0.55, type: 'sine', volume: 0.11 });
    playTone({
      freq: 180,
      endFreq: 95,
      duration: 0.4,
      type: 'triangle',
      volume: 0.07,
      delaySec: 0.12,
    });
  },
  swap: () => {
    playTone({ freq: 460, endFreq: 740, duration: 0.09, type: 'triangle', volume: 0.06 });
    playTone({
      freq: 740,
      endFreq: 1080,
      duration: 0.12,
      type: 'triangle',
      volume: 0.06,
      delaySec: 0.065,
    });
  },
  pickup: () =>
    playTone({ freq: 560, endFreq: 920, duration: 0.09, type: 'triangle', volume: 0.055 }),
  hurt: () =>
    playTone({ freq: 180, endFreq: 65, duration: 0.25, type: 'sawtooth', volume: 0.085 }),
};

export function playSfx(cue: SfxCue): void {
  sfx[cue]();
}
