// The read-back page's talk (channel read-back): when the signed facts
// change under an open talk, that talk goes on over the new page; it is
// never written over.
import 'tsx';
import assert from 'node:assert/strict';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { pageTalk } from './lib/read-back-talk.mjs';
import { talkProblems } from './lib/talks.mjs';

const SEAT = 'quality-reviewer';
const io = (key) => ({ seat: SEAT, order: 'J-test', system: '',
  task: `brief ${key}`,
  actions: ['client-message'], faults: () => [], key });
const page = (n) => ({ summary: `page ${n}`, facts: { n } });

test('facts that change under an open talk do not drop it', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const state = {};
  let n = 0;
  let lost = true;
  const ask = async ({ seat }) => {
    if (seat === SEAT) return { text: JSON.stringify(page(n += 1)) };
    if (lost) throw new Error('the confirming run failed');
    return { text: '{"settled":true,"words":"It is the signed brief."}' };
  };
  await assert.rejects(pageTalk(io('a'), { ask }, state), /run failed/);
  const [was] = state.talks;
  assert.notEqual(was.state, 'confirmed');
  lost = false;
  // a call that broke waits 10 minutes before that seat is called again
  t.mock.timers.tick(10 * 60_000);
  const got = await pageTalk(io('b'), { ask }, state);
  assert.equal(got.talks.length, 1);
  assert.equal(got.talks[0].id, was.id);
  assert.equal(got.talks[0].state, 'confirmed');
  assert.equal(got.got.summary, 'page 2');
});

test('facts that come back do not pass a new page unasked', async () => {
  const state = {};
  let n = 0;
  let asked = 0;
  const ask = async ({ seat }) => {
    if (seat === SEAT) return { text: JSON.stringify(page(n += 1)) };
    asked += 1;
    return { text: '{"settled":true,"words":"It is the signed brief."}' };
  };
  await pageTalk(io('a'), { ask }, state);
  await pageTalk(io('b'), { ask }, state);
  const got = await pageTalk(io('a'), { ask }, state);
  assert.equal(got.got.summary, 'page 3');
  assert.equal(asked, 3);
  assert.equal(new Set(got.talks.map((t) => t.id)).size, 3);
  // the same facts again, after a stop: the page is not asked twice
  await pageTalk(io('a'), { ask }, state);
  assert.equal(asked, 3);
});

test('a ruling that does not stand writes the page again', async () => {
  const state = {};
  let n = 0;
  const ask = async ({ seat, system }) => {
    if (seat === SEAT && /ruling/.test(system)) {
      return { text: had('I write it as ruled.') };
    }
    if (seat === SEAT) return { text: JSON.stringify(page(n += 1)) };
    if (/did not agree/.test(system)) {
      return { text: ruled('Say the date.', false) };
    }
    if (/this ruling/.test(system)) return { text: had('I have it.') };
    return { text: '{"settled":false,"words":"The date is missing."}' };
  };
  const got = await pageTalk(io('a'), { ask }, state);
  const [talk] = got.talks;
  assert.equal(talk.stands, false);
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.turns.at(-1).text, 'New work came on the ruling.');
  assert.equal(got.got.summary, `page ${n}`);
});

test('the same page after a ruling against it holds the talk', async () => {
  const sent = [];
  const ask = async ({ seat, system, task }) => {
    if (/this ruling/.test(system)) return { text: had('I have it.') };
    if (/did not agree/.test(system)) {
      return { text: ruled('Say the date.', false) };
    }
    if (seat === SEAT) {
      sent.push(task);
      return { text: JSON.stringify(page(1)) };
    }
    return { text: '{"settled":false,"words":"The date is missing."}' };
  };
  const got = await pageTalk(io('a'), { ask }, {});
  assert.match(sent.at(-1), /Say the date\./);
  assert.equal(got.talks[0].acted, undefined);
  assert.equal(talkProblems(got.talks).length, 1);
});

test('a ruled page not written again stays the talk when facts change',
  async () => {
    const state = {};
    let n = 0;
    let rulings = 0;
    const ask = async ({ seat, system }) => {
      if (seat === SEAT && /ruling/.test(system)) {
        return { text: had('I write it as ruled.') };
      }
      // once ruled on, the seat writes nothing readable for the first facts
      if (seat === SEAT) {
        const blank = rulings && state.key === 'a';
        return { text: blank ? '' : JSON.stringify(page(n += 1)) };
      }
      if (/did not agree/.test(system)) {
        rulings += 1;
        return { text: ruled('Say the date.', false) };
      }
      if (/this ruling/.test(system)) return { text: had('I have it.') };
      return { text: '{"settled":false,"words":"The date is missing."}' };
    };
    await assert.rejects(pageTalk(io('a'), { ask }, state));
    const [was] = state.talks;
    assert.equal(was.state, 'confirmed');
    assert.equal(was.acted, undefined);
    await pageTalk(io('b'), { ask }, state).catch(() => {});
    assert.equal(state.talks.length, 1, 'no new talk');
    assert.equal(rulings, 1, 'no new ruling');
  });
