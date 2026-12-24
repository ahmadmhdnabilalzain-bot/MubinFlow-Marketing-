// A frame budget: each block times its own per-frame work. When most
// of a recent window runs over, the block steps down (draws less) and
// the mount function reports it, so a slow phone never stutters.
import {
  nextFrame, stopFrame,
} from "../../../../tools/lib/governor.mjs";
export interface Budget {
  readonly ms: number;
  record: (workMs: number) => void;
  tooSlow: () => boolean;
  over: () => number;
  reset: () => void;
}

export function makeBudget(ms = 4, windowSize = 30): Budget {
  const ring: boolean[] = [];
  return {
    ms,
    record(workMs) {
      ring.push(workMs > ms);
      if (ring.length > windowSize) ring.shift();
    },
    over: () => ring.filter(Boolean).length,
    tooSlow: () => ring.length >= windowSize &&
      ring.filter(Boolean).length > windowSize / 2,
    reset: () => { ring.length = 0; },
  };
}

export type Loop = (() => void) & { wake: () => void };

// Runs `work` once per frame while `active()` is true, timing it.
// Stops itself when the frame work asks to (returns false).
export function frameLoop(work: (now: number, dt: number) => boolean,
  budget: Budget, onSlow?: () => void): Loop {
  let raf = 0, last = 0, dead = false;
  const tick = (now: number) => {
    raf = 0;
    if (dead) return;
    const t0 = performance.now();
    const keep = work(now, last ? now - last : 16);
    last = now;
    budget.record(performance.now() - t0);
    if (budget.tooSlow()) { budget.reset(); onSlow?.(); }
    if (keep) raf = nextFrame(tick);
    else last = 0;
  };
  const wake = () => { if (!raf && !dead) raf = nextFrame(tick); };
  wake();
  return Object.assign((() => {
    dead = true;
    stopFrame(raf);
  }) as () => void, { wake });
}
