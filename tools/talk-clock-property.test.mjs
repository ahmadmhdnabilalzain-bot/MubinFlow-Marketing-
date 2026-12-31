// The clock of a ruled talk, on random runs over five days: each party at
// each call says yes, asks the same or something new, says nothing or
// throws, with restarts in between. Whoever owes is called again in time,
// nobody is called too soon, and only a yes of both ends the talk.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../packages/engine/src/marketing/index.ts';
import { pointed, pointedSeats } from './lib/points-testkit.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const T0 = Date.parse('2026-12-01T09:00:00.000Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const DAYS = 5, END = DAYS * 1440, TICK = 10;
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';
/** A party that owes is called within the longest gap and two ticks. */
const LATEST = 360 + 2 * TICK;

function dice(seed) {
  let x = seed * 2654435761 % 4294967296 || 1;
  return (n) => {
    x = (x ^ (x << 13)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ (x << 5)) >>> 0;
    return x % n;
  };
}

/** Each party's habit for one run: most runs have one odd party. */
const HABITS = ['yes', 'same', 'new', 'mute', 'throw', 'mixed'];

function world(seed) {
  const roll = dice(seed);
  const habit = { [ASKER]: HABITS[roll(6)], [MAKER]: HABITS[roll(6)],
    ruler: ['yes', 'yes', 'mute', 'throw', 'mixed'][roll(5)] };
  const seen = { at: 0, calls: [], asked: 0, rulings: 0, said: [] };
  const act = (who) => (habit[who] === 'mixed'
    ? HABITS[roll(5)] : habit[who]);
  const note = (who) => {
    const a = act(who);
    seen.calls.push({ who, at: seen.at,
      failed: a === 'mute' || a === 'throw' });
    return a;
  };
  const rule = async () => {
    const a = note('ruler');
    if (a === 'throw') throw new Error('the ruler broke');
    return a === 'mute' ? '' : `Keep it warm, ${seen.rulings += 1}.`;
  };
  const have = async (who) => {
    const a = note(who);
    if (a === 'throw') throw new Error(`${who} broke`);
    if (a === 'mute') return { confirmed: false, words: '' };
    if (a === 'yes') return { confirmed: true, words: 'Kept.' };
    const words = a === 'same' ? 'How warm?' : `Question ${seen.asked += 1}?`;
    seen.said.push(words);
    return { confirmed: false, words };
  };
  return { habit, seen, rule, have, roll };
}

const talk = () => r.marketingTalkForced(r.marketingTalkOpen({
  id: 'o1:film', client: 'demo', channel: 'consult', opener: ASKER,
  to: MAKER, question: 'The light is cold.' }, iso(0)));

function engineRoad(w) {
  let t = talk();
  const eng = pointedSeats({ rule: w.rule, have: w.have });
  const up = async (min) => {
    try {
      t = await r.marketingTalkUp(t, eng, () => iso(min),
        (kept) => { t = kept; });
    } catch { /* kept as filed */ }
  };
  return { talk: () => t, tick: async (min) => {
    t = JSON.parse(JSON.stringify(t));
    if (min === 0) return up(min);
    const due = r.marketingTalkWakeAt(t);
    if (!due || Date.parse(due) > T0 + min * 60_000) return;
    t = r.marketingTalkWake(t, iso(min)).talk;
    await up(min);
  } };
}

function toolsRoad(w) {
  let talks = [talk()];
  const order = { approvals: [] };
  return { talk: () => talks[0], tick: async (min) => {
    talks = JSON.parse(JSON.stringify(talks));
    try {
      await unfinished({ talks, on: order, order: 'o1', matter: 'film',
        at: () => iso(min), material: () => 'The film.',
        rule: async () => pointed('ruling',
          { stands: true, words: await w.rule() }),
        have: async (who, t) => pointed('receipt', await w.have(who, t)) });
    } catch { /* held or a seat broke: the talk is kept */ }
  } };
}

const ROADS = { engine: engineRoad, tools: toolsRoad };

/** Who owes something on `t`. */
function owing(t) {
  if (t.state === 'confirmed') return [];
  // the very same question again is the asking side's, not the ruler's
  if (!r.marketingTalkRuled(t) || r.marketingTalkNoes(t)
    .some((s) => !r.marketingTalkRepeats(t, s))) return ['ruler'];
  return r.marketingTalkSides(t);
}

function check(road, seed, w, owed) {
  const label = `${road} seed ${seed} ${JSON.stringify(w.habit)}`;
  for (const who of [ASKER, MAKER, 'ruler']) {
    const at = w.seen.calls.filter((c) => c.who === who).map((c) => c.at);
    const times = [...new Set(at)];
    // never a storm
    assert.ok(times.length <= 12 + 12 * DAYS,
      `${label}: ${who} called at ${times.length} times`);
    soon(w.seen.calls.filter((c) => c.who === who), `${label}: ${who}`);
    // whoever owes is not left waiting past the longest gap
    let last = 0;
    for (const s of owed) {
      if (at.includes(s.min) || !s.who.includes(who)) last = s.min;
      assert.ok(s.min - last <= LATEST,
        `${label}: ${who} owes and was last called at ${last}, ${s.min}`);
    }
  }
}

/** After a time that ended in silence or failure the next waits 10, then
 * 50, then 300 minutes; an answer starts the count again. */
function soon(calls, label) {
  const times = [...new Set(calls.map((c) => c.at))].map((at) => {
    const of = calls.filter((c) => c.at === at);
    return { at, failed: of.at(-1).failed, spoke: of.some((c) => !c.failed) };
  });
  let n = 0;
  times.forEach((now, i) => {
    const was = times[i - 1];
    if (!was) return;
    n = was.failed ? (was.spoke ? 1 : n + 1) : 0;
    const gap = n ? [10, 50, 300][Math.min(n, 3) - 1] : 0;
    assert.ok(now.at - was.at >= gap,
      `${label} called again at ${now.at} after ${was.at}, ${n} unanswered`);
  });
}

async function run(road, seed) {
  const w = world(seed);
  const x = ROADS[road](w);
  const owed = [];
  for (let min = 0; min <= END; min += TICK) {
    w.seen.at = min;
    await x.tick(min);
    const t = x.talk();
    // words are never cut: all a side asked is on the talk
    const held = new Set(t.turns.map((y) => y.text));
    const lost = w.seen.said.filter((q) => !held.has(q));
    assert.deepEqual(lost, [], `${road} seed ${seed}: words lost at ${min}`);
    owed.push({ min, who: owing(t) });
    if (t.state === 'confirmed') {
      const yes = t.turns.filter((y) => y.kind === 'confirm').map((y) => y.by);
      assert.ok([ASKER, MAKER].every((s) => yes.includes(s)),
        `${road} seed ${seed}: ended without both yes`);
      break;
    }
  }
  check(road, seed, w, owed);
}

for (const road of Object.keys(ROADS)) {
  test(`${road}: two hundred random runs keep every clock`, async () => {
    const bad = [];
    for (let seed = 1; seed <= 200; seed += 1) {
      try {
        await run(road, seed);
      } catch (e) {
        bad.push(e.message.slice(0, 200));
      }
    }
    assert.equal(bad.length, 0, `${bad.length} runs fail:\n`
      + bad.slice(0, 8).join('\n'));
  });
}
