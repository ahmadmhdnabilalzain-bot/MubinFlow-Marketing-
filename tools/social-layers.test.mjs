// The layers an order makes before a reel is filmed (LEDGER 4vy,
// capability reach): a liquid clip, a lit 3D shot (model, extruded
// type, spline camera), a tracked pin on a clip of the plate, and a
// painted rig. Each is in the catalogue the writer reads, is refused
// in words when its props are wrong, is made by the order from the
// props alone, and reaches the studio render. Doors are stand-ins; the
// last case renders for real.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = new URL('..', import.meta.url).pathname;
// everything the run makes is in one folder of its own, removed after
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'layers-'));
after(() => fs.rmSync(tmp, { recursive: true, force: true }));
const plate = path.join(tmp, 'layers-plate.png');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
  'mandelbrot=size=1080x1920:rate=1', '-frames:v', '1', plate]);
// it renders for real: about four minutes alone, longer on a loaded
// machine (it was stopped at 280 s), so the limit only catches a hang
const LIMIT_MS = 1_200_000;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-layers-cases.mjs'], { cwd: root, encoding: 'utf8',
  timeout: LIMIT_MS, env: { ...process.env, TMPDIR: tmp } });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('three components are made first, the rest are not', () => {
  assert.deepEqual(got.made, [true, true, true, false, false]);
  assert.deepEqual(got.stubs, ['footage', 'sequence', 'footage', null]);
});
// Liquid is never drawn by code (5bc, 5bd): this turns the old shader case.
test('liquid: the order\'s own clip is the layer, or it is refused', () => {
  assert.equal(got.liquid.ok, true);
  assert.equal(got.liquid.sources[0].kind, 'footage');
  assert.match(got.liquid.sources[0].path, /liquid\.mp4$/);
  assert.equal(got.liquidNone.ok, false);
  assert.match(got.liquidNone.message, /not a file of this order/);
  assert.equal(got.liquidShort.ok, false);
  assert.match(got.liquidShort.message, /never held or repeated/);
});
test('3D: type on a spline, shot on a transparent ground', () => {
  assert.equal(got.three.ok, true);
  assert.equal(got.three.transparent, true);
  assert.equal(got.three.keys, 3);
  assert.deepEqual(got.three.assets, { font: 'noto-sans-bold.ttf' });
  assert.equal(got.three.source.alpha, true);
  assert.match(got.three.source.path, /frame_%04d\.png$/);
});
test('3D: a model of the list asks for its file; bad type refused', () => {
  assert.deepEqual(got.glb.assets, { glb: 'product-bottle.glb' });
  assert.equal(got.threeBad.ok, false);
  assert.match(got.threeBad.message, /needs the line to extrude/);
});
test('pin: the clip is tracked at the asked point, the track kept', () => {
  assert.equal(got.pin.ok, true);
  assert.equal(got.pin.under, 'footage');
  assert.equal(got.pin.source.kind, 'footage');
  assert.deepEqual(got.pin.at, [270, 1440]);
  assert.equal(got.pin.frames, 150);
  assert.equal(got.pin.trackPoints, 150);
  assert.deepEqual(got.pin.tracked, { frames: 150, found: 150 });
});
test('pin: a lost track or a failed clip is said in words, never held',
  () => {
    assert.equal(got.lost.ok, false);
    assert.match(got.lost.message, /lost from frame 40/);
    assert.match(got.lost.message, /never held across a gap/);
    assert.equal(got.clipFail.ok, false);
    assert.match(got.clipFail.message, /the clip could not be made: no clip/);
  });
test('the composition lays the made source under or over the plate', () => {
  assert.deepEqual(got.comp.ids, ['plate', 'footage']);
  assert.equal(got.comp.under, 'footage');
  assert.equal(got.comp.push, 1);
  assert.equal(got.comp.hasTrack, true);
  assert.deepEqual(got.plain.ids, ['plate']);
  assert.equal(got.plain.under, 'plate');
});
test('the studio accepts each component and refuses a wrong prop', () => {
  const x = got.refusals;
  for (const ok of ['liquidOk', 'threeOk', 'pinOk']) {
    assert.deepEqual(x[ok], [], ok);
  }
  for (const shut of ['threeDrawn', 'puppetOk']) {
    assert.match(x[shut].join(' '), /objects are never drawn in code/, shut);
  }
  assert.match(x.liquidBad.join(' '), /unknown property look/);
  assert.match(x.threeBad.join(' '), /needs the line to extrude/);
  assert.match(x.pinBad.join(' '), /x is at most 0\.9/);
  assert.match(x.puppetBad.join(' '), /never drawn in code/);
});
test('the writer is told of all four in the catalogue it reads', () => {
  // puppet-figure is not offered: it draws a person
  assert.deepEqual(got.catalogue, [true, true, true, false, true]);
});
test('a made layer renders through the order seam; a person does not', () => {
  assert.equal(got.person.ok, false);
  assert.match(got.person.message, /objects are never drawn in code/);
  assert.equal(got.real.ok, true, got.real.message);
  assert.equal(got.real.frames, 150);
  assert.equal(got.real.film, true);
});
