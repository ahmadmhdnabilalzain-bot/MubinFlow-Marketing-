// A seat of the opening talk that throws or says nothing, at any of its six
// steps: one row the host's clock asks again, until the seat is back.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { openingTalk } from './lib/opening-talk.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { usageContext } from './lib/usage.mjs';

const STEPS = ['answer', 'read', 'rule', 'have', 'rework', 'confirm'];
const RULED = ['rule', 'have', 'rework', 'confirm'];

function seats(target, mode, state) {
  return async () => {
    const step = usageContext().step.replace('opening-', '');
    if (step === target && !state.speaks) {
      if (mode === 'throws') throw new Error('the line is down');
      return { text: '' };
    }
    const no = RULED.includes(target) && !state.ruled;
    return { text: { answer: 'I open on the door.',
      read: JSON.stringify({ settled: !no, words: 'Seen.' }),
      rule: JSON.stringify({ stands: false, words: 'Say the door.' }),
      have: JSON.stringify({ confirmed: true, words: 'I have it.' }),
      rework: 'Open on the door itself.',
      confirm: JSON.stringify({ settled: true, words: 'Taken.' }) }[step] };
  };
}

/** The run, and what the host does after it: the rows it marks for the
 * clock are released as they come due. */
async function tick(ctx, deps) {
  let done = false;
  try {
    await openingTalk(ctx, deps, 'Open on the door.');
    done = true;
  } catch { /* the rows say why */ }
  const marked = sweepHeld(ctx.file, 'J1');
  return { done, rows: marked(openRows(ctx.file, 'J1')) };
}

for (const target of STEPS) {
  for (const mode of ['throws', 'empty']) {
    test(`opening ${target} ${mode}: asked on the clock until it answers`,
      async () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'op-silent-'));
        const file = path.join(dir, 'order.json');
        const order = { orderId: 'o-1', scenario: 'new', records: [] };
        fs.writeFileSync(file, JSON.stringify(order));
        const state = { speaks: false };
        const deps = { ask: seats(target, mode, state), jobsRoot: dir };
        const ctx = { file, order, jobNumber: 'J1' };
        mock.timers.enable({ apis: ['Date'],
          now: Date.parse('2026-12-26T00:00:00Z') });
        try {
          let got;
          for (let n = 0; n < 10 && !got?.done; n += 1) {
            state.speaks = n >= 5;
            got = await tick(ctx, deps);
            if (got.done) break;
            assert.equal(got.rows.length, 1, `run ${n}: ${
              JSON.stringify(got.rows)}`);
            assert.equal(got.rows[0].clock, true, `run ${n}: no clock mark`);
            mock.timers.tick(6 * 3600_000);
            await releaseRow(file, 'J1', { matter: got.rows[0].matter,
              words: 'Ask again.', by: 'clock', clock: true });
          }
          assert.equal(got.done, true, 'never done after the seat is back');
          assert.deepEqual(openRows(file, 'J1'), []);
        } finally {
          mock.timers.reset();
        }
      });
  }
}
