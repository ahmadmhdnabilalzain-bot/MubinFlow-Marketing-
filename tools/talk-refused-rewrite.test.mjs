// A ruled rewrite that changes nothing is not filed as applied: the talk
// holds the step (copy review and the brief's Arabic).
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { confirmBrief } from './lib/brief-arabic-talk.mjs';
import { BRIEF_ARABIC_SEAT, briefArabic } from './lib/brief-arabic.mjs';
import { copyTalk } from './lib/copy-review-talk.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { talkProblems } from './lib/talks.mjs';

const ORDER = 'Say what the facts hold.';
const rule = async () => ruled(ORDER, false);
const applied = (talks) => talks[0].turns.some((t) => /applied|New work/
  .test(t.text));

async function copy(rewritten) {
  const page = (english) => ({ name: 'Home', en: { english } });
  const record = { talks: jobTalks(), refused: {}, sentBack: [],
    open: { Home: { points: 40, faults: ['no proof'] } } };
  const next = [page('v1')];
  await copyTalk(record, next, { rule,
    have: async () => had('I have it.'),
    confirm: async (pages) => (pages[0].en.english === 'v2'
      ? '## Home\n1: mended' : '## Home\n1: not, it still claims it'),
    rewrite: async (_, why) => (why.includes(ORDER) ? rewritten(page)
      : page('v1')) });
  return record.talks;
}

test('copy review: a refused ruled rewrite holds', async () => {
  const talks = await copy(() => {
    throw new Error('still wrong after 2 repairs');
  });
  assert.equal(talkProblems(talks).length, 1);
  assert.ok(!applied(talks), 'filed as applied');
});

test('copy review: a new page meets the ruling', async () => {
  const talks = await copy((page) => page('v2'));
  assert.deepEqual(talkProblems(talks), []);
  assert.ok(applied(talks));
});

async function brief(again) {
  let n = 0;
  let last = 'old';
  const kept = { talks: jobTalks(), open: [] };
  const ask = async (q) => {
    // the writer checks the changed Arabic on the ruling and takes it
    if (q.task.includes('"new"')) {
      return { text:
        '{"settled":true,"putRight":true,"words":"meant now"}' };
    }
    if (/"stands"/.test(q.system + q.task)) return { text: await rule() };
    if (/"confirmed"/.test(q.system)) return { text: had('I have it.') };
    return { text: JSON.stringify({ settled: false, words: 'not meant',
      open: [{ id: 'line-1', why: 'wrong sense' }] }) };
  };
  // a held brief stops its caller
  await confirmBrief({ id: 'c1', lines: ['Open daily.'], ar: ['old'], kept,
    ask, seat: BRIEF_ARABIC_SEAT, translate: async (_, why) => {
      // a new text each round; `again` of 'old' repeats the ruled one
      if (!why.includes(ORDER)) last = `old${n += 1}`;
      return { ar: [why.includes(ORDER) && again !== 'old' ? again : last] };
    } }).catch((e) => {
    if (!/ruled and not acted on/.test(e.message)) throw e;
  });
  return kept.talks;
}

test('brief Arabic: the same Arabic again holds', async () => {
  const talks = await brief('old');
  assert.equal(talkProblems(talks).length, 1);
  assert.ok(!applied(talks), 'filed as applied');
});

test('brief Arabic: new Arabic meets the ruling', async () => {
  const talks = await brief('new');
  assert.deepEqual(talkProblems(talks), []);
});

test('a held brief files nothing and later runs buy nothing', async () => {
  let order = {};
  const bought = [];
  let takes = 0;
  const ask = async (q) => {
    bought.push(q.seat);
    if (q.task.startsWith('["')) {
      // new each round; on the ruling, the refused one again
      if (!q.system.includes('The ruling, which you follow')) takes += 1;
      return { text: `["مرحبا${'ا'.repeat(takes)}"]` };
    }
    if (/"stands"/.test(q.system + q.task)) return { text: await rule() };
    if (/"confirmed"/.test(q.system)) return { text: had('I have it.') };
    return { text: JSON.stringify({ settled: false, words: 'not meant',
      open: [{ id: 'line-1', why: 'wrong sense' }] }) };
  };
  const counts = [];
  for (let run = 0; run < 4; run += 1) {
    const before = bought.length;
    await assert.rejects(briefArabic(order, ['Open daily.'], 1,
      { ask, keep: (o) => { order = o; } }), /ruled and not acted on/);
    counts.push(bought.length - before);
  }
  assert.equal(order.briefArabic, undefined);
  assert.equal(order.arabicQueue, undefined);
  assert.deepEqual(counts.slice(2), [0, 0]);
});
