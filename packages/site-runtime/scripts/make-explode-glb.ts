// Writes a made multi-part test GLB: a small incense burner (mabkhara)
// as a stack of named parts, plus one node that is not a part. The part
// nodes are named `part_*` and carry a label in English and Arabic in
// their extras; the lid carries its own explode axis. Pure bytes, no
// outside model. Used by the explode tests and the live proof.
const FACES: number[][] = [
  [0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
];
const f32 = (a: number[]) => Buffer.from(new Float32Array(a).buffer);

function box(): { pos: number[]; nor: number[]; idx: number[] } {
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  FACES.forEach((n, f) => {
    const u = n[0] !== 0 ? [0, 1, 0] : [1, 0, 0];
    const v = [n[1]! * u[2]! - n[2]! * u[1]!, n[2]! * u[0]! - n[0]! * u[2]!,
      n[0]! * u[1]! - n[1]! * u[0]!];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      pos.push(...[0, 1, 2].map((i) => (n[i]! + a * u[i]! + b * v[i]!) * 0.5));
      nor.push(...n);
    }
    const o = f * 4;
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  return { pos, nor, idx };
}

export interface PartSpec {
  name: string; at: [number, number, number];
  size: [number, number, number]; colour: [number, number, number];
  label?: string; labelAr?: string; axis?: [number, number, number];
}

export const BURNER: PartSpec[] = [
  { name: "part_base", at: [0, -0.9, 0], size: [1.6, 0.3, 1.6],
    colour: [0.16, 0.2, 0.28], label: "Base", labelAr: "القاعدة" },
  { name: "part_bowl", at: [0, -0.4, 0], size: [1.1, 0.7, 1.1],
    colour: [0.85, 0.62, 0.2], label: "Bowl", labelAr: "الوعاء" },
  { name: "part_grate", at: [0, 0.1, 0], size: [0.9, 0.12, 0.9],
    colour: [0.55, 0.55, 0.6], label: "Grate", labelAr: "الشبك" },
  { name: "part_lid", at: [0, 0.6, 0], size: [1.0, 0.6, 1.0],
    colour: [0.8, 0.3, 0.25], label: "Lid", labelAr: "الغطاء",
    axis: [0, 1, 0] },
];

export interface ExplodeGlbOptions {
  parts?: PartSpec[]; withParts?: boolean;
}

// With `withParts: false` the same shapes carry plain names, so the
// model has nothing the view can open.
export function makeExplodeGlb(o: ExplodeGlbOptions = {}): Buffer {
  const specs = o.parts ?? BURNER, b = box();
  const named = o.withParts !== false;
  const bin = [f32(b.pos), f32(b.nor),
    Buffer.from(new Uint16Array(b.idx).buffer)];
  const views: object[] = [];
  let at = 0;
  bin.forEach((p, i) => {
    views.push({ buffer: 0, byteOffset: at, byteLength: p.length,
      target: i < 2 ? 34962 : 34963 });
    at += p.length;
  });
  const frame: PartSpec = { name: "frame", at: [0, -1.1, 0],
    size: [1.9, 0.08, 1.9], colour: [0.3, 0.3, 0.35] };
  const all = [...specs.map((s) => named ? s : { ...s,
    name: s.name.replace("part_", "body_") }), frame];
  const json = {
    asset: { version: "2.0", generator: "site-runtime explode test" },
    scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ name: "Product", children: all.map((_, i) => i + 1) },
      ...all.map((s, i) => ({ name: s.name, mesh: i, translation: s.at,
        scale: s.size, extras: s.label ? { label: s.label,
          labelAr: s.labelAr, ...(s.axis ? { explodeAxis: s.axis } : {}) } :
          undefined }))],
    meshes: all.map((_, i) => ({ name: `m${i}`, primitives: [{
      attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: i }] })),
    materials: all.map((s) => ({ pbrMetallicRoughness: {
      baseColorFactor: [...s.colour, 1], metallicFactor: 0.4,
      roughnessFactor: 0.5 } })),
    buffers: [{ byteLength: at }], bufferViews: views,
    accessors: [
      { bufferView: 0, componentType: 5126, count: 24, type: "VEC3",
        min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5] },
      { bufferView: 1, componentType: 5126, count: 24, type: "VEC3" },
      { bufferView: 2, componentType: 5123, count: 36, type: "SCALAR" }],
  };
  return pack(JSON.stringify(json), Buffer.concat(bin));
}

const pad4 = (b: Buffer, fill: number): Buffer => {
  const n = (4 - (b.length % 4)) % 4;
  return n ? Buffer.concat([b, Buffer.alloc(n, fill)]) : b;
};

function pack(json: string, bin: Buffer): Buffer {
  const j = pad4(Buffer.from(json), 0x20), b = pad4(bin, 0);
  const head = Buffer.alloc(12);
  head.write("glTF", 0, "ascii");
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + j.length + 8 + b.length, 8);
  const ch = (len: number, type: string) => {
    const h = Buffer.alloc(8);
    h.writeUInt32LE(len, 0);
    h.write(type, 4, "ascii");
    return h;
  };
  return Buffer.concat([head, ch(j.length, "JSON"), j,
    ch(b.length, "BIN\0"), b]);
}
