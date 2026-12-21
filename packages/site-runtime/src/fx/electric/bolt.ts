// A forked lightning bolt: midpoint displacement with side branches.
// Same seed, same bolt, so a poster and a replay agree.
import { rng } from "../../scenes/math";

export interface Pt { x: number; y: number }
// `w` is the weight: 1 for the trunk, less for each fork.
export interface Seg { a: Pt; b: Pt; w: number }
export interface BoltOpts {
  depth?: number;   // halvings of the trunk (default 6, 64 pieces)
  jitter?: number;  // sideways kick as a share of piece length
  fork?: number;    // chance a trunk point throws a branch
  maxForks?: number;
}

const DEFAULTS = { depth: 6, jitter: 0.32, fork: 0.12, maxForks: 7 };

// Insert a displaced midpoint between every pair, `depth` times.
function trunk(a: Pt, b: Pt, depth: number, jit: number,
  r: () => number): Pt[] {
  let pts = [a, b];
  for (let d = 0; d < depth; d++) {
    const next: Pt[] = [pts[0]!];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1]!, q = pts[i]!;
      const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy);
      const k = (r() * 2 - 1) * jit * len / (len || 1);
      next.push({ x: (p.x + q.x) / 2 - dy * k, y: (p.y + q.y) / 2 + dx * k },
        q);
    }
    pts = next;
  }
  return pts;
}

function chain(pts: Pt[], w: number): Seg[] {
  const out: Seg[] = [];
  for (let i = 1; i < pts.length; i++) {
    out.push({ a: pts[i - 1]!, b: pts[i]!, w });
  }
  return out;
}

function branch(from: Pt, aim: Pt, level: number, o: Required<BoltOpts>,
  r: () => number): Seg[] {
  const ang = Math.atan2(aim.y - from.y, aim.x - from.x) +
    (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.45);
  const len = Math.hypot(aim.x - from.x, aim.y - from.y) * (0.15 + r() * 0.25);
  const end = { x: from.x + Math.cos(ang) * len,
    y: from.y + Math.sin(ang) * len };
  return chain(trunk(from, end, Math.max(2, o.depth - 2 - level), o.jitter, r),
    Math.max(0.15, 0.55 / (level + 1)));
}

export function makeBolt(seed: number, from: Pt, to: Pt,
  opts: BoltOpts = {}): Seg[] {
  if (from.x === to.x && from.y === to.y) return [];
  const o = { ...DEFAULTS, ...opts }, r = rng(seed);
  const pts = trunk(from, to, o.depth, o.jitter, r);
  const segs = chain(pts, 1);
  let forks = 0;
  for (let i = 4; i < pts.length - 4 && forks < o.maxForks; i++) {
    if (r() >= o.fork) continue;
    forks++;
    segs.push(...branch(pts[i]!, to, 0, o, r));
  }
  return segs;
}
