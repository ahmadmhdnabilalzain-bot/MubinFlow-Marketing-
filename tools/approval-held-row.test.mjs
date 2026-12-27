// An approval that ends held has its row, and so its alarm and its way
// back, also where no talk is left open.
import { lifting } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { decideOnOrder } from './lib/approval-gate.mjs';
import { loadApprovals } from './lib/approvals.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { unsettled } from './lib/talk-state.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const A = 'website-design';

const side = (verdict) => async (i) => {
  // the two seats of a "stands" find only taste
  if (i.kind === 'lift') return lifting(i.task);
  if (i.kind === 'answer') return { words: 'Mended.' };
  if (i.kind === 'confirm') return { settled: true, words: 'Taken.' };
  if (i.kind === 'have') return { confirmed: true, words: 'I have it.' };
  if (i.kind === 'rule') return { stands: true, words: 'It stands.' };
  const why = verdict === 'return' ? 'Again.' : 'It holds now.';
  return { verdict, reasons: [why] };
};

test('returned until no seat will pass it, no talk open: one row, released '
  + 'and read again', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'held-row-'));
  const file = path.join(dir, 'order.json');
  const order = { jobNumber: 'J1' };
  let version = 0;
  const run = (verdict) => decideOnOrder(order, A, { matrix,
    ask: side(verdict), work: () => version,
    rework: async () => { version += 1; },
    save: () => fs.writeFileSync(file, JSON.stringify(order)) });
  const held = () => (order.approvals ?? []).filter((x) => x.kind === 'held');
  const first = await run('return');
  assert.equal(first.status, 'held');
  assert.deepEqual(order.talks.filter(unsettled).map((t) => t.id), []);
  assert.deepEqual(held().map((x) => [x.order, x.matter, x.to]),
    [['J1', A, 'account-manager']]);
  await run('return');
  assert.equal(held().length, 1);
  fs.writeFileSync(file, JSON.stringify(order));
  assert.equal(openRows(file, 'J1').length, 1);
  await releaseRow(file, 'J1', { matter: A, words: 'Read it again.',
    by: 'owner' }, {});
  Object.assign(order, JSON.parse(fs.readFileSync(file, 'utf8')));
  assert.deepEqual(held(), []);
  const last = await run('approve');
  assert.equal(last.status, 'signed-off');
  assert.deepEqual(held(), []);
});
