// A checker's confirmation is its own words, never its whole reply
// (LEDGER 5dp): the `words` field is filed. A clean reply with none is
// asked once more, then it is that seat's silence: one row, the clock.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { atHome } from './lib/talk-home.mjs';
import { unsettled } from './lib/talk-state.mjs';
import { LATER, settle } from './lib/talks.mjs';

const at = () => '2026-12-01T08:00:00.000Z';

// `json`: the seat was asked for one JSON object; `once`: a reader that
// answers one call a run (approval-talks, rule-talks)
function talk(replies, { json = true, settled, once = false } = {}) {
  const w = { asked: 0, talks: [] };
  let spent = false;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'said-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"approvals":[]}');
  const spec = { id: 'sheet:1', channel: 'document-sheet',
    opener: 'account-manager', answerer: 'client-onboarding', about: 'x',
    answer: 'y', again: async () => LATER,
    read: async () => {
      if (once && spent) return LATER;
      spent = true;
      const reply = replies[Math.min(w.asked, replies.length - 1)];
      w.asked += 1;
      return { settled: settled ?? !reply.includes('"lost":["'), words: reply,
        ...(json ? { json } : {}) };
    } };
  atHome(w.talks, { file: path.join(dir, 'order.json'), job: 'C-0001-J001' });
  w.run = (minutes = 0) => {
    spent = false;
    return settle(w.talks, spec,
      () => new Date(Date.parse(at()) + minutes * 60_000).toISOString());
  };
  w.rows = () => (JSON.parse(fs.readFileSync(path.join(dir, 'order.json'),
    'utf8')).approvals ?? []).length;
  w.said = () => w.talks[0].turns.map((x) => x.text).join('\n');
  return w;
}

test('the words field alone is filed', async () => {
  const w = talk(['{"lost":[],"words":"Nothing is lost."}']);
  await w.run();
  assert.equal(w.talks[0].state, 'confirmed');
  assert.ok(w.said().includes('Nothing is lost.'));
  assert.ok(!w.said().includes('"lost"'));
});

test('a clean object with no words is asked once more', async () => {
  const w = talk(['{"lost":[]}', '{"lost":[],"words":"All there."}']);
  await w.run();
  assert.equal(w.asked, 2);
  assert.equal(w.talks[0].state, 'confirmed');
});

test('still none: the seat is silent, never settled by code', async () => {
  const w = talk(['{"lost":[]}']);
  await w.run();
  assert.equal(w.asked, 2);
  assert.ok(unsettled(w.talks[0]));
  assert.ok(w.talks[0].turns.some((x) => x.silent && x.refusal));
  assert.ok(!w.said().includes('"lost"'));
});

test('a silent seat is read again only at the clock\'s times', async () => {
  const w = talk(['{"lost":[]}']);
  const read = [];
  for (const m of [0, 0, 1, 2, 5, 9, 10, 11, 60, 61, 360]) {
    const was = w.asked;
    await w.run(m);
    if (w.asked > was) read.push([m, w.asked - was]);
  }
  // once, and once more for its words, at each waking
  assert.deepEqual(read, [[0, 2], [10, 2], [60, 2], [360, 2]]);
  assert.equal(w.rows(), 1);
});

test('prose beside an object with no words settles nothing', async () => {
  const w = talk(['Sure. {"lost":[]}']);
  await w.run();
  assert.equal(w.asked, 2);
  assert.ok(unsettled(w.talks[0]));
  assert.ok(!w.said().includes('Sure.'));
});

test('prose beside an object: its words field alone is filed', async () => {
  const w = talk(['Sure. {"lost":[],"words":"All there."}']);
  await w.run();
  assert.equal(w.talks[0].state, 'confirmed');
  assert.ok(w.said().includes('All there.'));
  assert.ok(!w.said().includes('Sure.'));
});

const UNREAD = { 'two objects': '{"lost":[]} {"x":1}',
  'prose and a bare list': 'Sure. []', 'broken JSON': 'Done. {"lost":[]',
  'a name twice': 'So: {"lost":[],"lost":[]}',
  'two objects, a refusal': '{"lost":["x"]} {"x":1}' };

for (const [what, reply] of Object.entries(UNREAD)) {
  test(`${what}: no words, so silence, the clock and one row`, async () => {
    const w = talk([reply]);
    const read = [];
    for (const m of [0, 0, 1, 2, 5, 9, 10, 11, 60, 61, 360]) {
      const was = w.asked;
      await w.run(m);
      if (w.asked > was) read.push([m, w.asked - was]);
    }
    assert.deepEqual(read, [[0, 2], [10, 2], [60, 2], [360, 2]]);
    assert.equal(w.rows(), 1);
    assert.ok(unsettled(w.talks[0]));
    assert.ok(!w.said().includes('lost'));
  });
}

test('words with brackets of their own are still words', async () => {
  const w = talk(['{"lost":[],"words":"Page [1] is all there."}']);
  await w.run();
  assert.equal(w.talks[0].state, 'confirmed');
});

const PLAIN = ['The {} placeholder is still on the page.',
  'The section ["Why us"] reads well.', 'It reads {amount: AED 50}, keep it.',
  'السعر {"50 درهم"} صحيح.', 'The tag {"a":1} is shown as text.'];

test('plain words asked for: brackets inside them are text', async () => {
  for (const reply of PLAIN) {
    for (const settled of [true, false]) {
      const w = talk([reply], { json: false, settled });
      await w.run().catch(() => {});
      assert.ok(w.said().includes(reply), `${reply} ${settled}`);
      assert.ok(!w.talks[0].turns.some((x) => x.silent), reply);
    }
  }
});

for (const [what, reply] of [['EN', '{"a":1}'], ['AR', '{"رد":"لا"}']]) {
  test(`${what}: a reader of one call a run keeps to the clock`, async () => {
    for (const settled of [true, false]) {
      const w = talk([reply], { json: false, once: true, settled });
      const read = [];
      for (const m of [0, 1, 2, 5, 9, 10, 11]) {
        const was = w.asked;
        await w.run(m);
        if (w.asked > was) read.push([m, w.asked - was]);
      }
      assert.deepEqual(read, [[0, 1], [10, 1]]);
      assert.equal(w.rows(), 1);
      assert.ok(w.talks[0].turns.some((x) => x.silent && x.refusal));
    }
  });
}

test('a refusal needs no words: its points are its words', async () => {
  const w = talk(['{"lost":["the price"]}']);
  await w.run().catch(() => {});
  assert.ok(w.said().includes('the price'));
});

test('a talk closed before with a whole reply stays closed', async () => {
  const w = talk(['{"lost":[],"words":"new"}']);
  w.talks.push({ id: 'sheet:1', channel: 'document-sheet', client: 'c',
    asker: 'account-manager', to: 'client-onboarding', state: 'confirmed',
    question: 'x', answer: 'y', askedAt: at(), turns: [
      { by: 'client-onboarding', kind: 'answer', at: at(), text: 'y' },
      { by: 'account-manager', kind: 'confirm', at: at(),
        text: '{"lost":[]}' }] });
  const was = structuredClone(w.talks);
  await w.run();
  assert.equal(w.asked, 0);
  assert.deepEqual(w.talks, was);
});
