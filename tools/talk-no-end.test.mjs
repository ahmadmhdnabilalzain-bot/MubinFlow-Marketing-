// No limit ends a talk on the tools' road either (LEDGER 5dg, 5ds): every
// question on a ruling is answered. Three rulings run at once; from then on
// the next waits for the talk to come back. Nobody presses anything.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { atHome } from './lib/talk-home.mjs';
import { LATER, settle } from './lib/talks.mjs';

const T0 = Date.parse('2026-12-26T09:00:00.000Z');
const at = (m) => () => new Date(T0 + m * 60_000).toISOString();
const DAY = 1440;

/** A ruled talk whose maker asks `questions` times, then confirms. */
function world(questions) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'no-end-'));
  const rows = path.join(dir, 'held.json');
  const w = { talks: [], rules: 0, asked: 0,
    rows: () => (fs.existsSync(rows)
      ? JSON.parse(fs.readFileSync(rows, 'utf8')) : []) };
  atHome(w.talks, { rows, job: 'INT-no-end' });
  w.run = (m) => settle(w.talks, { id: 'copy-review:p1',
    channel: 'copy-review', opener: 'creative-director',
    answerer: 'copywriter', about: 'x', answer: 'y', spent: true,
    lift: 'own',
    read: async () => LATER, again: async () => LATER,
    rule: async () => ({ stands: true, words: `Ruling ${w.rules += 1}.` }),
    material: () => 'the page', act: async () => LATER,
    have: async (seat) => (seat !== 'copywriter' || w.asked >= questions
      ? { confirmed: true, words: 'I have it.' }
      : { confirmed: false, words: `Question ${w.asked += 1}?` }) }, at(m));
  const count = () => [w.rules, w.asked];
  w.count = count;
  return w;
}

test('five questions, the last answered next day, then confirmed',
  async () => {
    const w = world(5);
    await w.run(0);
    assert.deepEqual(w.count(), [3, 3], 'new questions answered at once');
    await w.run(0);
    assert.deepEqual(w.count(), [3, 3], 'nothing more the same minute');
    assert.equal(w.rows().length, 1, 'the team is told');
    await w.run(11);
    // the waiting question is ruled on first; the next one waits
    assert.deepEqual(w.count(), [4, 4]);
    for (const day of [1, 2, 3]) await w.run(day * DAY);
    assert.equal(w.asked, 5);
    // every question was ruled on: none is left unanswered
    assert.equal(w.rules, 6);
    assert.equal(w.talks[0].state, 'confirmed');
    assert.deepEqual(w.rows(), [], 'and the row goes with it');
  });

test('a side that always asks is answered once a coming back', async () => {
  const w = world(99);
  await w.run(0);
  for (let n = 0; n < 10; n += 1) await w.run(5);
  assert.deepEqual(w.count(), [3, 3], 'no loop spends without a pause');
  await w.run(DAY);
  assert.deepEqual(w.count(), [4, 4]);
});
