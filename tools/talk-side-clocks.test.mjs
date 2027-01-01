// Each side of a ruled talk has its own clock: a side that repeats never
// hides or delays the other's question or word, at a tick every side due
// is asked, and a yes is for the ruling's own words only. One table of
// cases, eight days, the engine and the tools alike. A road is stepped
// only where its clock says a talk is due; one case takes every tick.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointed, pointedSeats } from './lib/points-testkit.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { due } from './lib/talk-due.mjs';

const T0 = Date.parse('2026-12-01T09:00:00.000Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const DAY = 1440, DAYS = 8;
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';

const talk = () => r.marketingTalkForced(r.marketingTalkOpen({
  id: 'o1:film', client: 'demo', channel: 'consult', opener: ASKER,
  to: MAKER, question: 'The light is cold.' }, iso(0)));

/** `repeat`: one question for ever; `new`: a new one each time; `then`:
 * the same until day 3, then yes; `mute`: no words at all. */
const SIDE = {
  repeat: () => ({ confirmed: false, words: 'How warm?' }),
  new: (min, n) => ({ confirmed: false, words: `Question ${n}?` }),
  mute: () => ({ confirmed: false, words: '' }),
  then: (min) => (min < 3 * DAY ? SIDE.repeat()
    : { confirmed: true, words: 'Kept.' }),
};

function seats(kinds) {
  const seen = { at: 0, calls: { [ASKER]: [], [MAKER]: [] }, rulings: 0 };
  return { seen,
    rule: async () => `Keep it warm, ${seen.rulings += 1}.`,
    have: async (who) => {
      seen.calls[who].push(seen.at);
      const kind = kinds[who === ASKER ? 0 : 1];
      return SIDE[kind](seen.at, seen.calls[who].length);
    } };
}

function engineRoad(s) {
  let t = talk();
  const eng = pointedSeats({ rule: s.rule, have: s.have });
  const up = async (min) => {
    t = r.marketingTalkEnded(await r.marketingTalkUp(t, eng, () => iso(min),
      () => undefined), iso(min));
  };
  return { state: () => t.state, start: () => up(0),
    quiet: (min) => {
      const next = r.marketingTalkWakeAt(t);
      return !next || Date.parse(next) > T0 + min * 60_000;
    },
    tick: async (min) => {
      // a restart before every tick
      t = JSON.parse(JSON.stringify(t));
      const due = r.marketingTalkWakeAt(t);
      if (!due || Date.parse(due) > T0 + min * 60_000) return;
      t = r.marketingTalkWake(t, iso(min)).talk;
      await up(min);
    } };
}

function toolsRoad(s) {
  let talks = [talk()];
  const order = { approvals: [] };
  const run = async (min) => {
    talks = JSON.parse(JSON.stringify(talks));
    try {
      await unfinished({ talks, on: order, order: 'o1', matter: 'film',
        at: () => iso(min), material: () => 'The film.',
        rule: async () => pointed('ruling',
          { stands: true, words: await s.rule() }),
        have: async (who, t) => pointed('receipt', await s.have(who, t)) });
    } catch (e) {
      if (e.name !== 'TalkHeld') throw e;
    }
  };
  return { state: () => talks[0].state, start: () => run(0), tick: run,
    quiet: (min) => !due(talks[0], iso(min)) };
}

const ROADS = { engine: engineRoad, tools: toolsRoad };
const PAIRS = [['repeat', 'repeat'], ['repeat', 'new'], ['new', 'repeat'],
  ['new', 'new'], ['then', 'new'], ['new', 'then'], ['repeat', 'then'],
  ['then', 'then'], ['mute', 'repeat'], ['new', 'mute']];

async function walk(road, kinds, down = () => false, every = false) {
  const s = seats(kinds);
  const x = ROADS[road](s);
  await x.start();
  for (let min = 10; min <= DAYS * DAY; min += 10) {
    if (down(min) || (!every && x.quiet(min))) continue;
    s.seen.at = min;
    await x.tick(min);
  }
  return { s, x };
}

/** A side still asking is asked at least daily and, after the first hours,
 * no more often than the six-hour wake, whatever the other side does. */
function paced(calls, who, label) {
  // three askings of a silent seat are one time
  const late = [...new Set(calls[who].filter((m) => m > DAY))];
  const gaps = late.slice(1).map((m, i) => m - late[i]);
  assert.ok(late.length > 20, `${label}: ${who} asked ${late.length}`);
  assert.ok(gaps.every((g) => g >= 300 && g <= 420),
    `${label}: ${who} gaps ${[...new Set(gaps)]}`);
}

function judged(kinds, { s, x }, label) {
  [ASKER, MAKER].forEach((who, i) => {
    // a ruling in new words asks the side that took the last one again
    // (rule a), on the same pacing
    if (kinds[i] !== 'then' || kinds.includes('new')) {
      return paced(s.seen.calls, who, label);
    }
    const last = s.seen.calls[who].at(-1);
    assert.ok(last >= 3 * DAY && last < 4 * DAY,
      `${label}: ${who} took at ${last}`);
  });
  const done = kinds.every((k) => k === 'then');
  assert.equal(x.state() === 'confirmed', done, `${label}: ${x.state()}`);
}

for (const road of Object.keys(ROADS)) {
  for (const kinds of PAIRS) {
    test(`${road}: ${kinds.join(' and ')}`, async () => {
      judged(kinds, await walk(road, kinds), `${road} ${kinds}`);
    });
  }
  test(`${road}: every tick, one repeating and one new`, async () => {
    const kinds = ['repeat', 'new'];
    judged(kinds, await walk(road, kinds, undefined, true), road);
  });
  test(`${road}: days down, then on`, async () => {
    const down = (m) => m > DAY && m < 3 * DAY;
    const { s } = await walk(road, ['repeat', 'new'], down);
    for (const who of [ASKER, MAKER]) {
      assert.ok(s.seen.calls[who].some((m) => m >= 3 * DAY && m < 4 * DAY));
    }
  });
}
