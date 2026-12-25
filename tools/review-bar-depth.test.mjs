// The built site carries the depth its concept declared (LEDGER 5bb,
// w-review-studies): a declaration alone passes nothing.
import './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { builtDepthProblems } from './lib/sector-bar-depth.mjs';
import { barCompareProblems } from './lib/sector-bar-compare.mjs';
import { barCompareStep } from './lib/sector-bar-step.mjs';

function world(depth, files = {}, records = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-depth-'));
  const put = (rel, text) => {
    const at = path.join(dir, rel);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, text);
    return at;
  };
  put('build/index.html', '<!doctype html><p>1</p>');
  for (const [rel, text] of Object.entries(files)) put(`build/${rel}`, text);
  const concept = put('concept.json', JSON.stringify({ body: {
    landingConcepts: [{ id: 'c1', status: 'approved', depth }] } }));
  const order = { orderId: 'o-1', sector: 'software', records: [
    { artifact: 'website-concept', files: [concept] },
    { artifact: 'website-build', buildDir: 'build', finished: 'a' },
    ...records.map((r) => r(put))] };
  const file = put('order.json', JSON.stringify(order));
  return { order, file };
}
const faults = (w) => builtDepthProblems(w.order, w.file);

test('planted: a flat build is refused whatever was declared', () => {
  for (const [depth, miss] of [['live-3d', /WebGL scene of a real model/],
    ['film', /no film/], ['pre-made-3d', /rendered from a model/]]) {
    assert.match(faults(world(depth)).join(' '), miss, depth);
  }
});

test('each declared depth passes on a build that carries it', () => {
  assert.deepEqual(faults(world('live-3d', {
    'js/scene.js': "c.getContext('webgl2'); load('m.glb');",
    'm.glb': 'a supplied model' })), []);
  // a shader's colour field alone, or a model never loaded, is not depth
  for (const files of [{ 'js/scene.js': "c.getContext('webgl2');" },
    { 'js/scene.js': "c.getContext('webgl2');", 'm.glb': 'unused' }]) {
    assert.match(faults(world('live-3d', files)).join(' '), /real model/);
  }
  assert.deepEqual(faults(world('film', { 'media/a.mp4': 'film',
    'index.html': '<video src="media/a.mp4"></video>' })), []);
  const made = (put) => ({ artifact: 'website-images', kind: 'make',
    renderedFrom: 'models/a.glb', files: [put('made/a.webp', 'render')] });
  assert.deepEqual(faults(world('pre-made-3d', { 'a.webp': 'render' },
    [made])), []);
});

test('approve and the step both refuse; black is asked by neither',
  async () => {
    const w = world('film');
    assert.match(barCompareProblems(w.order, 1, w.file).join(' '),
      /declares film and the build holds no film/);
    const got = await barCompareStep({ file: w.file, deps: {} });
    assert.equal(got.ok, false);
    assert.match(got.message, /declares film and the build holds no film/);
  });

test('a concept filed by its path from the working folder is read', () => {
  const w = world('film');
  const rec = w.order.records[0];
  rec.files = [path.relative(process.cwd(), rec.files[0])];
  assert.match(faults(w).join(' '), /declares film/);
});
