// One timed run. Reduced motion skips the animation: the final text
// is written at once and no frame is ever drawn.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
export interface Clock {
  now(): number;
  raf(cb: () => void): number;
  cancel(id: number): void;
}
export interface Run {
  cancel(): void;
  finished: Promise<void>;
}
export interface RunEnv { reducedMotion: boolean }

export const realClock: Clock = {
  now: () => performance.now(),
  raf: (cb) => nextFrame(() => cb()),
  cancel: (id) => stopFrame(id),
};

// step gets elapsed milliseconds while running; finish writes the
// exact final text and is called once, on completion or on cancel.
export function run(total: number, env: RunEnv,
  step: (ms: number) => void, finish: () => void,
  clock: Clock = realClock): Run {
  if (env.reducedMotion || total <= 0) {
    finish();
    return { cancel: () => undefined, finished: Promise.resolve() };
  }
  let id = 0;
  let over = false;
  let ok: () => void = () => undefined;
  const finished = new Promise<void>((r) => { ok = r; });
  const end = (): void => {
    if (over) return;
    over = true;
    clock.cancel(id);
    finish();
    ok();
  };
  const start = clock.now();
  const tick = (): void => {
    if (over) return;
    const ms = clock.now() - start;
    if (ms >= total) return end();
    step(ms);
    id = clock.raf(tick);
  };
  id = clock.raf(tick);
  return { cancel: end, finished };
}
