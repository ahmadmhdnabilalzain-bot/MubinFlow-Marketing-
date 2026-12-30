// While one send at a piece's slot has no known end, nothing else is sent
// for that slot, however the task is worded on the next run.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { paidCall } from './lib/paid-call.mjs';
import { jobKey, paidJobsDir } from './lib/paid-jobs.mjs';
import { placeNow } from './lib/paid-place.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { withUsage } from './lib/usage.mjs';
import { sending } from './lib/paid-mark.mjs';
import { paidOnce } from './lib/social-genfilm-paid.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'slot-'));

test('a reworded task sends nothing while the first send is unknown',
  async () => {
    process.env.MARKETING_PAID_JOBS = temp();
    const shelf = { dir: temp(), take: true };
    let sends = 0;
    const render = async () => {
      const got = await paidCall({ jobs: paidJobsDir(),
        key: jobKey(placeNow()), piece: placeNow(), kind: 'json',
        look: async () => ({}), send: async () => {
          sends += 1;
          sending();
          return { state: 'lost', why: 'the line dropped' };
        } });
      throw Object.assign(new Error(got.why), { state: 'lost' });
    };
    const run = (task) => generate(job({ kind: 'picture',
      madeBy: 'gateway', premakeConfig: openGate(), shelf, task }),
    { config: config(false), model: fakeModel({}), render });
    await assert.rejects(run('view 1'));
    await assert.rejects(run('view 2'), /no known end/);
    assert.equal(sends, 1, 'one send for the slot');
  });

// speech, music and film shots number a take only once one was bought
for (const [name, args] of [['shot', (w) => ({ shot: 's1', prompt: w })],
  ['speech', (w) => ({ text: w })], ['music', (w) => ({ prompt: w })]]) {
  test(`a reworded ${name} sends nothing while the first is unknown`,
    async () => {
      process.env.MARKETING_PAID_JOBS = temp();
      let sends = 0;
      const door = async (a) => {
        const got = await paidCall({ jobs: paidJobsDir(),
          key: jobKey(placeNow()), piece: placeNow(), kind: 'json',
          asked: jobKey(JSON.stringify(a)), look: async () => ({}),
          send: async () => {
            sends += 1;
            sending();
            return { state: 'lost', why: 'the line dropped' };
          } });
        throw Object.assign(new Error(got.why), { state: got.state });
      };
      const film = paidOnce({ [name]: door, counted: true }, temp(), 'film');
      await assert.rejects(film[name](args('a warm room')));
      await assert.rejects(film[name](args('a bright room')));
      assert.equal(sends, 1);
    });
}

test('the refusal leaves a row to release, however it is worded, and the '
  + 'release lets exactly one go', async () => {
  process.env.MARKETING_PAID_JOBS = temp();
  const dir = temp();
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'INT-slot',
    approvals: [] }));
  const shelf = { dir: temp(), take: true };
  let sends = 0;
  const render = async () => {
    const got = await paidCall({ jobs: paidJobsDir(),
      key: jobKey(placeNow()), piece: placeNow(), kind: 'json',
      look: async () => ({}), send: async () => {
        sends += 1;
        sending();
        if (sends === 1) throw new Error('the run dies');
        return { done: [Buffer.from('{}')] };
      } });
    if (got.state !== 'done') {
      throw Object.assign(new Error(got.why), { state: got.state });
    }
    return { content: 'made', model: 'm', paidRecords: [got.record],
      files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
  };
  const run = (task) => withUsage({ job: 'INT-slot', dir, root: dir,
    service: 'website' }, () => generate(job({ kind: 'picture',
    madeBy: 'gateway', premakeConfig: openGate(), shelf, task }),
  { config: config(false), model: fakeModel({}), render,
    folder: { dir, job: 'INT-slot' } }));
  const rows = () => JSON.parse(fs.readFileSync(order, 'utf8')).approvals
    .filter((r) => r.kind === 'held');
  await assert.rejects(run('view 1'), /the run dies/);
  for (const task of ['view 2', 'view 3']) {
    await assert.rejects(run(task), /no known end/);
  }
  assert.equal(rows().length, 1);
  assert.match(rows()[0].why, /answer lost/i);
  await releaseRow(order, 'INT-slot', { matter: rows()[0].matter,
    words: 'Send it.', by: 'account-manager' });
  await run('view 4');
  assert.equal(sends, 2);
});
