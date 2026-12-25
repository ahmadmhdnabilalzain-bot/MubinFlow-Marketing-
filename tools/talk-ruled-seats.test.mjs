// A ruling that the work does not stand (4rd): the maker is handed the
// ruling's words, and only new work closes the talk.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sheetTalk } from './lib/document-sheet-talk.mjs';
import { readComment } from './lib/comment-reading.mjs';
import { chooseViews } from './lib/screen-choice.mjs';

const RULED = 'Name the price in dirhams.';
const no = '{"settled":false,"words":"still open"}';
const ruling = JSON.stringify({ stands: false, words: RULED });
const have = '{"confirmed":true,"words":"I have it."}';
const moves = (step) => (step === 'rule' ? ruling
  : step === 'have' ? have : no);
const ofTask = (system, task) => (/Rule on|did not agree/.test(
  `${system}${task}`) ? ruling : /have this ruling/.test(`${system}${task}`)
  ? have : no);

async function sheet(change) {
  const held = { talks: [], sheet: ['one'], save: async () => {} };
  const asked = [];
  const run = sheetTalk(held, 's/1', 'the file', {
    check: async () => ({ lost: ['a date'], wrong: [], said: 'a date' }),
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
  const talks = [];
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

test('comment reading: only a new reading is acted', async () => {
  const r = await comment(false);
  assert.ok(r.asked.at(-1).includes(RULED));
  assert.ok(!r.talk.acted);
  assert.ok((await comment(true)).talk.acted);
});

async function screens(change) {
  const held = { rounds: [], talks: [] };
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
    const held = { rounds: [], talks: [] };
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
