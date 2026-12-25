// parity-shader-pointer (T02): a shader block takes `pointer` (off,
// follow, hold). The blocks draw their picture from code alone, so no
// order can place one, whatever the pointer asks (5bc).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assemble } from './lib/web-assemble.mjs';
import { catalogue } from './lib/web-mounts.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wsp-'));
const block = (id, props) => `<div data-mf-block="${id}" `
  + `data-mf-props='${JSON.stringify(props)}' `
  + 'style="width:400px;height:240px"><p>Hero words</p></div>';
const page = (m) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<meta charset="utf-8"><title>T</title></head>'
  + `<body style="margin:0"><h1>Hi</h1>${m}</body></html>`;
const build = (props, id = 'shader-aurora') => assemble(page(
  block(id, { shader: 'curtain-aurora', ...props })),
{ dir: tmp(), files: [] });

test('every shader-library block offers the pointer choice', () => {
  const shaders = [...catalogue().values()].filter((b) =>
    b.id.startsWith('shader-') && b.id !== 'shader-extra'
    && b.id !== 'shader-author-loop');
  assert.ok(shaders.length >= 10);
  for (const b of shaders) {
    const p = b.props.properties.pointer;
    assert.deepEqual(p?.enum, ['off', 'follow', 'hold'], b.id);
    assert.equal(p.default, 'off', b.id);
  }
});

test('a shader drawn by code is refused whatever the pointer asks',
  async () => {
    for (const pointer of ['off', 'follow', 'hold', 'drag']) {
      const r = await build({ pointer });
      assert.equal(r.ok, false, pointer);
      assert.match(r.faults.join(' | '),
        /shader-aurora: refused, its shader draws an aurora/);
    }
  });
