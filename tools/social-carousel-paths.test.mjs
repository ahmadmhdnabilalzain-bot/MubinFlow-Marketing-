// One at a time, a carousel with no slides is refused before a picture
// is paid for, a change may not take the slides away, and a change never
// hands the owner a stand-in picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-carousel-path-cases.mjs'], { cwd: root,
  encoding: 'utf8', maxBuffer: 1 << 26, timeout: 280_000 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('planted: no slides, no picture paid', () => {
  // with no slides written the writer is asked again, then it is held
  assert.match(got.next.why, /held for our team.*asked as a carousel/);
  assert.match(got.held.why, /not made as slides/);
  for (const way of ['next', 'held']) assert.equal(got[way].paid, 0, way);
});
test('planted: a change that drops the slides is refused', () => {
  assert.match(got.dropped.why, /held for our team.*was a carousel/);
  assert.equal(got.dropped.paid, 1);
});
test('planted: a change never shows a stand-in picture', () => {
  assert.match(got.grey.why, /no real picture/);
});
test('a retry of the same picture does not pay twice', () => {
  assert.equal(got.twice.paid, 1);
});
