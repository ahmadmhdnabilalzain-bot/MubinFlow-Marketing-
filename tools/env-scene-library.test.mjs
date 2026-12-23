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

test('an order reaches every family, rig and finish', async () => {
  for (const family of FAMILIES) {
    const r = await run({ family });
    assert.equal(r.ok, true, `${family}: ${JSON.stringify(r.faults)}`);
  }
  for (const rig of RIGS) {
    const r = await run({ family: 'dunes', rig });
    assert.equal(r.ok, true, `${rig}: ${JSON.stringify(r.faults)}`);
    assert.match(r.html, new RegExp(`"rig":"${rig}"`));
  }
  for (const finish of FINISHES) {
    const r = await run({ family: 'terrain', finish });
    assert.equal(r.ok, true, `${finish}: ${JSON.stringify(r.faults)}`);
  }
});

test('a world built of objects is refused in words', async () => {
  for (const family of SHUT) {
    const r = await run({ family });
    assert.equal(r.ok, false, family);
    assert.match(r.faults.join(), /objects are never drawn in code/);
  }
});

test('a word outside the library is refused in words', async () => {
  for (const bad of [{ family: 'moon' }, { rig: 'neon' },
    { finish: 'plastic' }]) {
    const r = await run(bad);
    assert.equal(r.ok, false);
    assert.match(r.faults.join(), /not one of the listed values/);
  }
});

test('the runtime carries the new options through to the renderer',
  async () => {
    const dir = tmp();
    await assemble(page({ family: 'dunes', rig: 'golden' }),
      { dir, files: FILES });
    const code = fs.readFileSync(path.join(dir, 'mf-runtime.js'), 'utf8');
    for (const w of ['studio', 'skyline', 'arcade', 'dunes', 'lamplit',
      'frosted']) assert.ok(code.includes(w), `${w} not in the runtime`);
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
