// A client act followed by another while a seat cannot answer. Stand-ins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COMMENTS, fileComment, unreadComments }
  from './lib/comment-take.mjs';

const store = () => {
  const all = new Map();
  return { get: async (c, k) => all.get(`${c}/${k}`),
    put: async (c, k, v) => void all.set(`${c}/${k}`, v),
    // listed in key order, as pgRecords lists
    list: async (c, p) => [...all].filter(([k]) => k.startsWith(`${c}/${p}`))
      .sort().map(([k, value]) => ({ key: k.slice(c.length + 1), value })) };
};

test('comments are read in the order they were written', async () => {
  const r = store();
  await fileComment(r, { client: 'c', id: 'ff01', words: 'use blue',
    at: '2026-12-30T10:00:00Z' });
  await fileComment(r, { client: 'c', id: '0a02', words: 'no, use green',
    at: '2026-12-30T11:00:00Z' });
  const order = async () => (await unreadComments(r, 'c'))
    .map((x) => x.words);
  assert.deepEqual(await order(), ['use blue', 'no, use green']);
  const old = await r.get(COMMENTS, 'c/ff01');
  await r.put(COMMENTS, 'c/ff01', { ...old,
    quiet: { n: 2, last: new Date().toISOString(), since: old.at } });
  // the newer one never goes ahead of an older one that rests
  assert.notDeepEqual(await order(), ['no, use green']);
});
