// A business read that could not be made has one row on its order, and the
// command run again reads again and takes the row away.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import { openRows } from './lib/held-rows.mjs';
import {
  inOrder, openOrder, read, readText, says, workdir, write, writesRead,
} from './lib/make-testkit.mjs';

const { makeDispatch } = await import('./lib/visual-flow-make.mjs');
const { needsOf } = await import('./visual-flow.mjs');
const root = path.resolve('.');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);

test('a thrown business read: one row, and the retry reads again',
  async () => {
    const w = workdir('read-row');
    const before = process.env.MF_JOBS_ROOT;
    const log = console.log;
    process.env.MF_JOBS_ROOT = w.jobs;
    const said = [];
    console.log = (x) => said.push(String(x));
    try {
      const file = openOrder(w.dir);
      const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
      let asked = 0;
      const make = (session) => makeDispatch('make', file, 'business-read',
        opts, { read, write, needsOf, agents, root, session });
      const down = { run: async () => {
        asked += 1;
        throw new Error('the seat is down');
      } };
      await make(down).catch(() => {});
      await make(down).catch(() => {});
      assert.equal(asked, 2, 'the retry reads again');
      const rows = () => openRows(file, w.job);
      assert.equal(rows().length, 1, JSON.stringify([rows(), said]));
      assert.equal(rows()[0].matter, 'make-read/business-read');
      assert.ok(rows()[0].why.includes('the seat is down'), rows()[0].why);
      // a silent seat: the order's clock asks again, nobody need act
      assert.equal(rows()[0].clock, true);
      await make(inOrder(writesRead(readText()),
        says('VERDICT: approved\nSCORE: 95/100\nOk.')));
      assert.ok(read(file).businessRead, said.join('\n'));
      assert.deepEqual(rows(), []);
    } finally {
      console.log = log;
      process.exitCode = 0;
      if (before === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = before;
    }
  });

for (const answer of ['-', '{}', '']) {
  test(`a read the writer twice gives as "${answer}": one row, and the `
    + 'next good read takes it away', async () => {
    const w = workdir('read-bad');
    const before = process.env.MF_JOBS_ROOT;
    const log = console.log;
    process.env.MF_JOBS_ROOT = w.jobs;
    const said = [];
    console.log = (x) => said.push(String(x));
    try {
      const file = openOrder(w.dir);
      const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
      const make = (session) => makeDispatch('make', file, 'business-read',
        opts, { read, write, needsOf, agents, root, session });
      const bad = () => inOrder(writesRead(answer), writesRead(answer));
      await make(bad());
      await make(bad());
      const rows = () => openRows(file, w.job);
      assert.ok(said.join('\n').includes('REFUSED'), said.join('\n'));
      assert.equal(rows().length, 1, JSON.stringify([rows(), said]));
      assert.equal(rows()[0].matter, 'make-read/business-read');
      // the writer answered, wrongly: that one is a person's
      assert.equal(rows()[0].clock, undefined);
      await make(inOrder(writesRead(readText()),
        says('VERDICT: approved\nSCORE: 95/100\nOk.')));
      assert.deepEqual(rows(), []);
    } finally {
      console.log = log;
      process.exitCode = 0;
      if (before === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = before;
    }
  });
}
