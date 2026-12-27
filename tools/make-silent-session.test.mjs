// A `make` whose document session gives nothing hands the silence up, so
// the job runner asks by the clock and counts no failure.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import * as kit from './lib/make-testkit.mjs';
import { isSilence, noAnswer } from './lib/seat-silence.mjs';

const { makeDispatch } = await import('./lib/visual-flow-make.mjs');
const { needsOf } = await import('./visual-flow.mjs');
const root = path.resolve('.');
const agents = kit.read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const END = { turns: 0, costMicros: 0,
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };
const why = 'the seat gave no answer';

// the two ways a session says it: its own end, and a throw
const SESSIONS = {
  'an end marked silent': { run: async () => (
    { ...END, reason: 'error', error: why, silent: true }) },
  'a throw': { run: async () => { throw noAnswer(why); } },
};

async function make(session) {
  const w = kit.workdir('silent-session');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = kit.openOrder(w.dir);
  return makeDispatch('make', file, 'business-read',
    { 'job-number': w.job, 'name-ar': BAKERY_AR }, { read: kit.read,
      write: kit.write, needsOf, agents, root, session });
}

for (const [name, session] of Object.entries(SESSIONS)) {
  test(`${name} reaches the job runner as silence`, async (t) => {
    t.after(() => { process.exitCode = 0; });
    await assert.rejects(make(session), (e) => isSilence(e));
  });
}

test('a session that fails is a refused make, not silence', async (t) => {
  t.after(() => { process.exitCode = 0; });
  await make({ run: async () => (
    { ...END, reason: 'error', error: 'it crashed' }) });
  assert.equal(process.exitCode, 1);
});
