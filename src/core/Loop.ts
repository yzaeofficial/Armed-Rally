const FIXED_STEP_SECONDS = 1 / 60;
const MAX_FRAME_SECONDS = 0.1;

export type FixedUpdate = (dt: number) => void;
export type RenderFrame = (alpha: number, frameMs: number) => void;

export class FixedStepLoop {
  private readonly updateFixed: FixedUpdate;
  private readonly renderFrame: RenderFrame;
  private frameHandle = 0;
  private previousTime = 0;
  private accumulator = 0;
  private running = false;
  private paused = false;

  constructor(update: FixedUpdate, render: RenderFrame) {
    this.updateFixed = update;
    this.renderFrame = render;
  }

  private readonly frame = (timeMs: number): void => {
    if (!this.running) return;
    if (this.paused) {
      this.previousTime = timeMs;
      this.frameHandle = requestAnimationFrame(this.frame);
      return;
    }
    const frameStart = performance.now();
    const rawDelta = this.previousTime === 0 ? FIXED_STEP_SECONDS : (timeMs - this.previousTime) / 1000;
    this.previousTime = timeMs;
    const delta = Math.min(MAX_FRAME_SECONDS, Math.max(0, rawDelta));
    this.accumulator = Math.min(MAX_FRAME_SECONDS, this.accumulator + delta);
    while (this.accumulator >= FIXED_STEP_SECONDS) {
      this.updateFixed(FIXED_STEP_SECONDS);
      this.accumulator -= FIXED_STEP_SECONDS;
    }
    const frameMs = performance.now() - frameStart;
    this.renderFrame(this.accumulator / FIXED_STEP_SECONDS, frameMs);
    this.frameHandle = requestAnimationFrame(this.frame);
  };

  start(): void {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this.previousTime = 0;
    this.frameHandle = requestAnimationFrame(this.frame);
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    if (!this.running) return;
    this.paused = false;
    this.previousTime = 0;
  }

  stop(): void {
    this.running = false;
    this.paused = false;
    cancelAnimationFrame(this.frameHandle);
    this.accumulator = 0;
  }
}
