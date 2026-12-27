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
import { sending } from './lib/paid-mark.mjs';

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
