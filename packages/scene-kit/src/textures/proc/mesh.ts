// A small mesh builder: points, faces with a material name, boxes,
// tapered boxes and prisms placed on a frame, and a mirror. Faces are
// counter-clockwise seen from outside.
export type V3 = [number, number, number];
export type Face = { idx: number[]; mat: string };
export type Mesh = { verts: V3[]; faces: Face[] };
/** A place on a surface: origin, two tangents, and the outward normal. */
export type Frame = { o: V3; x: V3; y: V3; z: V3 };

export const newMesh = (): Mesh => ({ verts: [], faces: [] });
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1],
  a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1],
  a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => scale(a, 1 / (Math.hypot(...a) || 1));

export const WORLD: Frame = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0],
  z: [0, 0, 1] };

/** Local (x, y, z) on a frame to world. */
export function at(f: Frame, x: number, y: number, z: number): V3 {
  return add(f.o, add(add(scale(f.x, x), scale(f.y, y)), scale(f.z, z)));
}

export function addQuad(m: Mesh, p: V3[], mat: string, out?: V3): void {
  let q = p;
  if (out && dot(cross(sub(p[1]!, p[0]!), sub(p[3]!, p[0]!)), out) < 0) {
    q = [p[0]!, p[3]!, p[2]!, p[1]!];
  }
  const base = m.verts.length;
  m.verts.push(...q);
  m.faces.push({ idx: [base, base + 1, base + 2, base + 3], mat });
}

/** A box on a frame: x and y centred, rising along z by `d`; the far
 * end is scaled by `taper` (1 is a box, 0.5 a frustum). */
export function addBox(m: Mesh, f: Frame, w: number, h: number, d: number,
  mat: string, taper = 1): void {
  const lo = (s: number, z: number): V3[] => [at(f, -w * s / 2, -h * s / 2, z),
    at(f, w * s / 2, -h * s / 2, z), at(f, w * s / 2, h * s / 2, z),
    at(f, -w * s / 2, h * s / 2, z)];
  const a = lo(1, 0), b = lo(taper, d);
  const mid = at(f, 0, 0, d / 2);
  addQuad(m, a, mat, scale(f.z, -1));
  addQuad(m, b, mat, f.z);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    addQuad(m, [a[i]!, a[j]!, b[j]!, b[i]!], mat,
      sub(scale(add(a[i]!, a[j]!), 0.5), mid));
  }
}

/** A prism (a cylinder when sides is large) along a frame's z. */
export function addPrism(m: Mesh, f: Frame, r0: number, r1: number,
  d: number, sides: number, mat: string): void {
  const ring = (r: number, z: number) => Array.from({ length: sides },
    (_, i) => at(f, Math.cos(i / sides * 2 * Math.PI) * r,
      Math.sin(i / sides * 2 * Math.PI) * r, z));
  const a = ring(r0, 0), b = ring(r1, d), mid = at(f, 0, 0, d / 2);
  addPolygon(m, a, mat, scale(f.z, -1));
  addPolygon(m, b, mat, f.z);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    addQuad(m, [a[i]!, a[j]!, b[j]!, b[i]!], mat,
      sub(scale(add(a[i]!, a[j]!), 0.5), mid));
  }
}

function addPolygon(m: Mesh, ring: V3[], mat: string, out: V3): void {
  const flip = dot(cross(sub(ring[1]!, ring[0]!), sub(ring[2]!, ring[0]!)),
    out) < 0;
  const base = m.verts.length;
  m.verts.push(...ring);
  const idx = ring.map((_, i) => base + i);
  m.faces.push({ idx: flip ? idx.reverse() : idx, mat });
}

/** Appends a mirror image across x = 0 of the faces from `from`. */
export function mirrorX(m: Mesh, from = 0): void {
  const made = new Map<number, number>();
  for (const f of m.faces.slice(from)) {
    const idx = f.idx.map((i) => {
      if (!made.has(i)) {
        const v = m.verts[i]!;
        made.set(i, m.verts.length);
        m.verts.push([-v[0], v[1], v[2]]);
      }
      return made.get(i)!;
    });
    m.faces.push({ idx: idx.reverse(), mat: f.mat });
  }
}

export function bounds(m: Mesh): { min: V3; max: V3 } {
  const min: V3 = [Infinity, Infinity, Infinity];
  const max: V3 = [-Infinity, -Infinity, -Infinity];
  for (const v of m.verts) {
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k]!, v[k]!); max[k] = Math.max(max[k]!, v[k]!);
    }
  }
  return { min, max };
}
