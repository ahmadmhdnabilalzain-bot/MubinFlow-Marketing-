// The review talk left unsettled: one held row in the job's folder, so the
// Account Manager is told once; the yes later, the job goes on and the row
// is gone (the loop itself: generate).
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job }
  from './lib/gen-loop-testkit.mjs';
import { had, lifting } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { jobDir } from './lib/usage.mjs';

const no = JSON.stringify({ confirmed: false, words: 'Say it again.' });

// the job folder named as a directory, and as a job under a root
for (const how of ['dir', 'job and root']) {
  test(`a review talk not confirmed files one held row (${how})`,
    async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'review-held-'));
    const folder = how === 'dir' ? { dir: root } : { job: 'INT-x', root };
    const dir = how === 'dir' ? root : jobDir(root, 'INT-x');
    const order = folder.job ?? 'job-1';
    const seat = { yes: no };
    const calls = [];
    const model = fakeModel({
      confirm: () => JSON.stringify({ settled: false,
        words: 'Line 1 is still long.' }),
      have: () => seat.yes, ack: () => seat.yes }, calls);
    const run = () => generate(job(), { config: config(false), model,
      render: fakeRender(), folder });
    const rows = () => openRows(path.join(dir, 'order.json'), order);
    for (let n = 1; n <= 3; n++) {
      await assert.rejects(run(), /not confirmed|not say|confirm/);
      assert.deepEqual(rows().map((r) => r.matter), ['job-1/review'],
        `run ${n}`);
    }
    seat.yes = had('I have it.');
    // past the come-back time: the missing yes is asked again
    t.mock.timers.tick(7 * 3_600_000);
    calls.length = 0;
    const got = await run();
    assert.ok(got.content, 'held though both now confirm');
    assert.deepEqual(rows(), []);
    // no second ruling: the two seats of a "stands" are asked at their own
    // step, once each
    assert.deepEqual(calls.filter((c) => c.step === 'rule'), []);
    const lifts = calls.filter((c) => c.step === 'lift');
    assert.equal(lifts.length, 2);
    assert.ok(lifts.every((c) => lifting(String(c.task))));
  });
}
