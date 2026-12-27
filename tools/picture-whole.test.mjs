// A kept PNG is whole when each chunk up to IEND is there with its own
// check sum. Bytes after IEND are the maker's own: the picture was paid
// for and is used. One cut anywhere is never used, and nothing is bought.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { pictureSteps } from './lib/social-order-picture.mjs';
import { standInPng } from './lib/social-pictures.mjs';

const PNG = standInPng();

/** A second run that finds `bytes` kept, with no note of the buy. */
async function found(bytes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-'));
  const bought = [];
  const { picture } = pictureSteps({ dir: () => dir, standIns: true,
    make: async () => { bought.push(1); return { bytes: PNG }; },
    finish: async () => ({}) });
  const run = () => picture('c', 'o', 'p1', { kind: 'post',
    picture: 'a cup' });
  await run();
  const file = path.join(dir, fs.readdirSync(dir)
    .find((f) => f.endsWith('.png')));
  fs.rmSync(`${file}.bought`, { force: true });
  fs.writeFileSync(file, bytes);
  const used = await run().then(() => true, () => false);
  return { used, bought: bought.length };
}

/** Where each chunk starts, and every cut inside the closing one. */
function cuts() {
  const at = [];
  for (let i = 8; i < PNG.length; i += 12 + PNG.readUInt32BE(i)) at.push(i);
  for (let i = PNG.length - 11; i < PNG.length; i += 1) at.push(i);
  return at;
}

test('bytes after IEND are used, and nothing is bought again', async () => {
  const got = await found(Buffer.concat([PNG, Buffer.from('made-1')]));
  assert.deepEqual(got, { used: true, bought: 1 });
});

test('a picture cut at any chunk edge or inside IEND is not used', async () => {
  const points = cuts();
  assert.ok(points.length > 8, 'every chunk edge is cut at');
  for (const n of points) {
    const got = await found(PNG.subarray(0, n));
    assert.deepEqual(got, { used: false, bought: 1 }, `cut at ${n}`);
  }
});

test('a picture with a broken chunk is not used', async () => {
  const bad = Buffer.from(PNG);
  bad[20] ^= 1;
  assert.deepEqual(await found(bad), { used: false, bought: 1 });
});
