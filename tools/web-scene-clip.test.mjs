// A scene clip of shader looks, drawn by code, is refused and leaves
// nothing behind.
import test from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wsc-'));
const page = (props) => `<!doctype html><html lang="en" dir="ltr"><head>`
  + '<title>T</title></head><body><h1>Hi</h1><div data-mf-block='
  + `"scene-sequence" data-mf-props='${JSON.stringify(props)}'><p>Our `
  + 'spice souk, Deira.</p></div></body></html>';

test('a clip of shader looks, drawn by code, is refused, and nothing is '
  + 'written', async () => {
  const o = { dir: tmp(), files: [] };
  const r = await assemble(page({ looks: ['jade-flute-glass-001',
    'ember-rays-011'], width: 320 }), o);
  assert.equal(r.ok, false);
  assert.match(r.faults.join(), /scene-sequence: refused, it films/);
  assert.equal(fs.existsSync(path.join(o.dir, 'handoff')), false);
});
