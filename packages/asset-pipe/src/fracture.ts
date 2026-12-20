// Voronoi fracture of a convex solid, offline. Seeds are scattered in
// the solid; each shard is the solid cut by the half-space nearest
// each seed. Every cut is shared exactly, so shards are watertight and
// their volumes add up to the whole. Outer faces come from the
// original; faces made by a cut are flagged `inner`.
import { Document, NodeIO } from "@gltf-transform/core";

export type V3 = [number, number, number];
export interface Face { pts: V3[]; inner: boolean }
export type Solid = Face[];
export interface Shard { faces: Solid; centre: V3; volume: number }
export interface FractureOptions { count: number; seed?: number }
export interface Fracture {
  shards: Shard[]; volume: number; seeds: V3[];
}
export interface Closure {
  watertight: boolean; openEdges: number; badEdges: number;
}

const EPS = 1e-9;
const Q = 1e6;
export const sub = (a: V3, b: V3): V3 =>
  [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3): number =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]];
const key = (p: V3): string =>
  `${Math.round(p[0] * Q)},${Math.round(p[1] * Q)},${Math.round(p[2] * Q)}`;

// Signed volume of a closed solid and its volume centroid, measured
// from the first vertex so large offsets do not eat precision.
export function measureSolid(s: Solid): { volume: number; centre: V3 } {
  const o = s[0]?.pts[0] ?? [0, 0, 0] as V3;
  let vol = 0; const c: V3 = [0, 0, 0];
  for (const { pts } of s) {
    for (let i = 1; i + 1 < pts.length; i++) {
      const a = sub(pts[0]!, o), b = sub(pts[i]!, o), d = sub(pts[i + 1]!, o);
      const v = dot(a, cross(b, d)) / 6;
      vol += v;
      for (let k = 0; k < 3; k++) c[k]! += v * (a[k]! + b[k]! + d[k]!) / 4;
    }
  }
  const at = (k: number) => (vol === 0 ? 0 : c[k]! / vol) + o[k]!;
  return { volume: vol, centre: [at(0), at(1), at(2)] };
}

// Closed means every directed edge is met once, with its reverse once.
export function checkClosed(s: Solid): Closure {
  const seen = new Map<string, number>();
  for (const { pts } of s) {
    for (let i = 0; i < pts.length; i++) {
      const a = key(pts[i]!), b = key(pts[(i + 1) % pts.length]!);
      if (a === b) continue;
      seen.set(`${a}>${b}`, (seen.get(`${a}>${b}`) ?? 0) + 1);
    }
  }
  let open = 0, bad = 0;
  for (const [e, n] of seen) {
    const [a, b] = e.split(">") as [string, string];
    if (seen.get(`${b}>${a}`) !== n) open++;
    if (n !== 1) bad++;
  }
  return { watertight: open === 0 && bad === 0, openEdges: open,
    badEdges: bad };
}

const side = (p: V3, n: V3, d: number): number => {
  const f = dot(n, p) - d;
  return Math.abs(f) < EPS ? 0 : f;
};

// A point on edge a-b, the same bits whichever way round it is read.
function crossing(a: V3, b: V3, n: V3, d: number): V3 {
  const [p, q] = key(a) < key(b) ? [a, b] : [b, a];
  const fp = side(p, n, d), fq = side(q, n, d), t = fp / (fp - fq);
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t,
    p[2] + (q[2] - p[2]) * t];
}

// Keep the f <= 0 side of one polygon (Sutherland-Hodgman).
function clipPoly(poly: V3[], n: V3, d: number, cut: Map<string, V3>): V3[] {
  const out: V3[] = [];
  const add = (p: V3, on: boolean) => {
    out.push(p);
    if (on) cut.set(key(p), p);
  };
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const fa = side(a, n, d), fb = side(b, n, d);
    if (fa <= 0) add(a, fa === 0);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) {
      add(crossing(a, b, n, d), true);
    }
  }
  return out;
}

// The face a cut leaves: its points in turn about the normal.
function capFace(pts: V3[], n: V3): Face | null {
  if (pts.length < 3) return null;
  const c = pts.reduce<V3>((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]],
    [0, 0, 0]).map((v) => v / pts.length) as V3;
  const u0: V3 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = cross(n, u0), v = cross(n, u);
  const ang = (p: V3) => Math.atan2(dot(sub(p, c), v), dot(sub(p, c), u));
  return { pts: [...pts].sort((p, q) => ang(p) - ang(q)), inner: true };
}

