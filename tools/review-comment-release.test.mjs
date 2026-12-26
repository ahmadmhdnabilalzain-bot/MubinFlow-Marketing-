// A comment reading held on a ruling: the account manager's "done" on its
// row releases it, so the reader is asked again with the ruling.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileComment, takeComment, unreadComments, COMMENTS }
  from './lib/comment-take.mjs';

const RULED = 'Name the price in dirhams.';
const ruling = JSON.stringify({ stands: false, words: RULED });
const have = '{"confirmed":true,"words":"I have it."}';
const no = '{"settled":false,"words":"still open"}';

const store = () => {
  const all = new Map();
  return { get: async (c, k) => all.get(`${c}/${k}`),
    put: async (c, k, v) => void all.set(`${c}/${k}`,
      structuredClone(v)),
    list: async (c, p) => [...all].filter(([k]) => k.startsWith(`${c}/${p}`))
      .map(([k, value]) => ({ key: k.slice(c.length + 1), value })) };
};

test('planted: done on a held reading has it asked again', async () => {
  const records = store();
  let change = false;
  const asked = [];
  const ask = async (q) => {
    const all = `${q.system}${q.task}`;
    if (q.task.includes('"earlierWishes"')) {
      asked.push(q.task);
      const about = change && q.task.includes(RULED) ? 'title' : 'colour';
      return { text: JSON.stringify({ about_piece: [about] }) };
    }
    return { text: /Rule on|did not agree/.test(all) ? ruling
      : /have this ruling/.test(all) ? have : no };
  };
  await fileComment(records, { client: 'c', id: '1', words: 'bolder',
    piece: 'p', service: 'website', at: '2026-01-05T08:00:00.000Z' });
  const take = async () => {
    for (const row of await unreadComments(records, 'c')) {
      await takeComment({ records, ask, model: 'm', row, told: {},
        piece: 'p' });
    }
  };
  for (let n = 0; n < 4; n += 1) await take();
  const sent = await records.get('senior-queue', 'c/1/unread');
  assert.match(sent.reasons.join(' '), /mark it done/);
  const before = asked.length;
  change = true;
  await records.put('senior-queue-work', 'c/1/unread',
    { done: true, of: sent.at });
  await take();
  assert.ok(asked.length > before, 'no seat was asked after done');
  assert.ok(asked.at(-1).includes(RULED), 'the whole ruling');
  const row = await records.get(COMMENTS, 'c/1');
  assert.equal(row.status, 'read');
  assert.ok(row.talks[0].acted);
});
