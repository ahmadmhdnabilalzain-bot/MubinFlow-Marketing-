// A ruling that the work does not stand (4rd): the maker is handed the
// ruling's words, and only new work closes the talk.
import { jobTalks } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { sheetTalk } from './lib/document-sheet-talk.mjs';
import { readComment } from './lib/comment-reading.mjs';
import { chooseViews } from './lib/screen-choice.mjs';

const RULED = 'Name the price in dirhams.';
const no = '{"settled":false,"words":"still open"}';
// the checker's finding, `said` being its reply as it came
const FOUND = { lost: ['a date'], wrong: [],
  said: '{"lost":["a date"],"wrong":[]}' };
const ruling = JSON.stringify({ stands: false, words: RULED });
const have = '{"confirmed":true,"words":"I have it."}';
const moves = (step) => (step === 'rule' ? ruling
  : step === 'have' ? have : no);
const ofTask = (system, task) => (/Rule on|did not agree/.test(
  `${system}${task}`) ? ruling : /have this ruling/.test(`${system}${task}`)
  ? have : no);

async function sheet(change) {
  const held = { talks: jobTalks(), sheet: ['one'], save: async () => {} };
  const asked = [];
  const run = sheetTalk(held, 's/1', 'the file', {
    check: async () => FOUND,
    mend: async (_, text) => {
      asked.push(text);
      return change && text.includes(RULED) ? ['one', 'two'] : ['one'];
    },
    keep: (raw) => raw,
    ask: async (q) => ({ text: ofTask(q.system, q.task) }) });
  await run.catch(() => {});
  return { talk: held.talks[0], asked };
}

test('document sheet: the writer is handed the ruling', async () => {
  const r = await sheet(false);
  assert.ok(r.asked.at(-1).includes(RULED));
  assert.ok(!r.talk.acted);
  assert.ok((await sheet(true)).talk.acted);
});

async function comment(change) {
  const talks = jobTalks();
  const asked = [];
  await readComment({ comment: 'make it bolder', piece: 'p', told: {},
    service: 'website', model: 'm', keep: { talks, id: 'c/1' },
    ask: async (q) => {
      if (!q.task.includes('"earlierWishes"')) {
        return { text: ofTask(q.system, q.task) };
      }
      asked.push(q.task);
      const about = change && q.task.includes(RULED) ? 'title' : 'colour';
      return { text: JSON.stringify({ about_piece: [about] }) };
    } }).catch(() => {});
  return { talk: talks[0], asked };
}

test('comment reading: a ruling not acted on holds it', async () => {
  const talks = jobTalks();
  await assert.rejects(readComment({ comment: 'make it bolder', piece: 'p',
    told: {}, service: 'website', model: 'm', keep: { talks, id: 'c/1' },
    ask: async (q) => ({ text: q.task.includes('"earlierWishes"')
      ? '{"about_piece":["colour"]}' : ofTask(q.system, q.task) }) }),
  /the ruling is not acted on: the reading is held/);
});

test('comment reading: only a new reading is acted', async () => {
  const r = await comment(false);
  assert.ok(r.asked.at(-1).includes(RULED));
  assert.ok(!r.talk.acted);
  assert.ok((await comment(true)).talk.acted);
});

async function screens(change) {
  const held = { rounds: [], talks: jobTalks() };
  const screens = ['home', 'list'].map((id) => ({ id,
    bytes: Buffer.from(id) }));
  const asked = [];
  await chooseViews({ name: 'P', does: 'runs work', screens }, { held,
    ask: async (q) => {
      if (q.seat === 'talk') return { text: ofTask(q.system, q.task) };
      if (q.seat === 'choose') {
        asked.push(q.task);
        const id = change && q.task.includes(RULED) ? 'list' : 'home';
        return { text: JSON.stringify({ views: [id], why: 'work' }) };
      }
      if (q.seat === 'read') return { text: '{"says":"a list of work"}' };
      return { text: '{"verdict":"right","why":"clear"}' };
    } }).catch(() => {});
  return { talk: held.talks.at(-1), asked };
}

test('screen check: the director is ruled and must choose anew', async () => {
  const run = async (change) => {
    const held = { rounds: [], talks: jobTalks() };
    const screens = ['home', 'list'].map((id) => ({ id,
      bytes: Buffer.from(id) }));
    await chooseViews({ name: 'P', does: 'runs work', screens }, { held,
      ask: async (q) => {
        if (q.seat === 'talk') return { text: ofTask(q.system, q.task) };
        if (q.seat === 'choose') {
          const id = change && q.task.includes(RULED) ? 'list' : 'home';
          return { text: JSON.stringify({ views: [id], why: 'work' }) };
        }
        if (q.seat === 'read') return { text: '{"says":"a list"}' };
        return { text: '{"verdict":"vague","why":"unclear"}' };
      } }).catch(() => {});
    return held.talks[0];
  };
  assert.ok(!(await run(false)).acted);
  assert.ok((await run(true)).acted);
});

