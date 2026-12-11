// Path geometry: parse the path data a tracer writes, and write it back.
export type Pt = { x: number; y: number };
export type Seg =
  | { t: "L"; p: Pt }
  | { t: "C"; c1: Pt; c2: Pt; p: Pt };
export type Sub = { start: Pt; segs: Seg[]; closed: boolean };

const NUM = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;
const ARGS: Record<string, number> = {
  M: 2, L: 2, C: 6, H: 1, V: 1, Z: 0,
};

const pt = (x: number, y: number): Pt => ({ x, y });

export function parsePath(d: string): Sub[] {
  const out: Sub[] = [];
  let cur = pt(0, 0);
  let sub: Sub | null = null;
  for (const m of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const cmd = m[1]!;
    const up = cmd.toUpperCase();
    const n = ARGS[up];
    if (n === undefined) throw new Error(`unsupported path command ${cmd}`);
    const rel = cmd !== up;
    const nums = (m[2]!.match(NUM) ?? []).map(Number);
    const groups = n === 0 ? [[]] : chunk(nums, n);
    for (const g of groups) {
      const ox = rel ? cur.x : 0;
      const oy = rel ? cur.y : 0;
      const P = (i: number) => pt(g[i]! + ox, g[i + 1]! + oy);
      if (up === "M") {
        sub = { start: P(0), segs: [], closed: false };
        out.push(sub);
        cur = sub.start;
      } else if (!sub) {
        throw new Error("path data starts without a move");
      } else if (up === "Z") {
        sub.closed = true;
        cur = sub.start;
      } else {
        const p = up === "H" ? pt(g[0]! + ox, cur.y)
          : up === "V" ? pt(cur.x, g[0]! + oy)
          : P(n - 2);
        sub.segs.push(up === "C"
          ? { t: "C", c1: P(0), c2: P(2), p }
          : { t: "L", p });
        cur = p;
      }
    }
  }
  return out;
}

function chunk(a: number[], n: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i + n <= a.length; i += n) out.push(a.slice(i, i + n));
  return out;
}

const f = (v: number, dp: number) => String(+v.toFixed(dp));
const q = (p: Pt, dp: number) => `${f(p.x, dp)} ${f(p.y, dp)}`;

export function writePath(subs: Sub[], dp = 2): string {
  return subs.map((s) => {
    const parts = [`M${q(s.start, dp)}`];
    for (const g of s.segs) {
      parts.push(g.t === "L" ? `L${q(g.p, dp)}`
        : `C${q(g.c1, dp)} ${q(g.c2, dp)} ${q(g.p, dp)}`);
    }
    if (s.closed) parts.push("Z");
    return parts.join("");
  }).join("");
}

export function shift(subs: Sub[], dx: number, dy: number): Sub[] {
  const mv = (p: Pt) => pt(p.x + dx, p.y + dy);
  return subs.map((s) => ({
    ...s,
    start: mv(s.start),
    segs: s.segs.map((g) => g.t === "L" ? { t: "L", p: mv(g.p) }
      : { t: "C", c1: mv(g.c1), c2: mv(g.c2), p: mv(g.p) }),
  }));
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

// Distance from p to the infinite line through a and b.
export function lineDist(p: Pt, a: Pt, b: Pt): number {
  const len = dist(a, b);
  if (len === 0) return dist(p, a);
  return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y))
    / len;
}

export function nodeCountOf(subs: Sub[]): number {
  return subs.reduce((n, s) => {
    const closing = s.closed && s.segs.length > 0
      && near(s.segs[s.segs.length - 1]!.p, s.start);
    return n + 1 + s.segs.length - (closing ? 1 : 0);
  }, 0);
}

const near = (a: Pt, b: Pt) => dist(a, b) < 1e-6;
