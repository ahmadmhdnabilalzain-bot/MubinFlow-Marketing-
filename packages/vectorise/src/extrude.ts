// extrude: a flat SVG mark (paths, circles, rectangles, polygons) to 3D
// parts for a glb. Caps are triangulated with holes bridged in, sides
// are walled, the mark is scaled to a size in metres and stands on
// y = 0. A mark that cannot be extruded is refused in plain words. This
// is tool code: it makes no claim that the result looks good.
import { pathOf } from "@payroll/marketing-vector-kit";
import type { Pt } from "./geometry";

export class Refusal extends Error {
  constructor(m: string) { super(m); this.name = "Refusal"; }
}

export type ExtrudeOptions = {
  /** Longest side of the mark, in metres. */
  size?: number;
  /** Thickness of the mark, in metres. */
  depth?: number;
  /** upright: on a plinth. flat: lying on the ground. */
  pose?: "upright" | "flat";
  maxTriangles?: number;
  maxPoints?: number;
};
export type Part = {
  name: string; fill: string; positions: Float32Array;
  normals: Float32Array; indices: Uint32Array;
};
export type ExtrudeReport = {
  shapes: number; points: number; triangles: number; pose: string;
  /** Extent of the finished model along x, y and z, in metres. */
  extent: [number, number, number];
  notes: string[];
};

type Ring = Pt[];
type Solid = { outer: Ring; holes: Ring[] };
type Edge = [number, number];
type Mesh = { pos: number[]; nor: number[]; idx: number[] };
const NOT_FLAT = ["text", "image", "use", "lineargradient", "radialgradient",
  "pattern", "mask", "clippath", "filter"];
const SHAPES = ["path", "circle", "rect", "polygon"];
const attr = (tag: string, name: string) =>
  new RegExp(`(?<![\\w-])${name}="([^"]*)"`).exec(tag)?.[1];
const num = (tag: string, name: string) => Number(attr(tag, name) ?? 0);
const d2 = (a: Pt, b: Pt) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const cross = (a: Pt, b: Pt, c: Pt) =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

