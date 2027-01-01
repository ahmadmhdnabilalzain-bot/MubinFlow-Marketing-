// The tools road asks, and files as, the one seat the engine's reader
// names (rule (e)), also where that is above the talk's ruler.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as r from '../packages/engine/src/marketing/index.ts';
import { marketingSeatsAbove }
  from '../packages/contract/src/marketing-seats.ts';
import { ruled } from './lib/had-testkit.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { confirmed, walk } from './talk-silences-testkit.mjs';

const above = (who) => marketingSeatsAbove(who)[0];

/** Four silent readings, then yes. */
const late = (n) => {
  if (n <= 4) throw noAnswer('no answer');
  return ruled('Read.', true);
};

async function toEnd(t, start, manager) {
  const w = walk(t, () => 'mute', 'Read.', true, manager, start);
  for (let n = 0; n < 20 && !w.talk().acted; n += 1) await w.run(n * 400);
  return w;
}

const yesOf = (talk) => talk.turns
  .findLast((x) => x.kind === 'confirm' && x.takes);

test('the seat above a silent ruler is asked and its yes filed', async (t) => {
  const start = confirmed(['copywriter', 'graphic-designer']);
  const first = start.ruler;
  const w = await toEnd(t, start, late);
  assert.deepEqual(w.seen.asked, [...Array(4).fill(first), above(first)]);
  assert.equal(yesOf(w.talk()).by, above(first));
  assert.ok(w.talk().calls.some((c) => c.by === above(first)));
  assert.equal(w.talk().ruler, first);
  assert.ok(w.talk().acted);
});

test('a checker who is the ruler passes the reading above', async (t) => {
  const start = { ...confirmed(), ruler: 'quality-reviewer' };
  const w = await toEnd(t, start, () => ruled('Read.', true));
  const up = above('quality-reviewer');
  assert.equal(r.marketingTalkReader(start), 'quality-reviewer');
  assert.deepEqual(w.seen.asked, [up]);
  assert.equal(yesOf(w.talk()).by, up);
  assert.ok(w.talk().acted);
});

test('a top seat silent for good holds the talk in one row', async (t) => {
  const start = confirmed();
  assert.equal(above(start.ruler), undefined);
  const w = await toEnd(t, start, () => { throw noAnswer('no answer'); });
  const rows = JSON.parse(fs.readFileSync(w.file, 'utf8')).approvals
    .filter((x) => x.kind === 'held');
  assert.equal(rows.length, 1);
  assert.ok(w.seen.asked.length > 4);
  assert.ok(w.seen.asked.every((who) => who === start.ruler));
});
