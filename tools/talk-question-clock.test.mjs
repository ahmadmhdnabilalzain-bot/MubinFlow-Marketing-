// The very same question after the manager's full answer is no stop
// (LEDGER 5dp): the team has its row at once, the side is asked again by
// the clock as a silent seat is, and nothing needs a person. One table of
// cases, forty days of the clock, the engine and the tools alike.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { marketingTalkWake, marketingTalkWakeAt }
  from '../packages/engine/src/marketing/talk-wake.ts';
import { pointed, pointedSeats } from './lib/points-testkit.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { reopen } from './lib/talk-ruling.mjs';
import { askedBack } from './lib/talk-question.mjs';
import { due } from './lib/talk-due.mjs';

const T0 = Date.parse('2026-12-01T09:00:00.000Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const DAY = 1440, MAKER = 'generation-specialist';

function talk() {
  return r.marketingTalkForced(r.marketingTalkOpen({ id: 'o1:film',
    client: 'demo', channel: 'consult', opener: 'quality-reviewer',
    to: MAKER, question: 'The light is cold.' }, iso(0)));
}

/** The seats of both roads: `maker(min)` is what the maker says then. */
function seats(maker) {
  const seen = { calls: [], rulings: 0, shown: [], at: 0 };
  return { seen,
    rule: async () => (seen.rulings += 1, 'Keep it warm.'),
    have: async (who, t) => {
      if (who !== MAKER) return { confirmed: true, words: 'Kept.' };
      seen.calls.push(seen.at);
      seen.shown.push(t);
      return maker(seen.at);
    } };
}

function engineRoad(s) {
  let t = talk();
  const eng = pointedSeats({ rule: s.rule, have: s.have });
  const up = async (min) => {
    t = r.marketingTalkEnded(await r.marketingTalkUp(t, eng, () => iso(min),
      () => undefined), iso(min));
  };
  return { talk: () => t,
    start: () => up(0),
    tick: async (min) => {
      const due = marketingTalkWakeAt(t);
      if (!due || Date.parse(due) > T0 + min * 60_000) return;
      t = marketingTalkWake(t, iso(min)).talk;
      await up(min);
    },
    row: () => t.state !== 'confirmed'
      && (r.marketingTalkPaced(t) || r.marketingTalkNeedsPerson(t)),
    free: async (min) => {
      t = r.marketingTalkRetry(t, iso(min), { by: 'account-manager',
        words: 'Go on.' });
      await up(min);
    } };
}

function toolsRoad(s) {
  const talks = [talk()], order = { approvals: [] };
  const run = async (min) => {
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
  return { talk: () => talks[0], start: () => run(0), tick: run,
    // a "stands" that lifts nothing has a row of its own rule, not this one
    row: () => order.approvals.some((a) => !a.why.includes('not lifted')),
    free: async (min) => {
      talks[0] = reopen(talks[0], 'Go on.');
      await run(min);
    } };
}

const ROADS = { engine: engineRoad, tools: toolsRoad };
const SAME = { confirmed: false, words: 'How warm?' };
const YES = { confirmed: true, words: 'I warm the light.' };

/** Ten-minute ticks from `from` to `to` days, until the talk closes. */
async function days(road, s, from, to) {
  for (let min = from * DAY + 10; min <= to * DAY; min += 10) {
    if (road.talk().state === 'confirmed') return;
    s.seen.at = min;
    await road.tick(min);
  }
}

for (const [name, make] of Object.entries(ROADS)) {
  const on = (maker) => {
    const s = seats(maker);
    return { s, road: make(s) };
  };
  test(`${name}: a question repeated for days, then taken`, async () => {
    const { s, road } = on((min) => (min < 3 * DAY ? SAME : YES));
    await road.start();
    assert.equal(road.row(), true, 'the team row at once');
    // the ruling, then the manager's answer to the question
    assert.deepEqual([s.seen.calls.length, s.seen.rulings], [2, 2]);
    await days(road, s, 0, 40);
    assert.equal(road.talk().state, 'confirmed');
    assert.equal(road.row(), false, 'the row closes itself');
    assert.equal(s.seen.rulings, 2);
    assert.ok(s.seen.calls.at(-1) <= 3 * DAY + 360);
    const shown = JSON.stringify(s.seen.shown.at(-1));
    for (const part of ['Keep it warm.', 'How warm?']) {
      assert.ok(shown.includes(part), part);
    }
  });
  test(`${name}: never taken, no spin, as few calls as silence`, async () => {
    const { s, road } = on(() => SAME);
    await road.start();
    for (let n = 0; n < 10; n += 1) await road.tick(0);
    assert.equal(s.seen.calls.length, 2, 'ten runs call no seat');
    await days(road, s, 0, 40);
    assert.equal(road.row(), true);
    const mute = on(() => ({ confirmed: true, words: ' ' }));
    await mute.road.start();
    await days(mute.road, mute.s, 0, 40);
    // the one call over: its question was answered, new matter at once
    assert.equal(s.seen.calls[1], 0);
    assert.deepEqual(s.seen.calls.slice(1), mute.s.seen.calls);
    assert.deepEqual(s.seen.calls.slice(2, 6), [10, 60, 360, 720]);
    assert.equal(s.seen.rulings, 2);
  });
  test(`${name}: a new question after the repeat is answered`, async () => {
    const { s, road } = on((min) => (min === 0 ? SAME : min < DAY
      ? { confirmed: false, words: 'Which lamp?' } : YES));
    await road.start();
    await days(road, s, 0, 2);
    assert.equal(s.seen.rulings, 3);
    assert.equal(road.talk().state, 'confirmed');
  });
  test(`${name}: a person frees it and the side is asked at once`,
    async () => {
      const { s, road } = on(() => SAME);
      await road.start();
      const had = s.seen.calls.length;
      s.seen.at = 5;
      await road.free(5);
      assert.ok(s.seen.calls.length > had);
      assert.equal(s.seen.calls.at(had), 5);
    });
}

/** A ruled talk the maker is to act on. */
function toMake() {
  const t = talk();
  return r.marketingTalkRule({ ...t, ruler: r.marketingTalkRuler(t.asker,
    t.to) }, r.marketingTalkRuler(t.asker, t.to), 'Warm it.', iso(0),
  false).talk;
}

test('work: a question repeated for days, then the work is taken',
  async () => {
    let t = toMake(), min = 0;
    const asked = [];
    const eng = pointedSeats({ rule: async () => 'Keep it warm.',
      have: async () => ({ confirmed: true, words: 'Kept.' }) });
    eng.rule = async () => pointed('ruling',
      { stands: false, words: 'Warm the key light.' });
    eng.take = async () => {
      asked.push(min);
      return min < 3 * DAY ? { takes: false, words: 'How warm?' }
        : { takes: true, words: 'I warm the key light.' };
    };
    const up = async () => {
      t = r.marketingTalkEnded(await r.marketingTalkUp(t, eng,
        () => iso(min), () => undefined), iso(min));
    };
    await up();
    for (min = 10; min <= 5 * DAY; min += 10) {
      const at = marketingTalkWakeAt(t);
      if (!at || Date.parse(at) > T0 + min * 60_000) continue;
      t = marketingTalkWake(t, iso(min)).talk;
      await up();
    }
    assert.ok(t.turns.some((x) => x.text?.startsWith('Takes the ruling:')));
    assert.deepEqual(asked.slice(2, 6), [10, 60, 360, 720]);
    assert.equal(marketingTalkWakeAt(t), undefined);
  });

test('work: the tools\' clock comes back to a repeated question',
  async () => {
    const ruled = toMake();
    const said = { by: MAKER, kind: 'event', at: iso(0),
      text: 'Asks about the ruling: How warm?' };
    // the maker is asked to act only once both have the ruling given again
    const now = ['quality-reviewer', MAKER].reduce((t, side) =>
      r.marketingTalkConfirm(t, side, 'I have it.', iso(0)).talk, { ...ruled,
      turns: [...ruled.turns, said, ruled.turns.at(-1)] });
    let held;
    await askedBack({ r, now, at: () => iso(0), words: 'How warm?',
      later: Symbol(), ask: async () => assert.fail('no manager is asked'),
      hold: (x, by, text, more) => (held = { ...x, turns: [...x.turns,
        { by, kind: 'event', text, at: iso(0), refusal: true, ...more }] }) });
    assert.equal(due(held, iso(9)), false);
    assert.equal(due(held, iso(10)), true);
  });

test('work: a new question at every asking is paced wider, not re-ruled '
  + 'every ten minutes', async () => {
  let t = toMake(), min = 0, n = 0;
  const asked = [], ruled = [];
  const eng = pointedSeats({ rule: async () => 'Keep it warm.',
    have: async () => ({ confirmed: true, words: 'Kept.' }) });
  eng.rule = async () => {
    ruled.push(min);
    return pointed('ruling', { stands: false, words: `Warmer ${min}.` });
  };
  eng.take = async () => {
    asked.push(min);
    return { takes: false, words: `Question ${n += 1}?` };
  };
  const up = async () => {
    t = r.marketingTalkEnded(await r.marketingTalkUp(t, eng,
      () => iso(min), () => undefined), iso(min));
  };
  await up();
  for (min = 10; min <= 5 * DAY; min += 10) {
    const at = marketingTalkWakeAt(t);
    if (!at || Date.parse(at) > T0 + min * 60_000) continue;
    t = marketingTalkWake(t, iso(min)).talk;
    await up();
  }
  const gaps = ruled.slice(1).map((m, i) => m - ruled[i]);
  assert.ok(gaps.length >= 5, `gaps ${gaps}`);
  assert.ok(gaps.slice(-5).every((g) => g === 360), `gaps ${gaps}`);
  assert.ok(ruled.length < 30, `${ruled.length} rulings in five days`);
});

test('work: a person\'s retry asks the maker at once', async () => {
  for (const same of [true, false]) {
    let t = toMake(), min = 0, n = 0, asked = 0;
    const eng = pointedSeats({ rule: async () => 'Keep it warm.',
      have: async () => ({ confirmed: true, words: 'Kept.' }) });
    eng.rule = async () => pointed('ruling',
      { stands: false, words: `Warmer ${n}.` });
    eng.take = async () => {
      asked += 1;
      return { takes: false, words: same ? 'How warm?' : `Q ${n += 1}?` };
    };
    const up = async () => {
      t = r.marketingTalkEnded(await r.marketingTalkUp(t, eng,
        () => iso(min), () => undefined), iso(min));
    };
    await up();
    for (let i = 0; i < 4; i += 1) await up();
    const was = asked;
    min = 1;
    t = r.marketingTalkRetry(t, iso(min));
    await up();
    assert.ok(asked > was, `same ${same}: ${was} then ${asked}`);
  }
});
