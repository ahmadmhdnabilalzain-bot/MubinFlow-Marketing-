// A version that waits only for the client's typed word is not made again:
// the command says so and asks no agent.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf } from './visual-flow.mjs';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from './lib/make-testkit.mjs';

const root = path.resolve(import.meta.dirname, '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const make = (file, artifact, opts, session) => makeDispatch('make', file,
  artifact, opts, { read, write, needsOf, agents, root, session });

test('make again while the brief waits for the client buys nothing',
  async (t) => {
    const w = workdir('waits');
    const before = process.env.MF_JOBS_ROOT;
    process.env.MF_JOBS_ROOT = w.jobs;
    const lines = [];
    const log = console.log;
    console.log = (s) => lines.push(String(s));
    t.after(() => {
      console.log = log;
      process.exitCode = 0;
      if (before === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = before;
      fs.rmSync(w.dir, { recursive: true, force: true });
    });
    const file = openOrder(w.dir);
    const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
    await make(file, 'business-read', opts, inOrder(
      writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\nOk.')));
    await make(file, 'client-brief', opts, inOrder(
      submits(briefInput(read(file), 'for-review', 1, [])),
      signs('demo-bakery', 'client-brief', 'pass', 1, [])));
    assert.ok(read(file).awaiting.some((a) => a.artifact === 'client-brief'),
      lines.join('\n'));
    let asked = 0;
    await make(file, 'client-brief', opts,
      { run: async () => { asked += 1; throw new Error('paid again'); } });
    assert.equal(asked, 0);
    assert.match(lines.at(-1), /waits for the client/);
  });
