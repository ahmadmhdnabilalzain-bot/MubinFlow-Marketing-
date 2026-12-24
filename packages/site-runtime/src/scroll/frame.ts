// Scroll-driven frame loop with a budget. Callbacks run at most once a
// frame; when they average over the budget the loop reports "degraded"
// and blocks do less (fewer frames, no stagger) until it recovers.
import {
  nextFrame,
} from "../../../../tools/lib/governor.mjs";
export class Budget {
  private samples: number[] = [];
  constructor(readonly limitMs = 6, readonly window = 30) {}
  record(ms: number): void {
    this.samples.push(ms);
    if (this.samples.length > this.window) this.samples.shift();
  }
  get average(): number {
    const n = this.samples.length;
    return n === 0 ? 0 : this.samples.reduce((a, b) => a + b, 0) / n;
  }
  get over(): boolean {
    return this.samples.length >= 5 && this.average > this.limitMs;
  }
}

export interface FrameInfo { degraded: boolean }

export function onScrollFrame(win: Window,
  cb: (i: FrameInfo) => void, limitMs = 6): () => void {
  const budget = new Budget(limitMs);
  let queued = false, dead = false;
  const run = () => {
    queued = false;
    if (dead) return;
    const t0 = win.performance.now();
    cb({ degraded: budget.over });
    budget.record(win.performance.now() - t0);
  };
  const ask = () => {
    if (queued || dead) return;
    queued = true;
    nextFrame(run, win);
  };
  win.addEventListener("scroll", ask, { passive: true });
  win.addEventListener("resize", ask, { passive: true });
  ask();
  return () => {
    dead = true;
    win.removeEventListener("scroll", ask);
    win.removeEventListener("resize", ask);
  };
}
