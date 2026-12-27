// A go-on on a paid row moves its piece or leaves the row standing, handed
// up: one that finds nothing to release or buy never ends in silence.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileHeld } from './lib/held-file.mjs';
import { openRows } from './lib/held-rows.mjs';
import { freedTakes, noteLost } from './lib/lost-takes.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const JOB = 'INT-empty';
const KEY = 'a'.repeat(32);
const SAID = { words: 'Go on.', by: 'account-manager' };

function order(matter) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'go-on-empty-'));
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB }));
  fileHeld(file, { order: JOB, matter, seat: 'generation-specialist',
    why: 'held' });
  const go = () => releaseRow(file, JOB, { ...SAID, matter });
  return { dir, file, go, rows: () => openRows(file, JOB) };
}

for (const matter of [`paid:${KEY}`, 'made-0123456789abcdef']) {
  test(`${matter.split(/[:-]/)[0]}: nothing to release keeps the row`,
    async () => {
      const w = order(matter);
      await w.go();
      await w.go();
      const [row, ...more] = w.rows();
      assert.deepEqual(more, []);
      assert.match(row.why, /Nothing could be released\./);
      assert.equal(row.why.match(/Nothing could/g).length, 1);
      assert.equal(row.handUp, 2);
    });
}

test('paid: a lost send on file is freed and its row ends', async () => {
  const w = order(`paid:${KEY}`);
  const records = path.join(w.dir, '.paid-jobs');
  fs.mkdirSync(records);
  const record = path.join(records, `${KEY}.json`);
  fs.writeFileSync(record, JSON.stringify({ at: Date.now(), unknown: true }));
  await w.go();
  assert.equal(JSON.parse(fs.readFileSync(record)).released, true);
  assert.deepEqual(w.rows(), []);
});

test('made: the takes its row names are freed, and only those', async () => {
  const matter = 'made-0123456789abcdef';
  const w = order(matter);
  noteLost(w.dir, matter, { piece: 'p3', name: 'face.png', takes: [1, 2] });
  noteLost(w.dir, 'made-other', { piece: 'p4', name: 'hands.png',
    takes: [1] });
  assert.deepEqual(freedTakes(w.dir, 'face.png'), []);
  await w.go();
  assert.deepEqual(freedTakes(w.dir, 'face.png'), [1, 2]);
  assert.deepEqual(freedTakes(w.dir, 'hands.png'), []);
  assert.deepEqual(w.rows(), []);
});
