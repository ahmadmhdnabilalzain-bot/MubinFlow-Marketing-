// A seeded spaceship, from the rules of the public Spaceship Generator
// (written by us from its description, no code copied): start with a
// box, extrude the hull front and back, grow asymmetric lumps, put
// details on faces by which way they point, mirror, give materials.
import {
  add, addBox, addPrism, addQuad, cross, dot, mirrorX, newMesh, norm, scale,
  sub, type Frame, type Mesh, type V3,
} from "./mesh";
import type { Palette } from "./obj";
import { makeRng, type Rng } from "./rng";

export type ShipOptions = {
  seed: number | string;
  /** Hull segments, front to back (2 to 12). */
  hullSegments?: number;
  /** Lumps grown off the hull for asymmetry (0 to 8). */
  lumps?: number;
  /** Details per face: 0 none, 1 sparse, 2 dense. */
  detail?: 0 | 1 | 2;
  /** Mirror the details left to right; default chosen by the seed. */
  symmetric?: boolean;
  engines?: number;
  /** Overall length in metres. */
  length?: number;
};

export const SHIP_PALETTE: Palette = {
  hull: { color: [0.62, 0.64, 0.68], metallic: 0.6, rough: 0.45 },
  dark: { color: [0.12, 0.13, 0.15], metallic: 0.5, rough: 0.5 },
  trim: { color: [0.75, 0.55, 0.2], metallic: 0.7, rough: 0.4 },
  engine: { color: [0.3, 0.7, 1], emit: 6 },
  light: { color: [1, 0.85, 0.5], emit: 4 },
};

type Section = { z: number; w: number; h: number; cy: number };
type FaceInfo = { f: Frame; w: number; h: number; kind: string };

function sections(r: Rng, n: number, len: number): Section[] {
  const out: Section[] = [];
  let w = r.range(2.2, 3.4), h = r.range(1.4, 2.2), cy = 0;
  const step = len / n;
  for (let i = 0; i <= n; i++) {
    out.push({ z: -len / 2 + i * step, w, h, cy });
    w = Math.min(4.5, Math.max(1.2, w * r.range(0.8, 1.3)));
    h = Math.min(3, Math.max(0.9, h * r.range(0.8, 1.25)));
    cy += r.range(-0.08, 0.08);
  }
  const end = out[out.length - 1]!;
  end.w *= 0.55; end.h *= 0.55;
  return out;
}

const corner = (s: Section, sx: number, sy: number): V3 =>
  [sx * s.w / 2, s.cy + sy * s.h / 2, s.z];

/** The hull between two sections: four sides, each a place to build on. */
function hullBetween(m: Mesh, a: Section, b: Section): FaceInfo[] {
  const sides: [number, number, number, number, string][] = [
    [-1, 1, 1, 1, "top"], [1, -1, -1, -1, "bottom"],
    [1, 1, 1, -1, "right"], [-1, -1, -1, 1, "left"]];
  const info: FaceInfo[] = [];
  for (const [x0, y0, x1, y1, kind] of sides) {
    const p = [corner(a, x0, y0), corner(a, x1, y1), corner(b, x1, y1),
      corner(b, x0, y0)];
    const out = sub(add(p[0]!, p[2]!), [0, 2 * (a.cy + b.cy) / 2, a.z + b.z]);
    let n = norm(cross(sub(p[1]!, p[0]!), sub(p[3]!, p[0]!)));
    const q = dot(n, out) < 0 ? [p[0]!, p[3]!, p[2]!, p[1]!] : p;
    if (dot(n, out) < 0) n = scale(n, -1);
    const base = m.verts.length;
    m.verts.push(...q);
    m.faces.push({ idx: [base, base + 1, base + 2, base + 3], mat: "hull" });
    const x = norm(sub(p[1]!, p[0]!));
    info.push({ kind, w: Math.hypot(...sub(p[1]!, p[0]!)),
      h: Math.hypot(...sub(p[3]!, p[0]!)),
      f: { o: scale(add(add(p[0]!, p[1]!), add(p[2]!, p[3]!)), 0.25),
        x, y: norm(cross(n, x)), z: n } });
  }
  return info;
}

