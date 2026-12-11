// Constraint sketch: points joined by lines, fixed by measurements.
// Does the same job as the sketcher in CAD Sketcher (exact 2D shapes
// from dimensions and constraints). Written by us: a damped
// Gauss-Newton least-squares solve with a rank check for freedom.
export type P2 = [number, number];

export type Constraint =
  | { type: "fix"; p: number; at: P2 }
  | { type: "distance"; a: number; b: number; value: number }
  | { type: "horizontal"; a: number; b: number }
  | { type: "vertical"; a: number; b: number }
  | { type: "coincident"; a: number; b: number }
  | { type: "equal"; a: number; b: number; c: number; d: number }
  | { type: "parallel"; a: number; b: number; c: number; d: number }
  | { type: "perpendicular"; a: number; b: number; c: number; d: number }
  | { type: "angle"; a: number; b: number; c: number; d: number;
      deg: number };

export interface SketchSpec {
  /** Start guesses, one per point. They need only be roughly right. */
  points: P2[];
  /** The outline, as point indexes, closed automatically. */
  outline: number[];
  constraints: Constraint[];
}

export interface Solved {
  points: P2[];
  residual: number;
  /** Degrees of freedom left: 0 means fully defined. */
  freedom: number;
  ok: boolean;
}

type Pts = number[]; // flat x0 y0 x1 y1 ...

const seg = (p: Pts, a: number, b: number): P2 =>
  [p[2 * b]! - p[2 * a]!, p[2 * b + 1]! - p[2 * a + 1]!];

function errors(c: Constraint, p: Pts): number[] {
  switch (c.type) {
    case "fix":
      return [p[2 * c.p]! - c.at[0], p[2 * c.p + 1]! - c.at[1]];
    case "coincident": return [...seg(p, c.a, c.b)];
    case "horizontal": return [seg(p, c.a, c.b)[1]];
    case "vertical": return [seg(p, c.a, c.b)[0]];
    case "distance": {
      const s = seg(p, c.a, c.b);
      return [Math.hypot(s[0], s[1]) - c.value];
    }
    case "equal": {
      const s = seg(p, c.a, c.b), t = seg(p, c.c, c.d);
      return [Math.hypot(s[0], s[1]) - Math.hypot(t[0], t[1])];
    }
    default: return lineAngle(c, p);
  }
}

function lineAngle(c: Constraint & { a: number }, p: Pts): number[] {
  if (c.type !== "parallel" && c.type !== "perpendicular"
    && c.type !== "angle") return [];
  const s = seg(p, c.a, c.b), t = seg(p, c.c, c.d);
  const ls = Math.hypot(s[0], s[1]) || 1, lt = Math.hypot(t[0], t[1]) || 1;
  const cr = (s[0] * t[1] - s[1] * t[0]) / (ls * lt);
  const dt = (s[0] * t[0] + s[1] * t[1]) / (ls * lt);
  if (c.type === "parallel") return [cr];
  if (c.type === "perpendicular") return [dt];
  const want = (c.deg * Math.PI) / 180;
  return [Math.sin(want) * dt - Math.cos(want) * cr];
}

function residuals(cs: Constraint[], p: Pts): number[] {
  return cs.flatMap((c) => errors(c, p));
}

function jacobian(cs: Constraint[], p: Pts, r0: number[]): number[][] {
  const h = 1e-7;
  const cols = p.map((_, j) => {
    const q = p.slice();
    q[j] = q[j]! + h;
    return residuals(cs, q).map((v, i) => (v - r0[i]!) / h);
  });
  return r0.map((_, i) => cols.map((col) => col[i]!));
}

/** Solve A x = b for the damped normal equations, in place. */
function solveLinear(a: number[][], b: number[]): number[] {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let m = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(a[k]![i]!) > Math.abs(a[m]![i]!)) m = k;
    }
    [a[i], a[m]] = [a[m]!, a[i]!];
    [b[i], b[m]] = [b[m]!, b[i]!];
    for (let k = i + 1; k < n; k++) {
      const f = a[k]![i]! / a[i]![i]!;
      for (let j = i; j < n; j++) a[k]![j]! -= f * a[i]![j]!;
      b[k]! -= f * b[i]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i]!;
    for (let j = i + 1; j < n; j++) s -= a[i]![j]! * x[j]!;
    x[i] = s / a[i]![i]!;
  }
  return x;
}

/** Rank of a matrix by elimination with a tolerance. */
export function rank(m: number[][], tol = 1e-5): number {
  const a = m.map((r) => r.slice());
  let rk = 0;
  const cols = a[0]?.length ?? 0;
  for (let c = 0; c < cols && rk < a.length; c++) {
    let best = rk;
    for (let r = rk; r < a.length; r++) {
      if (Math.abs(a[r]![c]!) > Math.abs(a[best]![c]!)) best = r;
    }
    if (Math.abs(a[best]![c]!) < tol) continue;
    [a[rk], a[best]] = [a[best]!, a[rk]!];
    for (let r = rk + 1; r < a.length; r++) {
      const f = a[r]![c]! / a[rk]![c]!;
      for (let k = c; k < cols; k++) a[r]![k]! -= f * a[rk]![k]!;
    }
    rk++;
  }
  return rk;
}

const sumsq = (r: number[]): number => r.reduce((s, v) => s + v * v, 0);

export function solveSketch(sk: SketchSpec): Solved {
  let p: Pts = sk.points.flat();
  let lambda = 1e-3;
  let r = residuals(sk.constraints, p);
  for (let it = 0; it < 200 && sumsq(r) > 1e-20; it++) {
    const j = jacobian(sk.constraints, p, r);
    const n = p.length;
    const jt = Array.from({ length: n }, (_, c) => j.map((row) => row[c]!));
    const a = jt.map((row, i) => jt.map((_, k) => {
      let s = 0;
      for (let t = 0; t < j.length; t++) s += row[t]! * j[t]![k]!;
      return s + (i === k ? lambda : 0);
    }));
    const g = jt.map((row) => row.reduce((s, v, t) => s + v * r[t]!, 0));
    const step = solveLinear(a, g.map((v) => -v));
    const q = p.map((v, i) => v + step[i]!);
    const rq = residuals(sk.constraints, q);
    if (sumsq(rq) < sumsq(r)) { p = q; r = rq; lambda = Math.max(1e-12,
      lambda / 3); } else lambda *= 4;
  }
  const j = jacobian(sk.constraints, p, r);
  const pts: P2[] = sk.points.map((_, i) => [p[2 * i]!, p[2 * i + 1]!]);
  const residual = Math.sqrt(sumsq(r));
  return { points: pts, residual,
    freedom: Math.max(0, p.length - rank(j)),
    ok: residual < 1e-6 };
}

/** The outline as a polygon of solved points. */
export const outlinePolygon = (sk: SketchSpec, s: Solved): P2[] =>
  sk.outline.map((i) => s.points[i]!);
