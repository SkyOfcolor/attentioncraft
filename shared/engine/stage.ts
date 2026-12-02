import * as THREE from 'three';

export interface VoxelStageOptions {
  antialias?: boolean;
  alpha?: boolean;
  clearColor?: THREE.ColorRepresentation;
  clearAlpha?: number;
  maxDpr?: number;
}

export type StageResizeListener = (width: number, height: number, aspect: number) => void;

export interface VoxelStage {
  readonly canvas: HTMLCanvasElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly width: number;
  readonly height: number;
  readonly aspect: number;
  readonly dpr: number;
  resize(): void;
  onResize(listener: StageResizeListener): () => void;
  dispose(): void;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createVoxelStage(
  canvas: HTMLCanvasElement,
  opts: VoxelStageOptions = {},
): VoxelStage {
  THREE.ColorManagement.enabled = true;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: opts.antialias ?? true,
    alpha: opts.alpha ?? false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (opts.clearColor !== undefined) {
    renderer.setClearColor(opts.clearColor, opts.clearAlpha ?? 1);
  }

  const maxDpr = opts.maxDpr ?? 2;
  const listeners = new Set<StageResizeListener>();

  let width = Math.max(1, canvas.clientWidth || canvas.width || 720);
  let height = Math.max(1, canvas.clientHeight || canvas.height || 900);
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

  const resize = (): void => {
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const nextW = Math.max(1, Math.round(canvas.clientWidth || canvas.width || 720));
    const nextH = Math.max(1, Math.round(canvas.clientHeight || canvas.height || 900));
    width = nextW;
    height = nextH;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const aspect = width / height;
    for (const listener of listeners) {
      listener(width, height, aspect);
    }
  };

  resize();

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => resize());
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  return {
    canvas,
    renderer,
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    get aspect() {
      return width / height;
    },
    get dpr() {
      return dpr;
    },
    resize,
    onResize(listener: StageResizeListener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose(): void {
      if (observer) {
        observer.disconnect();
        observer = null;
      } else {
        window.removeEventListener('resize', resize);
      }
      listeners.clear();
      renderer.dispose();
    },
  };
}
