// An edit and a comment on a post's words, a lost picture, a refusal
// part-way and a new set after it, through the whole order job.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { walkGuards } from './lib/social-guard-walk.mjs';

test('the words, the pictures and a refused set, end to end', async () => {
  const got = await walkGuards();
  const p = (step, n = 0) => got[step].pieces[n];
  assert.equal(got.made.pictures, 0);
  assert.match(p('edited').caption.en, /each Sunday evening/);
  assert.equal(p('edited').scripting.status, 'approved');
  assert.equal(p('commented', 1).scripting.status, 'open');
  assert.match(p('commented', 1).caption.en, /before nine/);
  assert.equal(p('stale', 1).scripting.status, 'open');
  assert.equal(p('approved', 1).scripting.status, 'approved');
  assert.equal(p('lost').status, 'held');
  assert.ok(p('lost', 1).files.length);
  assert.deepEqual(p('back').files, ['p1.png']);
  assert.equal(p('back', 1).status, 'approved');
  assert.equal(got.refused.delivered, false);
  assert.equal(got.refused.closed, true);
  assert.equal(got.refused.pictures, got.back.pictures);
  assert.ok(got.again.pieces.every((x) => x.blocked));
  assert.ok(got.fresh.pieces.every((x) => !x.blocked
    && x.scripting.status === 'open'));
});
