// Builds small GLB files for tests: one box in a node, an optional clip
// that turns the node, and options to pad the file or the triangles.
type Opt = { clip?: string; ext?: string[]; pad?: number; triangles?: number;
  box?: [number, number, number]; at?: [number, number, number] };

const pad4 = (b: Buffer, fill: number) =>
  Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4, fill)]);

export function makeGlb(o: Opt = {}): Buffer {
  const [w, h, d] = (o.box ?? [0.2, 0.4, 0.1]).map((v) => v / 2) as number[];
  const pos: number[] = [], nrm: number[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    pos.push(x * w!, y * h!, z * d!);
    const l = Math.hypot(x, y, z);
    nrm.push(x / l, y / l, z / l);
  }
  const quad = [0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1,
    2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3];
  const idx = o.triangles
    ? Array.from({ length: o.triangles * 3 }, (_, i) => quad[i % 36]!)
    : quad;
  const parts: Buffer[] = [];
  const view = (b: Buffer) => {
    parts.push(pad4(b, 0));
    return { buffer: 0, byteOffset: parts.slice(0, -1)
      .reduce((n, p) => n + p.length, 0), byteLength: b.length };
  };
  const f32 = (a: number[]) => Buffer.from(new Float32Array(a).buffer);
  const views = [view(f32(pos)), view(f32(nrm)),
    view(Buffer.from(new Uint16Array(idx).buffer))];
  const accessors: object[] = [
    { bufferView: 0, componentType: 5126, count: 8, type: "VEC3",
      min: [-w!, -h!, -d!], max: [w!, h!, d!] },
    { bufferView: 1, componentType: 5126, count: 8, type: "VEC3" },
    { bufferView: 2, componentType: 5123, count: idx.length,
      type: "SCALAR" }];
  const node: Record<string, unknown> = { mesh: 0,
    translation: o.at ?? [0.5, 0.1, 0] };
  const json: Record<string, unknown> = { asset: { version: "2.0" },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [node],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 },
      indices: 2 }] }] };
  if (o.ext) json.extensionsUsed = o.ext;
  if (o.clip) {
    views.push(view(f32([0, 1, 2])), view(f32([0, 0, 0, 1,
      0, 0.7071068, 0, 0.7071068, 0, 1, 0, 0])));
    accessors.push({ bufferView: 3, componentType: 5126, count: 3,
      type: "SCALAR", min: [0], max: [2] }, { bufferView: 4,
      componentType: 5126, count: 3, type: "VEC4" });
    json.animations = [{ name: o.clip, samplers: [{ input: 3, output: 4,
      interpolation: "LINEAR" }], channels: [{ sampler: 0,
      target: { node: 0, path: "rotation" } }] }];
  }
  if (o.pad) parts.push(Buffer.alloc(o.pad));
  const bin = Buffer.concat(parts);
  json.accessors = accessors;
  json.bufferViews = views;
  json.buffers = [{ byteLength: bin.length }];
  const j = pad4(Buffer.from(JSON.stringify(json)), 0x20), b = pad4(bin, 0);
  const head = Buffer.alloc(12), ch = (n: number, t: number) => {
    const h2 = Buffer.alloc(8);
    h2.writeUInt32LE(n, 0);
    h2.writeUInt32LE(t, 4);
    return h2;
  };
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + j.length + 8 + b.length, 8);
  return Buffer.concat([head, ch(j.length, 0x4e4f534a), j,
    ch(b.length, 0x004e4942), b]);
}