function colour(v: string | undefined, notes: string[]): string | null {
  const s = (v ?? "#000000").trim().toLowerCase();
  if (s === "none") return null;
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  if (/^#[0-9a-f]{3}$/.test(s)) return "#" + [...s.slice(1)].map((c) => c + c)
    .join("");
  if (s === "black" || s === "white") return s === "white" ? "#ffffff"
    : "#000000";
  notes.push(`fill "${s}" is not a plain colour; a grey is used`);
  return "#808080";
}

function offset(tag: string): Pt {
  const t = attr(tag, "transform");
  if (!t) return { x: 0, y: 0 };
  const m = /^\s*translate\(\s*(-?[\d.]+)[ ,]*(-?[\d.]+)?\s*\)\s*$/.exec(t);
  if (!m) throw new Refusal("the mark uses a transform other than a plain "
    + "move; export it again with transforms applied");
  return { x: +m[1]!, y: m[2] ? +m[2] : 0 };
}

function ellipse(cx: number, cy: number, rx: number, ry: number): Ring {
  return Array.from({ length: 48 }, (_, i) => ({
    x: cx + rx * Math.cos((2 * Math.PI * i) / 48),
    y: cy + ry * Math.sin((2 * Math.PI * i) / 48) }));
}

type Paper = { segments: { point: Pt }[] };

/** Any SVG path (arcs, quadratics, relative) as flattened rings. */
function pathRings(d: string, flat: number): Ring[] {
  const item = pathOf(d);
  item.flatten(flat);
  const subs = (item as unknown as { children?: Paper[] }).children
    ?? [item as unknown as Paper];
  const rings = subs.map((s) => s.segments.map((g) => ({ x: g.point.x,
    y: g.point.y })));
  if (rings.flat().some((p) => !Number.isFinite(p.x + p.y))) {
    throw new Refusal("a path of the mark cannot be read; check its data");
  }
  return rings;
}

function shapeRings(name: string, tag: string, flat: number): Ring[] {
  const [x, y, w, h] = ["x", "y", "width", "height"].map((k) => num(tag, k));
  if (name === "circle") {
    const r = num(tag, "r");
    return [ellipse(num(tag, "cx"), num(tag, "cy"), r, r)];
  }
  if (name === "rect") return [[{ x: x!, y: y! }, { x: x! + w!, y: y! },
    { x: x! + w!, y: y! + h! }, { x: x!, y: y! + h! }]];
  if (name === "polygon") {
    const n = (attr(tag, "points") ?? "").match(/-?[\d.]+/g)?.map(Number) ?? [];
    return [n.flatMap((v, i) => (i % 2 ? [] : [{ x: v, y: n[i + 1]! }]))];
  }
  return pathRings(attr(tag, "d") ?? "", flat);
}

/** Filled shapes in drawing order, as rings with y pointing up. */
function readShapes(svg: string, notes: string[]) {
  const out: { fill: string; rings: Ring[] }[] = [];
  const groups: { fill?: string | undefined; x: number; y: number }[] = [];
  const top = () => groups[groups.length - 1] ?? { x: 0, y: 0 };
  const vb = /viewBox="[^"]*?([\d.]+)[ ,]+([\d.]+)"/.exec(svg);
  const flat = (vb ? Math.hypot(+vb[1]!, +vb[2]!) : 100) / 2000;
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)\b([^>]*)>/g)) {
    const name = m[2]!.toLowerCase(), tag = m[0];
    if (NOT_FLAT.includes(name)) throw new Refusal(`the mark holds <${name}>`
      + ", which cannot be extruded; turn it into plain shapes first");
    if (name === "g" && m[1]) groups.pop();
    else if (name === "g") {
      const o = offset(tag), t = top();
      groups.push({ fill: attr(tag, "fill") ?? t.fill, x: t.x + o.x,
        y: t.y + o.y });
    }
    if (m[1] || !SHAPES.includes(name)) continue;
    const style = /fill:\s*([^;"]+)/.exec(attr(tag, "style") ?? "")?.[1];
    const fill = colour(attr(tag, "fill") ?? style ?? top().fill, notes);
    if (!fill) {
      notes.push(`a <${name}> without a fill is left out`);
      continue;
    }
    const o = offset(tag), t = top();
    out.push({ fill, rings: shapeRings(name, tag, flat).map((r) =>
      r.map((p) => ({ x: p.x + o.x + t.x, y: -(p.y + o.y + t.y) }))) });
  }
  return out;
}

const area = (r: Ring) => r.reduce((s, p, i) => {
  const q = r[(i + 1) % r.length]!;
  return s + (p.x * q.y - q.x * p.y);
}, 0) / 2;
const orient = (r: Ring, ccw: boolean) =>
  (area(r) > 0 === ccw ? r : [...r].reverse());

function tidy(r: Ring): Ring {
  const out = r.filter((p, i) => d2(p, r[(i + r.length - 1) % r.length]!)
    > 1e-12);
  return out.length >= 3 && Math.abs(area(out)) > 1e-9 ? out : [];
}

function inside(p: Pt, r: Ring): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i]!, b = r[j]!;
    if (a.y > p.y !== b.y > p.y
      && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}

/** Even-odd: a ring inside an odd number of rings is a hole. */
function solids(rings: Ring[]): Solid[] {
  const depth = rings.map((r, i) => rings.filter((o, j) =>
    j !== i && inside(r[0]!, o)).length);
  const out = new Map<number, Solid>();
  rings.forEach((r, i) => {
    if (depth[i]! % 2 === 0) out.set(i, { outer: orient(r, true), holes: [] });
  });
  rings.forEach((r, i) => {
    if (depth[i]! % 2 === 0) return;
    const parent = [...out.keys()].filter((j) => depth[j] === depth[i]! - 1
      && inside(r[0]!, rings[j]!)).sort((a, b) =>
      Math.abs(area(rings[a]!)) - Math.abs(area(rings[b]!)))[0];
    if (parent !== undefined) out.get(parent)!.holes.push(orient(r, false));
  });
  return [...out.values()];
}

function meets(p: Pt, q: Pt, a: Pt, b: Pt): boolean {
  const s = (x: number) => (x > 1e-12 ? 1 : x < -1e-12 ? -1 : 0);
  return s(cross(p, q, a)) * s(cross(p, q, b)) <= 0
    && s(cross(a, b, p)) * s(cross(a, b, q)) <= 0;
}

