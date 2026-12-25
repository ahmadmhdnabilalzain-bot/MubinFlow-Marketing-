// The mockup-still block prints the order's picture on a thing built
// from shapes, so the assembler refuses it and bakes nothing.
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
const REFUSED = /mockup-still: refused.*objects are never drawn in code/;

// every recipe builds its object from shapes, so no order gets one
test('every ask is refused in words and nothing is baked',
  { skip }, async () => {
    for (const props of [base, { ...base, recipe: 'teapot' },
      { ...base, pose: 'front' }, { ...base, design: '' }]) {
      const o = order();
      const r = await assemble(page(props), o);
      assert.equal(r.ok, false, JSON.stringify(props));
      assert.match(String(r.faults), REFUSED);
      assert.ok(!fs.existsSync(path.join(o.dir, 'baked')));
    }
  });
