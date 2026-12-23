// A supplied GLB as a model of a 3D shot. The file is read here, once:
// refused in words when it is over a limit, its licence is not one we
// accept or the named clip is not in it; otherwise it becomes a mesh
// (for Blender, physics and framing), its bounds and the facts the
// Three.js page needs to load the same bytes with their clips.
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { Mesh } from "./shapes";
import type { GlbModel } from "./schema";

type V3 = [number, number, number];

/** A model refused in words a writer can act on. */
export class GlbRefused extends Error {}

/** At most 20 MB and 500,000 triangles, as for a model on a page. */
export const GLB_LIMITS = { maxBytes: 20 * 1024 * 1024,
  maxTriangles: 500_000 } as const;

export interface GlbClip { name: string; duration: number }

/** What the engines are given about one supplied model. */
export interface GlbSpec {
  /** The file's bytes, base64: both engines load these exact bytes. */
  data: string;
  /** Multiply the file's units by this, then add `offset`. */
  scale: number;
  offset: V3;
  /** Bounds after the fit, in cm. */
  bounds: { min: V3; max: V3 };
  triangles: number;
  clips: GlbClip[];
  clip?: string;
  loop: boolean;
  rate: number;
}

interface Json { [k: string]: any }
type Parsed = { json: Json; bin: Buffer };

const BANNED: Record<string, string> = {
  EXT_meshopt_compression: "compressed with Meshopt",
  KHR_draco_mesh_compression: "compressed with Draco",
  KHR_mesh_quantization: "quantised",
};

function parseJson(body: Buffer): Json {
  try {
    return JSON.parse(body.toString("utf8"));
  } catch {
    throw new GlbRefused("the GLB's JSON chunk is not valid JSON");
  }
}

/** Splits a GLB into its JSON and binary chunks; refuses what it cannot. */
export function parseGlb(b: Buffer): Parsed {
  if (b.length < 20 || b.readUInt32LE(0) !== 0x46546c67) {
    throw new GlbRefused("the file is not a GLB (binary glTF) file");
  }
  if (b.readUInt32LE(4) !== 2) throw new GlbRefused("only glTF 2 is read");
  let at = 12, json: Json | undefined;
  let bin: Buffer = Buffer.alloc(0);
  while (at + 8 <= b.length) {
    const len = b.readUInt32LE(at), kind = b.readUInt32LE(at + 4);
    if (at + 8 + len > b.length) {
      throw new GlbRefused("the GLB is cut short: a chunk runs past "
        + "the end of the file");
    }
    const body = b.subarray(at + 8, at + 8 + len);
    if (kind === 0x4e4f534a) json = parseJson(body);
    else if (kind === 0x004e4942) bin = body;
    at += 8 + len + ((4 - (len % 4)) % 4);
  }
  if (!json) throw new GlbRefused("the GLB has no JSON chunk");
  for (const e of json.extensionsUsed ?? []) {
    if (BANNED[e]) {
      throw new GlbRefused(`the model is ${BANNED[e]}; supply it `
        + "uncompressed (asset-pipe: compression none)");
    }
  }
  if ((json.buffers ?? []).some((x: Json) => x.uri !== undefined)) {
    throw new GlbRefused("the model points at an outside buffer file; "
      + "supply a single GLB with its data inside");
  }
  if ((json.images ?? []).some((x: Json) => x.uri !== undefined
    && !String(x.uri).startsWith("data:"))) {
    throw new GlbRefused("the model points at an outside picture file; "
      + "supply a single GLB with its data inside");
  }
  return { json, bin };
}

const SIZES: Record<number, number> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2,
  5125: 4, 5126: 4 };
const WIDTH: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3,
  VEC4: 4, MAT4: 16 };

function readAccessor(p: Parsed, index: number): number[] {
  const a = p.json.accessors?.[index];
  if (!a) throw new GlbRefused(`the model has no accessor ${index}`);
  if (a.sparse) throw new GlbRefused("sparse accessors are not read");
  const n = WIDTH[a.type], size = SIZES[a.componentType];
  if (!n || !size || !Number.isInteger(a.count) || a.count < 0) {
    throw new GlbRefused(`accessor ${index} has a type or count that `
      + "cannot be read");
  }
  if (a.count * n > GLB_LIMITS.maxBytes) {
    throw new GlbRefused(`accessor ${index} holds ${a.count * n} values, `
      + "more than a model of this size can");
  }
  if (a.bufferView === undefined) return new Array(a.count * n).fill(0);
  const v = p.json.bufferViews?.[a.bufferView];
  if (!v) throw new GlbRefused(`accessor ${index} has no buffer view`);
  const stride = v.byteStride ?? n * size;
  const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const end = a.count ? base + (a.count - 1) * stride + n * size : base;
  if (!(base >= 0) || !(end <= p.bin.length)) {
    throw new GlbRefused(`accessor ${index} reads past the end of the `
      + "model's data");
  }
  const dv = new DataView(p.bin.buffer, p.bin.byteOffset, p.bin.length);
  const get = (o: number): number => {
    switch (a.componentType) {
      case 5126: return dv.getFloat32(o, true);
      case 5125: return dv.getUint32(o, true);
      case 5123: return dv.getUint16(o, true);
      case 5122: return dv.getInt16(o, true);
      case 5121: return dv.getUint8(o);
      default: return dv.getInt8(o);
    }
  };
  const out: number[] = [];
  for (let i = 0; i < a.count; i++) {
    for (let k = 0; k < n; k++) out.push(get(base + i * stride + k * size));
  }
  return out;
}