export function clipSolid(s: Solid, n: V3, d: number): Solid {
  const cut = new Map<string, V3>(), out: Solid = [];
  let flat = false;
  for (const f of s) {
    const pts = clipPoly(f.pts, n, d, cut);
    if (pts.length < 3) continue;
    if (f.pts.every((p) => side(p, n, d) === 0)) flat = true;
    out.push({ pts, inner: f.inner });
  }
  const cap = flat || out.length === 0 ? null : capFace([...cut.values()], n);
  if (cap) out.push(cap);
  return out;
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inside(s: Solid, p: V3): boolean {
  return s.every(({ pts }) => {
    const [a, b, c] = pts as [V3, V3, V3];
    const n = cross(sub(b, a), sub(c, a));
    return dot(n, sub(p, a)) <= 0;
  });
}

// Best-candidate scatter: each new seed is the candidate farthest from
// the seeds so far, so shards come out even rather than clumped.
export function scatter(s: Solid, count: number, seed: number): V3[] {
  const r = rng(seed), all = s.flatMap((f) => f.pts);
  const lo = [0, 1, 2].map((k) => Math.min(...all.map((p) => p[k]!)));
  const hi = [0, 1, 2].map((k) => Math.max(...all.map((p) => p[k]!)));
  const draw = (): V3 => {
    for (;;) {
      const p = [0, 1, 2].map((k) => lo[k]! + (hi[k]! - lo[k]!) * r()) as V3;
      if (inside(s, p)) return p;
    }
  };
  const seeds: V3[] = [];
  while (seeds.length < count) {
    let best = draw(), far = -1;
    for (let i = 0; i < 12; i++) {
      const p = draw();
      const near = Math.min(...seeds.map((q) => dot(sub(p, q), sub(p, q))),
        Infinity);
      if (near > far) { far = near; best = p; }
    }
    seeds.push(best);
  }
  return seeds;
}

// The cell of seed i: the solid cut by the plane midway to each other
// seed, nearest first, skipping seeds the cell can no longer reach.
function cell(s: Solid, seeds: V3[], i: number): Solid {
  const me = seeds[i]!;
  const order = seeds.map((q, j) => ({ j, d: dot(sub(q, me), sub(q, me)) }))
    .filter((e) => e.j !== i).sort((a, b) => a.d - b.d);
  let cur = s;
  for (const { j, d } of order) {
    const reach = Math.max(...cur.flatMap((f) => f.pts.map((p) =>
      dot(sub(p, me), sub(p, me)))));
    if (reach * 4 < d) break;
    const q = seeds[j]!, n = sub(q, me);
    cur = clipSolid(cur, n, (dot(q, q) - dot(me, me)) / 2);
    if (cur.length === 0) break;
  }
  return cur;
}

export function fracture(solid: Solid, o: FractureOptions): Fracture {
  const whole = measureSolid(solid).volume;
  const seeds = scatter(solid, Math.max(1, Math.floor(o.count)),
    o.seed ?? 1);
  const shards: Shard[] = [];
  seeds.forEach((_, i) => {
    const faces = cell(solid, seeds, i);
    const m = measureSolid(faces);
    if (faces.length >= 4 && m.volume > whole * 1e-7) {
      shards.push({ faces, centre: m.centre, volume: m.volume });
    }
  });
  return { shards, volume: whole, seeds };
}

// Solids to cut: a box, a prism (a bar or gem), or the hull of points.
export function boxSolid(w: number, h: number, d: number): Solid {
  const x = w / 2, y = h / 2, z = d / 2;
  const q = (a: V3, b: V3, c: V3, e: V3): Face =>
    ({ pts: [a, b, c, e], inner: false });
  return [
    q([x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]),
    q([-x, -y, z], [-x, y, z], [-x, y, -z], [-x, -y, -z]),
    q([-x, y, -z], [-x, y, z], [x, y, z], [x, y, -z]),
    q([-x, -y, z], [-x, -y, -z], [x, -y, -z], [x, -y, z]),
    q([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]),
    q([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]),
  ];
}

export function prismSolid(sides: number, radius: number,
  height: number): Solid {
  const ring = (y: number): V3[] => Array.from({ length: sides }, (_, i) =>
    [Math.cos((2 * Math.PI * i) / sides) * radius, y,
      -Math.sin((2 * Math.PI * i) / sides) * radius]);
  const top = ring(height / 2), bot = ring(-height / 2);
  const faces: Solid = [{ pts: top, inner: false },
    { pts: [...bot].reverse(), inner: false }];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    faces.push({ pts: [bot[i]!, bot[j]!, top[j]!, top[i]!], inner: false });
  }
  return faces;
}

// Triangles of one kind of face, flat shaded: positions and normals.
function tris(s: Solid, inner: boolean): { pos: number[]; nor: number[] } {
  const pos: number[] = [], nor: number[] = [];
  for (const f of s.filter((x) => x.inner === inner)) {
    const [a, b, c] = f.pts as [V3, V3, V3];
    const n = cross(sub(b, a), sub(c, a));
    const l = Math.hypot(...n) || 1;
    for (let i = 1; i + 1 < f.pts.length; i++) {
      pos.push(...a, ...f.pts[i]!, ...f.pts[i + 1]!);
      for (let k = 0; k < 3; k++) nor.push(n[0] / l, n[1] / l, n[2] / l);
    }
  }
  return { pos, nor };
}

// One glb: a node `shard_<i>` per shard, its centre and volume in the
// node extras, outer faces and cut faces as two primitives whose
// materials are named `outer` and `inner`.
export async function fractureGlb(fr: Fracture): Promise<Uint8Array> {
  const doc = new Document(), buf = doc.createBuffer();
  const scene = doc.createScene("shatter");
  const mats = { outer: doc.createMaterial("outer").setBaseColorFactor(
    [0.8, 0.62, 0.22, 1]).setRoughnessFactor(0.4).setMetallicFactor(0.6),
  inner: doc.createMaterial("inner").setBaseColorFactor(
    [0.95, 0.9, 0.82, 1]).setRoughnessFactor(0.8).setMetallicFactor(0) };
  const acc = (a: number[], n: string) => doc.createAccessor(n).setBuffer(buf)
    .setType("VEC3").setArray(new Float32Array(a));
  fr.shards.forEach((sh, i) => {
    const mesh = doc.createMesh(`shard_${i}`);
    for (const inner of [false, true]) {
      const t = tris(sh.faces, inner);
      if (t.pos.length === 0) continue;
      mesh.addPrimitive(doc.createPrimitive()
        .setAttribute("POSITION", acc(t.pos, "p"))
        .setAttribute("NORMAL", acc(t.nor, "n"))
        .setMaterial(inner ? mats.inner : mats.outer));
    }
    scene.addChild(doc.createNode(`shard_${i}`).setMesh(mesh).setExtras(
      { centre: sh.centre, volume: sh.volume, index: i }));
  });
  doc.getRoot().getAsset().generator = "asset-pipe fracture";
  return new NodeIO().writeBinary(doc);
}
