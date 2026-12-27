// A file that was paid for is written beside itself and renamed: a cut run
// leaves the old file or none, never half of one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { copyAtomic, wholeOutput, writeAtomic }
  from './lib/atomic-write.mjs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const LIB = new URL('lib/', import.meta.url);
/** Writes of bought bytes, and copies over a bought file, in place. */
const BOUGHT = new RegExp('writeFileSync\\([^;]*?(\\b(got|m|r|v|p|t|img|'
  + 'again)\\.(bytes|content|png)\\b|`\\$\\{file\\}\\.bin`, body|'
  + "at\\(key, 'bin'\\), bytes|path\\.join\\(k\\.dir, name\\), bytes|"
  + 'png, r\\.content|at\\.raw)|copyFileSync\\((second \\? two : one, file)',
'g');
const MAKERS = new RegExp('^(social-genfilm|social-order-picture|website-|'
  + 'preview-run|motion-model|film-)');

test('the guard sees a write in place', () => {
  assert.equal([...'fs.writeFileSync(file, got.bytes);'.matchAll(BOUGHT)]
    .length, 1);
});

const inPlace = (dir) => fs.readdirSync(dir)
  .filter((n) => MAKERS.test(n) && n.endsWith('.mjs')
    && !/cases|testkit/.test(n))
  .flatMap((n) => [...fs.readFileSync(new URL(n, dir), 'utf8')
    .matchAll(BOUGHT)].map((m) => `${n}: ${m[0].slice(0, 60)}`));

/** A folder holding one planted file, as a URL the scans read. */
function plantedLib(name, text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'at-lib-'));
  fs.writeFileSync(path.join(dir, name), text);
  return pathToFileURL(`${dir}/`);
}

test('no bought file is written in place', () => {
  assert.equal(inPlace(plantedLib('film-new.mjs',
    'fs.writeFileSync(file, got.bytes);')).length, 1);
  assert.deepEqual(inPlace(LIB), []);
});

test('bytes and copies are written whole', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'at-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'a.bin');
  writeAtomic(file, Buffer.from([1, 2, 3]));
  copyAtomic(file, path.join(dir, 'b.bin'));
  assert.deepEqual([...fs.readFileSync(path.join(dir, 'b.bin'))], [1, 2, 3]);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['a.bin', 'b.bin']);
});

test('a render that dies leaves no half file under the name', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'at-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const out = path.join(dir, 'film.mp4');
  assert.throws(() => wholeOutput(['-i', 'x', out], (args) => {
    fs.writeFileSync(args.at(-1), 'half');
    throw new Error('killed');
  }), /killed/);
  assert.deepEqual(fs.readdirSync(dir), []);
  wholeOutput(['-i', 'x', out], (args) => {
    assert.notEqual(args.at(-1), out);
    assert.ok(args.at(-1).endsWith('film.mp4'));
    fs.writeFileSync(args.at(-1), 'whole');
  });
  assert.equal(fs.readFileSync(out, 'utf8'), 'whole');
});

const bareIn = (dir) => fs.readdirSync(dir).filter((n) => n.endsWith('.mjs')
  && /^(social-genfilm|website-motion)/.test(n)
  && !/cases|testkit/.test(n)).flatMap((n) => {
  const text = fs.readFileSync(new URL(n, dir), 'utf8');
  const bare = /(spawnSync|execFileSync)\('ffmpeg'/.test(text)
    && !/wholeOutput\(/.test(text);
  const copied = /copyFileSync\((out, film|graded, m\.file)/.test(text);
  return [...(bare ? [`${n}: renders in place`] : []),
    ...(copied ? [`${n}: copies over a film`] : [])];
});

test('the film\'s renders and copies go to a temp name first', () => {
  assert.deepEqual(bareIn(plantedLib('social-genfilm-new.mjs',
    "spawnSync('ffmpeg', a); fs.copyFileSync(out, film);")),
  ['social-genfilm-new.mjs: renders in place',
    'social-genfilm-new.mjs: copies over a film']);
  assert.deepEqual(bareIn(LIB), []);
});
