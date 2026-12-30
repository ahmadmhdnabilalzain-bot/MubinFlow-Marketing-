// The second read is bought once (LEDGER 4er, 5dg): a run after the stop
// buys nothing, and only the answer to its hold lets the seat read again.
import { lifting } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { approve } from './lib/approval-run.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { releaseFile } from './lib/talk-release.mjs';
import { keepJson, readKept } from './lib/talks.mjs';

const { MarketingConsult } = await import(
  '../packages/contract/src/marketing-consult.ts');

const root = new URL('..', import.meta.url).pathname;
const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
const matrix = loadApprovals(root);
const A = 'copy-deliverable';

/** The same talks over several runs, as a piece's file keeps them. */
function world() {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'second-')),
    'talks.json');
  const w = { file, calls: [], good: false, read: 0, dies: 0 };
  const note = (kind, got) => { w.calls.push(kind); return got; };
  const ask = async (i) => {
    // the two seats of a "stands" find only taste
    if (i.kind === 'lift') return note('lift', lifting(i.task));
    if (i.kind === 'answer') return note('answer', { words: 'Mended.' });
    if (i.kind === 'confirm') {
      return note('confirm', { settled: true, words: 'Taken.' });
    }
    if (i.kind === 'have') {
      return note('have', { confirmed: true, words: 'I have it.' });
    }
    if (i.kind === 'rule') {
      return note('rule', { stands: true, words: 'It stands.' });
    }
    if (i.kind === 'same') {
      return note('same', { same: false, words: 'It is new.' });
    }
    return note('review', { verdict: w.good ? 'approve' : 'return',
      reasons: [w.good ? 'It holds now.' : `Fault ${w.read += 1}.`] });
  };
  w.run = async () => {
    const talks = fs.existsSync(file) ? readKept(file) : [];
    w.calls = [];
    return approve({ artifact: A, matrix, ask, talks, order: 'J1',
      agents: org.agents.map((a) => a.id), work: () => 'v',
      rework: async () => {
        note('rework');
        // the maker's run dies on the road the second read picked
        if (w.calls.includes('second-read') && w.dies-- > 0) {
          throw new Error('the run stopped');
        }
      },
      secondRead: async () => note('second-read',
        { road: 'another-road', words: 'Cut to one line.' }),
      save: () => keepJson(file, talks) });
  };
  return w;
}

test('a run after the second stop makes no call; the answer to the hold '
  + 'buys one reading and no rework', async () => {
  const w = world();
  const first = await w.run();
  assert.equal(first.status, 'held');
  assert.equal(w.calls.filter((c) => c === 'second-read').length, 1);
  // no field the talk contract names is given another meaning
  for (const t of readKept(w.file)) {
    for (const [key, value] of Object.entries(t)) {
      const field = key !== 'channel' && MarketingConsult.shape[key];
      if (field) assert.ok(field.safeParse(value).success, key);
    }
  }
  for (let n = 0; n < 2; n += 1) {
    const again = await w.run();
    assert.equal(again.status, 'held');
    assert.equal(again.secondStop, true);
    assert.deepEqual(w.calls, []);
  }
  releaseFile(w.file, 'Read it once more.', 'person', A);
  assert.equal((await w.run()).status, 'held');
  const reading = () => w.calls.filter((c) => c !== 'same');
  assert.deepEqual(reading(), ['review']);
  await w.run();
  assert.deepEqual(w.calls, []);
  releaseFile(w.file, 'And once more.', 'person', A);
  w.good = true;
  assert.equal((await w.run()).status, 'signed-off');
  assert.deepEqual(reading(), ['review']);
});

test('a released stop that then signs off is forgotten: a later bad piece '
  + 'is reviewed, reworked and read again like any other', async () => {
  const w = world();
  await w.run();
  releaseFile(w.file, 'Read it once more.', 'person', A);
  w.good = true;
  assert.equal((await w.run()).status, 'signed-off');
  await w.run();
  w.good = false;
  await w.run();
  assert.ok(w.calls.includes('rework'), w.calls.join());
  assert.ok(w.calls.filter((c) => c === 'review').length > 1, w.calls.join());
});

test('a run that died on the picked road goes on from there: the seat is '
  + 'not asked again for the document it returned', async () => {
  const w = world();
  w.dies = 1;
  await assert.rejects(w.run(), /the run stopped/);
  w.good = true;
  const again = await w.run();
  assert.equal(again.status, 'signed-off');
  // as an unstopped run goes on: the rework, the asker's reading of the
  // changed piece, the last read; no seat reads the old one first
  assert.deepEqual(w.calls.filter((c) => ['review', 'second-read',
    'rework'].includes(c)), ['rework', 'review', 'review']);
});
