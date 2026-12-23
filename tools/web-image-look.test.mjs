// image-look (T06): any of the 84 looks on a picture of the order,
// baked at build time. Each test fails when the block is not listed,
// does not refuse what it should, or does not change the picture.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { register } from 'tsx/esm/api';
import { assemble } from './lib/web-assemble.mjs';
import { NOTES } from './lib/web-notes.mjs';
import { BAKES } from './lib/web-bake-blocks.mjs';

register();
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wil-'));
const page = (m) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + `<title>T</title></head><body><h1>Hi</h1>${m}</body></html>`;
const mount = (props, inner) => `<div data-mf-block="image-look" `
  + `data-mf-props='${JSON.stringify(props)}'>${inner}</div>`;
const img = (alt = 'The roastery door') => `<img src="assets/a.png" `
  + `alt="${alt}">`;
const order = () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'assets'));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    'testsrc2=s=160x120:d=1', '-frames:v', '1',
    path.join(dir, 'assets/a.png')]);
  assert.equal(r.status, 0);
  return { dir, files: ['assets/a.png'] };
};
const pixels = (file) => spawnSync('ffmpeg', ['-v', 'error', '-i', file,
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 26 }).stdout;
const differ = (a, b) => {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
};
const bake = async (o, props, inner = img()) => {
  const r = await assemble(page(mount(props, inner)), o);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
  return { r, px: pixels(path.join(o.dir, r.baked[0].files[0])) };
};

test('the block lists exactly the 84 looks of the package', async () => {
  const fx = await import('../packages/image-effects/src/index.ts');
  const cat = JSON.parse(fs.readFileSync('org/web-blocks.json', 'utf8'));
  const d = cat.blocks.find((b) => b.id === 'image-look');
  assert.equal(d.kind, 'bake');
  assert.equal(d.props.properties.look.enum.length, 84);
  assert.deepEqual(d.props.properties.look.enum,
    Object.keys(fx.MARKETING_PRESETS));
  assert.ok('image-look' in BAKES);
  assert.match(NOTES['image-look'], /84 look slugs/);
});

test('a look outside the 84 is refused in words', async () => {
  const o = order();
  const r = await assemble(page(mount({ look: 'sepia-wash' }, img())), o);
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /look/);
  assert.match(r.faults.join(' '), /not one of the listed values/);
});

test('a strength outside 0 to 1 is refused in words', async () => {
  const r = await assemble(page(mount({ look: 'xerox', strength: 2 },
    img())), order());
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /strength/);
});

test('two looks on one picture give two different pictures', async () => {
  const o = order();
  const a = await bake(o, { look: 'halftone-generator' });
  const b = await bake(o, { look: 'crt-filter' });
  assert.notEqual(a.r.baked[0].files[0], b.r.baked[0].files[0]);
  assert.equal(a.px.length, b.px.length);
  assert.ok(differ(a.px, b.px) > a.px.length / 20,
    `only ${differ(a.px, b.px)} bytes differ`);
});

test('strength 0 keeps the picture and 1 changes it', async () => {
  const o = order();
  const orig = pixels(path.join(o.dir, 'assets/a.png'));
  const none = await bake(o, { look: 'halftone-generator', strength: 0 });
  const full = await bake(o, { look: 'halftone-generator', strength: 1 });
  const half = await bake(o, { look: 'halftone-generator', strength: 0.5 });
  assert.ok(differ(none.px, orig) < orig.length / 50,
    `strength 0 differs in ${differ(none.px, orig)} bytes`);
  assert.ok(differ(full.px, orig) > orig.length / 10);
  const d = (x) => differ(x.px, orig);
  assert.ok(d(half) > d(none) && d(half) > 0, 'half is between');
});

test('the page gets a picture with the order\'s own as fallback',
  async () => {
    const o = order();
    const { r } = await bake(o, { look: 'xerox' });
    const file = r.baked[0].files[0];
    assert.match(r.html, new RegExp(`<picture><source srcset="${file}">`
      + '<img src="assets/a.png" alt="The roastery door"'));
    assert.doesNotMatch(r.html, /data-mf-block/);
  });

test('a picture with no alt text is refused', async () => {
  const r = await assemble(page(mount({ look: 'xerox' },
    '<img src="assets/a.png">')), order());
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /image-look: .*alt/);
});

test('a picture that is not a file of the order is refused', async () => {
  const r = await assemble(page(mount({ look: 'xerox' },
    '<img src="assets/other.png" alt="x">')), order());
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /image-look: .*must be a file/);
});

test('a block with no picture under it is refused', async () => {
  const r = await assemble(page(mount({ look: 'xerox' }, '<p>x</p>')),
    order());
  assert.equal(r.ok, false);
  assert.match(r.faults.join(' '), /image-look: .*<img/);
});
