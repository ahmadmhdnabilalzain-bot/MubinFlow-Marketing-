// A new fault the director raises on a direction already talked about is
// a further talk; the third goes straight to the manager.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { talkFaults } from './lib/app-look/directions.mjs';
import { DIRECTOR, MAKER } from './lib/app-look/seat.mjs';
import { mendTalk, upSeats, wasRuled } from './lib/talk-seats.mjs';
import { standinSeat } from './lib/talk-standin.mjs';
import { lifting, toTalk } from './lib/had-testkit.mjs';

const none = { a: [], b: [], c: [] };
const run = async (readings) => {
  const talks = [];
  let at = 0;
  const look = async () => ({ faults: { ...none,
    a: readings[Math.min(at, readings.length - 1)] } });
  const got = await talkFaults(look, (id, points, spent) => mendTalk(talks, {
    id: `j/direction-${id}/${points.join()}`, channel: 'app-look',
    opener: DIRECTOR, answerer: MAKER, points,
    spent, save: () => {}, look: async () => [],
    remake: async () => { at += 1; },
    // the readings stand for faults of the look
    up: upSeats(async (agent, task) => lifting(task, { x3: 'composition' })
      ?? (/"stands"|"confirmed"/.test(task)
      ? toTalk(task, 'Keep it as made.')
      : standinSeat('Keep it as made.')(agent, task))) }));
  return { talks, got };
};

test('a new fault after a mend is talked about too', async () => {
  const { talks } = await run([['clipped'], ['too dim'], []]);
  assert.deepEqual(talks.map((t) => [t.question, t.state]),
    [['clipped', 'confirmed'], ['too dim', 'confirmed']]);
});

test('the third talk on one direction is ruled and ends it', async () => {
  const { talks, got } = await run([['x1'], ['x2'], ['x3'], ['x4']]);
  assert.equal(talks.length, 3);
  assert.equal(wasRuled(talks[2]), true);
  assert.equal(talks[2].state, 'confirmed');
  assert.equal(wasRuled(got.get('a')), true);
});
