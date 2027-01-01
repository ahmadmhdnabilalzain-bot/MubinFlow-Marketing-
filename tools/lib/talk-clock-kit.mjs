// The random seats and the rules of a talk's clock, held once for every
// road a talk can be driven by. Nothing here copies a road's own logic.
import assert from 'node:assert/strict';
import * as r from '../../packages/engine/src/marketing/index.ts';

export const T0 = Date.parse('2026-12-07T09:00:00.000Z');
export const iso = (min) => new Date(T0 + min * 60_000).toISOString();
export const DAYS = 5, TICK = 10, END = DAYS * 1440;
/** Uneven passes come 10 to 25 minutes apart. */
export const WIDEST = 25;
export const uneven = (seed) => {
  const roll = dice(seed + 104729);
  return () => TICK + roll(WIDEST - TICK + 1);
};
export const ROLES = ['asker', 'maker', 'ruler'];
const HABITS = ['yes', 'same', 'new', 'mute', 'throw', 'mixed',
  // a repeat then a new question, and a new one then its repeat
  ['same', 'same', 'new'], ['new', 'same', 'same', 'new', 'same']];

export function dice(seed) {
  let x = seed * 2654435761 % 4294967296 || 1;
  return (n) => {
    x = (x ^ (x << 13)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ (x << 5)) >>> 0;
    return x % n;
  };
}

/** `fixed` gives a role one habit, or a list: one for each instant it is
 * called at, the last for good. `crash`: the process dies inside some
 * calls, after their record. */
export function world(seed, fixed = {}, crash = false, each = false) {
  const roll = dice(seed);
  const habit = { asker: HABITS[roll(8)], maker: HABITS[roll(8)],
    ruler: ['yes', 'yes', 'mute', 'throw', 'mixed'][roll(5)], ...fixed };
  const seen = { at: 0, calls: [], asked: 0, rulings: 0, dead: false };
  const times = { asker: new Set(), maker: new Set(), ruler: new Set() };
  const dies = dice(seed + 7919);
  const next = (who) => {
    const h = habit[who];
    // `each`: a seat's script moves on with every call of it, so a road
    // that asks twice in one pass gets no step over again
    const n = each ? seen.calls.filter((c) => c.who === who).length
      : times[who].add(seen.at).size - 1;
    if (Array.isArray(h)) return h[Math.min(n, h.length - 1)];
    return h === 'mixed' ? HABITS[roll(5)] : h;
  };
  /** What `who` does when called: its words, '' for silence, or throws. */
  const call = (who) => {
    let did = next(who);
    if (crash && dies(12) === 0) did = 'crash';
    const failed = ['mute', 'throw', 'crash'].includes(did);
    seen.calls.push({ who, at: seen.at, did, failed });
    if (did === 'crash') {
      seen.dead = true;
      throw new Error('the process died');
    }
    if (did === 'throw') throw new Error(`${who} broke`);
    if (did === 'mute') return { words: '', yes: false };
    if (who === 'ruler') {
      return { words: `Keep it warm, ${seen.rulings += 1}.`, yes: true };
    }
    if (did === 'yes') return { words: 'Kept as ruled.', yes: true };
    return { yes: false, words: did === 'same'
      ? 'How warm?' : `Question ${seen.asked += 1}?` };
  };
  return { habit, seen, call };
}

/** A store that can die: after it nothing of the pass is read or filed. */
export const mortal = (store, w) => new Proxy(store, { get: (t, k) => {
  const v = Reflect.get(t, k);
  if (typeof v !== 'function') return v;
  return (...a) => (w.seen.dead
    ? Promise.reject(new Error('the process died')) : v.apply(t, a));
} });

const USAGE = { inputTokens: 1, outputTokens: 1, cachedTokens: 0 };
const played = (calls) => ({ calls, usage: USAGE, actualCost: 1 });

/** The script maker for the app's scripted runner: a talk task's seat
 * answers with the product's own tools, or with no call at all. */
export function talkScript(w, ids, other) {
  return (t) => {
    if (t.artifact !== 'consult') return other(t);
    const close = (talk, settled, words) => ({ tool: 'talk_close',
      input: { client: ids.client, talk, settled, words } });
    // the talk that tells Operations of a matter gone up
    if (t.key !== ids.talk) {
      return played(t.agent !== 'operations-manager' ? []
        : [close(t.key, true, 'I have it and will chase.')]);
    }
    const who = t.agent === ids.asker ? 'asker'
      : t.agent === ids.maker ? 'maker' : 'ruler';
    const got = w.call(who);
    if (!got.words) return played([]);
    return played([who !== 'ruler'
      ? close(ids.talk, got.yes, got.words)
      : { tool: 'consult_answer', input: { client: ids.client,
        consult: ids.talk, answer: got.words, stands: true } }]);
  };
}

/** A side's yes stands while every ruling after it only answered a
 * question asked since the ruling before. */
function yesStands(turns, side) {
  const at = turns.findLastIndex((x) => x.by === side
    && ['confirm', 'again'].includes(x.kind));
  if (turns[at]?.kind !== 'confirm') return false;
  let asked = false;
  return turns.every((x, i) => {
    if (x.kind === 'again') asked = true;
    if (x.kind !== 'ruling') return true;
    const answered = asked;
    asked = false;
    return i < at || answered;
  });
}

