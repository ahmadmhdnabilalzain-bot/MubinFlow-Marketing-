// The solid forms of the blocks' material pictures, as signed distance
// fields: ray-marched in code (material.mjs), so every picture is real
// 3D, lit and shadowed, in the client's own colours, with no model and
// no download. Each returns the distance; `hit.m` names the surface
// (0 the client's colour, 1 the second, 2 the floor).
const len = Math.hypot;
export const hit = { m: 0 };

const sphere = (x, y, z, r) => len(x, y, z) - r;
const box = (x, y, z, a, b, c, r) => {
  const p = Math.abs(x) - a + r;
  const q = Math.abs(y) - b + r;
  const s = Math.abs(z) - c + r;
  return len(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0))
    + Math.min(Math.max(p, q, s), 0) - r;
};
const torus = (x, y, z, R, r) => len(len(x, z) - R, y) - r;
const capsule = (x, y, z, h, r) => len(x, y - Math.min(Math.max(y, 0), h),
  z) - r;
const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

let best = 0;
const add = (d, m) => {
  if (d < best) { best = d; hit.m = m; }
};

/** Two rings through one another, and a bead. */
function rings(x, y, z) {
  add(torus(x + 0.45, z, y - 1.05, 0.82, 0.22), 0);
  add(torus(x - 0.45, y - 1.05, z, 0.82, 0.22), 1);
  add(sphere(x - 1.45, y - 0.3, z - 0.55, 0.3), 0);
}

/** Thick sheets fanned like a deck. */
function sheets(x, y, z) {
  for (let i = 0; i < 4; i += 1) {
    const a = 0.34 * i - 0.5;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const u = x - 0.34 * i + 0.5;
    const w = z + 0.42 * i - 0.6;
    add(box(c * u + s * w, y - 0.95 - 0.06 * i, c * w - s * u, 0.82,
      0.92, 0.07, 0.07), i === 3 ? 0 : 1);
  }
}

/** A polished ball resting in a dished pair of discs. */
function orb(x, y, z) {
  add(sphere(x, y - 1.12, z, 0.72), 0);
  add(box(x, y - 0.12, z, 1.35, 0.12, 1.05, 0.12), 1);
  add(torus(x, y - 0.34, z, 0.62, 0.11), 1);
  add(sphere(x - 1.18, y - 0.47, z - 0.5, 0.23), 0);
}

/** Rounded columns that rise, one of them in colour. */
function columns(x, y, z) {
  const tall = [0.45, 0.9, 1.35, 1.9];
  for (let i = 0; i < 4; i += 1) {
    add(capsule(x - 0.66 * i + 1, y - 0.28, z + 0.12 * i - 0.15, tall[i],
      0.27), i === 3 ? 0 : 1);
  }
}

/** A square bar turned through a quarter as it rises. */
function twist(x, y, z) {
  const a = 0.9 * y - 0.8;
  const c = Math.cos(a);
  const s = Math.sin(a);
  add(box(c * x - s * z, y - 1.15, s * x + c * z, 0.52, 1.15, 0.52,
    0.14) * 0.7, 0);
  add(box(x - 1.2, y - 0.34, z - 0.35, 0.34, 0.34, 0.34, 0.1), 1);
  add(sphere(x + 1.15, y - 0.36, z - 0.55, 0.36), 1);
}

/** Soft drops that have run together. */
function drops(x, y, z) {
  let d = sphere(x + 0.55, y - 0.82, z, 0.68);
  d = smin(d, sphere(x - 0.5, y - 1.28, z + 0.1, 0.56), 0.5);
  d = smin(d, sphere(x - 0.82, y - 0.44, z - 0.5, 0.36), 0.4);
  add(d, 0);
  add(sphere(x + 0.65, y - 1.9, z + 0.25, 0.22), 1);
}

export const SOLIDS = [rings, sheets, orb, columns, twist, drops];

/** The distance to one scene, floor at y = 0. */
export function field(shape, x, y, z, turn) {
  best = y;
  hit.m = 2;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  shape(c * x - s * z, y, s * x + c * z);
  return best;
}
