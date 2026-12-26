// A ruling against the work ends acted only on new work that carries the
// change, passed by the same judge: each kind is walked twice, once with a
// maker that makes the change and once with one that gives the old work.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planted } from './lib/talk-rows.mjs';

process.env.TALK_CLOCK = '1';
const KINDS = ['make-return', 'module-review', 'open-talk', 'people-judge',
  'picture-judge', 'rule-read', 'ruled-arabic-gate', 'ruled-brief-arabic',
  'ruled-field-repair', 'ruled-ideas', 'site-legal', 'stranger-buyer',
  'studies-choice'];
// open-talk: its maker is handed the ruling twice, in the order and in the
// talk's history; only with both taken away does it go red.
// picture-judge is walked BY HAND, and is no proof of a maker: after two
// bought pictures none is started. Its row carries the ruling and the way
// in (the probe asserts both); the client's photo is judged on its own
// bytes, and the refused one over again never ends acted.
// Not walked: ruled-talk-shelf. Its road asks the maker for a report of
// what it changes, never for the work, so nothing new reaches the judge.

async function walk(mode) {
  const queue = [...KINDS];
  const acted = [];
  await Promise.all([1, 2, 3].map(async () => {
    while (queue.length) {
      const id = queue.shift();
      const got = await planted(id, mode);
      assert.ok(got.ruled > 0, `${id} ${mode}: no ruling was given`);
      if (got.talk?.acted) acted.push(id);
    }
  }));
  return acted.sort();
}

test('the change made and passed ends the talk acted', async () => {
  assert.deepEqual(await walk('fresh'), KINDS);
});

test('the old work back never ends the talk acted', async () => {
  assert.deepEqual(await walk('old'), []);
});
