import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import './lib/ts-load.mjs';
import { pdfOf } from './lib/film-board-page.mjs';
import { fileAccepted, filed, jpegUnder, orderPictures, restoreAccepted } from
  './lib/picture-file.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const png = (r) => sharp({ create: { width: 64, height: 64, channels: 3,
  background: { r, g: 0, b: 0 } } }).png().toBuffer();
const put = (f, x) => { fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, x); };

async function order() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pic-'));
  const [good, bad, face] = await Promise.all([png(10), png(20), png(30)]);
  for (const [bytes, believed, name] of [[good, true, 'p1/shot-1.png'],
    [bad, false, 'p1/shot-2.png']]) {
    const id = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    put(path.join(home, 'work/p1/people', `${id}.json`),
      JSON.stringify({ id, verdict: { believed } }));
    put(path.join(home, 'work', name), bytes);
  }
  put(path.join(home, 'work/p1/cast/c1/face.png'), face);
  put(path.join(home, 'work/p1/cast/c1/person.json'),
    JSON.stringify({ id: 'c1', accepted: true, views: [{ id: 'face' }] }));
  return { home, kept: await orderPictures(home) };
}

test('accepted pictures are filed and come back after a lost disk',
  async () => {
    const { home, kept } = await order();
    try {
      const got = await fileAccepted(kept);
      assert.ok(got['p1/shot-1.png'].ref);
      assert.ok(got['p1/cast/c1/face.png'].ref);
      assert.equal(got['p1/shot-2.png'], undefined);
      fs.rmSync(kept.work, { recursive: true });
      await restoreAccepted(kept);
      assert.ok(fs.existsSync(path.join(kept.work, 'p1/shot-1.png')));
      assert.ok(fs.existsSync(path.join(kept.work,
        'p1/cast/c1/person.json')));
      await assert.rejects(filed({ ...kept, name: 'p1/shot-2.png' }),
        /no accepted picture/);
    } finally { fs.rmSync(home, { recursive: true, force: true }); }
  });

test('a filed picture is a JPEG under the limit', async () => {
  const out = await jpegUnder(await png(40), 2_000_000);
  assert.equal(out[0], 0xff);
  assert.ok(out.length < 2_000_000);
});

test('the page as PDF is one whole page holding the picture', async () => {
  const jpg = await jpegUnder(await png(50), 2_000_000);
  const pdf = pdfOf(jpg, 64, 64).toString('latin1');
  assert.match(pdf, /^%PDF-1\.4[^]*\/Count 1[^]*%%EOF\n$/);
  const at = Number(/startxref\n(\d+)/.exec(pdf)[1]);
  assert.equal(pdf.slice(at, at + 4), 'xref');
});
