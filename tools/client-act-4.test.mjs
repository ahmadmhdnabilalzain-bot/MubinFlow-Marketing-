// A client act followed by another while a seat cannot answer. Stand-ins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COMMENTS, fileComment, takeComment, unreadComments }
  from './lib/comment-take.mjs';
import { accountFault } from './lib/seat-silence.mjs';

const store = () => {
  const all = new Map();
  return { get: async (c, k) => all.get(`${c}/${k}`),
    put: async (c, k, v) => void all.set(`${c}/${k}`, v),
    // listed in key order, as pgRecords lists
    list: async (c, p) => [...all].filter(([k]) => k.startsWith(`${c}/${p}`))
      .sort().map(([k, value]) => ({ key: k.slice(c.length + 1), value })) };
};

test('a refused key counts nothing and the comment is read later',
  async () => {
    const r = store();
    await fileComment(r, { client: 'c', id: 'a1', words: 'Bigger photo',
      at: '2026-12-30T10:00:00Z', service: 'social', order: 'o1' });
    const refused = async () => { throw accountFault('401'); };
    for (let i = 0; i < 5; i++) {
      for (const row of await unreadComments(r, 'c')) {
        await takeComment({ records: r, ask: refused, model: 'm', row,
          told: {} });
      }
    }
    const row = await r.get(COMMENTS, 'c/a1');
    assert.equal(row.tries, 0);
    assert.equal(row.status, 'unread');
    const told = await r.get('senior-queue', 'c/a1/unread');
    assert.equal(told?.status, 'open');
  });
