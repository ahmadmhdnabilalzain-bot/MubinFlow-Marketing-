// A held fault is not closed while its talk is unconfirmed, even where the
// ruled remake mended the fault itself.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearCarried } from './lib/app-look/carried.mjs';
import { upSeats } from './lib/talk-seats.mjs';
import { standinSeat } from './lib/talk-standin.mjs';
import { talkProblems } from './lib/talks.mjs';
import { toTalk } from './lib/had-testkit.mjs';

test('mended faults do not close a talk nobody confirmed', async () => {
  let moved = false;
  const seat = async (agent, task) => {
    if (/"confirmed"/.test(task)) {
      return '{"confirmed":false,"words":"Say it again."}';
    }
    if (/"settled":true\|false/.test(task)) {
      return '{"settled":false,"words":"The ring is still clipped."}';
    }
    return /"stands"/.test(task) ? toTalk(task, 'Understood.')
      : standinSeat('Understood.')(agent, task);
  };
  const talks = [];
  const closed = await clearCarried(['the ring is clipped'], {
    id: 'APP-1/held/x', talks, save: () => {}, up: upSeats(seat),
    remake: async () => {
      moved = true;
      return 'I moved the ring.';
    },
    look: async () => (moved ? [] : ['the ring is clipped']) })
    .then((p) => p, () => null);
  assert.ok(talkProblems(talks).length, 'the talk is unfinished');
  assert.equal(closed, null, `closed anyway: ${JSON.stringify(closed)}`);
});
