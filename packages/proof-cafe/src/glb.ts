// A binary glTF writer for the bag: one mesh, one primitive per part,
// one material per part. Pure bytes, no dependency.
import type { Mesh } from "./bag-model";

export interface Mat { name: string; colour: [number, number, number];
  metallic: number; roughness: number }

const pad4 = (b: Uint8Array, fill: number): Uint8Array => {
  const n = (4 - (b.length % 4)) % 4;
  if (!n) return b;
  const out = new Uint8Array(b.length + n).fill(fill);
  out.set(b);
  return out;
};
const bytes = (a: ArrayBufferView): Uint8Array =>
  new Uint8Array(a.buffer, a.byteOffset, a.byteLength);

// Normals as signed bytes (3 used, 1 pad) and UVs as unsigned shorts,
// both normalised: KHR_mesh_quantization. Cuts a vertex from 32 bytes
// to 20.
function quantNormals(n: Float32Array): Uint8Array {
  const out = new Int8Array((n.length / 3) * 4);
  for (let i = 0; i < n.length / 3; i++) {
    for (let k = 0; k < 3; k++) {
      out[i * 4 + k] = Math.round(Math.max(-1, Math.min(1,
        n[i * 3 + k] ?? 0)) * 127);
    }
  }
  return bytes(out);
}
function quantUvs(u: Float32Array): Uint8Array {
  const out = new Uint16Array(u.length);
  for (let i = 0; i < u.length; i++) {
    out[i] = Math.round(Math.max(0, Math.min(1, u[i] ?? 0)) * 65535);
  }
  return bytes(out);
}

function minmax(p: Float32Array): { min: number[]; max: number[] } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i++) {
    const k = i % 3, x = p[i] ?? 0;
    min[k] = Math.min(min[k] ?? 0, x);
    max[k] = Math.max(max[k] ?? 0, x);
  }
  return { min, max };
}

export function writeGlb(meshes: Mesh[], mats: Mat[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  const views: object[] = [], accessors: object[] = [];
  let offset = 0;
  const view = (data: Uint8Array, target: number, stride = 0): number => {
    const d = pad4(data, 0);
    views.push({ buffer: 0, byteOffset: offset, byteLength: data.length,
      target, ...(stride ? { byteStride: stride } : {}) });
    chunks.push(d);
    offset += d.length;
    return views.length - 1;
  };
  const prims = meshes.map((m, i) => {
    const mm = minmax(m.positions);
    const at = (bv: number, ct: number, count: number, type: string,
      extra: object = {}): number => {
      accessors.push({ bufferView: bv, componentType: ct, count, type,
        ...extra });
      return accessors.length - 1;
    };
    const p = at(view(bytes(m.positions), 34962), 5126,
      m.positions.length / 3, "VEC3", mm);
    const n = at(view(quantNormals(m.normals), 34962, 4), 5120,
      m.normals.length / 3, "VEC3", { normalized: true });
    const t = at(view(quantUvs(m.uvs), 34962, 4), 5123,
      m.uvs.length / 2, "VEC2", { normalized: true });
    const x = at(view(bytes(m.indices), 34963), 5123, m.indices.length,
      "SCALAR");
    return { attributes: { POSITION: p, NORMAL: n, TEXCOORD_0: t },
      indices: x, material: i };
  });
  const bin = pad4(Uint8Array.from(chunks.flatMap((c) => [...c])), 0);
  const json = {
    asset: { version: "2.0", generator: "proof-cafe bag model" },
    extensionsUsed: ["KHR_mesh_quantization"],
    extensionsRequired: ["KHR_mesh_quantization"],
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: "bag" }],
    meshes: [{ name: "bag", primitives: prims }],
    materials: mats.map((m) => ({ name: m.name, doubleSided: false,
      pbrMetallicRoughness: { baseColorFactor: [...m.colour, 1],
        metallicFactor: m.metallic, roughnessFactor: m.roughness } })),
    buffers: [{ byteLength: bin.length }],
    bufferViews: views, accessors,
  };
  return pack(pad4(new TextEncoder().encode(JSON.stringify(json)), 0x20),
    bin);
}

function pack(json: Uint8Array, bin: Uint8Array): Uint8Array {
  const total = 12 + 8 + json.length + 8 + bin.length;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, json.length, true);
  dv.setUint32(16, 0x4e4f534a, true);
  out.set(json, 20);
  const o = 20 + json.length;
  dv.setUint32(o, bin.length, true);
  dv.setUint32(o + 4, 0x004e4942, true);
  out.set(bin, o + 8);
  return out;
}
