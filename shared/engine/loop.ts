export interface GameLoopOptions {
  maxDt?: number;
}

export function startGameLoop(
  tick: (dt: number, elapsed: number) => void,
  opts: GameLoopOptions = {},
): () => void {
  const maxDt = opts.maxDt ?? 0.05;
  let rafId = 0;
  let running = true;
  let lastTime = performance.now();
  let elapsed = 0;

  const frame = (now: number): void => {
    if (!running) return;
    const rawDt = (now - lastTime) * 0.001;
    lastTime = now;
    const dt = rawDt > 0 ? Math.min(maxDt, rawDt) : 0;
    elapsed += dt;
    tick(dt, elapsed);
    if (running) {
      rafId = requestAnimationFrame(frame);
    }
  };

  rafId = requestAnimationFrame(frame);

  return () => {
    running = false;
    cancelAnimationFrame(rafId);
  };
}
