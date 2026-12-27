// A comment's reading that says nothing usable: never taken as read, and
// the order's own sorting is counted, held with one row and asked on the
// clock, not asked again on every run.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';

const { commentPorts } = await import('./lib/social-comment-ports.mjs');
const { takeComment, fileComment, COMMENTS } = await import(
  './lib/comment-take.mjs');
const { memoryRecords } = await import(
  '../packages/worker-service/src/index.ts');

const ERROR = '{"changes_piece":false,"error":"I cannot read"}';

test('a reading that reports an error is no reading', async () => {
  const records = memoryRecords();
  await fileComment(records, { client: 'c', id: 'a1', words: 'No puns.',
    at: '2026-12-21T08:00:00Z', piece: 'p1', order: 'o1',
    service: 'social' });
  const row = await records.get(COMMENTS, 'c/a1');
  const out = await takeComment({ records, model: 'm', row, told: {},
    ask: async () => ({ text: ERROR }) });
  assert.equal(out, null);
  assert.equal((await records.get(COMMENTS, 'c/a1')).status, 'unread');
});

function sorting(answer) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'sort-'));
  process.env.MF_JOBS_ROOT = jobs;
  let calls = 0;
  const ports = commentPorts({ records: memoryRecords(), base: jobs,
    jobsRoot: jobs, jobOf: () => 'INT-social-o1', model: 'm',
    briefOf: async () => ({ business: 'B', sector: 'food',
      goals: ['sales'], tone: 'plain' }),
    ask: async () => { calls += 1; return { text: answer() }; } });
  const held = path.join(jobs, 'pieces', 'c', 'o1', 'people', 'held.json');
  return { calls: () => calls, sort: () => ports.sort('c', 'o1', 'No puns.',
    { caption: 'x' }),
    rows: () => (fs.existsSync(held)
      ? JSON.parse(fs.readFileSync(held, 'utf8')) : []) };
}

for (const [name, reply] of [['{}', '{}'], ['an error', ERROR]]) {
  test(`the order's sorting answered ${name}: two calls at once, one row`,
    async () => {
      const x = sorting(() => reply);
      for (let n = 0; n < 40; n += 1) {
        await assert.rejects(x.sort(), (e) => Boolean(e.held));
      }
      assert.equal(x.calls(), 2);
      assert.equal(x.rows().length, 1);
      assert.match(x.rows()[0].matter, /^comment-sort\//);
    });
}

test('a real reading is taken and leaves no row', async () => {
  const x = sorting(() => '{"changes_piece":false,"idea_refused":false}');
  assert.equal((await x.sort()).changesPiece, false);
  assert.deepEqual(x.rows(), []);
});
