// A ruling on the legal-text talk and on the Arabic gate talk is acted
// on: where it does not stand, the maker does what it says first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { writerGate } from './lib/arabic-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { legalChanges } from './lib/site-legal-offer.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));
const ORDER = 'Cut the second name only.';
const GONE = 'يحفظه Flow - Clinics و Flow - Brokers.';
const CUT = 'يحفظه و Flow - Brokers.';
// the sentence the editor writes on the ruling: the same one is no act
const AFTER = 'يحفظه Flow - Brokers.';
const facts = { legal: { terms: { ar: GONE } }, live: ['Flow - Brokers'],
  products: [], offerWords: 'Brokerage work.' };

/** The writer is never content, so the manager rules. */
async function legal(stands, acted = [], ctx = { order: {} }) {
  const seat = async ({ step, task, system }) => {
    if (step === 'talk-rule') return ruled(ORDER, stands);
    if (step.startsWith('talk-have')) return had('My line on it.');
    if (step === 'talk-legal-read') {
      return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) =>
        ({ id, settled: false, words: 'Not yet.' })) });
    }
    if (step.startsWith('legal-language')) return '{"changes":[]}';
    if (step === 'talk-legal-check') {
      return JSON.stringify({ settled: true, words: 'Taken.' });
    }
    const ordered = task.includes(ORDER)
      && /filed Arabic/.test(system ?? '');
    if (ordered) acted.push(task);
    return JSON.stringify({ to: ordered ? AFTER : CUT });
  };
  Object.assign(ctx, { seat, cacheDir: tmp() });
  await legalChanges(ctx, facts);
  return { acted, talk: ctx.order.talks[0] };
}

test('a legal ruling that does not stand is carried out', async () => {
  const stopped = await legal(false);
  assert.equal(stopped.talk.stands, false);
  assert.equal(stopped.acted.length, 1);
  assert.ok(stopped.talk.acted);
  const acted = [];
  const ctx = { order: {} };
  await assert.rejects(legal(true, acted, ctx),
    /is ruled "stands", not lifted/);
  assert.equal(acted.length, 0);
  assert.deepEqual(ctx.order.approvals.map((r) => r.talk),
    [ctx.order.talks[0].id]);
});

/** The gate changes the line and the writer never accepts it. */
async function gate(stands, orders = [], dir = tmp()) {
  const say = async (_role, move, task) => {
    if (move === 'rule') return ruled(ORDER, stands);
    if (move === 'have') return had('My line on it.');
    if (move === 'mend') {
      if (task.includes(ORDER)) orders.push(task);
      const ar = task.includes(ORDER) ? 'سطر أوضح' : 'سطر';
      return JSON.stringify({ lines: [{ id: 'a', ar }] });
    }
    return '{"settled":false,"words":"No.","open":[{"id":"a","why":"x"}]}';
  };
  const check = async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} جديد` })) });
  const run = writerGate(check, () => ({ say, dir, piece: 'p' }));
  await run([{ id: 'a', en: 'A line', ar: 'سطر' }]);
  return orders;
}

test('an Arabic gate ruling that does not stand is carried out',
  async () => {
    assert.equal((await gate(false)).length, 1);
    const orders = [];
    const dir = tmp();
    await assert.rejects(gate(true, orders, dir),
      /is ruled "stands", not lifted/);
    assert.equal(orders.length, 0);
    const rows = openRows(path.join(dir, 'order.json'));
    assert.equal(rows.length, 1, JSON.stringify(rows));
    assert.equal(rows[0].talk, rows[0].matter);
  });
