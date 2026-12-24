// A small spring for things that move in place (app-look.md: stiffness
// 100 to 300, nothing bounces twice). Counted in time, never frames. A
// new target takes over mid-way: position and speed are kept.
export type Spring = { x: number; v: number; to: number };

export const STIFFNESS = 200;
/** A little under critical: one soft overshoot at most. */
export const DAMPING = 26;
const STEP = 1 / 240;

export const spring = (x = 0): Spring => ({ x, v: 0, to: x });

/** The spring `seconds` later; long gaps are held to 64 ms. */
export function stepSpring(s: Spring, seconds: number): Spring {
  let { x, v } = s;
  for (let left = Math.min(seconds, 0.064); left > 1e-9; left -= STEP) {
    const dt = Math.min(STEP, left);
    v += (-STIFFNESS * (x - s.to) - DAMPING * v) * dt;
    x += v * dt;
  }
  return { x, v, to: s.to };
}

export const atRest = (s: Spring) =>
  Math.abs(s.x - s.to) < 0.05 && Math.abs(s.v) < 0.5;

/** Runs a spring on the screen's own frames until it rests. `aim` may
 * be called at any moment, also while it moves. */
export function springOn(set: (x: number) => void, start = 0) {
  let s = spring(start);
  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    s = stepSpring(s, (now - last) / 1000);
    last = now;
    if (atRest(s)) s = { x: s.to, v: 0, to: s.to };
    set(s.x);
    frame = atRest(s) ? 0 : requestAnimationFrame(tick);
  };
  return {
    aim(to: number) {
      s = { ...s, to };
      if (!frame) { last = performance.now();
        frame = requestAnimationFrame(tick); }
    },
    stop() { cancelAnimationFrame(frame); frame = 0; },
  };
}
