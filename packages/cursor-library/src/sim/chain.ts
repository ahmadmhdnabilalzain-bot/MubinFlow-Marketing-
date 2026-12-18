// A verlet chain: points joined at a fixed length, the first one held
// where the pointer is. Used by the rope and the spring chain.
export type MarketingChain = { x: number[]; y: number[]; px: number[];
  py: number[]; len: number };

export function marketingChain(n: number, len: number, x0: number,
  y0: number): MarketingChain {
  const c: MarketingChain = { x: [], y: [], px: [], py: [], len };
  for (let i = 0; i < n; i++) {
    c.x.push(x0); c.y.push(y0 + i * len);
    c.px.push(x0); c.py.push(y0 + i * len);
  }
  return c;
}

export type ChainForces = { gravity: number; drag: number;
  stiffness: number; floor?: number; iterations?: number };

function integrate(c: MarketingChain, f: ChainForces, dt: number): void {
  const k = Math.pow(f.drag, dt * 60);
  for (let i = 1; i < c.x.length; i++) {
    const vx = (c.x[i]! - c.px[i]!) * k;
    const vy = (c.y[i]! - c.py[i]!) * k;
    c.px[i] = c.x[i]!; c.py[i] = c.y[i]!;
    c.x[i] = c.x[i]! + vx;
    c.y[i] = c.y[i]! + vy + f.gravity * dt * dt;
    if (f.floor !== undefined && c.y[i]! > f.floor) {
      c.y[i] = f.floor; c.px[i] = c.x[i]! * 0.5 + c.px[i]! * 0.5;
    }
  }
}

function relax(c: MarketingChain, f: ChainForces, back: boolean): void {
  const n = c.x.length;
  for (let k = 1; k < n; k++) {
    const i = back ? n - k : k;
    const dx = c.x[i]! - c.x[i - 1]!, dy = c.y[i]! - c.y[i - 1]!;
    const d = Math.hypot(dx, dy) || 1e-6;
    const e = ((d - c.len) / d) * f.stiffness;
    const w = i === 1 ? 1 : 0.5;
    c.x[i] = c.x[i]! - dx * e * w; c.y[i] = c.y[i]! - dy * e * w;
    if (i > 1) {
      c.x[i - 1] = c.x[i - 1]! + dx * e * 0.5;
      c.y[i - 1] = c.y[i - 1]! + dy * e * 0.5;
    }
  }
}

/** One step: the head goes to (hx, hy); the rest follow. */
export function marketingChainStep(c: MarketingChain, hx: number,
  hy: number, f: ChainForces, dt: number): void {
  c.px[0] = c.x[0]!; c.py[0] = c.y[0]!;
  c.x[0] = hx; c.y[0] = hy;
  integrate(c, f, Math.min(dt, 1 / 30));
  for (let k = 0; k < (f.iterations ?? 8); k++) relax(c, f, k % 2 === 1);
  if (f.floor !== undefined)
    for (let i = 1; i < c.y.length; i++)
      if (c.y[i]! > f.floor) c.y[i] = f.floor;
}

/** The greatest gap between neighbours, to check the length holds. */
export function marketingChainStretch(c: MarketingChain): number {
  let m = 0;
  for (let i = 1; i < c.x.length; i++)
    m = Math.max(m, Math.hypot(c.x[i]! - c.x[i - 1]!,
      c.y[i]! - c.y[i - 1]!) / c.len);
  return m;
}
