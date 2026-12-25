// The tools road files through the app's tool host, so its makers hand
// in as the app's do: told to send `used`, their own sentence for each
// document the task uses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './lib/concept-flow-kit.mjs';
import { assessInput, briefInput, inOrder, openOrder, read, says, session,
  readText, signs, submits, workdir, writesRead } from './lib/make-testkit.mjs';

const NAME = { 'name-ar': 'مخبز الصباح' };

test('a maker on the tools road is told to send `used`', async () => {
  const w = workdir('hand-over');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, {}, { job: 'agency-only' });
  const o = { 'job-number': w.job, ...NAME };
  await run('make', file, 'business-read', o, { session: inOrder(
    writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
    + 'Grounded.')) });
  const order = read(file);
  await run('make', file, 'client-brief', o, { session: inOrder(
    submits(briefInput(order)), signs('demo-bakery', 'client-brief')) });
  await run('signoff', file, 'client-brief', { typed: 'Confirmed' });
  const told = [];
  const maker = session(async (r) => {
    told.push(JSON.stringify(r, (k, v) => (typeof v === 'function'
      ? undefined : v)));
    await submits(assessInput(order)).run(r);
  });
  const made = await run('make', file, 'assessment-website', o, { session:
    inOrder(maker, signs('demo-bakery', 'assessment-website')) });
  assert.match(told[0] ?? '', /Your hand-in carries `used`/);
  assert.equal(made.code, 0, made.out);
});
