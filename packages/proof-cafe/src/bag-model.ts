// A stand-up coffee pouch, modelled in code. Pure numbers: no browser
// and no Three.js, so the same shape feeds the GLB writer, the poster
// and the tests. Units are metres-ish: the bag is 1.6 high, 1 wide.
export const BAG = { height: 1.6, width: 1.0, depth: 0.42, crimp: 0.9 };

export interface Mesh {
  name: string;
  positions: Float32Array; normals: Float32Array; uvs: Float32Array;
  indices: Uint16Array;
}
type V3 = [number, number, number];
type Surf = (u: number, v: number) => V3;

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// How far the pouch bulges at height v (0 base, 1 top). It is full at
// the base, gently bellied, and pressed flat in the sealed crimp.
export const bulge = (v: number): number =>
  (1 - 0.3 * v) * (1 - smooth(BAG.crimp - 0.06, BAG.crimp + 0.02, v)) +
  0.02;

// Width of the pouch at height v: a slight shoulder near the top.
export const halfWidth = (v: number): number =>
  (BAG.width / 2) * (1 - 0.05 * smooth(0.5, 1, v));

// One face of the pouch. side is +1 (front) or -1 (back).
const face = (side: number): Surf => (u, v) => {
  const x = u * halfWidth(v);
  const edge = Math.pow(Math.max(0, Math.cos((u * Math.PI) / 2)), 0.7);
  const ripple = 0.006 * Math.sin(u * 9 + v * 7) * (1 - Math.abs(u));
  return [x, v * BAG.height, side * (BAG.depth / 2 * bulge(v) * edge +
    ripple + 0.004)];
};

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function normalAt(s: Surf, u: number, v: number, flip: number): V3 {
  const e = 1e-3;
  const du = sub(s(Math.min(1, u + e), v), s(Math.max(-1, u - e), v));
  const dv = sub(s(u, Math.min(1, v + e)), s(u, Math.max(0, v - e)));
  const n = cross(du, dv);
  const l = Math.hypot(...n) || 1;
  return [flip * n[0] / l, flip * n[1] / l, flip * n[2] / l];
}

// Samples a surface patch over u in [u0,u1], v in [v0,v1].
function patch(name: string, s: Surf, nu: number, nv: number,
  r: [number, number, number, number], flip: number, lift = 0): Mesh {
  const [u0, u1, v0, v1] = r;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const a = i / nu, b = j / nv;
      const u = u0 + (u1 - u0) * a, v = v0 + (v1 - v0) * b;
      const n = normalAt(s, u, v, flip);
      const p = s(u, v);
      pos.push(p[0] + n[0] * lift, p[1] + n[1] * lift, p[2] + n[2] * lift);
      nor.push(...n);
      uv.push(a, b);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      if ((u1 - u0) * flip > 0) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
  }
  return { name, positions: new Float32Array(pos),
    normals: new Float32Array(nor), uvs: new Float32Array(uv),
    indices: new Uint16Array(idx) };
}

function merge(name: string, parts: Mesh[]): Mesh {
  let base = 0;
  const out = { positions: [] as number[], normals: [] as number[],
    uvs: [] as number[], indices: [] as number[] };
  for (const m of parts) {
    out.positions.push(...m.positions);
    out.normals.push(...m.normals);
    out.uvs.push(...m.uvs);
    m.indices.forEach((i) => out.indices.push(i + base));
    base += m.positions.length / 3;
  }
  return { name, positions: new Float32Array(out.positions),
    normals: new Float32Array(out.normals), uvs: new Float32Array(out.uvs),
    indices: new Uint16Array(out.indices) };
}

// The flat base: a strip that closes the gap between the two faces.
function base(): Mesh {
  const n = 24;
  const f = face(1), b = face(-1);
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = -1 + (2 * i) / n;
    pos.push(...f(u, 0), ...b(u, 0));
    nor.push(0, -1, 0, 0, -1, 0);
    uv.push(i / n, 0, i / n, 1);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return { name: "base", positions: new Float32Array(pos),
    normals: new Float32Array(nor), uvs: new Float32Array(uv),
    indices: new Uint16Array(idx) };
}

// The one-way valve: a small raised disc on the front, upper right.
function valve(): Mesh {
  const f = face(1), seg = 28, c: V3 = f(0.55, 0.8);
  const r = 0.055, pos: number[] = [...c], nor: number[] = [0, 0, 1];
  const uv: number[] = [0.5, 0.5], idx: number[] = [];
  const lift = 0.012;
  pos[2] = (pos[2] ?? 0) + lift;
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const p = f(0.55 + (Math.cos(a) * r) / halfWidth(0.8),
      0.8 + (Math.sin(a) * r) / BAG.height);
    pos.push(p[0], p[1], p[2] + lift);
    nor.push(0, 0, 1);
    uv.push(0.5 + Math.cos(a) / 2, 0.5 + Math.sin(a) / 2);
    if (i > 0) idx.push(0, i, i + 1);
  }
  return { name: "valve", positions: new Float32Array(pos),
    normals: new Float32Array(nor), uvs: new Float32Array(uv),
    indices: new Uint16Array(idx) };
}

export const LABEL = { u: 0.64, v0: 0.2, v1: 0.74 };

// The bag as four meshes: kraft paper, the printed label, the valve
// and the origin card on the back. About 4,500 vertices.
export function buildBag(): Mesh[] {
  const full: [number, number, number, number] = [-1, 1, 0, 1];
  const front = patch("kraft", face(1), 26, 40, full, 1);
  const back = patch("kraft", face(-1), 26, 40, full, -1);
  const label = patch("label", face(1), 14, 16,
    [-LABEL.u, LABEL.u, LABEL.v0, LABEL.v1], 1, 0.003);
  // The origin card on the back: u runs the other way so that the
  // picture reads left to right when the bag is turned round.
  const origin = patch("origin", face(-1), 14, 16,
    [LABEL.u, -LABEL.u, LABEL.v0, LABEL.v1], -1, 0.003);
  return [merge("kraft", [front, back, base()]), label, valve(), origin];
}

export function bounds(ms: Mesh[]): { min: V3; max: V3 } {
  const min: V3 = [Infinity, Infinity, Infinity];
  const max: V3 = [-Infinity, -Infinity, -Infinity];
  for (const m of ms) {
    for (let i = 0; i < m.positions.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const x = m.positions[i + k] ?? 0;
        min[k] = Math.min(min[k] ?? 0, x);
        max[k] = Math.max(max[k] ?? 0, x);
      }
    }
  }
  return { min, max };
}
