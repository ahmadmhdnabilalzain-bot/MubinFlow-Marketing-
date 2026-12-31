// 5dq: once they paid, the client is asked no fact. What the business read
// could not state is a fault of our checklist: a row on the team's list
// with the field whole. Scripted seats: nothing paid.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import {
  inOrder, openOrder, read, readText, says, workdir, write, writesRead,
} from './lib/make-testkit.mjs';

const { makeDispatch } = await import('./lib/visual-flow-make.mjs');
const { needsOf, COMMANDS } = await import('./visual-flow.mjs')
  .then(async (m) => ({ ...m,
    COMMANDS: (await import('./lib/visual-flow-args.mjs')).CLIENT_TALK }));
const root = path.resolve('.');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const PRICE = 'Not known: price band (the account manager asks the client).';
const OPEN = `\n\n8. Open fields:\n- ${PRICE}\n`
  + '- Not known: fonts, which we choose.\n';

test('open fields of the read go to the team, none to the client',
  async () => {
    const w = workdir('read-gaps');
    const before = process.env.MF_JOBS_ROOT;
    const log = console.log;
    process.env.MF_JOBS_ROOT = w.jobs;
    console.log = () => {};
    try {
      const file = openOrder(w.dir);
      await makeDispatch('make', file, 'business-read',
        { 'job-number': w.job, 'name-ar': BAKERY_AR }, { read, write,
          needsOf, agents, root, session: inOrder(
            writesRead(readText() + OPEN),
            says('VERDICT: approved\nSCORE: 95/100\nOk.')) });
      const order = read(file);
      assert.ok(order.businessRead);
      assert.equal(order.clientQuestions, undefined);
      // the read-back page to confirm is the only thing queued
      assert.ok((order.clientQueue ?? []).every((m) =>
        m.kind === 'read-back'));
      const rows = read(path.join(w.jobs, 'held.json'))
        .filter((r) => r.matter.startsWith('read-gap:'));
      assert.deepEqual(rows.map((r) => r.matter), ['read-gap:price-band']);
      assert.match(rows[0].why, /fault of our checklist: /i);
      assert.ok(rows[0].why.includes(PRICE), rows[0].why);
      assert.equal(rows[0].to, 'account-manager');
    } finally {
      console.log = log;
      process.exitCode = 0;
      if (before === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = before;
    }
  });

test('no command or hold asks the client a question', () => {
  assert.deepEqual(COMMANDS, ['readback', 'brief-arabic']);
  const gone = /fileQuestion|questionHolds|clientQuestions|read-questions/;
  const found = fs.readdirSync(path.join(root, 'tools', 'lib'))
    .filter((f) => f.endsWith('.mjs') && gone.test(
      fs.readFileSync(path.join(root, 'tools', 'lib', f), 'utf8')));
  assert.deepEqual(found, []);
});
