// 5bc: no pack page offers a picture drawn by code. Each planted line is
// one way a page offered it before.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawnLineFaults, drawnPackFaults, STUDY }
  from './lib/drawn-lines.mjs';
import { DRAWN_BLOCKS } from './lib/drawn-objects.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PLANTED = [
  'Use `shader-light` behind the home hero.',
  'Seed `cap-shaders-starter` for the first screen.',
  'Place env-scene behind the words.',
  'A full-screen shader background in WebGL gives depth.',
  'Draw the hero smoke with a fragment\nshader in GLSL.',
  'An SVG blob sits behind the headline.',
  'A CSS aurora is a quiet ground.',
  'Add a particle field behind the content.',
  '- Techniques: shader-background, minimal (fragment shader fills it)',
];

test('no drawn-page: no pack page offers a picture drawn by code', () => {
  assert.deepEqual(drawnPackFaults(ROOT), []);
});

test('no drawn-page: each planted offer is caught', () => {
  for (const line of PLANTED) {
    assert.equal(drawnLineFaults('p.md', line).length, 1, line);
  }
});

test('a line that forbids it passes; a study page says our version', () => {
  assert.deepEqual(drawnLineFaults('p.md', 'Never draw a shader background.'
    + '\nA shader may bend a real photograph.'), []);
  const study = `${STUDY}.\n\nTheir hero is a shader background.`;
  assert.deepEqual(drawnLineFaults('p.md', study), []);
  // a study note never covers placing a refused block
  assert.equal(drawnLineFaults('p.md', `${STUDY}.\n\nUse bg-liquid.`).length,
    1);
});

test('no drawn-page: the list makers are handed holds no refused block',
  () => {
    const list = fs.readFileSync(path.join(ROOT, 'skills/web-blocks/'
      + 'placeable.md'), 'utf8');
    for (const id of Object.keys(DRAWN_BLOCKS)) {
      assert.ok(!list.includes(`\n- ${id}:`), id);
    }
    assert.ok(!fs.existsSync(path.join(ROOT,
      'skills/web-developer/templates/cap-shaders-starter')));
  });

test('the design pass, which looks at the built pages, is told a picture '
  + 'drawn by code is a fault', async () => {
  const { lookTask } = await import('./lib/site-build/look.mjs');
  const task = lookTask({ conceptText: 'x', pages: [{ key: 'home' }] }, {});
  assert.match(task, /drawn by code is a fault/);
  assert.match(task, /liquid, smoke, aurora/);
});
