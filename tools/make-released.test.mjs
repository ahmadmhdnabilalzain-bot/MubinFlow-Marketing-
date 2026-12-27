// A business read whose "stands" lifted nothing, released by a person: the
// same command makes a new read and takes it, and no held row is left.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import {
  inOrder, openOrder, read, readText, says, workdir, write, writesRead,
} from './lib/make-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { releaseHeld } from './lib/talk-release.mjs';

const { makeDispatch } = await import('./lib/visual-flow-make.mjs');
const { needsOf } = await import('./visual-flow.mjs');
const root = path.resolve('.');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const MET = '{"settled":true,"words":"met"}';

/** The sign-off talk as a finding the two seats did not lift leaves it. */
function refuse(file, talksFile) {
  const [t] = read(talksFile);
  const ruled = { ...t, state: 'confirmed', ruler: 'managing-director',
    stands: true, lifted: false, notLifted: 'a finding is claim',
    turns: [...t.turns, { by: 'managing-director', kind: 'ruling',
      at: new Date().toISOString(), text: 'Keep it.' }] };
  write(talksFile, [ruled]);
  write(file, { ...read(file), talks: [ruled] });
}

/** The host's sweep, an hour later. */
function swept(t, file, job) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 3_600_000 });
  sweepHeld(file, job);
  t.mock.timers.reset();
}

test('a released read is made again and leaves no row', async (t) => {
  const w = workdir('read-released');
  const before = process.env.MF_JOBS_ROOT;
  const log = console.log;
  process.env.MF_JOBS_ROOT = w.jobs;
  console.log = () => {};
  t.after(() => {
    console.log = log;
    process.exitCode = 0;
    if (before === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = before;
  });
  const file = openOrder(w.dir);
  const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
  const make = (...sessions) => makeDispatch('make', file, 'business-read',
    opts, { read, write, needsOf, agents, root,
      session: inOrder(...sessions) });
  await make(writesRead(readText()),
    says('VERDICT: returned\nSay the area.'), writesRead(readText()),
    says('VERDICT: approved\nSCORE: 95/100\nOk.'), says('no answer'));
  const docs = path.join(path.dirname(file), 'docs');
  const talksFile = path.join(docs, 'business-read-signoff-talks.json');
  refuse(file, talksFile);
  releaseHeld(docs, 'Make it again.', 'account-manager');
  write(file, { ...read(file), talks: read(talksFile) });
  swept(t, file, w.job);
  process.exitCode = 0;
  await make(writesRead(readText().replace('a', 'A')), says(MET),
    writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\nOk.'),
    says(MET));
  assert.ok(read(file).businessRead, 'the new read is taken');
  assert.ok(Boolean(read(talksFile)[0].acted), 'the talk is met');
  swept(t, file, w.job);
  assert.deepEqual(openRows(file, w.job).filter((r) => r.kind === 'held'), []);
  assert.ok(fs.existsSync(path.join(docs, 'business-read.md')));
});