/** Join a hole to the outline by a bridge along a clear line. */
function bridge(pts: Pt[], poly: number[], hole: number[], edges: Edge[],
  s: Solid): number[] {
  const a = hole.reduce((m, i) => (pts[i]!.x > pts[m]!.x ? i : m), hole[0]!);
  const near = poly.map((_, k) => k).sort((p, q) =>
    d2(pts[poly[p]!]!, pts[a]!) - d2(pts[poly[q]!]!, pts[a]!));
  const clear = (b: number) => {
    const m = mid(pts[a]!, pts[b]!);
    return inside(m, s.outer) && !s.holes.some((h) => inside(m, h))
      && edges.every(([u, v]) => u === a || u === b || v === a || v === b
        || !meets(pts[a]!, pts[b]!, pts[u]!, pts[v]!));
  };
  const k = near.find((i) => clear(poly[i]!));
  if (k === undefined) throw new Refusal("a hole in the mark cannot be "
    + "joined to its outline; the outline crosses itself");
  const at = hole.indexOf(a), b = poly[k]!;
  edges.push([a, b]);
  return [...poly.slice(0, k + 1), ...hole.slice(at), ...hole.slice(0, at),
    a, b, ...poly.slice(k + 1)];
}

function holds(pts: Pt[], v: number[], a: number, b: number, c: number) {
  const same = (i: number, j: number) => d2(pts[i]!, pts[j]!) < 1e-18;
  return v.some((w) => !same(w, a) && !same(w, b) && !same(w, c)
    && cross(pts[a]!, pts[b]!, pts[w]!) >= 0
    && cross(pts[b]!, pts[c]!, pts[w]!) >= 0
    && cross(pts[c]!, pts[a]!, pts[w]!) >= 0);
}

function earClip(pts: Pt[], poly: number[], eps: number): number[] {
  const v = [...poly], out: number[] = [];
  let i = 0, stall = 0;
  while (v.length > 3) {
    const n = v.length;
    i %= n;
    const a = v[(i + n - 1) % n]!, b = v[i]!, c = v[(i + 1) % n]!;
    const cr = cross(pts[a]!, pts[b]!, pts[c]!);
    if (Math.abs(cr) < eps || (cr > 0 && !holds(pts, v, a, b, c))) {
      if (Math.abs(cr) >= eps) out.push(a, b, c);
      v.splice(i, 1);
      stall = 0;
    } else if (++stall > n) {
      throw new Refusal("the outline of the mark crosses itself, so it "
        + "cannot be filled");
    } else i++;
  }
  const [a, b, c] = v.map((j) => pts[j]!);
  if (v.length === 3 && cross(a!, b!, c!) > eps) out.push(...v);
  return out;
}

function triangulate(s: Solid): { pts: Pt[]; tris: number[] } {
  const pts: Pt[] = [], idx = (r: Ring) => r.map((p) => pts.push(p) - 1);
  let poly = idx(s.outer);
  const hs = s.holes.map(idx);
  const edges = [poly, ...hs].flatMap((r) => r.map((a, i): Edge =>
    [a, r[(i + 1) % r.length]!]));
  const right = (h: number[]) => Math.max(...h.map((i) => pts[i]!.x));
  hs.sort((a, b) => right(b) - right(a));
  for (const h of hs) poly = bridge(pts, poly, h, edges, s);
  const big = s.outer.reduce((m, p) => Math.max(m, Math.abs(p.x),
    Math.abs(p.y)), 1);
  return { pts, tris: earClip(pts, poly, 1e-12 * big * big) };
}

/** Caps at z1 (up) and z0 (down), and a wall along every ring edge. */
function solidMesh(s: Solid, z0: number, z1: number, m: Mesh): void {
  const { pts, tris } = triangulate(s);
  for (const [z, nz] of [[z1, 1], [z0, -1]] as const) {
    const base = m.pos.length / 3;
    for (const p of pts) { m.pos.push(p.x, p.y, z); m.nor.push(0, 0, nz); }
    for (let i = 0; i < tris.length; i += 3) {
      const [a, b, c] = [tris[i]!, tris[i + 1]!, tris[i + 2]!];
      m.idx.push(base + a, base + (nz > 0 ? b : c), base + (nz > 0 ? c : b));
    }
  }
  for (const r of [s.outer, ...s.holes]) r.forEach((p, i) => {
    const q = r[(i + 1) % r.length]!, len = Math.sqrt(d2(p, q));
    if (len < 1e-12) return;
    const base = m.pos.length / 3;
    for (const [c, z] of [[p, z1], [q, z1], [q, z0], [p, z0]] as const) {
      m.pos.push(c.x, c.y, z);
      m.nor.push((q.y - p.y) / len, (p.x - q.x) / len, 0);
    }
    m.idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
  });
}

