// A whole three-piece order whose second piece claims a figure nothing
// holds: the other two are made and shown, the held one is filed once,
// and a later pass pays for nothing again and files nothing again.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { walkHeld } from './lib/social-held-walk.mjs';

const said = (s) => `${s.en ?? ''} ${s.ar ?? ''}`;

test('one held piece does not stop the others', async () => {
  const got = await walkHeld();
  const [a, held, b] = got.first.pieces;
  assert.deepEqual([a.status, b.status], ['waiting', 'waiting']);
  assert.ok(a.files.length && b.files.length);
  assert.equal(held.status, 'held');
  assert.match(held.blocked.join(), /figure "9"/);
  assert.deepEqual([held.files, held.caption, held.shownAt],
    [[], {}, undefined]);
  // two new pieces asked of the writer for the faults, never more
  assert.equal(got.first.calls.write, 3);
  assert.ok(got.first.calls.picture === 2);
  assert.equal(got.first.tasks.length, 1);
  assert.equal(got.first.lines.filter((m) => /polishing/.test(said(m)))
    .length, 1);
  assert.ok(got.first.lines.some((m) => /\b2 posts\b/.test(said(m))));
});

test('a later pass pays for nothing again and files nothing again',
  async () => {
    const got = await walkHeld();
    assert.deepEqual(got.later.calls, got.first.calls);
    assert.equal(got.later.tasks.length, 1);
    assert.equal(got.later.lines.length, got.first.lines.length);
    assert.equal(got.later.delivered, false);
  });

test('once the fact is filed, only the held piece is made', async () => {
  const got = await walkHeld();
  await got.fileFact('Open 9 hours a day');
  assert.equal(got.now.calls.write, got.first.calls.write);
  assert.equal(got.now.calls.picture, got.first.calls.picture + 1);
  assert.equal(got.now.pieces[1].status, 'waiting');
  assert.equal(got.now.pieces[1].blocked, undefined);
  assert.equal(got.now.tasks[0].status, 'released');
});
