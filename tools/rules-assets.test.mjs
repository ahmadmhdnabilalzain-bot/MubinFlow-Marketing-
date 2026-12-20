// LEDGER 4sh 64, 66, 71, 76: each picture-file gate fails on a planted
// fault in a temporary folder and passes the clean one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ASSET_GATES, imageSize } from './lib/rules-assets.mjs';

function png(w, h, pad = 0) {
  const b = Buffer.alloc(33 + pad);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b);
  b.writeUInt32BE(13, 8);
  b.write('IHDR', 12, 'latin1');
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
}

function site(files, html) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
  fs.writeFileSync(path.join(d, 'index.html'), html);
  for (const [n, buf] of Object.entries(files)) {
    fs.writeFileSync(path.join(d, n), buf);
  }
  return d;
}
const run = (id, d) => ASSET_GATES.find((g) => g.id === id).run(d);
const img = (src, w, h) => `<img src="${src}" alt="" width="${w}" `
  + `height="${h}">`;

test('imageSize reads a PNG header', () => {
  assert.deepEqual(imageSize(png(1600, 900)), { w: 1600, h: 900 });
});

test('broken-image fails on a missing file, passes on a present one', () => {
  assert.equal(run('broken-image', site({}, img('a.png', 10, 10))).length, 1);
  const ok = site({ 'a.png': png(20, 20) }, img('a.png', 10, 10));
  assert.deepEqual(run('broken-image', ok), []);
});

test('asset-weight fails on a PNG over 1 MB', () => {
  const big = site({ 'a.png': png(2000, 1000, 1_100_000) },
    img('a.png', 1000, 500));
  assert.equal(run('asset-weight', big).length, 1);
  const small = site({ 'a.png': png(2000, 1000, 1000) },
    img('a.png', 1000, 500));
  assert.deepEqual(run('asset-weight', small), []);
});

test('asset-dims fails on a low-DPI file and on a stretched one', () => {
  const low = site({ 'a.png': png(800, 400) }, img('a.png', 800, 400));
  assert.equal(run('asset-dims', low).length, 1);
  const stretched = site({ 'a.png': png(2000, 1000) },
    img('a.png', 1000, 700));
  assert.ok(run('asset-dims', stretched).some((f) => /ratio/.test(f.why)));
  const good = site({ 'a.png': png(2000, 1000) }, img('a.png', 1000, 500));
  assert.deepEqual(run('asset-dims', good), []);
});

test('broken-image: a root-absolute path is served from public/', () => {
  const d = site({}, img('/media/a.png', 10, 10));
  fs.mkdirSync(path.join(d, 'public/media'), { recursive: true });
  fs.writeFileSync(path.join(d, 'public/media/a.png'), png(20, 20));
  assert.deepEqual(run('broken-image', d), []);
});

test('broken-image: a root-absolute path found nowhere still fails', () => {
  const d = site({}, img('/media/a.png', 10, 10));
  fs.mkdirSync(path.join(d, 'public'), { recursive: true });
  assert.equal(run('broken-image', d).length, 1);
});
