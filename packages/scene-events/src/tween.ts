// A 0..1 value that travels to a goal over a number of milliseconds.
// Easing is not applied here; the ranges ease what they read.
export interface Tween {
  readonly value: number;
  to(goal: number, ms: number): void;
  jump(v: number): void;
  step(dt: number): boolean;
  busy(): boolean;
}

export function createTween(start = 0): Tween {
  let from = start, goal = start, value = start, ms = 0, t = 0;
  return {
    get value() { return value; },
    to(g, d) {
      if (d <= 0) { from = goal = value = g; return; }
      from = value; goal = g; ms = d; t = 0;
    },
    jump(v) { from = goal = value = v; },
    step(dt) {
      if (value === goal) return false;
      t += dt;
      value = t >= ms ? goal : from + (goal - from) * (t / ms);
      return true;
    },
    busy: () => value !== goal,
  };
}
