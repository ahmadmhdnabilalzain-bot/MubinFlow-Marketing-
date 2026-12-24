// The env-scene library (gap-lib-3d): an order's page reaches every
// family, lighting rig and finish through the coded assembler; a wrong
// word is refused; the catalogue lists them; the code fits its budget.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { assemble } from './lib/web-assemble.mjs';

const FAMILIES = ['sky', 'coast', 'dunes', 'terrain'];
const SHUT = ['interior', 'abstract', 'skyline', 'studio', 'arcade',
  'oasis', 'creek', 'fort', 'gallery'];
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

test('the catalogue lists the four landscapes, six rigs, six finishes',
  () => {
    assert.deepEqual(prop('family').enum, FAMILIES);
    assert.deepEqual(prop('rig').enum, RIGS);
    assert.deepEqual(prop('finish').enum, FINISHES);
  });

// code draws no landscape or world (5bc): whatever the order asks of
// env-scene, the assembler refuses it by name
const REFUSED = /env-scene: refused, it builds a landscape or a world/;

test('a landscape drawn by code is refused for every family, rig and '
  + 'finish', async () => {
  for (const props of [...FAMILIES.map((family) => ({ family })),
    ...RIGS.map((rig) => ({ family: 'dunes', rig })),
    ...FINISHES.map((finish) => ({ family: 'terrain', finish }))]) {
    const r = await run(props);
    assert.equal(r.ok, false, JSON.stringify(props));
    assert.match(r.faults.join(), REFUSED);
  }
});

test('a world built of objects is refused in words', async () => {
  for (const family of SHUT) {
    const r = await run({ family });
    assert.equal(r.ok, false, family);
    assert.match(r.faults.join(), /objects are never drawn in code/);
  }
});

test('a word outside the library is refused', async () => {
  for (const bad of [{ family: 'moon' }, { rig: 'neon' },
    { finish: 'plastic' }]) {
    const r = await run(bad);
    assert.equal(r.ok, false);
    assert.match(r.faults.join(), /refused|not one of the listed values/);
  }
});

test('no runtime is written for a page that asks for one', async () => {
  const dir = tmp();
  await assemble(page({ family: 'dunes', rig: 'golden' }),
    { dir, files: FILES });
  assert.equal(fs.existsSync(path.join(dir, 'mf-runtime.js')), false);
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
