// The shared maths: easing, ranges and the one set-parameter interface
// every binding speaks to. A scene is anything with `setParam`.
export interface SceneTarget {
  setParam(name: string, value: number): void;
}

export type Ease = "linear" | "in" | "out" | "inOut";

/** A parameter that moves from `from` to `to` as progress goes 0..1. */
export interface Range {
  param: string;
  from: number;
  to: number;
  ease?: Ease;
}

export const clamp01 = (v: number): number =>
  v < 0 ? 0 : v > 1 ? 1 : v;

/** Linear mix; lands exactly on `b` at the end, with no rounding. */
export const lerp = (a: number, b: number, t: number): number =>
  t >= 1 ? b : a + (b - a) * t;

export function ease(kind: Ease | undefined, t: number): number {
  const x = clamp01(t);
  switch (kind ?? "linear") {
    case "in": return x * x * x;
    case "out": return 1 - (1 - x) ** 3;
    case "inOut":
      return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
    default: return x;
  }
}

/** Write every range at progress `t` (eased per range). */
export function writeRanges(target: SceneTarget, ranges: Range[],
  t: number): void {
  for (const r of ranges) {
    target.setParam(r.param, lerp(r.from, r.to, ease(r.ease, t)));
  }
}
