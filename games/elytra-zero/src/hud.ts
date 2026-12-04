import { getBiomeForWave, ROSTER } from './constants';
import type { SimulationState } from './types';

export interface FlightHudElements {
  readonly cabinetEl: HTMLElement | null;
  readonly startBtn: HTMLButtonElement | null;
  readonly muteBtn: HTMLButtonElement | null;
  readonly skillBtn: HTMLButtonElement | null;
  readonly leadBtn: HTMLButtonElement | null;
  readonly fullscreenBtn: HTMLButtonElement | null;
}

export interface FlightHud {
  readonly elements: FlightHudElements;
  sync(state: SimulationState): void;
  syncMute(muted: boolean): void;
  syncFullscreen(locked: boolean): void;
  showToast(text: string, durationSec?: number): void;
  tickToast(dt: number): void;
  showOverlay(title: string, sub: string, btnText: string): void;
  hideOverlay(): void;
}

export function createFlightHud(root: ParentNode = document): FlightHud {
  const cabinetEl = root.querySelector<HTMLElement>('[data-flight-cabinet]');
  const scoreEl = root.querySelector<HTMLElement>('[data-flight-score]');
  const bestEl = root.querySelector<HTMLElement>('[data-flight-best]');
  const waveEl = root.querySelector<HTMLElement>('[data-flight-wave]');
  const heartsEl = root.querySelector<HTMLElement>('[data-flight-hearts]');
  const charEl = root.querySelector<HTMLElement>('[data-flight-char]');
  const leadBtn = root.querySelector<HTMLButtonElement>('[data-flight-lead]');
  const skillBtn = root.querySelector<HTMLButtonElement>('[data-flight-skill]');
  const skillLabelEl = root.querySelector<HTMLElement>('[data-flight-skill-label]');
  const muteBtn = root.querySelector<HTMLButtonElement>('[data-flight-mute]');
  const fullscreenBtn = root.querySelector<HTMLButtonElement>('[data-flight-fullscreen]');
  const bossBarEl = root.querySelector<HTMLElement>('[data-flight-boss-bar]');
  const bossNameEl = root.querySelector<HTMLElement>('[data-flight-boss-name]');
  const bossFillEl = root.querySelector<HTMLElement>('[data-flight-boss-fill]');
  const toastEl = root.querySelector<HTMLElement>('[data-flight-toast]');
  const overlayEl = root.querySelector<HTMLElement>('[data-flight-overlay]');
  const overlayTitleEl = root.querySelector<HTMLElement>('[data-flight-overlay-title]');
  const overlaySubEl = root.querySelector<HTMLElement>('[data-flight-overlay-sub]');
  const startBtn = root.querySelector<HTMLButtonElement>('[data-flight-start]');

  let toastTimer = 0;

  function sync(state: SimulationState): void {
    const ch = ROSTER[state.player.charIdx] ?? ROSTER[0];
    const bm = getBiomeForWave(state.wave);

    if (scoreEl) scoreEl.textContent = String(state.score).padStart(6, '0');
    if (bestEl) bestEl.textContent = String(state.bestScore).padStart(6, '0');
    if (waveEl) waveEl.textContent = `W${String(state.wave).padStart(2, '0')}·${bm.name}`;
    if (heartsEl) {
      heartsEl.textContent =
        '♥'.repeat(Math.max(0, state.player.hp)) +
        '♡'.repeat(Math.max(0, state.player.maxHp - state.player.hp));
    }
    if (charEl) charEl.textContent = ch.label;
    if (skillLabelEl) skillLabelEl.textContent = ch.skillName ? `${ch.skillName} ×${state.player.skills}` : '';
    if (skillBtn) skillBtn.disabled = !ch.skillName;

    const boss = state.enemies.find(
      (e) => e.type === 'boss_dragon' || e.type === 'boss_claude',
    );
    if (bossBarEl && bossFillEl) {
      if (boss) {
        bossBarEl.hidden = false;
        const pct = boss.maxHp > 0 ? Math.max(0, (boss.hp / boss.maxHp) * 100) : 0;
        bossFillEl.style.width = `${pct}%`;
        if (bossNameEl) {
          bossNameEl.textContent = boss.queen
            ? (boss.queen.move === 'egg' || boss.queen.move === 'cocoon' ? '末影龙蛋' : `末影龙母 · 第 ${boss.queen.bar} / 2 条血`)
            :
            boss.type === 'boss_claude'
              ? `CLAUDE · 琥珀星芒魔女 · W${state.wave}`
              : `ENDER DREADNOUGHT · 末影龙母舰 · W${state.wave}`;
        }
      } else {
        bossBarEl.hidden = true;
      }
    }
  }

  function syncMute(muted: boolean): void {
    if (!muteBtn) return;
    muteBtn.textContent = muted ? '静音' : '音效';
    muteBtn.setAttribute('aria-pressed', String(muted));
  }

  function syncFullscreen(locked: boolean): void {
    cabinetEl?.classList.toggle('is-fullscreen-locked', locked);
    document.documentElement.classList.toggle('flight-fs-lock', locked);
    document.body.classList.toggle('flight-fs-lock', locked);
    if (!fullscreenBtn) return;
    fullscreenBtn.textContent = locked ? '✕ 退出' : '⛶ 全屏';
    fullscreenBtn.setAttribute('aria-pressed', String(locked));
    fullscreenBtn.setAttribute('aria-label', locked ? '退出全屏锁定' : '锁死全屏');
    fullscreenBtn.title = locked ? '退出全屏锁定' : '锁死全屏';
  }

  function showToast(text: string, durationSec = 2.0): void {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastTimer = durationSec;
  }

  function tickToast(dt: number): void {
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) {
        toastTimer = 0;
        if (toastEl) toastEl.hidden = true;
      }
    }
  }

  function showOverlay(title: string, sub: string, btnText: string): void {
    if (!overlayEl) return;
    overlayEl.hidden = false;
    if (overlayTitleEl) overlayTitleEl.textContent = title;
    if (overlaySubEl) overlaySubEl.textContent = sub;
    if (startBtn) startBtn.textContent = btnText;
  }

  function hideOverlay(): void {
    if (overlayEl) overlayEl.hidden = true;
  }

  return {
    elements: {
      cabinetEl,
      startBtn,
      muteBtn,
      skillBtn,
      leadBtn,
      fullscreenBtn,
    },
    sync,
    syncMute,
    syncFullscreen,
    showToast,
    tickToast,
    showOverlay,
    hideOverlay,
  };
}