type M4 = number[];
const ident = (): M4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function mul(a: M4, b: M4): M4 {
  const o = new Array<number>(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 4; k++) o[c * 4 + r]! += a[k * 4 + r]! * b[c * 4 + k]!;
  }
  return o;
}

function local(n: Json): M4 {
  if (n.matrix) return n.matrix as M4;
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = n.scale ?? [1, 1, 1], t = n.translation ?? [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx,
    2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy,
    (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz,
    (1 - 2 * (x * x + y * y)) * sz, 0, t[0], t[1], t[2], 1];
}

const apply = (m: M4, p: number[]): V3 => [
  m[0]! * p[0]! + m[4]! * p[1]! + m[8]! * p[2]! + m[12]!,
  m[1]! * p[0]! + m[5]! * p[1]! + m[9]! * p[2]! + m[13]!,
  m[2]! * p[0]! + m[6]! * p[1]! + m[10]! * p[2]! + m[14]!];

/** Every mesh node's triangles in file units, node transforms applied. */
function gather(p: Parsed): { pos: number[]; nrm: number[]; uv: number[];
  idx: number[] } {
  const g = { pos: [] as number[], nrm: [] as number[], uv: [] as number[],
    idx: [] as number[] };
  // glTF nodes form a tree: each is walked once, so the work is bounded.
  const seen = new Set<number>();
  const walk = (i: number, parent: M4) => {
    const n = p.json.nodes?.[i];
    if (!n) throw new GlbRefused(`the model names a node ${i} it lacks`);
    if (seen.has(i)) {
      throw new GlbRefused(`the model's nodes loop back or name node ${i} `
        + "more than once");
    }
    seen.add(i);
    const m = mul(parent, local(n));
    if (n.mesh !== undefined) {
      const mesh = p.json.meshes?.[n.mesh];
      if (!mesh) throw new GlbRefused(`node ${i} names a mesh it lacks`);
      addMesh(p, mesh, m, g);
    }
    for (const c of n.children ?? []) walk(c, m);
  };
  const scene = p.json.scenes?.[p.json.scene ?? 0];
  for (const r of scene?.nodes ?? []) walk(r, ident());
  return g;
}

function addMesh(p: Parsed, mesh: Json, m: M4, g: ReturnType<typeof gather>) {
  for (const pr of mesh.primitives) {
    if (pr.mode !== undefined && pr.mode !== 4) continue;
    const base = g.pos.length / 3;
    const pos = readAccessor(p, pr.attributes.POSITION);
    const nr = pr.attributes.NORMAL === undefined ? undefined
      : readAccessor(p, pr.attributes.NORMAL);
    const uv = pr.attributes.TEXCOORD_0 === undefined ? undefined
      : readAccessor(p, pr.attributes.TEXCOORD_0);
    const rot = [...m.slice(0, 3), 0, ...m.slice(4, 7), 0,
      ...m.slice(8, 11), 0, 0, 0, 0, 1];
    for (let i = 0; i < pos.length; i += 3) {
      g.pos.push(...apply(m, pos.slice(i, i + 3)));
      const n = nr ? apply(rot, nr.slice(i, i + 3)) : [0, 1, 0];
      const l = Math.hypot(...n) || 1;
      g.nrm.push(n[0]! / l, n[1]! / l, n[2]! / l);
      g.uv.push(uv?.[(i / 3) * 2] ?? 0, uv?.[(i / 3) * 2 + 1] ?? 0);
    }
    const ix = pr.indices === undefined ? undefined
      : readAccessor(p, pr.indices);
    const count = ix ? ix.length : pos.length / 3;
    if ((g.idx.length + count) / 3 > GLB_LIMITS.maxTriangles) {
      throw new GlbRefused(`the model has ${(g.idx.length + count) / 3} `
        + `triangles; the limit is ${GLB_LIMITS.maxTriangles}`);
    }
    for (let i = 0; i < count; i++) g.idx.push(base + (ix ? ix[i]! : i));
  }
}

/** The clips of a file, named as the Three.js loader names them. */
export function glbClips(p: Parsed): GlbClip[] {
  return (p.json.animations ?? []).map((a: Json, i: number): GlbClip => {
    let d = 0;
    for (const s of a.samplers) {
      const t = readAccessor(p, s.input);
      d = Math.max(d, t.length ? t[t.length - 1]! : 0);
    }
    return { name: a.name || `animation_${i}`, duration: d };
  });
}

/** A supplied model, resolved: a mesh, hull points and the spec. */
export function resolveGlb(model: GlbModel, assetDir: string):
{ mesh: Mesh; hull: number[]; spec: GlbSpec } {
  const root = path.resolve(assetDir);
  const file = path.resolve(root, model.file);
  const rel = path.relative(root, file);
  if (!rel || rel === ".." || rel.startsWith(`..${path.sep}`)
    || path.isAbsolute(rel)) {
    throw new GlbRefused(`the model file ${model.file} is not inside the `
      + "asset folder");
  }
  if (!existsSync(file)) {
    throw new GlbRefused(`the model file ${model.file} was not found`);
  }
  const size = statSync(file).size;
  if (size > GLB_LIMITS.maxBytes) {
    throw new GlbRefused(`the model is ${size} bytes; the limit is `
      + `${GLB_LIMITS.maxBytes} (20 MB)`);
  }
  const bytes = readFileSync(file);
  return readModel(model, bytes);
}

function readModel(model: GlbModel, bytes: Buffer) {
  let read: { p: Parsed; g: ReturnType<typeof gather>; clips: GlbClip[] };
  try {
    const p = parseGlb(bytes);
    read = { p, g: gather(p), clips: glbClips(p) };
  } catch (e) {
    if (e instanceof GlbRefused) throw e;
    throw new GlbRefused("the GLB is damaged and cannot be read: "
      + `${String((e as Error).message).slice(0, 120)}`);
  }
  const { g, clips } = read;
  const tris = g.idx.length / 3;
  if (!tris) throw new GlbRefused("the model has no triangles");
  if (tris > GLB_LIMITS.maxTriangles) {
    throw new GlbRefused(`the model has ${tris} triangles; the limit is `
      + `${GLB_LIMITS.maxTriangles}`);
  }
  if (model.clip && !clips.some((c) => c.name === model.clip)) {
    const have = clips.map((c) => c.name).join(", ") || "no clips";
    throw new GlbRefused(`the model has no clip "${model.clip}"; it has: `
      + have);
  }
  return fit(model, g, bytes, clips, tris);
}

/** Box corners and an even sample of the points, for physics. */
function hullOf(b: { min: V3; max: V3 }, positions: number[]): number[] {
  const hull: number[] = [];
  for (const x of [b.min[0], b.max[0]]) {
    for (const y of [b.min[1], b.max[1]]) {
      for (const z of [b.min[2], b.max[2]]) hull.push(x, y, z);
    }
  }
  const step = Math.max(1, Math.floor(positions.length / 3 / 120));
  for (let i = 0; i < positions.length / 3; i += step) {
    hull.push(positions[i * 3]!, positions[i * 3 + 1]!, positions[i * 3 + 2]!);
  }
  return hull;
}

function extent(pos: number[]): { lo: V3; hi: V3 } {
  const lo: V3 = [Infinity, Infinity, Infinity];
  const hi: V3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3]!, pos[i]!);
    hi[i % 3] = Math.max(hi[i % 3]!, pos[i]!);
  }
  return { lo, hi };
}

function fit(model: GlbModel, g: ReturnType<typeof gather>, bytes: Buffer,
  clips: GlbClip[], triangles: number) {
  const { lo, hi } = extent(g.pos);
  const longest = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  if (!(longest > 0)) throw new GlbRefused("the model has no size");
  const scale = model.size / longest;
  const offset: V3 = [-((lo[0] + hi[0]) / 2) * scale, -lo[1] * scale,
    -((lo[2] + hi[2]) / 2) * scale];
  const put = (v: V3): V3 => [0, 1, 2].map((k) => v[k]! * scale
    + offset[k]!) as V3;
  const positions = g.pos.map((v, i) => v * scale + offset[i % 3]!);
  const bounds = { min: put(lo), max: put(hi) };
  const mesh: Mesh = { positions, normals: g.nrm, uvs: g.uv, indices: g.idx,
    groups: [{ start: 0, count: g.idx.length, part: 0 }] };
  return { mesh, hull: hullOf(bounds, positions),
    spec: { data: bytes.toString("base64"), scale, offset, bounds,
      triangles, clips, ...(model.clip ? { clip: model.clip } : {}),
      loop: model.loop, rate: model.rate } };
}
