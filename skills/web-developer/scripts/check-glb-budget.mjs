#!/usr/bin/env node
// Checks a .glb against the 3D asset budget before it reaches a page.
// No dependencies: it reads the GLB header, the JSON chunk and the
// first bytes of each embedded image. Usage:
//   node check-glb-budget.mjs model.glb [--json] [--budget scene.json]
// BUDGET holds starting figures for one mid-phone hero object, not a
// ceiling: pass the concept's written scene budget with --budget.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const BUDGET = { fileBytes: 1.5 * 1024 * 1024,
  textureBytes: 4 * 1024 * 1024, triangles: 100000, drawCalls: 30,
  gpuBytes: 150 * 1024 * 1024, maxSide: 2048 };
const MAGIC = 0x46546c67;

export function sceneBudget(written) {
  for (const [key, value] of Object.entries(written)) {
    if (!(key in BUDGET)) throw new Error(`unknown budget key: ${key}`);
    if (typeof value !== 'number') throw new Error(`${key} must be a number`);
  }
  return { ...BUDGET, ...written };
}

export function parseGlb(buf) {
  if (buf.length < 20 || buf.readUInt32LE(0) !== MAGIC) {
    throw new Error('not a GLB file (bad magic)');
  }
  if (buf.readUInt32LE(4) !== 2) throw new Error('GLB version is not 2');
  const jsonLen = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== 0x4e4f534a || 20 + jsonLen > buf.length) {
    throw new Error('missing or truncated JSON chunk');
  }
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));
  const at = 20 + jsonLen;
  const bin = at + 8 <= buf.length && buf.readUInt32LE(at + 4) === 0x004e4942
    ? buf.subarray(at + 8, at + 8 + buf.readUInt32LE(at)) : Buffer.alloc(0);
  return { json, bin };
}

function jpegSize(b) {
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) {
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}

function webpSize(b) {
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') {
    return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  }
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff,
    b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') {
    const v = b.readUInt32LE(21);
    return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)];
  }
  return null;
}

export function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), kind: 'png' };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    const s = jpegSize(b); return s && { w: s[0], h: s[1], kind: 'jpeg' };
  }
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.length > 30) {
    const s = webpSize(b); return s && { w: s[0], h: s[1], kind: 'webp' };
  }
  if (b[0] === 0xab && b.toString('ascii', 1, 5) === 'KTX ') {
    return { w: b.readUInt32LE(20), h: b.readUInt32LE(24), kind: 'ktx2' };
  }
  return null;
}

function trianglesOf(json, prim) {
  const acc = json.accessors || [];
  const n = prim.indices !== undefined ? acc[prim.indices]?.count
    : acc[prim.attributes?.POSITION]?.count;
  const mode = prim.mode ?? 4;
  return mode === 4 ? Math.floor((n || 0) / 3) : 0;
}

function geometry(json) {
  let triangles = 0, drawCalls = 0;
  for (const node of json.nodes || []) {
    if (node.mesh === undefined) continue;
    const inst = node.extensions?.EXT_mesh_gpu_instancing?.attributes;
    const copies = inst ? json.accessors[Object.values(inst)[0]].count : 1;
    for (const p of json.meshes[node.mesh].primitives) {
      triangles += trianglesOf(json, p) * copies; drawCalls += 1;
    }
  }
  return { triangles, drawCalls };
}

function textures(json, bin) {
  const out = [];
  (json.images || []).forEach((img, i) => {
    const view = json.bufferViews?.[img.bufferView];
    if (!view) { out.push({ i, external: true, bytes: 0 }); return; }
    const off = view.byteOffset || 0;
    const bytes = bin.subarray(off, off + view.byteLength);
    const size = imageSize(bytes);
    // 4 bytes a pixel decoded, 1 byte transcoded from KTX2, plus mips.
    const bpp = size?.kind === 'ktx2' ? 1 : 4;
    const gpu = size ? Math.round(size.w * size.h * bpp * 4 / 3) : 0;
    out.push({ i, bytes: view.byteLength, gpu, ...size });
  });
  return out;
}

function findings(json, st, budget) {
  const f = [];
  const over = (v, max, msg) => {
    if (v > max) f.push(`${msg}: ${v} > ${max}`);
  };
  over(st.fileBytes, budget.fileBytes, 'file bytes');
  over(st.textureBytes, budget.textureBytes, 'texture bytes on the wire');
  over(st.triangles, budget.triangles, 'triangles');
  over(st.drawCalls, budget.drawCalls, 'draw calls');
  over(st.gpuBytes, budget.gpuBytes, 'estimated GPU bytes');
  for (const t of st.textures) {
    if (Math.max(t.w || 0, t.h || 0) > budget.maxSide) {
      f.push(`image ${t.i} is ${t.w}x${t.h}: over ${budget.maxSide}`);
    }
  }
  if (json.cameras?.length) f.push('file embeds a camera: remove it');
  if (json.extensions?.KHR_lights_punctual) f.push('file embeds lights');
  return f;
}

// Worth a look, not a failure: a metal material and a forgotten one
// look the same in the file, because the default is written as nothing.
function notes(json) {
  const n = [];
  for (const m of json.materials || []) {
    const pbr = m.pbrMetallicRoughness || {};
    if (pbr.metallicFactor === undefined && !pbr.metallicRoughnessTexture) {
      n.push(`material "${m.name}": metallicFactor is the glTF default `
        + '1; right for metal, black without an environment if forgotten');
    }
  }
  return n;
}

export function checkGlb(buf, budget = BUDGET) {
  const { json, bin } = parseGlb(buf);
  const tex = textures(json, bin);
  const sum = (k) => tex.reduce((a, t) => a + (t[k] || 0), 0);
  const stats = { fileBytes: buf.length, ...geometry(json), textures: tex,
    textureBytes: sum('bytes'), gpuBytes: sum('gpu'),
    extensions: json.extensionsUsed || [] };
  const list = findings(json, stats, budget);
  return { pass: list.length === 0, findings: list, notes: notes(json),
    stats };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, ...flags] = process.argv.slice(2);
  const at = flags.indexOf('--budget');
  if (!file || (at >= 0 && !flags[at + 1])) {
    console.error('usage: check-glb-budget.mjs model.glb [--json] '
      + '[--budget scene.json]');
    process.exit(2);
  }
  const written = at < 0 ? {}
    : JSON.parse(fs.readFileSync(flags[at + 1], 'utf8'));
  const r = checkGlb(fs.readFileSync(file), sceneBudget(written));
  if (flags.includes('--json')) console.log(JSON.stringify(r, null, 2));
  else {
    const s = r.stats;
    console.log(`${r.pass ? 'PASS' : 'FAIL'} ${file}: ${s.fileBytes} B, `
      + `${s.triangles} tris, ${s.drawCalls} calls, `
      + `${s.textures.length} images, GPU about ${s.gpuBytes} B`);
    for (const x of r.findings) console.log(`  - ${x}`);
    for (const x of r.notes) console.log(`  note: ${x}`);
  }
  process.exit(r.pass ? 0 : 1);
}
