// Work already judged is not bought again when its step is run again.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { shotsLookMade } from './lib/social-genfilm-people.mjs';
import { refusals } from './lib/social-genfilm-refused.mjs';
import { factsOf, readBack } from './lib/read-back.mjs';
import { pageOf } from './lib/readback-testkit.mjs';
import { trialOf } from './lib/interaction-trial.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';

const temp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));

test('a refused take that is kept is not watched again', async () => {
  const dir = temp('takes-');
  const file = path.join(dir, 's1.mp4');
  fs.writeFileSync(file, 'the same film bytes');
  let watched = 0;
  const run = () => shotsLookMade([{ id: 's1', file, scene: 'a', seconds: 4 }],
    { refusals: refusals({ dir, id: 'p1', entry: (k) => path.join(dir, k) }),
      looksReal: async () => {
        watched += 1;
        return { believed: false, change: 'the hand bends' };
      } }, () => true);
  await run();
  await run();
  assert.equal(watched, 1, `the same take was watched ${watched} times`);
});

test('a refused take is watched again for another length', async () => {
  const dir = temp('takes-long-');
  const file = path.join(dir, 's1.mp4');
  fs.writeFileSync(file, 'the same film bytes');
  let watched = 0;
  const run = (seconds) => shotsLookMade([{ id: 's1', file, scene: 'a',
    seconds }], { refusals: refusals({ dir, id: 'p1',
    entry: (k) => path.join(dir, k) }), looksReal: async () => {
      watched += 1;
      return { believed: false, change: 'the hand bends' };
    } }, () => true);
  await run(4);
  await run(6);
  assert.equal(watched, 2);
});

test('a brief already read back is not read back again', async () => {
  const intake = path.join(temp('back-'), 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'A site.' } }));
  const order = { client: 'c', jobNumber: 'J-1', readBackRequired: true,
    intake: { kind: 'chat', file: intake } };
  const facts = factsOf(order);
  let reads = 0;
  const ask = async (a) => {
    if (a.system.includes('Confirm or not')) {
      return { text: '{"settled":true,"words":"I take the page."}' };
    }
    reads += 1;
    return { text: JSON.stringify({ summary: pageOf(facts), facts }) };
  };
  const first = await readBack(order, { ask });
  assert.equal(first.order?.readBack?.status, 'awaiting-client');
  await readBack(first.order, { ask });
  assert.equal(reads, 1, `the unchanged brief was read ${reads} times`);
  fs.writeFileSync(intake, JSON.stringify({ brief: { Scope: 'A shop.' } }));
  await readBack(first.order, { ask }).catch(() => {});
  assert.ok(reads > 1, 'the changed brief was never read');
});

test('a page that passed the trial is not looked at again', async () => {
  const dir = temp('trial-');
  const frame = path.join(dir, 'f.png');
  const file = path.join(dir, 'build', 'index.html');
  fs.writeFileSync(frame, 'x');
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, '<p>the page</p>');
  const cfg = loopConfig();
  let looks = 0;
  const deps = { jobsRoot: dir, film: async () => [frame],
    loop: { ...cfg, reviewHold: { ...cfg.reviewHold, held: false,
      lifts: [] } },
    ask: async (q) => {
      looks += q.files ? 1 : 0;
      return { costUsd: 0, text: '{"score":95,"adjustments":[],'
        + '"words":"It reads well."}' };
    } };
  const check = () => trialOf({ jobNumber: 'INT-p', order: {} }, deps,
    { plan: {}, behaviours: [] })(file);
  assert.deepEqual(await check(), []);
  await check();
  assert.equal(looks, 1, `the unchanged page was looked at ${looks} times`);
  deps.loop = { ...deps.loop, models: { ...deps.loop.models,
    review: 'claude-opus-another' } };
  await check();
  assert.equal(looks, 2, 'another reviewing model never looked');
});
