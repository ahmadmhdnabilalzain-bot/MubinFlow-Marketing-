// A seat that gives no answer is no failed try of a client's comment: the
// clock asks again, one row stands for the team from the third silence
// and closes itself, and a silent ruler leaves no empty ruling.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileComment, takeComment, unreadComments, MOST_TRIES }
  from './lib/comment-take.mjs';
import { noAnswer } from './lib/seat-silence.mjs';

// a talk filed in no job has its row in the team's folder
process.env.MF_JOBS_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'mute-'));
// as in the real program: the team's file is off only for other tests
delete process.env.NODE_TEST_CONTEXT;

const memory = () => {
  const all = new Map();
  const at = (s, k) => `${s}|${k}`;
  return { get: async (s, k) => structuredClone(all.get(at(s, k))),
    put: async (s, k, v) => { all.set(at(s, k), structuredClone(v)); },
    list: async (s, prefix = '') => [...all].filter(([k]) =>
      k.startsWith(`${s}|${prefix}`))
      .map(([k, v]) => ({ key: k.slice(s.length + 1),
        value: structuredClone(v) })) };
};
const comment = { client: 'c', id: 'a1', words: 'remove the word see',
  at: '2026-12-30T00:00:00.000Z', piece: 'p1', order: 'o1',
  service: 'social' };
const dead = async () => { throw noAnswer('the seat gave no answer'); };
const good = async (q) => ({ text: /"settled"/.test(q.system)
  ? '{"settled":true,"words":"I have it and use it."}'
  : JSON.stringify({ changes_piece: true,
    wishes: [{ say: 'Never use see.', ban: ['see'] }] }) });

/** The talk rows in the team's list: none, the comment's row is the one. */
const talkRows = () => {
  const file = path.join(process.env.MF_JOBS_ROOT, 'held.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
};

/** `n` readings by a silent seat, the clock moved past each wait. */
async function silences(t, r, n) {
  for (let i = 0; i < n; i += 1) {
    t.mock.timers.setTime(Date.now() + 240 * 3_600_000);
    const [row] = await unreadComments(r, 'c');
    assert.equal(await takeComment({ records: r, ask: dead, row }), null);
  }
}

test('silence counts no try, one team row, closed by an answer',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.parse(comment.at) });
    const r = memory();
    await fileComment(r, comment);
    await silences(t, r, 2);
    assert.equal((await r.list('senior-queue')).length, 0);
    // not asked again before the clock comes to it
    assert.deepEqual(await unreadComments(r, 'c'), []);
    await silences(t, r, MOST_TRIES + 2);
    const rows = await r.list('senior-queue');
    assert.equal(rows.length, 1);
    assert.deepEqual(talkRows(), []);
    assert.equal(rows[0].value.status, 'open');
    t.mock.timers.setTime(Date.now() + 240 * 3_600_000);
    const [row] = await unreadComments(r, 'c');
    assert.equal(row.tries, 0);
    assert.ok(await takeComment({ records: r, ask: good, row }));
    assert.equal((await r.list('senior-queue'))[0].value.status, 'cleared');
  });

test('a silent ruler gives no empty ruling and asks no person', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(comment.at) });
  const r = memory();
  await fileComment(r, comment);
  // the maker's run fails to the last try; then the ruler says nothing
  const ask = async (q) => {
    if (q.system.includes('Rule on')) throw noAnswer('no ruler');
    if (q.role === 'copywriter') throw new Error('the maker run failed');
    return good(q);
  };
  for (let n = 0; n < MOST_TRIES; n += 1) {
    const [row] = await unreadComments(r, 'c');
    await takeComment({ records: r, ask, row });
  }
  const filed = await r.get('client-comments', 'c/a1');
  assert.deepEqual(filed.talks[0].turns.filter((x) => x.kind === 'ruling'),
    []);
  assert.equal(filed.unruled, undefined);
  assert.equal((await r.list('senior-queue')).length, 0);
  assert.deepEqual(talkRows(), []);
  t.mock.timers.setTime(Date.now() + 240 * 3_600_000);
  assert.equal((await unreadComments(r, 'c')).length, 1);
});

test('a silent confirmer is no failed try either', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(comment.at) });
  const r = memory();
  await fileComment(r, { ...comment, id: 'a2' });
  const ask = async (q) => {
    if (/"settled"/.test(q.system)) throw noAnswer('no maker');
    return good(q);
  };
  const [row] = await unreadComments(r, 'c');
  assert.equal(await takeComment({ records: r, ask, row }), null);
  const filed = await r.get('client-comments', 'c/a2');
  assert.deepEqual([filed.tries, filed.quiet.n], [0, 1]);
});
