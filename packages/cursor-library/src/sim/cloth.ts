// A hanging curtain of verlet points for the cloth cursor. The pointer
// pushes points aside; a press grabs the nearest fold; with `tear` on,
// links that stretch too far break; `restore` mends them.
export type MarketingCloth = { cols: number; rows: number; x: number[];
  y: number[]; px: number[]; py: number[]; hx: number[]; hy: number[];
  link: boolean[]; // right link i, then down link i, per point
  grab: number; gap: number };

export function marketingCloth(cols: number, rows: number, w: number,
  top: number, bottom: number): MarketingCloth {
  const gap = w / (cols - 1), dy = (bottom - top) / (rows - 1);
  const c: MarketingCloth = { cols, rows, x: [], y: [], px: [], py: [],
    hx: [], hy: [], link: [], grab: -1, gap };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      c.x.push(i * gap); c.y.push(top + j * dy);
      c.px.push(i * gap); c.py.push(top + j * dy);
      c.hx.push(i * gap); c.hy.push(top + j * dy);
      c.link.push(true, true);
    }
  return c;
}

export const clothRestore = (c: MarketingCloth): void => {
  c.link.fill(true);
  for (let k = 0; k < c.x.length; k++) {
    c.x[k] = c.hx[k]!; c.y[k] = c.hy[k]!;
    c.px[k] = c.hx[k]!; c.py[k] = c.hy[k]!;
  }
};

function pull(c: MarketingCloth, a: number, b: number, rest: number,
  k: number): number {
  const dx = c.x[b]! - c.x[a]!, dy = c.y[b]! - c.y[a]!;
  const d = Math.hypot(dx, dy) || 1e-6;
  const e = ((d - rest) / d) * 0.5 * k;
  if (a >= c.cols) { c.x[a] = c.x[a]! + dx * e; c.y[a] = c.y[a]! + dy * e; }
  if (b >= c.cols) { c.x[b] = c.x[b]! - dx * e; c.y[b] = c.y[b]! - dy * e; }
  return d / rest;
}

export type ClothInput = { x: number; y: number; vx: number; vy: number;
  down: boolean; inside: boolean; radius: number; push: number;
  tear: boolean; dt: number };

function nearest(c: MarketingCloth, x: number, y: number): number {
  let best = -1, bd = Infinity;
  for (let k = c.cols; k < c.x.length; k++) {
    const d = Math.hypot(c.x[k]! - x, c.y[k]! - y);
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}

export function marketingClothStep(c: MarketingCloth, o: ClothInput): void {
  const s = Math.min(o.dt, 1 / 30), k = Math.pow(0.985, s * 60);
  if (o.down && o.inside && c.grab < 0) c.grab = nearest(c, o.x, o.y);
  if (!o.down) c.grab = -1;
  for (let q = c.cols; q < c.x.length; q++) {
    const vx = (c.x[q]! - c.px[q]!) * k, vy = (c.y[q]! - c.py[q]!) * k;
    c.px[q] = c.x[q]!; c.py[q] = c.y[q]!;
    c.x[q] = c.x[q]! + vx; c.y[q] = c.y[q]! + vy + 260 * s * s;
    const dx = c.x[q]! - o.x, dy = c.y[q]! - o.y, d = Math.hypot(dx, dy);
    if (o.inside && d < o.radius) {
      const w = 1 - d / o.radius;
      c.x[q] = c.x[q]! + o.vx * s * w * o.push;
      c.y[q] = c.y[q]! + o.vy * s * w * o.push;
    }
    // Hung curtain: ease back to the rest column so it keeps its drape.
    c.x[q] = c.x[q]! + (c.hx[q]! - c.x[q]!) * 0.03;
    c.y[q] = c.y[q]! + (c.hy[q]! - c.y[q]!) * 0.004;
  }
  if (c.grab >= 0) { c.x[c.grab] = o.x; c.y[c.grab] = o.y; }
  for (let it = 0; it < 6; it++) relaxLinks(c, o.tear);
}

/** Bending links (every second point): they keep folds round. */
function bend(c: MarketingCloth, q: number, rowGap: number): void {
  const i = q % c.cols;
  if (i < c.cols - 2 && c.link[q * 2] && c.link[(q + 1) * 2])
    pull(c, q, q + 2, c.gap * 2, 0.3);
  if (q + 2 * c.cols < c.x.length && c.link[q * 2 + 1]
    && c.link[(q + c.cols) * 2 + 1]) pull(c, q, q + 2 * c.cols,
    rowGap * 2, 0.3);
}

function relaxLinks(c: MarketingCloth, tear: boolean): void {
  const rowGap = c.hy[c.cols]! - c.hy[0]!;
  for (let q = 0; q < c.x.length; q++) {
    bend(c, q, rowGap);
    const i = q % c.cols;
    if (i < c.cols - 1 && c.link[q * 2]) {
      const r = pull(c, q, q + 1, c.gap, 1);
      if (tear && r > 2.4) c.link[q * 2] = false;
    }
    if (q + c.cols < c.x.length && c.link[q * 2 + 1]) {
      const r = pull(c, q, q + c.cols, rowGap, 1);
      if (tear && r > 2.4) c.link[q * 2 + 1] = false;
    }
  }
}

export const clothTorn = (c: MarketingCloth): number =>
  c.link.filter((l) => !l).length;
