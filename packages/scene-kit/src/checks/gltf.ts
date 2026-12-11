// Reads a .glb or .gltf (JSON) into ModelStats. Looks at geometry only
// where it is plain; compressed meshes (Draco, meshopt) are counted by
// their accessors and flagged as "not inspected" for edge checks.
import type { MeshStat, ModelStats, TextureStat } from "./model-stats";

type J = Record<string, any>;

function split(b: Buffer): { json: J; bin: Buffer | null } {
  if (b.readUInt32LE(0) !== 0x46546c67) {
    return { json: JSON.parse(b.toString("utf8")), bin: null };
  }
  let o = 12, json: J = {}, bin: Buffer | null = null;
  while (o < b.length) {
    const n = b.readUInt32LE(o), kind = b.readUInt32LE(o + 4);
    const body = b.subarray(o + 8, o + 8 + n);
    if (kind === 0x4e4f534a) json = JSON.parse(body.toString("utf8"));
    else if (kind === 0x004e4942) bin = body;
    o += 8 + n;
  }
  return { json, bin };
}

function indices(j: J, bin: Buffer | null, acc: number): number[] | null {
  const a = j.accessors?.[acc], v = j.bufferViews?.[a?.bufferView];
  if (!a || !v || !bin || v.buffer !== 0) return null;
  const size = { 5121: 1, 5123: 2, 5125: 4 }[a.componentType as number];
  if (!size) return null;
  const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out: number[] = [];
  for (let i = 0; i < a.count; i++) {
    const p = base + i * size;
    out.push(size === 4 ? bin.readUInt32LE(p)
      : size === 2 ? bin.readUInt16LE(p) : bin[p]!);
  }
  return out;
}

/** Counts open edges and edges shared by three or more faces. */
export function edgeStats(idx: number[]): Pick<MeshStat, "openEdges"
  | "overSharedEdges"> {
  const uses = new Map<string, number>();
  for (let i = 0; i + 2 < idx.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const a = idx[i + k]!, b = idx[i + (k + 1) % 3]!;
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      uses.set(key, (uses.get(key) ?? 0) + 1);
    }
  }
  let open = 0, over = 0;
  for (const n of uses.values()) {
    if (n === 1) open++;
    else if (n > 2) over++;
  }
  return { openEdges: open, overSharedEdges: over };
}

function floats(j: J, bin: Buffer | null, acc: number): number[] | null {
  const a = j.accessors?.[acc], v = j.bufferViews?.[a?.bufferView];
  if (!a || !v || !bin || a.componentType !== 5126 || v.buffer !== 0) {
    return null;
  }
  const n = a.type === "VEC3" ? 3 : 0;
  const base = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const step = v.byteStride ?? n * 4;
  const out: number[] = [];
  for (let i = 0; i < a.count && n; i++) {
    for (let k = 0; k < n; k++) {
      out.push(bin.readFloatLE(base + i * step + k * 4));
    }
  }
  return n ? out : null;
}

/** Faces whose winding disagrees with the stored vertex normals. */
export function countFlipped(pos: number[], nor: number[], idx: number[]) {
  let flipped = 0;
  for (let i = 0; i + 2 < idx.length; i += 3) {
    const [a, b, c] = [idx[i]! * 3, idx[i + 1]! * 3, idx[i + 2]! * 3];
    const u = [0, 1, 2].map((k) => pos[b + k]! - pos[a + k]!);
    const w = [0, 1, 2].map((k) => pos[c + k]! - pos[a + k]!);
    const f = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!,
      u[0]! * w[1]! - u[1]! * w[0]!];
    const d = [0, 1, 2].reduce((s, k) => s + f[k]! * (nor[a + k]! + nor[b + k]!
      + nor[c + k]!), 0);
    if (d < 0) flipped++;
  }
  return flipped;
}

function flippedOf(j: J, bin: Buffer | null, p: J, idx: number[]) {
  const pos = floats(j, bin, p.attributes?.POSITION);
  const nor = floats(j, bin, p.attributes?.NORMAL);
  return pos && nor ? countFlipped(pos, nor, idx) : null;
}

function meshStat(j: J, bin: Buffer | null, node: J): MeshStat[] {
  const m = j.meshes?.[node.mesh];
  if (!m) return [];
  const scale = (node.scale ?? [1, 1, 1]) as [number, number, number];
  return m.primitives.map((p: J, i: number): MeshStat => {
    const compressed = !!(p.extensions?.KHR_draco_mesh_compression
      || p.extensions?.EXT_meshopt_compression);
    const idx = p.indices !== undefined ? indices(j, bin, p.indices) : null;
    const count = j.accessors?.[p.indices]?.count ?? 0;
    const e = idx && !compressed ? edgeStats(idx) : { openEdges: null,
      overSharedEdges: null };
    const flippedNormals = idx && !compressed ? flippedOf(j, bin, p, idx)
      : null;
    return { name: `${node.name ?? m.name ?? "mesh"}#${i}`,
      triangles: Math.floor(count / 3), ...e, flippedNormals, scale };
  });
}

function textures(j: J, bin: Buffer | null): { list: TextureStat[];
  missing: string[] } {
  const list: TextureStat[] = [], missing: string[] = [];
  for (const [i, img] of ((j.images ?? []) as J[]).entries()) {
    const name = img.name ?? img.uri ?? `image ${i}`;
    const v = j.bufferViews?.[img.bufferView];
    if (v && bin) list.push({ name, ...pngSize(bin, v), bytes: v.byteLength });
    else if (img.uri && !img.uri.startsWith("data:")) missing.push(name);
  }
  return { list, missing };
}

function pngSize(bin: Buffer, v: J): { width: number; height: number } {
  const o = v.byteOffset ?? 0;
  const png = bin.readUInt32BE(o) === 0x89504e47;
  return png ? { width: bin.readUInt32BE(o + 16),
    height: bin.readUInt32BE(o + 20) } : { width: 0, height: 0 };
}

export function readGltf(file: Buffer): ModelStats {
  const { json: j, bin } = split(file);
  const meshes = ((j.nodes ?? []) as J[]).flatMap((n) => meshStat(j, bin, n));
  const t = textures(j, bin);
  return { source: "gltf", fileBytes: file.length, meshes,
    textures: t.list, missingTextures: t.missing };
}
