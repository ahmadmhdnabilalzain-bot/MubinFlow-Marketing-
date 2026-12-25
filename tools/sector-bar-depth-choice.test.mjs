// The build must carry the treatment the order chose (5bb). A choice made
// after the concept was written replaces the concept's own.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { builtDepthProblems } from './lib/sector-bar-depth.mjs';

function order(motion, code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'depth-'));
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'a.js'), code);
  fs.writeFileSync(path.join(dir, 'build', 'cup.glb'), 'glTF');
  const concept = path.join(dir, 'concept.json');
  fs.writeFileSync(concept, JSON.stringify({ body: { landingConcepts: [
    { id: 'c1', depth: 'film' }] } }));
  return [{ ...(motion ? { motion: { motion } } : {}), records: [
    { artifact: 'website-concept', files: [concept] },
    { artifact: 'website-build', kind: 'make', buildDir: 'build' }] },
  path.join(dir, 'order.json')];
}

// live 3D is a scene of a real model (5bb): the code names a glTF file
const WEBGL = 'canvas.getContext("webgl2"); load("cup.glb")';

test('a chosen live scene answers for a concept that wrote a film', () => {
  assert.deepEqual(builtDepthProblems(...order('live-3d', WEBGL)), []);
});

test('a scene that shows no real model is not live 3D', () => {
  assert.match(builtDepthProblems(...order('live-3d',
    'canvas.getContext("webgl2")')).join(), /no WebGL scene/);
});

test('the chosen treatment must be in the build', () => {
  assert.match(builtDepthProblems(...order('live-3d', 'x=1')).join(),
    /order chose live-3d and the build holds no WebGL scene/);
});

test('with no choice recorded the concept’s treatment stands', () => {
  assert.match(builtDepthProblems(...order(null, WEBGL)).join(),
    /declares film and the build holds no film/);
});

test('a choice of 3D made in advance is checked, not waved through', () => {
  assert.match(builtDepthProblems(...order('made-3d', 'x=1')).join(),
    /order chose pre-made-3d and the build holds no picture or film/);
});
