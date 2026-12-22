// A social piece the creative director returns (22 December): the reasons
// reach the designer, the slides always carry the words that were kept,
// and a new picture prompt is a new picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-return-cases.mjs'], { cwd: root, encoding: 'utf8',
  maxBuffer: 1 << 26 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });

test('what the creative director said reaches the designer, with the '
  + 'design as it stood; the picture is not paid for again', () => {
  assert.deepEqual(got.notes, { made: true, ok: true, designs: 2,
    told: true, stood: true, pictures: 1 });
});

test('planted: a check that stopped after the new words were kept draws '
  + 'those words before anyone judges the piece again', () => {
  assert.deepEqual(got.stop, { stopped: true, ok: true, again: 1,
    redrawn: true });
});

test('a new picture prompt is a new picture', () => {
  assert.equal(got.picture.pictures, 2);
});
