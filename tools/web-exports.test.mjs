// The export choice of a scene clip (CAP-BAKE-EXPORTS): words read
// into a format, a width and a frame rate. A clip of shader looks,
// drawn by code, is refused, and no intake asks for one.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CLIENT_MAX_WIDTH, exportName, formatsOf,
  parseExports } from './lib/web-exports.mjs';
import { assemble } from './lib/web-assemble.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wex-'));
const page = (props) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + '<title>T</title></head><body><h1>Hi</h1><div data-mf-block='
  + `"scene-sequence" data-mf-props='${JSON.stringify(props)}'><p>Our `
  + 'spice souk, Deira.</p></div></body></html>';

test('the client\'s words read into format, width and frame rate', () => {
  assert.deepEqual(parseExports('WebM, 1920, 120 fps'), { format: 'webm',
    width: 1920, fps: 60, words: 'WebM, 1920, 120 fps',
    reason: 'a clip runs at 30 to 60 frames a second; made at 60' });
  const two = parseExports('mp4 and webm at full hd, 60 frames a second');
  assert.deepEqual([two.format, two.width, two.fps], ['both', 1920, 60]);
  assert.deepEqual(formatsOf(two), ['mp4', 'webm']);
  const bare = parseExports('a video please');
  assert.deepEqual([bare.format, bare.width, bare.fps], ['mp4', 1920, 30]);
  for (const none of ['none', 'No', ' page clip only. ', '', null]) {
    assert.equal(parseExports(none), null, String(none));
  }
});

test('the export file is named by its width and frame rate', () => {
  const e = parseExports('webm 4k 120 fps');
  assert.equal(exportName('abc', e, 'webm'), 'scene-abc-1920w-60fps.webm');
});

test('4K is not offered: any spelling is made at 1920, with the '
  + 'reason (4wf); 1920 and 1280 are unchanged', () => {
  assert.equal(CLIENT_MAX_WIDTH, 1920);
  for (const w of ['4k', 'UHD', '2160p', '3840', 'mp4 4K 60 fps']) {
    const e = parseExports(w);
    assert.equal(e.width, 1920, w);
    assert.equal(e.reason, '4K is not offered yet; made at 1920', w);
  }
  for (const [w, px] of [['1920', 1920], ['full hd', 1920],
    ['1280', 1280], ['hd', 1280]]) {
    const e = parseExports(w);
    assert.equal(e.width, px, w);
    assert.equal(e.reason, undefined, w);
  }
});

test('a clip of shader looks, drawn by code, is refused with or without '
  + 'an export choice, and nothing is written', async () => {
  for (const exports of [undefined, { format: 'both', width: 320,
    fps: 60, words: 'mp4 and webm' }]) {
    const o = { dir: tmp(), files: [], ...(exports ? { exports } : {}) };
    const r = await assemble(page({ looks: ['jade-flute-glass-001',
      'ember-rays-011'], width: 320 }), o);
    assert.equal(r.ok, false);
    assert.match(r.faults.join(), /scene-sequence: refused, it films/);
    assert.equal(fs.existsSync(path.join(o.dir, 'handoff')), false);
  }
});
