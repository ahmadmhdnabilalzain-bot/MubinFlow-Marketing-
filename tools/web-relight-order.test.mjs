// The relight through the order (unit parity-relight-order; T26, T26b,
// T28): the block offers a point, window or tri light, and the build
// bakes the depth of the order's picture into a file the page reads
// (the in-page stand-in stays the fallback). Each test fails without
// the unit's change.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';
import { DEPTH_FILE, depthPng } from './lib/web-bake-depth.mjs';

register();
const fx = await import('../packages/image-effects/src/index.ts');

const tmp = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wro-'));
  fs.mkdirSync(path.join(dir, 'media'));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'testsrc=size=160x120', '-frames:v', '1',
    path.join(dir, 'media/lamp.png')]);
  assert.equal(r.status, 0, String(r.stderr));
  return dir;
};
const page = (props, extra = '') => `<!doctype html><html lang="en" `
  + `dir="ltr"><head><title>T</title></head><body><h1>Majlis Lamps</h1>`
  + `<div data-mf-block="depth-relight"${extra} data-mf-props='${
    JSON.stringify(props)}'><img src="media/lamp.png" alt="A brass lamp">`
  + '</div></body></html>';
const files = ['media/lamp.png'];
// a fake model: depth rises left to right, so the file can be read back
const ramp = { id: 'test-ramp', standIn: false, async run(image) {
  const data = new Float32Array(image.width * image.height);
  for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width;
    x++) data[y * image.width + x] = x / (image.width - 1);
  return { width: image.width, height: image.height, data };
} };

test('the order offers a point, window or tri light and refuses others',
  async () => {
    for (const light of ['point', 'window', 'tri']) {
      const r = await assemble(page({ light, angle: 25,
        colour: '#ffd9a0' }), { dir: tmp(), files });
      assert.equal(r.ok, true, `${light}: ${JSON.stringify(r.faults)}`);
    }
    const bad = await assemble(page({ light: 'laser' }),
      { dir: tmp(), files });
    assert.equal(bad.ok, false);
    assert.match(bad.faults.join(' '), /light/);
    const col = await assemble(page({ colour: 'red' }),
      { dir: tmp(), files });
    assert.match(col.faults.join(' '), /colour/);
  });

test('the build bakes the depth of the picture beside it', async () => {
  const dir = tmp();
  const r = await assemble(page({ light: 'tri' }), { dir, files,
    depthModel: ramp });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  const m = /data-mf-depth="([^"]+)"/.exec(r.html);
  assert.ok(m, 'the mount names the depth file');
  assert.match(m[1], DEPTH_FILE);
  assert.ok(fs.existsSync(path.join(dir, m[1])), 'the file is there');
  const b = r.baked.find((x) => x.id === 'depth-relight');
  assert.equal(b.depth.model, 'test-ramp');
  assert.equal(b.depth.standIn, false);
  assert.deepEqual(r.blocks, ['depth-relight']);
});

test('the baked file holds the model\'s depth to 16 bits', async () => {
  const dir = tmp();
  const r = await assemble(page({}), { dir, files, depthModel: ramp });
  const f = path.join(dir, /data-mf-depth="([^"]+)"/.exec(r.html)[1]);
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f',
    'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 26 }).stdout;
  const w = 160 > 120 ? 160 : 120;
  const at = (x) => (raw[x * 3] * 256 + raw[x * 3 + 1]) / 65535;
  assert.ok(raw.length >= w * 3);
  assert.ok(at(0) < 0.01, `left ${at(0)}`);
  assert.ok(Math.abs(at(Math.floor(w / 2)) - 0.5) < 0.02);
  assert.ok(at(w - 1) > 0.99, `right ${at(w - 1)}`);
  // finer than 8 bits: the low byte carries the part between steps
  let low = 0;
  for (let x = 0; x < w; x++) if (raw[x * 3 + 1] !== 0) low++;
  assert.ok(low > w / 2, `low byte used on ${low} of ${w}`);
});

test('with no model the stand-in stays: no file, no mark', async () => {
  const dir = tmp();
  const r = await assemble(page({ light: 'window' }), { dir, files });
  assert.equal(r.ok, true);
  assert.doesNotMatch(r.html, /data-mf-depth/);
  assert.equal(fs.existsSync(path.join(dir, 'baked')), false);
});

test('a depth file the page itself names is dropped', async () => {
  const r = await assemble(page({}, ' data-mf-depth="baked/depth-0123456789'
    + '.png"'), { dir: tmp(), files });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.doesNotMatch(r.html, /data-mf-depth/);
});

test('a model that fails leaves the stand-in and says so', async () => {
  const dir = tmp();
  const sad = { id: 'sad', standIn: false, async run() {
    throw new Error('no answer'); } };
  const r = await assemble(page({}), { dir, files, depthModel: sad });
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  assert.doesNotMatch(r.html, /data-mf-depth/);
  const b = r.baked.find((x) => x.id === 'depth-relight');
  assert.match(b.depth.fellBack, /no answer/);
  assert.deepEqual(b.files, []);
});

test('a picture that is not a file of the order is still refused',
  async () => {
    const r = await assemble(page({}).replace('media/lamp.png',
      'media/other.png'), { dir: tmp(), files, depthModel: ramp });
    assert.equal(r.ok, false);
    assert.match(r.faults.join(' '), /not a file of this order/);
  });

test('packed depth reads back to within one 16-bit step', () => {
  const d = { width: 4, height: 1, data: Float32Array.from(
    [0, 0.25, 0.5, 1]) };
  const dir = tmp();
  const file = path.join(dir, 'd.png');
  fs.writeFileSync(file, depthPng(fx, d));
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-f',
    'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout;
  d.data.forEach((v, i) => assert.ok(Math.abs((raw[i * 3] * 256
    + raw[i * 3 + 1]) / 65535 - v) < 1 / 65535 + 1e-9, `pixel ${i}`));
});
