// A sentence made on a ruling is read, never made again, where the
// writer is silent or the run stops (site-legal).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { confirmEdits } from './lib/site-legal-talk.mjs';
import { liftingText } from './lib/had-testkit.mjs';

const C = [{ language: 'ar', page: 'terms', why: 'language', from: 'old one',
  to: 'proposal zero' }];

for (const [name, noes, how] of [['killed', 0, 'kill'],
  ['silent', 0, 'silent'], ['killed', 1, 'kill']]) {
  test(`legal: ${name} writer after ${noes} no`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zl-'));
    let made = 0;
    let checks = 0;
    let fail = true;
    let disk = JSON.stringify({ talks: [] });
    const seat = async ({ step, task, system = '' }) => {
      const lift = liftingText({ task: `${system}\n${task}` });
      if (lift) return lift.text ?? lift;
      if (step === 'talk-legal-read') {
        return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) =>
          ({ id, settled: false, words: 'Not yet.' })) });
      }
      if (step === 'talk-rule') {
        return JSON.stringify({ stands: false, words: 'Cut the end.' });
      }
      if (step.startsWith('talk-have')) {
        return JSON.stringify({ confirmed: true, words: 'I have it.' });
      }
      if (step.startsWith('talk-legal-check')) {
        checks += 1;
        if (checks <= noes) {
          return '{"settled":false,"words":"Still long."}';
        }
        if (fail) {
          if (how === 'kill') throw new Error('process killed');
          return '{"words":""}';
        }
        return '{"settled":true,"words":"Done."}';
      }
      if (task.includes('Cut the end')) made += 1;
      return JSON.stringify({ to: task.includes('Cut the end')
        ? `ruled ${'abc'[made - 1]}` : `plain ${made}` });
    };
    const run = async () => {
      const order = JSON.parse(disk);
      const ctx = { order, seat, cacheDir, jobNumber: 'J1',
        file: path.join(cacheDir, 'order.json'),
        save: () => { disk = JSON.stringify(order); } };
      return confirmEdits(ctx, {}, C, () => true);
    };
    const started = await run().catch((error) => ({ error }));
    let out = started.error ? undefined : started;
    const first = made;
    fail = false;
    for (const h of [1, 7, 30]) {
      if (out) break;
      t.mock.timers.tick(h * 3600_000);
      const got = await run().catch((error) => ({ error }));
      out = got.error ? undefined : got;
    }
    assert.equal(made, first, 'the ruled sentence is not bought again');
    assert.equal(out?.[0].to, `ruled ${'ab'[noes]}`);
  });
}
