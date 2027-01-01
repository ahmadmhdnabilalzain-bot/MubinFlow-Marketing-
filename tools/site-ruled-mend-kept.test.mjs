// A version filed on a ruling is read, never written again, where its
// asker is silent or the run stops (site-ruled).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { remade, ruledOn, unjudged } from './lib/site-ruled.mjs';
import { jobTalks, ruled, had } from './lib/had-testkit.mjs';
import { settle } from './lib/talks.mjs';

for (const how of ['kill', 'silent']) {
  test(`site ruled: ${how} asker on the ruled version`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const talks = jobTalks();
    const id = 'measurement-plan:plan@1';
    await settle(talks, { id, channel: 'site-return',
      opener: 'marketing-analyst',
      answerer: 'web-developer', about: 'no goal', answer: 'It is there.',
      event: 'answerer', read: async () => ({ settled: false,
        words: 'Not yet.' }), again: async () => 'Still there.',
      rule: async () => ruled('Name the goal.', false),
      material: () => 'old',
      act: async () => null,
      have: async () => had('I have it.'), save: async () => {} });
    const docs = [{ body: 'old', envelope: { version: 1 } }];
    const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'zr-'));
    let made = 0;
    let checks = 0;
    let fail = true;
    const seat = async ({ step }) => {
      assert.equal(step.startsWith('used-check'), true);
      checks += 1;
      if (fail && how === 'kill') throw new Error('process killed');
      if (fail) return '{"settled":true,"words":""}';
      return '{"settled":true,"words":"It is named."}';
    };
    const order = { talks };
    const ctx = { order, seat, cacheDir, save: async () => {},
      jobNumber: 'J1' };
    const read = async (v) => docs[(v ?? docs.length) - 1];
    // as ruledBuild: a version no one has read is not written again
    const make = async () => {
      const due = ruledOn(order, 'measurement-plan');
      if (unjudged(due, docs.length)) return {};
      made += 1;
      docs.push({ body: `ruled ${made}`,
        envelope: { version: docs.length + 1 } });
      return {};
    };
    const run = async () => {
      const due = ruledOn(order, 'measurement-plan');
      if (due.length) await remade({ ctx, due, read, make });
    };
    await run().catch((e) => e);
    const first = made;
    fail = false;
    for (const h of [1, 7, 30]) {
      t.mock.timers.tick(h * 3600_000);
      await run().catch((e) => e);
    }
    const end = order.talks.at(-1);
    assert.equal(made, first);
    assert.ok(end.acted, 'the filed version is read');
  });
}
