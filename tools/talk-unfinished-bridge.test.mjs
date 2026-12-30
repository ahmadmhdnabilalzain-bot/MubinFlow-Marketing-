// The whole way back for a talk a tools step holds: the helper's row, the
// alarm, the answer in words, the release, and the step running again by
// itself, under the real job runner, port and store (the model is stood in).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { liftSeat } from './lib/talk-seats.mjs';
import { LATER, settle, talksAt } from './lib/talks.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const { world, WORDS } = await import('./lib/held-testkit.mjs');

test('held talk, alarm, answer in words: the step runs again, asks only '
  + 'the confirmation, and goes on', async () => {
  const w = world({});
  const file = path.join(w.dir, 'talks-p1.json');
  let says = { words: '' };
  const asked = [];
  let made = 0;
  const { talks, save } = talksAt(file);
  await settle(talks, { id: 'copy-review:p1', channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', spent: true, read: async () => LATER,
    again: async () => LATER,
    material: () => 'the page',
    rule: async () => ruled('Cut it.', true),
    have: async () => LATER, save });
  w.step(async () => {
    const kept = talksAt(file);
    await unfinished({ talks: kept.talks, save: kept.save, order: 'WL-15',
      matter: 'p1', file: w.order, material: () => 'the page',
      lift: liftSeat(async (_seat, task) => lifting(task)),
      material: () => 'the page',
      rule: async () => ruled('Cut it.', true),
      have: async (who) => { asked.push(who); return says; } });
    made += 1;
  });
  assert.equal(await w.tick(0), 'held');
  assert.equal(made, 0);
  assert.deepEqual(w.rows().map((r) => r.matter), ['copy-review:p1']);
  const [alarm, ...more] = await w.alarms();
  assert.equal(more.length, 0);
  // unanswered, the clock runs it a day on: silent still, nothing made
  const runs = w.runs();
  assert.equal(await w.tick(1), 'held');
  assert.equal(w.runs(), runs + 1);
  assert.equal(made, 0);
  assert.equal((await w.alarms()).length, 1);
  says = had('I have it.');
  asked.length = 0;
  await w.answer(alarm.subject);
  assert.equal(await w.tick(2), 'done');
  assert.ok(w.runs() > runs);
  assert.deepEqual(asked, ['creative-director', 'copywriter']);
  assert.equal(made >= 1, true);
  assert.deepEqual(w.rows(), []);
  const [talk] = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(talk.state, 'confirmed');
  assert.ok(talk.turns.some((t) => t.released && t.text === WORDS));
});
