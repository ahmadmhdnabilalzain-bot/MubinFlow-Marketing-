// LEDGER 4wr: the one-piece maker of the social wiring makes exactly one
// piece, for its own day of the month, and is told the owner's comments.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-order-next-cases.mjs'], { cwd: root,
  encoding: 'utf8' });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;

test('the cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('one call writes one piece for one day', () => {
  assert.deepEqual(got.asked.map((x) => x.days.length), [1, 1]);
  assert.notEqual(got.asked[0].days[0], got.asked[1].days[0]);
  assert.equal(got.a.piece.id, 'p1');
  assert.equal(got.b.piece.id, 'p2');
});
test('the comments so far reach the writer', () => {
  assert.deepEqual(got.asked[0].notes, []);
  assert.match(got.asked[1].notes.join(), /Piece 1 of this set.*Loaf B/);
  assert.match(got.asked[1].notes.join(), /warmer light/);
});
test('the piece is kept and the senior seat can read it', () => {
  assert.deepEqual(got.kept, [true, true]);
  assert.ok(got.files > 0);
  assert.equal(got.senior, true);
});
test('a video is its script: nothing is made before approval', () => {
  assert.deepEqual(got.rendered, []);
  assert.ok(got.videos.length > 0, 'no video case ran');
  for (const v of got.videos) {
    assert.equal(v.ok, true, v.message);
    assert.equal(v.piece.kind, 'reel');
    assert.deepEqual(v.piece.files, []);
    assert.match(v.piece.script.en, /^Length: /);
  }
});
test('a piece outside the month is refused before anything is written',
  () => {
    assert.equal(got.past.ok, false);
    assert.match(got.past.message, /not a piece of the month/);
    assert.equal(got.asked.length, 2);
  });
test('planted: a stand-in picture is never a piece for the client', () => {
  assert.equal(got.grey.ok, false);
  assert.match(got.grey.message, /no real picture.*review held/);
});

// LEDGER 4wr, 4yu: the owner's own test order is filed to run one piece
// at a time: three pieces of one product (4yy).
test('4wr: the filed own order runs one piece at a time', () => {
  const dir = `${root}jobs/mubinflow-social-1/records/social-facts`;
  const [file] = fs.readdirSync(dir);
  const f = JSON.parse(fs.readFileSync(`${dir}/${file}`, 'utf8')).value;
  assert.equal(f.oneByOne, true);
  assert.equal(f.ownOrder, true);
  assert.equal(f.count, 3);
  assert.deepEqual(f.perPeriod, { carousel: 1, motion: 1, cinematic: 1 });
});