test('screen choice: the same views again are not acted', async () => {
  const r = await screens(false);
  assert.ok(r.asked.at(-1).includes(RULED));
  assert.ok(!r.talk.acted);
  assert.ok((await screens(true)).talk.acted);
});

const SCREENS = ['home', 'list'].map((id) => ({ id,
  bytes: Buffer.from(id) }));

/** The director keeps `home` until ruling try `newOn`, then `list`. */
function director(verdict, newOn) {
  const asked = [];
  return { asked, ask: async (q) => {
    if (q.seat === 'talk') return { text: ofTask(q.system, q.task) };
    if (q.seat === 'choose') {
      if (q.task.includes(RULED)) asked.push(q.task);
      const id = asked.length >= newOn ? 'list' : 'home';
      return { text: JSON.stringify({ views: [id], why: 'work' }) };
    }
    if (q.seat === 'read') return { text: '{"says":"a list"}' };
    return { text: JSON.stringify({ verdict, why: 'so' }) };
  } };
}

test('screen: a second try asks the director again', async () => {
  for (const verdict of ['vague', 'right']) {
    const held = { rounds: [], talks: jobTalks() };
    const d = director(verdict, 2);
    for (let run = 0; run < 2; run += 1) {
      await chooseViews({ name: 'P', does: 'd', screens: SCREENS },
        { held, ask: d.ask }).catch(() => {});
    }
    assert.equal(d.asked.length, 2, verdict);
    assert.ok(held.talks.at(-1).acted, verdict);
  }
});

/** A save that dies the first time `done()` is already true. */
const dies = (done) => {
  let dead = false;
  return async () => {
    if (!dead && done()) {
      dead = true;
      throw new Error('the run died');
    }
  };
};

test('screen: a run that dies after the new choice still acts', async (t) => {
  // a broken call is due again on the clock, ten minutes on
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  t.after(() => mock.timers.reset());
  const held = { rounds: [], talks: jobTalks() };
  held.save = dies(() => held.rounds.at(-1)?.views[0] === 'list');
  const d = director('vague', 1);
  const run = () => chooseViews({ name: 'P', does: 'd', screens: SCREENS },
    { held, ask: d.ask });
  await assert.rejects(run(), /the run died/);
  mock.timers.setTime(Date.now() + 11 * 60_000);
  await run().catch(() => {});
  assert.equal(d.asked.length, 1, 'the saved choice is not paid for twice');
  assert.ok(held.talks[0].acted);
});

test('sheet: a run that dies after the mend still acts', async (t) => {
  // a broken call is due again on the clock, ten minutes on
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  t.after(() => mock.timers.reset());
  const held = { talks: jobTalks(), sheet: ['one'] };
  held.save = dies(() => held.sheet.length === 2);
  let mends = 0;
  const run = () => sheetTalk(held, 's/1', 'the file', {
    check: async () => FOUND,
    mend: async (_, text) => (text.includes(RULED)
      ? (mends += 1, ['one', 'two']) : ['one']),
    keep: (raw) => raw,
    ask: async (q) => ({ text: ofTask(q.system, q.task) }) });
  await assert.rejects(run(), /the run died/);
  mock.timers.setTime(Date.now() + 11 * 60_000);
  await run();
  assert.equal(mends, 1);
  assert.ok(held.talks[0].acted);
});

test('comment reading: a saved new reading is not read again', async () => {
  const talks = jobTalks();
  let held;
  let asked = 0;
  let dead = false;
  let filed = [];
  const run = () => readComment({ comment: 'make it bolder', piece: 'p',
    told: {}, service: 'website', model: 'm',
    keep: { talks, id: 'c/1', reading: held,
      hold: async (r) => { held = r; },
      save: async () => {
        if (!dead && JSON.stringify(held).includes('title')) {
          dead = true;
          throw new Error('the run died');
        }
        filed = structuredClone(talks);
      } },
    ask: async (q) => {
      if (!q.task.includes('"earlierWishes"')) {
        return { text: ofTask(q.system, q.task) };
      }
      const ruled = q.task.includes(RULED);
      if (ruled) asked += 1;
      return { text: JSON.stringify({
        about_piece: [ruled ? 'title' : 'colour'] }) };
    } });
  await assert.rejects(run(), /the run died/);
  // a new run has only what was saved
  talks.splice(0, talks.length, ...structuredClone(filed));
  await run();
  assert.equal(asked, 1);
  assert.ok(talks[0].acted);
});