/** Mark space (x, up, thickness) to model space, y up. */
function place(m: Mesh, pose: string, lift: number, depth: number): Part {
  const pos = new Float32Array(m.pos.length), nor = new Float32Array(m.nor);
  for (let i = 0; i < m.pos.length; i += 3) {
    const [x, u, z] = [m.pos[i]!, m.pos[i + 1]!, m.pos[i + 2]!];
    if (pose === "flat") {
      pos.set([x, z, -u], i);
      nor.set([m.nor[i]!, m.nor[i + 2]!, -m.nor[i + 1]!], i);
    } else pos.set([x, u + lift, z - depth / 2], i);
  }
  return { name: "", fill: "", positions: pos, normals: nor,
    indices: Uint32Array.from(m.idx) };
}

function extentOf(parts: Part[]): [number, number, number] {
  const all = parts.map((p) => p.positions);
  return [0, 1, 2].map((a) => {
    const v = all.flatMap((p) => Array.from({ length: p.length / 3 },
      (_, i) => p[i * 3 + a]!));
    return Math.max(...v) - Math.min(...v);
  }) as [number, number, number];
}

/** Scale to the size, centre on x, bottom on zero. */
function fitter(pts: Pt[], size: number) {
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const y0 = Math.min(...ys);
  const k = size / Math.max(x1 - x0, Math.max(...ys) - y0);
  return { width: (x1 - x0) * k, fit: (r: Ring) => r.map((p) => ({
    x: (p.x - (x0 + x1) / 2) * k, y: (p.y - y0) * k })) };
}

export function extrudeSvg(svg: string, o: ExtrudeOptions = {}):
  { parts: Part[]; report: ExtrudeReport } {
  const { size = 0.4, depth = 0.05, pose = "upright" } = o;
  const notes: string[] = [], limit = o.maxTriangles ?? 40000;
  const shapes = readShapes(svg, notes).map((s) => ({ fill: s.fill,
    rings: s.rings.map(tidy).filter((r) => r.length > 0) }))
    .filter((s) => s.rings.length > 0);
  if (shapes.length === 0) throw new Refusal("the mark holds no filled "
    + "shape to extrude; draw it with filled shapes, not outlines");
  const pts = shapes.flatMap((s) => s.rings.flat());
  if (pts.length > (o.maxPoints ?? 20000)) throw new Refusal(`the mark has `
    + `${pts.length} points, over ${o.maxPoints ?? 20000}; simplify it first`);
  const { fit, width } = fitter(pts, size);
  const lift = pose === "upright" ? 0.06 * size : 0;
  const parts = shapes.map((s, i) => {
    const m: Mesh = { pos: [], nor: [], idx: [] };
    for (const sol of solids(s.rings.map(fit))) solidMesh(sol, 0, depth, m);
    return { ...place(m, pose, lift, depth), name: `shape-${i + 1}`,
      fill: s.fill };
  });
  if (pose === "upright") parts.push(plinth(width / 2 * 1.1, lift, depth));
  const triangles = parts.reduce((n, p) => n + p.indices.length / 3, 0);
  if (triangles > limit) throw new Refusal(`the mark makes ${triangles} `
    + `triangles, over ${limit}; simplify it first`);
  return { parts, report: { shapes: shapes.length, points: pts.length,
    triangles, pose, extent: extentOf(parts), notes } };
}

function plinth(half: number, lift: number, depth: number): Part {
  const m: Mesh = { pos: [], nor: [], idx: [] };
  const outer = [{ x: -half, y: -lift }, { x: half, y: -lift },
    { x: half, y: 0 }, { x: -half, y: 0 }];
  solidMesh({ outer, holes: [] }, -depth / 2, depth * 1.5, m);
  return { ...place(m, "upright", lift, depth), name: "plinth",
    fill: "#9a9a9a" };
}
