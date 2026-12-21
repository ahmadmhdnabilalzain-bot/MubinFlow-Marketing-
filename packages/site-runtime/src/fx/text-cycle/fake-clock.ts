// A hand-driven clock for tests: time moves only when told to.
import type { Clock } from "./clock";

export interface Fake extends Clock { advance(ms: number): void }

export function fakeClock(): Fake {
  let t = 0;
  let next = 1;
  const q = new Map<number, () => void>();
  return {
    now: () => t,
    raf: (cb) => { q.set(next, cb); return next++; },
    cancel: (id) => { q.delete(id); },
    advance(ms) {
      t += ms;
      const due = [...q.entries()];
      q.clear();
      due.forEach(([, cb]) => cb());
    },
  };
}
