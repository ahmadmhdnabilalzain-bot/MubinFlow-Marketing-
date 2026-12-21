// The client's files for the tests and the live proof of the file door
// (social-motion-files): a GLB cube written by hand (so the model is
// ours, with no licence to carry), a Lottie written by lottie-kit, the
// Rive file the repository already holds, and a clip made by ffmpeg
// from its own test pattern. Nothing here calls a model.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;
const repo = new URL('../../', import.meta.url).pathname;

const CUBE = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
const FACES = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5],
  [0, 5, 4], [2, 3, 7], [2, 7, 6], [1, 2, 6], [1, 6, 5], [3, 0, 4],
  [3, 4, 7]];
const pad = (b, byte) => Buffer.concat([b, Buffer.alloc((4 - b.length % 4)
  % 4, byte)]);

/** A binary glTF: the cube's eight corners, its twelve faces repeated
 * `copies` times (so a heavy model can be made without a big file). */
export function cubeGlb(copies = 1) {
  const pos = Buffer.alloc(CUBE.length * 12);
  CUBE.forEach((v, i) => v.forEach((x, k) => pos.writeFloatLE(x,
    i * 12 + k * 4)));
  const idx = Buffer.alloc(FACES.length * 3 * 4 * copies);
  for (let c = 0; c < copies; c++) FACES.flat().forEach((v, i) => idx
    .writeUInt32LE(v, (c * 36 + i) * 4));
  const bin = Buffer.concat([pos, idx]);
  const json = { asset: { version: '2.0' }, scene: 0,
    scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1,
      material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.8, 0.5,
      0.2, 1], metallicFactor: 0.2, roughnessFactor: 0.5 } }],
    buffers: [{ byteLength: bin.length }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: pos.length },
      { buffer: 0, byteOffset: pos.length, byteLength: idx.length }],
    accessors: [{ bufferView: 0, componentType: 5126, count: 8,
      type: 'VEC3', min: [-1, -1, -1], max: [1, 1, 1] },
    { bufferView: 1, componentType: 5125, count: 36 * copies,
      type: 'SCALAR' }] };
  const j = pad(Buffer.from(JSON.stringify(json)), 0x20);
  const b = pad(bin, 0);
  const head = Buffer.alloc(12);
  head.write('glTF', 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + j.length + 8 + b.length, 8);
  const chunk = (len, kind) => { const h = Buffer.alloc(8);
    h.writeUInt32LE(len, 0); h.write(kind, 4); return h; };
  return Buffer.concat([head, chunk(j.length, 'JSON'), j,
    chunk(b.length, 'BIN\0'), b]);
}

/** A light Lottie (the success tick) as the bytes of its file. */
export async function tickLottie() {
  const lk = await import(pkg('lottie-kit/src/index.ts'));
  return Buffer.from(JSON.stringify(lk.successTick()));
}

/** The Rive file the repository holds (a sample character). */
export const birbRive = () => fs.readFileSync(path.join(repo,
  'lab/cap-map/video-b/cm-vb-rive-play/source/birb.riv'));

/** A clip of `seconds`, 9:16, from ffmpeg's own test pattern. */
export function testClip(seconds = 5) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mf-clip-'));
  const out = path.join(dir, 'c.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    `testsrc2=size=360x640:rate=24:duration=${seconds}`, '-pix_fmt',
    'yuv420p', '-c:v', 'libx264', out], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
  const bytes = fs.readFileSync(out);
  fs.rmSync(dir, { recursive: true, force: true });
  return bytes;
}