function capEnds(m: Mesh, s: Section[]): FaceInfo {
  const a = s[0]!, b = s[s.length - 1]!;
  for (const [e, dir] of [[a, -1], [b, 1]] as const) {
    addQuad(m, [corner(e, -1, -1), corner(e, 1, -1), corner(e, 1, 1),
      corner(e, -1, 1)], "hull", [0, 0, dir]);
  }
  return { kind: "rear", w: a.w, h: a.h, f: { o: [0, a.cy, a.z],
    x: [-1, 0, 0], y: [0, 1, 0], z: [0, 0, -1] } };
}

function lump(m: Mesh, r: Rng, face: FaceInfo, out: FaceInfo[]): void {
  let f = face.f, w = face.w * r.range(0.4, 0.7);
  let h = face.h * r.range(0.4, 0.7);
  for (let i = 0; i < r.int(1, 3); i++) {
    const d = r.range(0.15, 0.5) * Math.max(w, h);
    addBox(m, f, w, h, d, "hull", r.range(0.7, 0.95));
    f = { ...f, o: add(f.o, scale(f.z, d)) };
    w *= r.range(0.6, 0.85); h *= r.range(0.6, 0.85);
    out.push({ kind: face.kind, w, h, f });
  }
}

function detail(m: Mesh, r: Rng, face: FaceInfo, dense: number): void {
  const n = Math.max(1, Math.round(face.w * face.h * 6 * dense));
  for (let i = 0; i < Math.min(n, 6); i++) {
    const f = { ...face.f, o: add(face.f.o, add(
      scale(face.f.x, r.range(-0.4, 0.4) * face.w),
      scale(face.f.y, r.range(-0.4, 0.4) * face.h))) };
    const s = Math.min(face.w, face.h) * r.range(0.08, 0.25);
    if (face.kind === "top" && r.chance(0.3)) {
      addPrism(m, f, s * 0.1, s * 0.05, s * 1.5, 5, "dark");
    } else if (r.chance(0.35)) {
      addPrism(m, f, s * 0.8, s * 0.6, s * 0.5, 8, "trim");
      addPrism(m, { ...f, o: add(f.o, scale(f.z, s * 0.5)) },
        s * 0.12, s * 0.12, s * 1.6, 6, "dark");
    } else if (r.chance(0.5)) {
      addBox(m, f, s * 1.4, s * 0.4, s * 0.2, "light");
    } else addBox(m, f, s * 1.5, s, s * 0.25, "dark", 0.9);
  }
}

function engines(m: Mesh, rear: FaceInfo, n: number, r: Rng): void {
  const rad = Math.min(rear.w / (n * 2.4), rear.h / 2.4);
  const len = rad * r.range(0.8, 1.4);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * rad * 2.5;
    const f = { ...rear.f, o: add(rear.f.o, scale(rear.f.x, x)) };
    addPrism(m, f, rad, rad * 0.8, len, 12, "dark");
    addPrism(m, { ...f, o: add(f.o, scale(f.z, rad * 0.3)) },
      rad * 0.7, rad * 0.7, rad * 0.4, 12, "engine");
  }
}

export function makeShip(o: ShipOptions): Mesh {
  const r = makeRng(o.seed);
  const n = Math.min(12, Math.max(2, o.hullSegments ?? r.int(3, 6)));
  const sec = sections(r, n, o.length ?? 10);
  const m = newMesh(), faces: FaceInfo[] = [];
  for (let i = 0; i < n; i++) {
    faces.push(...hullBetween(m, sec[i]!, sec[i + 1]!));
  }
  const rear = capEnds(m, sec);
  const details = newMesh(), sym = o.symmetric ?? r.chance(0.6);
  const grown = faces.slice();
  const right = faces.filter((f) => f.kind !== "left");
  for (let i = 0; i < (o.lumps ?? r.int(1, 4)); i++) {
    lump(details, r, r.pick(right), grown);
  }
  const dense = [0, 0.5, 1][o.detail ?? 1]!;
  if (dense > 0) for (const f of grown) if (f.kind !== "left" || !sym) {
    detail(details, r, f, dense);
  }
  engines(m, rear, o.engines ?? r.int(1, 3), r);
  const hullFaces = m.faces.length;
  m.verts.push(...details.verts.map((v) => v.slice() as V3));
  const base = m.verts.length - details.verts.length;
  for (const f of details.faces) m.faces.push({ ...f,
    idx: f.idx.map((i) => i + base) });
  if (sym) mirrorX(m, hullFaces);
  return m;
}
