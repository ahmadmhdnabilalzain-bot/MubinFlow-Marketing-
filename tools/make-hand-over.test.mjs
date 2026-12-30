// The tools road files through the app's tool host, so its makers hand
// in as the app's do: told to send `used`, their own sentence for each
// document the task uses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './lib/concept-flow-kit.mjs';
import { assessInput, briefInput, inOrder, openOrder, read, says, session,
  readText, signs, submits, workdir, write, writesRead }
  from './lib/make-testkit.mjs';
<<<<<<< HEAD
||||||| merged common ancestors
import { STOPPED } from './lib/talk-ruling.mjs';
=======
import { STOPPED } from './lib/talk-ruling.mjs';
import { ownSeat } from './lib/own-seat-testkit.mjs';
>>>>>>> origin/claude/w-fourth-join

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
  await run('signoff', file, 'client-brief', {
    ...ownSeat(file), typed: 'Confirmed' });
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

// a ruling against a filed version goes into its maker's next request
test('a source ruled against is remade with the ruling in the ask',
  async () => {
    const w = workdir('ruled');
    process.env.MF_JOBS_ROOT = w.jobs;
    const file = openOrder(w.dir, {}, { job: 'agency-only' });
    const o = { 'job-number': w.job, ...NAME };
    await run('make', file, 'business-read', o, { session: inOrder(
      writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')) });
    await run('make', file, 'client-brief', o, { session: inOrder(
      submits(briefInput(read(file))), signs('demo-bakery',
        'client-brief')) });
    await run('signoff', file, 'client-brief', {
      ...ownSeat(file), typed: 'Confirmed' });
    await run('make', file, 'assessment-website', o, { session: inOrder(
      submits(assessInput(read(file))), signs('demo-bakery',
        'assessment-website')) });
    const order = read(file);
    write(file, { ...order, talks: [...order.talks ?? [], {
      id: 'hand-over/assessment-website@1>account-manager',
      state: 'confirmed', stands: false, stopped: '2026-12-01T00:00:00Z',
      turns: [{ kind: 'ruling', by: 'managing-director',
        text: 'RULED-WORDS: name the menu.' }] }] });
    const told = [];
    const again = await run('make', file, 'assessment-website', o, { session:
      session(async (r) => {
        told.push(JSON.stringify(r, (k, v) => (typeof v === 'function'
          ? undefined : v)));
      }) });
    assert.doesNotMatch(again.out, /make-exists/);
    assert.match(told[0] ?? '', /RULED-WORDS: name the menu/);
  });
