import test from 'node:test';
import assert from 'node:assert/strict';
import { checkGlb, imageSize, parseGlb, sceneBudget, BUDGET }
  from './check-glb-budget.mjs';

// Builds a GLB in memory from a JSON object and an optional binary.
function glb(json, bin = Buffer.alloc(0)) {
  const pad = (b, fill) => Buffer.concat([b,
    Buffer.alloc((4 - (b.length % 4)) % 4, fill)]);
  const j = pad(Buffer.from(JSON.stringify(json)), 0x20);
  const b = pad(bin, 0);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4);
  const jh = Buffer.alloc(8);
  jh.writeUInt32LE(j.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
  const parts = [head, jh, j];
  if (b.length) {
    const bh = Buffer.alloc(8);
    bh.writeUInt32LE(b.length, 0); bh.writeUInt32LE(0x004e4942, 4);
    parts.push(bh, b);
  }
  const all = Buffer.concat(parts);
  all.writeUInt32LE(all.length, 8);
  return all;
}

const triangle = (extra = {}) => ({
  asset: { version: '2.0' },
  accessors: [{ count: 3, type: 'VEC3' }, { count: 3, type: 'SCALAR' }],
  meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
  nodes: [{ mesh: 0, name: 'plate' }],
  materials: [{ name: 'ceramic', pbrMetallicRoughness: {
    metallicFactor: 0 } }],
  ...extra });

const png = (w, h) => {
  const b = Buffer.alloc(33);
  b.writeUInt32BE(0x89504e47, 0); b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
};

test('a small clean model passes with its triangles and calls counted', () => {
  const r = checkGlb(glb(triangle()));
  assert.equal(r.pass, true);
  assert.equal(r.stats.triangles, 1);
  assert.equal(r.stats.drawCalls, 1);
  assert.deepEqual(r.findings, []);
});

test('edge: instancing, an embedded camera and a 4096 image', () => {
  const json = triangle({
    cameras: [{ type: 'perspective' }],
    accessors: [{ count: 3 }, { count: 3 }, { count: 60000 }],
    nodes: [{ mesh: 0, extensions: { EXT_mesh_gpu_instancing: {
      attributes: { TRANSLATION: 2 } } } }],
    images: [{ bufferView: 0, mimeType: 'image/png' }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 33 }] });
  const r = checkGlb(glb(json, png(4096, 4096)));
  assert.equal(r.pass, false);
  assert.equal(r.stats.triangles, 60000);
  const text = r.findings.join('\n');
  assert.match(text, /embeds a camera/);
  assert.match(text, /4096x4096: over 2048/);
});

test('edge: a forgotten metallicFactor is a note, not a failure', () => {
  const json = triangle({ materials: [{ name: 'paint',
    pbrMetallicRoughness: {} }] });
  const r = checkGlb(glb(json));
  assert.equal(r.pass, true);
  assert.match(r.notes[0], /paint.*default 1/);
});

test('edge: bad magic and a truncated JSON chunk throw', () => {
  assert.throws(() => parseGlb(Buffer.alloc(40)), /bad magic/);
  const good = glb(triangle());
  assert.throws(() => parseGlb(good.subarray(0, 30)),
    /missing or truncated/);
});

test('image sizes are read from PNG and KTX2 headers', () => {
  assert.deepEqual(imageSize(png(512, 256)),
    { w: 512, h: 256, kind: 'png' });
  const k = Buffer.alloc(40);
  k[0] = 0xab; k.write('KTX ', 1, 'ascii');
  k.writeUInt32LE(1024, 20); k.writeUInt32LE(2048, 24);
  assert.deepEqual(imageSize(k), { w: 1024, h: 2048, kind: 'ktx2' });
  assert.equal(imageSize(Buffer.from('plain text file')), null);
  assert.equal(BUDGET.maxSide, 2048);
});

test('a written scene budget replaces the starting figures', () => {
  const budget = sceneBudget({ triangles: 0 });
  assert.equal(budget.drawCalls, BUDGET.drawCalls);
  const r = checkGlb(glb(triangle()), budget);
  assert.deepEqual(r.findings, ['triangles: 1 > 0']);
});

test('edge: an unknown or non-numeric budget key is refused', () => {
  assert.throws(() => sceneBudget({ triangle: 5 }), /unknown budget key/);
  assert.throws(() => sceneBudget({ triangles: '5' }), /must be a number/);
});
