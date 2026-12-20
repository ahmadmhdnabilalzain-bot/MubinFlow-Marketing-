// Easing is kept as bezier handles, the way a Lottie key stores it, so
// nothing is sampled away and the player draws the same curve we named.
import type { Held, Key, Prop } from "./types";

export type Curve = [number, number, number, number];

export const CURVES = {
  linear: [0, 0, 1, 1],
  easeIn: [0.42, 0, 1, 1],
  easeOut: [0, 0, 0.58, 1],
  easeInOut: [0.42, 0, 0.58, 1],
  easeOutBack: [0.34, 1.56, 0.64, 1],
  easeOutExpo: [0.16, 1, 0.3, 1],
} as const satisfies Record<string, Curve>;

export type EaseName = keyof typeof CURVES;
export type Ease = EaseName | Curve;

export function curveOf(e: Ease): Curve {
  const c = typeof e === "string" ? CURVES[e] : e;
  if (!c) throw new Error(`Unknown easing "${String(e)}"`);
  if (!Array.isArray(c) || c.length !== 4 || !c.every(Number.isFinite)) {
    throw new Error("An easing curve is four finite numbers");
  }
  if (c[0] < 0 || c[0] > 1 || c[2] < 0 || c[2] > 1) {
    throw new Error("An easing curve keeps its two x values from 0 to 1");
  }
  return [...c] as Curve;
}

/** One animated step: the value at frame `t`, and the easing of the
 *  stretch that leaves it. `hold` freezes the value until the next key. */
export type Step<V> = { t: number; v: V; ease?: Ease; hold?: boolean };

function held<V>(v: V): Held<V> {
  return (Array.isArray(v) ? v : [v]) as Held<V>;
}

function asKey<V>(s: Step<V>, last: boolean): Key<V> {
  const v = held(s.v);
  if (last) return { t: s.t, s: v };
  if (s.hold) return { t: s.t, s: v, h: 1 };
  const [x1, y1, x2, y2] = curveOf(s.ease ?? "linear");
  return { t: s.t, s: v,
    o: { x: [x1], y: [y1] }, i: { x: [x2], y: [y2] } };
}

/** A property that does not move. */
export function still<V>(v: V): Prop<V> { return { a: 0, k: v }; }

/** A property that moves: at least two steps, frames strictly rising. */
export function move<V>(steps: Step<V>[]): Prop<V> {
  if (steps.length < 2) throw new Error("A moving property needs two steps");
  steps.forEach((s, n) => {
    if (!Number.isFinite(s.t)) {
      throw new Error("Every step needs a frame that is a number");
    }
    if (n > 0 && s.t <= steps[n - 1]!.t) {
      throw new Error("Steps must rise in frame order, no two on one frame");
    }
  });
  return { a: 1, k: steps.map((s, n) =>
    asKey(s, n === steps.length - 1)) };
}
