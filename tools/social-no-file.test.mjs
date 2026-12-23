// A piece whose picture is not on disk is never presented, approved or
// delivered: it is held alone, the maker is asked again on the next run,
// and after a second miss it goes on the team's queue.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { walkNoFile } from './lib/social-held-walk.mjs';

test('a piece with no picture file is held alone, then queued', async () => {
  const got = await walkNoFile();
  const [bad, good] = got.first.pieces;
  assert.deepEqual([bad.status, bad.files, bad.shownAt],
    ['held', [], undefined]);
  assert.equal(good.status, 'waiting');
  assert.ok(good.files.length > 0);
  assert.equal(got.first.tasks.length, 0, 'one miss is asked again');
  // the next run asks the maker again; the second miss is queued once
  assert.equal(got.later.asked, got.first.asked + 1);
  assert.equal(got.later.tasks.length, 1);
  // silence approves only what was shown, and nothing retries delivery
  await got.pass(72);
  assert.equal(got.now.pieces[0].status, 'held');
  assert.equal(got.now.pieces[0].approvedAt, undefined);
  assert.equal(got.now.delivered, false);
  assert.equal(got.now.tasks.length, 1);
  await got.pass(25, true);
  assert.equal(got.now.pieces[0].status, 'waiting');
  assert.ok(got.now.pieces[0].files.length > 0);
});
