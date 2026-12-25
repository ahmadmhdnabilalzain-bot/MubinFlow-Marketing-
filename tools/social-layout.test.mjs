// The layout step of the social order: a design made for this one order,
// as data, drawn by our renderer; faults go back to the designer; the
// held review stops the first making unless lifted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-layout-cases.mjs'], { cwd: root, encoding: 'utf8',
  maxBuffer: 1 << 26 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the layout cases ran', () => { assert.equal(r.status, 0, r.stderr); });

test('a post is designed in English and Arabic, and a second run with '
  + 'the same words and picture asks nobody again', () => {
  assert.equal(got.first.ok, true, JSON.stringify(got.first));
  assert.deepEqual(got.first.files, ['p1.png', 'p1-ar.png']);
  assert.equal(got.again, 1);
  assert.deepEqual(got.againFiles, got.first.files);
});

test('planted: a bad document goes back to the designer with the '
  + 'reasons; after three tries the piece is refused', () => {
  assert.equal(got.repairs, 3);
  assert.equal(got.repaired.ok, true);
  assert.match(got.told, /exactly 1 frames/);
  assert.equal(got.gaveUp.ok, false);
  assert.match(got.gaveUp.reasons.join(), /frames/);
});

test('a carousel is drawn frame by frame in both languages', () => {
  assert.deepEqual(got.deck.files, ['p1.png', 'p1-2.png', 'p1-3.png',
    'p1-ar.png', 'p1-2-ar.png', 'p1-3-ar.png']);
});

test('planted: the held review stops the first design; a repair is a '
  + 'plain seat call', () => {
  assert.equal(got.held, 'review held (4ts)');
  assert.equal(got.direct, true);
  assert.deepEqual(got.layout, [true, false]);
});

test('the owner\'s lift for social-design by the graphic designer, and '
  + 'no other, runs the design through review', () => {
  const l = spawnSync(process.execPath, ['--import', 'tsx',
    'tools/lib/social-layout-lift-cases.mjs'], { cwd: root,
    encoding: 'utf8' });
  assert.equal(l.status, 0, l.stderr);
  const g = JSON.parse(l.stdout.trim().split('\n').at(-1));
  assert.equal(g.none, 'review held (4ts)');
  assert.equal(g.wrong, 'review held (4ts)');
  assert.equal(g.lifted, '{"v":1}');
  // the reviewer's point ends on their own confirmation
  assert.deepEqual(g.calls.map((c) => c.step), ['draft', 'review',
    'adjust', 'confirm']);
  assert.deepEqual(g.calls[1].files, ['photograph.png']);
});
