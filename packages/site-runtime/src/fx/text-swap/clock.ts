// A timer seam: the real clock for pages, a manual one for tests, so
// cycle order and timing are proved to the millisecond.
import { held } from "../../held";

export interface Clock {
  after(fn: () => void, ms: number): () => void;
  /** The wait between two turns; a clock without it uses `after`. */
  rest?(fn: () => void, ms: number): () => void;
}

export const realClock: Clock = {
  after(fn, ms) {
    const h = setTimeout(fn, ms);
    return () => clearTimeout(h);
  },
  // only a wait between two turns is held by a pause, never a step of a
  // turn under way: the words are always left whole
  rest(fn, ms) {
    const run = () => {
      if (held()) h = setTimeout(run, 200); else fn();
    };
    let h = setTimeout(run, ms);
    return () => clearTimeout(h);
  },
};

export interface ManualClock extends Clock {
  tick(ms: number): void;
  now(): number;
  pending(): number;
}

type Job = { at: number; fn: () => void };

export function manualClock(): ManualClock {
  let now = 0, seq = 0;
  const jobs = new Map<number, Job>();
  const earliest = (end: number): [number, Job] | null => {
    let best: [number, Job] | null = null;
    for (const e of jobs) {
      if (e[1].at <= end && (!best || e[1].at < best[1].at)) best = e;
    }
    return best;
  };
  return {
    after(fn, ms) {
      const id = seq++;
      jobs.set(id, { at: now + ms, fn });
      return () => { jobs.delete(id); };
    },
    now: () => now,
    pending: () => jobs.size,
    tick(ms) {
      const end = now + ms;
      for (let e = earliest(end); e; e = earliest(end)) {
        jobs.delete(e[0]);
        now = e[1].at;
        e[1].fn();
      }
      now = end;
    },
  };
}
