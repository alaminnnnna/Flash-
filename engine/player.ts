export interface PlayerCallbacks {
  onStep: () => number | null; // Advances state and returns next step delay in ms, or null to stop
  onComplete?: () => void;
}

/**
 * Drift-free RSVP playback loop based on performance.now() and self-correcting setTimeout.
 * Avoids naive setInterval drift and tab-backgrounding burst spikes.
 */
export class RsvpPlayer {
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private running = false;
  private nextExpectedAt = 0;
  private startedAt = 0;
  private accumulatedElapsedMs = 0;
  private readonly callbacks: PlayerCallbacks;
  private readonly nowFn: () => number;

  constructor(callbacks: PlayerCallbacks, nowFn: () => number = () => performance.now()) {
    this.callbacks = callbacks;
    this.nowFn = nowFn;
  }

  public isRunning(): boolean {
    return this.running;
  }

  public getElapsedMs(): number {
    if (!this.running) return this.accumulatedElapsedMs;
    return this.accumulatedElapsedMs + Math.max(0, this.nowFn() - this.startedAt);
  }

  public resetElapsed(): void {
    this.accumulatedElapsedMs = 0;
    if (this.running) {
      this.startedAt = this.nowFn();
    }
  }

  public start(initialDelayMs: number): void {
    if (this.running) return;
    this.running = true;
    const now = this.nowFn();
    this.startedAt = now;
    this.nextExpectedAt = now + Math.max(10, initialDelayMs);
    this.scheduleNext(initialDelayMs);
  }

  public pause(): void {
    if (!this.running) return;
    this.accumulatedElapsedMs += Math.max(0, this.nowFn() - this.startedAt);
    this.running = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public reschedule(newDelayMs: number): void {
    if (!this.running) return;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    const now = this.nowFn();
    this.nextExpectedAt = now + Math.max(10, newDelayMs);
    this.scheduleNext(newDelayMs);
  }

  private scheduleNext(delayMs: number): void {
    if (!this.running) return;
    const safeDelay = Math.max(4, Math.round(delayMs));
    this.timerId = setTimeout(() => {
      if (!this.running) return;
      const now = this.nowFn();
      const nextDelay = this.callbacks.onStep();

      if (nextDelay === null) {
        this.pause();
        this.callbacks.onComplete?.();
        return;
      }

      // Self-correct drift relative to expected schedule, but clamp if browser paused/slept
      const targetTime = this.nextExpectedAt + nextDelay;
      if (targetTime < now - 100) {
        // Tab was throttled or device slept; re-anchor to now
        this.nextExpectedAt = now + nextDelay;
      } else {
        this.nextExpectedAt = targetTime;
      }

      const waitMs = Math.max(4, this.nextExpectedAt - this.nowFn());
      this.scheduleNext(waitMs);
    }, safeDelay);
  }
}