/** Who owes something on `t`, reckoned from its turns alone: a test that
 * asked the code under test would see nothing. */
export function owing(t) {
  if (t.state === 'confirmed') return [];
  // not gone up: the answer is the maker's to give, then the asker's to take
  if (!t.ruler) return [t.state === 'open' ? 'maker' : 'asker'];
  const ruled = t.turns.findLastIndex((x) => x.kind === 'ruling');
  const no = (x) => x.kind === 'again' && [t.asker, t.to].includes(x.by);
  const before = t.turns.slice(0, Math.max(ruled, 0)).filter(no);
  const open = t.turns.slice(ruled + 1).filter(no);
  // the ruler owes a ruling, or an answer to any question not yet answered
  if (ruled < 0 || open.some((x) => !before
    .some((y) => y.by === x.by && y.text === x.text))) return ['ruler'];
  return [[t.asker, 'asker'], [t.to, 'maker']]
    .filter(([s]) => !yesStands(t.turns, s)).map(([, role]) => role);
}

/** After a time that ended in silence or failure the next waits 10, then
 * 50, then 300 minutes; an answer starts the count again. */
export function soon(calls, label) {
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

const kind = (why) => why.replace(/\d+/g, 'N');

/** Every broken rule of a run, each named once, so one fault does not
 * hide the next. */
export function check(w, owed, bad, cuts = [], widest = TICK) {
  // a party that owes is called within the longest gap and two passes
  const latest = 360 + 2 * widest;
  const rule = (ok, why) => {
    if (!ok && !bad.some((x) => kind(x) === kind(why))) bad.push(why);
  };
  for (const who of ROLES) {
    const calls = w.seen.calls.filter((c) => c.who === who);
    const times = [...new Set(calls.map((c) => c.at))];
    rule(times.length <= 12 + 12 * DAYS,
      `${who} storm: called at ${times.length} times`);
    // the one handed up to is another seat: its gaps start afresh
    const at = who === 'ruler' ? [0, ...cuts] : [0];
    at.forEach((from, i) => {
      try {
        soon(calls.filter((c) => c.at >= from
          && c.at < (at[i + 1] ?? Infinity)), who);
      } catch (e) {
        rule(false, e.message);
      }
    });
    // one pass asks a party that gives nothing once, the first round too
    for (const at of times) {
      const quiet = calls.filter((c) => c.at === at && c.failed).length;
      rule(quiet <= 1, `${who} asked ${quiet} times in one pass at ${at}`);
    }
    let last = 0;
    for (const s of owed) {
      if (times.includes(s.min) || !s.who.includes(who)) last = s.min;
      rule(s.min - last <= latest,
        `${who} left waiting: last called at ${last}, now ${s.min}`);
    }
  }
}

/** A run of `road` to its end or `until`, every rule checked. A road is
 * `talk()` and `tick(min)`, one pass of a freshly started process. */
export async function drive(w, road, until = END, step = () => TICK,
  widest = TICK) {
  const owed = [], bad = [], cuts = [];
  const start = await road.talk();
  // rulings of a history are not new at the first pass
  let ruler = start.ruler, from = 0;
  let rulings = start.turns.filter((y) => y.kind === 'ruling').length;
  for (let min = 0; min <= until; min += step()) {
    Object.assign(w.seen, { at: min, dead: false });
    await road.tick(min);
    w.seen.dead = false;
    const t = await road.talk();
    const ruled = t.turns.filter((y) => y.kind === 'ruling').length;
    if (t.ruler !== ruler) {
      // only silences move the matter up, never a failure
      const mute = w.seen.calls.slice(from)
        .filter((c) => c.who === 'ruler' && c.did === 'mute');
      const n = new Set(mute.map((c) => c.at)).size;
      if (n < 4) bad.push(`handed up at ${min} after ${n} silences`);
      cuts.push(min);
      [ruler, from] = [t.ruler, w.seen.calls.length];
    }
    if (ruled !== rulings) [rulings, from] = [ruled, w.seen.calls.length];
    owed.push({ min, who: owing(t) });
    if (t.state === 'confirmed') {
      const yes = t.turns.filter((y) => y.kind === 'confirm').map((y) => y.by);
      // a talk that never went up is the asker's alone to close
      if (!(t.ruler ? [t.asker, t.to] : [t.asker])
        .every((s) => yes.includes(s))) {
        bad.push('ended without both yes');
      }
      break;
    }
  }
  check(w, owed, bad, cuts, widest);
  return { owed, bad };
}

/** Seeds `from` to `to`: how many runs broke each rule, with the first
 * seeds, and then some of the runs. */
export async function runs(from, to, one) {
  const bad = [], by = new Map();
  for (let seed = from; seed <= to; seed += 1) {
    const got = await one(seed)
      .catch((e) => [`threw ${e.message}`]);
    for (const x of got) {
      by.set(kind(x), [...by.get(kind(x)) ?? [], seed]);
    }
    if (got.length) bad.push(`seed ${seed}: ${got.join('; ')}`);
  }
  if (!bad.length) return 'no run fails';
  const rules = [...by].map(([k, s]) =>
    `${s.length} runs: ${k} (seeds ${s.slice(0, 6).join(',')})`);
  return [`${bad.length} runs fail`, ...rules, ...bad].join('\n');
}
