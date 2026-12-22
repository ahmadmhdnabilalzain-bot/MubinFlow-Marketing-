// The owner's order names a carousel: it is made as slides with a story
// from first to last, never as one picture called a carousel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-carousel-cases.mjs'], { cwd: root, encoding: 'utf8',
  maxBuffer: 1 << 26, timeout: 280_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('every slide is drawn, in English and Arabic, in order', () => {
  assert.equal(got.good.got.ok, true, got.good.got.message);
  assert.deepEqual(got.good.got.piece.files, ['p2.png', 'p2-2.png',
    'p2-3.png', 'p2-4.png', 'p2-ar.png', 'p2-2-ar.png', 'p2-3-ar.png',
    'p2-4-ar.png']);
  for (const f of got.good.got.piece.files) {
    assert.ok(got.good.files.includes(f), f);
  }
});
test('planted: held families never make a one-picture carousel', () => {
  assert.equal(got.held.got.ok, false);
  assert.match(got.held.got.message, /carousel.*held/s);
});
test('planted: a carousel with no slides is refused', () => {
  assert.equal(got.none.got.ok, false);
  assert.match(got.none.got.message, /design\.slides/);
});
test('planted: a spilling slide goes back to the writer by name', () => {
  assert.match(got.long.why[0].join(), /slides\[1\]/);
  assert.equal(got.long.got.ok, true, got.long.got.message);
});
