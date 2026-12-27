// A business read whose sign-off talk was held stays filed: the command
// run again asks only what is missing and writes no new read.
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
const { needsOf } = await import('./visual-flow.mjs');
const root = path.resolve('.');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);

test('a held business read run again is not written again', async (t) => {
  const w = workdir('read-held');
  const before = process.env.MF_JOBS_ROOT;
  const log = console.log;
  process.env.MF_JOBS_ROOT = w.jobs;
  console.log = () => {};
  try {
    const file = openOrder(w.dir);
    const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
    const make = (...sessions) => makeDispatch('make', file,
      'business-read', opts, { read, write, needsOf, agents, root,
        session: inOrder(...sessions) });
    await make(writesRead(readText()),
      says('VERDICT: returned\nSay the area.'), writesRead(readText()),
      says('VERDICT: approved\nSCORE: 95/100\nOk.'), says('no answer'));
    assert.equal(read(file).businessRead, undefined);
    process.exitCode = 0;
    // an answer that cannot be read holds the talk until its clock asks
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 3_600_000 });
    await make(says('{"settled":true,"words":"my points are met"}'));
    assert.ok(read(file).businessRead, 'the filed read is taken');
    assert.ok(fs.existsSync(path.join(w.dir, 'docs', 'business-read.md')));
  } finally {
    console.log = log;
    process.exitCode = 0;
    if (before === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = before;
  }
});
