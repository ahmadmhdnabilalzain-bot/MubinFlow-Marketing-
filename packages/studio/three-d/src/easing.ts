// Easing: named curves, or a cubic bezier given as four numbers
// [x1, y1, x2, y2] exactly as the studio's cubic-bezier() takes them.
export type Curve = "linear" | "ease" | "in" | "out"
  | [number, number, number, number];

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Cubic bezier through (0,0), (x1,y1), (x2,y2), (1,1): y at x = t. */
export function bezier(c: [number, number, number, number], t: number) {
  const [x1, y1, x2, y2] = c;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const ax = (s: number) => 3 * (1 - s) * (1 - s) * s * x1
    + 3 * (1 - s) * s * s * x2 + s * s * s;
  const ay = (s: number) => 3 * (1 - s) * (1 - s) * s * y1
    + 3 * (1 - s) * s * s * y2 + s * s * s;
  let lo = 0, hi = 1, s = t;
  for (let i = 0; i < 40; i++) {
    s = (lo + hi) / 2;
    if (ax(s) < t) lo = s; else hi = s;
  }
  return ay(s);
}

/** Maps 0..1 to 0..1 along the curve. */
export function ease(curve: Curve | undefined, t: number): number {
  const u = Math.min(1, Math.max(0, t));
  if (Array.isArray(curve)) return bezier(curve, u);
  switch (curve ?? "ease") {
    case "linear": return u;
    case "in": return u * u * u;
    case "out": return 1 - (1 - u) ** 3;
    default: return smooth(u);
  }
}
