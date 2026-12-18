// glTF export: three.js GLTFExporter in Node, then our own textures
// are packed into the .glb so every material carries PBR maps.
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { makeTextures } from './textures.mjs';

globalThis.FileReader ??= class {
  readAsArrayBuffer(b) {
    b.arrayBuffer().then((r) => {
      this.result = r;
      this.onloadend?.();
    });
  }
  readAsDataURL(b) {
    b.arrayBuffer().then((r) => {
      const mime = 'application/octet-stream';
      this.result = `data:${mime};base64,${Buffer.from(r).toString('base64')}`;
      this.onloadend?.();
    });
  }
};

function unpack(buf) {
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString());
  const binStart = 20 + jsonLen + 8;
  const binLen = buf.readUInt32LE(20 + jsonLen);
  return { json, bin: buf.subarray(binStart, binStart + binLen) };
}

function pad(b, fill) {
  const n = (4 - (b.length % 4)) % 4;
  return n ? Buffer.concat([b, Buffer.alloc(n, fill)]) : b;
}

function pack(json, bin) {
  const j = pad(Buffer.from(JSON.stringify(json)), 0x20);
  const b = pad(bin, 0);
  const head = Buffer.alloc(12 + 8);
  head.write('glTF', 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + j.length + 8 + b.length, 8);
  head.writeUInt32LE(j.length, 12);
  head.write('JSON', 16);
  const bh = Buffer.alloc(8);
  bh.writeUInt32LE(b.length, 0);
  bh.write('BIN\0', 4);
  return Buffer.concat([head, j, bh, b]);
}

function addImage(json, bin, png) {
  const parts = [bin];
  let offset = pad(bin, 0).length;
  if (offset !== bin.length) parts.push(Buffer.alloc(offset - bin.length));
  json.bufferViews.push({
    buffer: 0,
    byteOffset: offset,
    byteLength: png.length,
  });
  parts.push(png);
  json.images.push({
    mimeType: 'image/png',
    bufferView: json.bufferViews.length - 1,
  });
  json.textures.push({ sampler: 0, source: json.images.length - 1 });
  return { index: json.textures.length - 1, bin: Buffer.concat(parts) };
}

/** Add procedural PBR maps to the materials named in `texMap`. */
export function addTextures(glb, texMap) {
  let { json, bin } = unpack(glb);
  json.images ??= [];
  json.textures ??= [];
  json.samplers = [
    { magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 },
  ];
  const made = {};
  for (const mat of json.materials ?? []) {
    const kind = texMap[mat.name];
    if (!kind) continue;
    if (!made[kind]) {
      const t = makeTextures(kind);
      const a = addImage(json, bin, t.mr);
      const b = addImage(json, a.bin, t.normal);
      bin = b.bin;
      made[kind] = { mr: a.index, normal: b.index };
      if (t.colour) {
        const c = addImage(json, bin, t.colour);
        bin = c.bin;
        made[kind].colour = c.index;
      }
    }
    mat.pbrMetallicRoughness.metallicRoughnessTexture = {
      index: made[kind].mr,
    };
    mat.normalTexture = { index: made[kind].normal, scale: 0.15 };
    if (made[kind].colour !== undefined) {
      mat.pbrMetallicRoughness.baseColorTexture = {
        index: made[kind].colour,
      };
    }
  }
  json.buffers[0].byteLength = pad(bin, 0).length;
  return pack(json, bin);
}

export async function exportGlb(root, texMap = {}) {
  const raw = await new GLTFExporter().parseAsync(root, { binary: true });
  const glb = addTextures(Buffer.from(raw), texMap);
  return glb;
}
