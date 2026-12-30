// A client's yes counts for the version they were shown and no other: the
// typed sign-off records that round, never always the first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './lib/concept-flow-kit.mjs';
import { awaitsSign } from './lib/hand-over-round.mjs';
import { briefInput, inOrder, openOrder, read, says, session, readText,
  signs, submits, workdir, write, writesRead } from './lib/make-testkit.mjs';
import { docOf, openMakeHost } from './lib/make-util.mjs';

const NAME = { 'name-ar': 'مخبز الصباح' };

test('the client approves version 2: it counts as round 2', async () => {
  const w = workdir('round');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, {}, { job: 'agency-only' });
  const o = { 'job-number': w.job, ...NAME };
  const brief = () => run('make', file, 'client-brief', o, { session:
    inOrder(submits(briefInput(read(file))), signs('demo-bakery',
      'client-brief')) });
  await run('make', file, 'business-read', o, { session: inOrder(
    writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
    + 'Grounded.')) });
  await brief();
  // the next version, filed in the product store and left waiting
  const order = read(file);
  const host = await openMakeHost(file, order);
  const first = (await docOf(host, 'client-brief', 1)).record;
  const made = await host.store.create(host.client, 'document', { ...first,
    envelope: { ...first.envelope, version: 2 } });
  assert.equal(made.ok, true, made.message);
  await host.close();
  write(file, { ...order, awaiting: [{ ...order.awaiting[0],
    version: 2 }] });
  const signed = await run('signoff', file, 'client-brief',
    { typed: 'Confirmed' });
  assert.equal(signed.code, 0, signed.out);
  const after = read(file);
  const yes = after.records.findLast((r) => r.kind === 'sign-off');
  assert.deepEqual([yes.version, yes.round], [2, 2]);
  // a round 2 filed on a ruling is met by this yes, a round 3 is not
  const filed = (round) => ({ ...after, records: [...after.records,
    { kind: 'make', artifact: 'client-brief', round, reworked: 't' }] });
  assert.deepEqual(awaitsSign(filed(2)), []);
  assert.equal(awaitsSign(filed(3)).length, 1);
});
