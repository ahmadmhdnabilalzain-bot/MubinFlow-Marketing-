// An app-look seat is asked again for changed files, and for an answer its
// reader refused; only an accepted answer is taken up.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config } from './lib/gen-loop-testkit.mjs';
import { askSeat, contextOf, MAKER } from './lib/app-look/seat.mjs';

/** A run whose seat writes "page N"; every other step passes it. */
function run(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let made = 0;
  const ask = async (c) => {
    if (c.step === 'draft') {
      made += 1;
      return { text: `page ${made}`, model: c.model, costUsd: 0 };
    }
    const checked = [...c.task.matchAll(/^## segment (\S+)$/gm)]
      .map((m) => ({ segment: m[1], reason: 'read' }));
    return { model: c.model, costUsd: 0,
      text: JSON.stringify({ adjustments: [], checked }) };
  };
  const ctx = contextOf(path.join(dir, 'order.json'), { job: 'J-1' }, { ask });
  // with the loop's review open, a part goes through to its end
  ctx.loop = config(false);
  return { ctx, made: () => made };
}
const spec = (bytes, check) => ({ step: 'app-page', role: MAKER,
  system: 'Write the page.', task: 'The home screen.', check,
  files: [{ name: 'a.png', bytes: Buffer.from(bytes) }] });

test('new file bytes under the same task are asked', async (t) => {
  const w = run(t);
  assert.equal(await askSeat(w.ctx, spec('one')), 'page 1');
  assert.equal(await askSeat(w.ctx, spec('one')), 'page 1');
  assert.equal(await askSeat(w.ctx, spec('two')), 'page 2');
});

test('a refused answer is not handed back on the next run', async (t) => {
  const w = run(t);
  const refuse = (text) => {
    if (text === 'page 1') throw new Error('no colours');
  };
  await assert.rejects(askSeat(w.ctx, spec('one', refuse)), /no colours/);
  assert.equal(await askSeat(w.ctx, spec('one', refuse)), 'page 2');
});
