export interface NormalizedPointer {
  active: boolean;
  nx: number;
  ny: number;
}

export interface GameInputOptions {
  canvas: HTMLCanvasElement;
  isGameActive?: () => boolean;
  preventKeys?: readonly string[];
  onKeyDown?: (event: KeyboardEvent, keyLower: string) => void;
  onKeyUp?: (event: KeyboardEvent, keyLower: string) => void;
  onPointerDown?: (nx: number, ny: number, event: PointerEvent) => void;
  onPointerMove?: (nx: number, ny: number, event: PointerEvent) => void;
  onPointerUp?: () => void;
  onSecondaryClick?: (event: PointerEvent) => void;
}

export interface GameInput {
  readonly keys: ReadonlySet<string>;
  readonly pointer: Readonly<NormalizedPointer>;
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

export function createGameInput(opts: GameInputOptions): GameInput {
  const { canvas } = opts;
  const preventKeys = opts.preventKeys ?? DEFAULT_PREVENT_KEYS;
  const keys = new Set<string>();
  const pointer: NormalizedPointer = { active: false, nx: 0, ny: 0 };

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
  };

  const handlePointerDown = (event: PointerEvent): void => {
    const active = opts.isGameActive ? opts.isGameActive() : true;
    if (!active) return;

    if (event.button === 2) {
      opts.onSecondaryClick?.(event);
      return;
    }

    pointer.active = true;
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture errors on synthetic pointers
      }
    }
    if (updatePointerCoords(event)) {
      opts.onPointerDown?.(pointer.nx, pointer.ny, event);
    }
  };

  const handlePointerMove = (event: PointerEvent): void => {
    const active = opts.isGameActive ? opts.isGameActive() : true;
    if (!pointer.active || !active) return;
    if (updatePointerCoords(event)) {
      opts.onPointerMove?.(pointer.nx, pointer.ny, event);
    }
  };

  const handlePointerUp = (): void => {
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
    },
  };
}
