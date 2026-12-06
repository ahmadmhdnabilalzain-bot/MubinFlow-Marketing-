// Frame-pure helpers: the value at frame n depends on n and a seed.
export type Bez = [number, number, number, number];
export const EASE = {
  enter: [0, 0, 0.2, 1] as Bez,
  exit: [0.4, 0, 1, 1] as Bez,
  move: [0.4, 0, 0.2, 1] as Bez,
  linear: [0, 0, 1, 1] as Bez,
};

function bezierAt(t: number, a: number, b: number): number {
  const u = 1 - t;
  return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
}

export function bezier(p: number, [x1, y1, x2, y2]: Bez): number {
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (bezierAt(mid, x1, x2) < p) lo = mid;
    else hi = mid;
  }
  return bezierAt((lo + hi) / 2, y1, y2);
}

// Progress of an event between two frames, eased.
export function prog(f: number, a: number, b: number, c: Bez = EASE.enter) {
  return bezier((f - a) / (b - a), c);
}

export function mix(a: number, b: number, p: number): number {
  return a + (b - a) * p;
}

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
