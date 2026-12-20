// The clip check (LEDGER 4kg): a planted clipping fails at 360, 390 and
// 1440 px, left to right and right to left; a clean page and a page
// that slides its headline in (and rests inside the window) pass.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { clipFaults, DIRS, WIDTHS } from './lib/page-clip.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clip-'));
const page = (css, body = '<h1>Business systems, made clear.</h1>') => {
  const f = path.join(dir, `${Math.random().toString(36).slice(2)}.html`);
  fs.writeFileSync(f, `<!doctype html><html lang="en" dir="ltr"><head>`
    + `<title>t</title><style>body{margin:0;font:24px sans-serif}${css}`
    + `</style></head><body>${body}<p>Start</p></body></html>`);
  return f;
};

test('a clean page has no fault at any width, either direction',
  async () => {
    assert.deepEqual(await clipFaults(page('h1{padding:0 16px}')), []);
  });

test('a headline pushed off the left edge fails at every width, '
  + 'left to right', async () => {
  const f = await clipFaults(page('h1{margin-left:-200px;width:700px}'),
    { dirs: ['ltr'] });
  for (const w of WIDTHS) {
    assert.ok(f.some((x) => x.startsWith(`${w} px ltr: text "Business`)),
      `${w}: ${f.join(' | ')}`);
  }
});

test('a headline pushed off the right edge fails at every width, '
  + 'right to left', async () => {
  const f = await clipFaults(page('h1{margin-right:-300px;width:700px}'),
    { dirs: ['rtl'] });
  for (const w of WIDTHS) {
    assert.ok(f.some((x) => x.startsWith(`${w} px rtl: text "Business`)),
      `${w}: ${f.join(' | ')}`);
  }
});

test('a headline that slides in and rests inside the window passes',
  async () => {
    const css = '@keyframes s{from{transform:translateX(-14vw)}'
      + 'to{transform:none}}h1{animation:s .95s both}';
    assert.deepEqual(await clipFaults(page(css)), []);
  });

test('a headline that rests outside the window after its slide fails',
  async () => {
    const css = '@keyframes s{from{transform:translateX(-14vw)}'
      + 'to{transform:translateX(-60vw)}}h1{animation:s .9s both}';
    const f = await clipFaults(page(css), { dirs: ['ltr'] });
    assert.ok(f.length >= WIDTHS.length, f.join(' | '));
  });

test('a page that scrolls sideways fails', async () => {
  const f = await clipFaults(page('div{width:2000px;height:5px}',
    '<h1>Hello</h1><div></div>'), { dirs: ['ltr'] });
  assert.ok(f.some((x) => /scrolls sideways/.test(x)));
  assert.equal(DIRS.length, 2);
});
