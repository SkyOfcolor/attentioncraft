export interface NormalizedPointer {
  active: boolean;
  nx: number;
  ny: number;
}

export interface TouchJoystickState {
  active: boolean;
  x: number;
  y: number;
}

export interface GameInputOptions {
  canvas: HTMLCanvasElement;
  isGameActive?: () => boolean;
  preventKeys?: readonly string[];
  joystickRadiusPx?: number;
  onKeyDown?: (event: KeyboardEvent, keyLower: string) => void;
  onKeyUp?: (event: KeyboardEvent, keyLower: string) => void;
  onPointerDown?: (nx: number, ny: number, event: PointerEvent) => void;
  onPointerMove?: (nx: number, ny: number, event: PointerEvent) => void;
  onPointerUp?: () => void;
  onSecondaryClick?: (event: PointerEvent) => void;
  onDoubleTap?: (event: PointerEvent) => void;
}

export interface GameInput {
  readonly keys: ReadonlySet<string>;
  readonly pointer: Readonly<NormalizedPointer>;
  readonly joystick: Readonly<TouchJoystickState>;
  dispose(): void;
}

const DEFAULT_PREVENT_KEYS: readonly string[] = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  ' ',
];

export function isFormControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

const TOUCH_DEADZONE_PX = 6;
const DOUBLE_TAP_WINDOW_MS = 280;
const DOUBLE_TAP_DIST_PX = 44;
const DRAG_ALONG_FACTOR = 1.35;

export function createGameInput(opts: GameInputOptions): GameInput {
  const { canvas } = opts;
  const preventKeys = opts.preventKeys ?? DEFAULT_PREVENT_KEYS;
  const radius = Math.max(TOUCH_DEADZONE_PX + 1, opts.joystickRadiusPx ?? 48);
  const keys = new Set<string>();
  const pointer: NormalizedPointer = { active: false, nx: 0, ny: 0 };
  const joystick: TouchJoystickState = { active: false, x: 0, y: 0 };

  let activeTouchId: number | null = null;
  let joyOriginX = 0;
  let joyOriginY = 0;
  let lastTapTime = 0;
  let lastTapX = 0;
  let lastTapY = 0;

  const resetJoystick = (): void => {
    activeTouchId = null;
    joystick.active = false;
    joystick.x = 0;
    joystick.y = 0;
  };

  const tryCapturePointer = (pointerId: number): void => {
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(pointerId);
      } catch {
        // Ignore capture errors on synthetic pointers
      }
    }
  };

  const updatePointerCoords = (event: PointerEvent): boolean => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointer.nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    return true;
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (isFormControl(event.target)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const active = opts.isGameActive ? opts.isGameActive() : true;
    if (active && preventKeys.includes(event.key)) {
      event.preventDefault();
    }

    const keyLower = event.key.toLowerCase();
    keys.add(keyLower);
    opts.onKeyDown?.(event, keyLower);
  };

  const handleKeyUp = (event: KeyboardEvent): void => {
    const keyLower = event.key.toLowerCase();
    keys.delete(keyLower);
    opts.onKeyUp?.(event, keyLower);
  };

  const handleBlur = (): void => {
    keys.clear();
    pointer.active = false;
    resetJoystick();
    lastTapTime = 0;
  };

  const handlePointerDown = (event: PointerEvent): void => {
    const active = opts.isGameActive ? opts.isGameActive() : true;
    if (!active) return;

    if (event.pointerType === 'touch') {
      const now = performance.now();
      if (
        lastTapTime > 0 &&
        now - lastTapTime <= DOUBLE_TAP_WINDOW_MS &&
        Math.hypot(event.clientX - lastTapX, event.clientY - lastTapY) <= DOUBLE_TAP_DIST_PX
      ) {
        lastTapTime = 0;
        opts.onDoubleTap?.(event);
      } else {
        lastTapTime = now;
        lastTapX = event.clientX;
        lastTapY = event.clientY;
      }

      if (activeTouchId === null) {
        activeTouchId = event.pointerId;
        joyOriginX = event.clientX;
        joyOriginY = event.clientY;
        joystick.active = true;
        joystick.x = 0;
        joystick.y = 0;
        tryCapturePointer(event.pointerId);
      }
      return;
    }

    if (event.button === 2) {
      opts.onSecondaryClick?.(event);
      return;
    }

    pointer.active = true;
    tryCapturePointer(event.pointerId);
    if (updatePointerCoords(event)) {
      opts.onPointerDown?.(pointer.nx, pointer.ny, event);
    }
  };

  const handlePointerMove = (event: PointerEvent): void => {
    const active = opts.isGameActive ? opts.isGameActive() : true;
    if (event.pointerType === 'touch') {
      if (!active) {
        resetJoystick();
        return;
      }
      if (event.pointerId !== activeTouchId) return;
      const dx = event.clientX - joyOriginX;
      const dy = event.clientY - joyOriginY;
      const dist = Math.hypot(dx, dy);
      if (dist <= TOUCH_DEADZONE_PX) {
        joystick.x = 0;
        joystick.y = 0;
        return;
      }
      const mag = Math.min(1, (dist - TOUCH_DEADZONE_PX) / (radius - TOUCH_DEADZONE_PX));
      const nx = dx / dist;
      const ny = dy / dist;
      joystick.x = nx * mag;
      joystick.y = ny * mag;
      const dragLimit = radius * DRAG_ALONG_FACTOR;
      if (dist > dragLimit) {
        const pull = dist - dragLimit;
        joyOriginX += nx * pull;
        joyOriginY += ny * pull;
      }
      return;
    }

    if (!pointer.active || !active) return;
    if (updatePointerCoords(event)) {
      opts.onPointerMove?.(pointer.nx, pointer.ny, event);
    }
  };

  const handlePointerUp = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') {
      if (event.pointerId === activeTouchId) {
        resetJoystick();
      }
      return;
    }
    if (!pointer.active) return;
    pointer.active = false;
    opts.onPointerUp?.();
  };

  const handleContextMenu = (event: MouseEvent): void => {
    event.preventDefault();
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', handleBlur);
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);
  canvas.addEventListener('contextmenu', handleContextMenu);

  return {
    keys,
    pointer,
    joystick,
    dispose(): void {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      keys.clear();
      pointer.active = false;
      resetJoystick();
      lastTapTime = 0;
    },
  };
}
