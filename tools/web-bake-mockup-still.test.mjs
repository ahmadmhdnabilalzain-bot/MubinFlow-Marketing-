// The mockup-still block reaches a page through the assembler: the
// order's own picture, printed on one of the 46 recipes, comes out as
// a PNG and an <img> with the client's alt text. Each refusal and
// each difference below fails when the block is not wired in.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assemble } from './lib/web-assemble.mjs';

const ff = spawnSync('ffmpeg', ['-version']).status === 0;
const chrome = fs.existsSync(process.env.CHROMIUM_PATH
  ?? '/opt/pw-browsers/chromium');
const skip = !ff || !chrome;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wms-'));
const page = (props, words = 'Our spice souk, Deira.') => `<!doctype html>`
  + `<html lang="en" dir="ltr"><head><title>T</title></head><body><h1>Hi`
  + `</h1><div data-mf-block="mockup-still" data-mf-props='${JSON
    .stringify(props)}'>${words ? `<p>${words}</p>` : ''}</div></body>`
  + '</html>';
const base = { recipe: 'cube-box', design: 'assets/shop.png',
  pose: 'hero', frame: '1:1', longEdge: 320 };

function order() {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'assets'));
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    'testsrc2=size=320x240:rate=1', '-frames:v', '1',
    path.join(dir, 'assets/shop.png')]);
  assert.equal(r.status, 0, String(r.stderr));
  return { dir, files: ['assets/shop.png'] };
}
const grey = (file) => spawnSync('ffmpeg', ['-v', 'error', '-i', file,
  '-vf', 'scale=160:160', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'],
{ maxBuffer: 1 << 26 }).stdout;
const meanDiff = (a, b) => {
  let s = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    s += Math.abs(a[i] - b[i]);
  }
  return s / Math.min(a.length, b.length) / 255;
};
const png = (o, r) => path.join(o.dir, r.baked[0].files[0]);

test('a recipe outside the 46 is refused in words', { skip }, async () => {
  const r = await assemble(page({ ...base, recipe: 'teapot' }), order());
  assert.equal(r.ok, false);
  assert.match(String(r.faults), /recipe/);
});

test('a design that is not a file of the order is refused',
  { skip }, async () => {
    for (const design of ['', 'assets/other.png']) {
      const r = await assemble(page({ ...base, design }), order());
      assert.equal(r.ok, false, `design "${design}"`);
      assert.match(String(r.faults), /must be a file of this order/);
    }
  });

test('a pose the recipe does not offer is refused, naming the poses',
  { skip }, async () => {
    const r = await assemble(page({ ...base, pose: 'standing' }), order());
    assert.equal(r.ok, false);
    assert.match(String(r.faults), /cube-box has no pose "standing"/);
  });

test('no alt text is refused', { skip }, async () => {
  const r = await assemble(page(base, ''), order());
  assert.equal(r.ok, false);
  assert.match(String(r.faults), /alt text/);
});

test('two poses bake two different pictures, with the alt kept',
  { skip }, async () => {
    const o = order();
    const a = await assemble(page(base), o);
    const b = await assemble(page({ ...base, pose: 'front' }), o);
    for (const r of [a, b]) assert.equal(r.ok, true, String(r.faults));
    assert.match(a.html, /<img src="baked\/mockup-still-[0-9a-f]{10}\.png"/);
    assert.match(a.html, /alt="Our spice souk, Deira\."/);
    const sig = fs.readFileSync(png(o, a)).subarray(1, 4).toString();
    assert.equal(sig, 'PNG');
    const d = meanDiff(grey(png(o, a)), grey(png(o, b)));
    assert.ok(d > 0.005, `two poses differ by ${d}`);
  });
