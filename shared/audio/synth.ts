export const MUTE_STORAGE_KEY = 'attention_craft_muted';

export interface ToneOptions {
  freq: number;
  endFreq: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
  delaySec?: number;
}

type AudioContextCtor = typeof AudioContext;

let audioCtx: AudioContext | null = null;
let muted = readStoredMute();

function readStoredMute(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStoredMute(value: boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(MUTE_STORAGE_KEY, value ? '1' : '0');
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function ensureAudioContext(): AudioContext | null {
  if (audioCtx) return audioCtx;
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: AudioContextCtor };
  const Ctor = window.AudioContext ?? win.webkitAudioContext;
  if (!Ctor) return null;
  try {
    audioCtx = new Ctor();
  } catch {
    return null;
  }
  return audioCtx;
}

export function unlockAudio(): void {
  const ctx = ensureAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume().catch(() => {
      // Ignore autoplay policy rejection until next gesture
    });
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(nextMuted: boolean): boolean {
  muted = nextMuted;
  writeStoredMute(muted);
  return muted;
}

export function toggleMuted(): boolean {
  return setMuted(!muted);
}

export function playTone(opts: ToneOptions): void {
  if (muted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Ignore resume failure
      });
    }

    const start = ctx.currentTime + Math.max(0, opts.delaySec ?? 0);
    const dur = Math.max(0.005, opts.duration);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opts.type ?? 'triangle';
    osc.frequency.setValueAtTime(Math.max(20, opts.freq), start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.endFreq), start + dur);

    gain.gain.setValueAtTime(Math.max(0.001, opts.volume ?? 0.06), start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur);
  } catch {
    // Ignore WebAudio scheduling errors
  }
}
