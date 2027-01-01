// Random talks on the tools road: the one who asked never answers on the
// filed work again. Whoever reads in its place says yes, says no, says
// nothing or breaks; every talk ends acted on or with a person's row.
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { marketingSeatsAbove }
  from '../packages/contract/src/marketing-seats.ts';
import { ruled } from './lib/had-testkit.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { confirmed, walk } from './talk-silences-testkit.mjs';

const HABITS = [['mute'], ['mute', 'down'], ['mute', 'mute', 'yes'],
  ['mute', 'down', 'no', 'yes']];

// pairs whose checker is below the ruler, is the ruler, or is the top
const PAIRS = [['copywriter', 'graphic-designer'],
  ['quality-reviewer', 'generation-specialist'],
  ['managing-director', 'generation-specialist']];

/** A seeded draw, so a failing talk can be run again by its number. */
function dice(seed) {
  let n = seed * 2654435761 % 2147483647 || 1;
  return (of) => {
    n = n * 48271 % 2147483647;
    return of[n % of.length];
  };
}

const held = (dir) => JSON.parse(
  fs.readFileSync(path.join(dir, 'order.json'), 'utf8')).approvals
  .filter((x) => x.kind === 'held');

/** The engine says a person is needed, and a row says so to one. */
const forPerson = (w) => r.marketingTalkNeedsPerson(w.talk())
  && held(w.dir).length > 0;

/** One talk to its end: 'acted', 'row' or 'stranded'. */
async function end(t, seed, unacted) {
  const pick = dice(seed);
  const odd = pick(HABITS);
  // in half the talks the ruler is silent for good: only the one above
  // it can end them
  const deaf = pick([true, false]);
  const manager = (n, shown) => {
    const did = deaf && shown.ruler === start.ruler ? 'mute' : pick(odd);
    if (did === 'down') throw new Error('the service failed');
    if (did === 'mute') throw noAnswer('no answer');
    return ruled('Read.', did === 'yes');
  };
  const start = confirmed(pick(PAIRS));
  const w = walk(t, () => 'mute', 'Read.', true, manager, start);
  // long enough for a late reader: a row comes early and ends nothing
  for (let n = 0; n < 20 && !w.talk().acted; n += 1) await w.run(n * 400);
  t.mock.timers.reset();
  // a seat above that says yes or nothing ends it acted on
  if (odd.includes('yes') && !odd.includes('no') && !w.talk().acted
    && marketingSeatsAbove(deaf ? start.ruler : start.asker)[0]
    && start.asker !== 'managing-director') unacted.push(seed);
  if (w.talk().acted) return 'acted';
  return forPerson(w) ? 'row' : 'stranded';
}

test('a checker silent for good ends acted on or with a row', async (t) => {
  const ends = { acted: 0, row: 0, stranded: [] }, unacted = [];
  for (let seed = 1; seed <= 200; seed += 1) {
    const got = await end(t, seed, unacted);
    if (got === 'stranded') ends.stranded.push(seed);
    else ends[got] += 1;
  }
  t.diagnostic(`acted ${ends.acted}, row ${ends.row}`);
  assert.deepEqual(ends.stranded, []);
  assert.deepEqual(unacted, []);
  assert.ok(Math.min(ends.acted, ends.row) > 15, JSON.stringify(ends));
});
