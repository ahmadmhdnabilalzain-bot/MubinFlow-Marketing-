// The env-scene library (gap-lib-3d): every world is a scene drawn in code,
// so the page door refuses each (5bc). The library stays in the catalogue
// and its code still fits its budget.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';

const FAMILIES = ['sky', 'coast', 'dunes', 'terrain', 'interior',
  'abstract', 'skyline', 'studio', 'arcade', 'oasis', 'creek', 'fort',
  'gallery'];
const RIGS = ['daylight', 'golden', 'overcast', 'softbox', 'moonlit',
  'lamplit'];
const FINISHES = ['matte', 'satin', 'gloss', 'chrome', 'frosted',
  'brushed'];
const FILES = ['media/shop.png'];
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'esl-'));
const page = (props) => '<!doctype html>\n<html lang="en" dir="ltr"><head>'
  + '<title>T</title></head><body><h1>Hi</h1><div data-mf-block='
  + `"env-scene" data-mf-props='${JSON.stringify(props)}'>`
  + '<img src="media/shop.png" alt="The shop front"><p>Words.</p></div>'
  + '</body></html>';
const run = (props) => assemble(page(props), { dir: tmp(), files: FILES });
const prop = (id) => JSON.parse(fs.readFileSync('org/web-blocks.json',
  'utf8')).blocks.find((b) => b.id === 'env-scene').props.properties[id];

test('no world of the library is placed by a page (5bc)', async () => {
  for (const family of FAMILIES) {
    const r = await run({ family });
    assert.equal(r.ok, false, family);
    assert.match(r.faults.join(), /objects are never drawn in code/);
  }
});

test('the catalogue still holds the block, its rigs and finishes', () => {
  assert.deepEqual(prop('rig').enum, RIGS);
  assert.deepEqual(prop('finish').enum, FINISHES);
});

test('the renderer fits the gzip budget the block declares', async () => {
  const { build } = createRequire(path.resolve(
    'packages/env-scenes/package.json'))('esbuild');
  const out = await build({ entryPoints: ['packages/env-scenes/src/render.ts'],
    bundle: true, minify: true, write: false, format: 'esm',
    external: ['three'], platform: 'browser' });
  const gz = zlib.gzipSync(out.outputFiles[0].contents).length;
  const declared = JSON.parse(fs.readFileSync('org/web-blocks.json', 'utf8'))
    .blocks.find((b) => b.id === 'env-scene').budget.gzipBytes;
  assert.ok(gz <= declared, `${gz} gzip bytes, declared ${declared}`);
});
