// The senior seat's reading of a post (LEDGER 4rd, 4rr): a post that
// passes is read once; a post the seat returns goes back to the writer
// and is read again once, by the same seat, not the same text again
// and again up the matrix. The cases run under tsx in a child.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-order-seams-cases.mjs'], { cwd: root,
  encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('a post that passes is read once, never repaired', () => {
  assert.equal(got.clean.seatCalls, 1);
  assert.equal(got.clean.repairs, 0);
  assert.equal(got.clean.ok, true);
});
test('planted: a returned post is repaired once and read twice, by one '
  + 'seat', () => {
  assert.equal(got.returned.repairs, 1);
  assert.equal(got.returned.seatCalls, 2);
  assert.deepEqual(got.returned.seats, ['creative-director']);
  assert.equal(got.returned.ok, true);
  assert.equal(got.returned.en, 'Bread, ready by 3 pm.');
  assert.equal(got.returned.arOk, true);
});
test('planted: a post that breaks the brand term is refused at every '
  + 'exit of the writer (4sv, post-copy gate)', () => {
  assert.deepEqual(got.gated, { write: true, repair: true,
    revise: true });
});
test('hashtags: a banned tag is repaired by the writer, or the order '
  + 'stops in words (4wm)', () => {
  assert.equal(got.hashtags.fixed, 1);
  assert.deepEqual(got.hashtags.tags, ['#bakery', '#UAE']);
  assert.equal(got.hashtags.refused, true);
});
