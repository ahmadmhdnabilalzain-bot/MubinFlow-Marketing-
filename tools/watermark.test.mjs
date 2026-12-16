// Previews carry a visible and an invisible mark (LEDGER 4kv).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  makePreview, readMark, visibleLayer, payloadBits, bitsPayload, rng,
  PREVIEW_SIDE,
} from './lib/watermark.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(root,
  'packages/asset-pipe/package.json'))('sharp');
const PIC = path.join(root, 'docs/references/owner-heroes/owner-r1.jpg');
const sha = (f) => crypto.createHash('sha256')
  .update(fs.readFileSync(f)).digest('hex');

const a = await makePreview(PIC, 'C-0042-J007');
const b = await makePreview(PIC, 'C-0042-J008');

test('a preview is 1600 px long, JPEG, and not the file', async () => {
  const m = await sharp(a.jpeg).metadata();
  assert.equal(Math.max(m.width, m.height), PREVIEW_SIDE);
  assert.equal(m.format, 'jpeg');
  assert.notDeepEqual(a.jpeg, fs.readFileSync(PIC));
});

test('the original is never touched', async () => {
  const before = sha(PIC);
  await makePreview(PIC, 'C-0042-J009');
  assert.equal(sha(PIC), before);
});

test('the reader names the job', async () => {
  assert.equal(await readMark(a.jpeg), 'C-0042-J007');
  assert.equal(await readMark(b.jpeg), 'C-0042-J008');
});

test('the mark survives a JPEG re-save', async () => {
  for (const quality of [80, 60]) {
    const again = await sharp(a.jpeg).jpeg({ quality }).toBuffer();
    assert.equal(await readMark(again), 'C-0042-J007', `q${quality}`);
  }
});

test('the mark survives a 50 per cent resize', async () => {
  const half = await sharp(a.jpeg).resize({ width: 800 })
    .jpeg({ quality: 80 }).toBuffer();
  assert.equal(await readMark(half), 'C-0042-J007');
  const png = await sharp(a.jpeg).resize({ width: 800 }).png().toBuffer();
  assert.equal(await readMark(png), 'C-0042-J007');
});

test('a picture with no mark names no job', async () => {
  assert.equal(await readMark(PIC), null);
});

test('two jobs, two different copies, each naming its own job', async () => {
  const [x, y] = await Promise.all([a, b].map((p) => sharp(p.jpeg).raw()
    .toBuffer()));
  let differ = 0;
  for (let i = 0; i < x.length; i += 4) {
    if (Math.abs(x[i] - y[i]) > 12) differ++;
  }
  assert.ok(differ / (x.length / 4) > 0.02, 'the visible marks differ');
  const la = visibleLayer(1600, 900, 'C-0042-J007').png;
  const lb = visibleLayer(1600, 900, 'C-0042-J008').png;
  assert.notDeepEqual(la, lb);
  assert.deepEqual(la, visibleLayer(1600, 900, 'C-0042-J007').png);
});

test('the visible mark covers the picture, subject included', async () => {
  const { png } = visibleLayer(1600, 900, 'C-0042-J007');
  const { data, info } = await sharp(png).raw()
    .toBuffer({ resolveWithObject: true });
  let touched = 0;
  const cells = 8 * 5;
  for (let cy = 0; cy < 5; cy++) {
    for (let cx = 0; cx < 8; cx++) {
      let any = false;
      for (let y = cy * 180; y < cy * 180 + 180 && !any; y += 3) {
        for (let x = cx * 200; x < cx * 200 + 200; x += 3) {
          if (data[(y * info.width + x) * 4 + 3] > 0) { any = true; break; }
        }
      }
      if (any) touched++;
    }
  }
  assert.equal(touched, cells, 'every part of the frame carries the mark');
});

test('the payload round-trips and a wrong check is refused', () => {
  const bits = payloadBits('C-0042-J007');
  assert.equal(bitsPayload(bits), 'C-0042-J007');
  bits[3] ^= 1;
  assert.equal(bitsPayload(bits), null);
  assert.throws(() => payloadBits(''));
  assert.throws(() => payloadBits('x'.repeat(13)));
});

test('the seeded generator repeats for one seed and differs for two', () => {
  assert.equal(rng('a')(), rng('a')());
  assert.notEqual(rng('a')(), rng('b')());
});
