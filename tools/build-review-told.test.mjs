// A round of change a side gives no yes to is refused, and the Account
// Manager has one row on the order for it: which change, who, their words
// and the command that runs it again. It closes when the yes comes.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { checkRound } from './lib/adjust-check.mjs';
import { openRows } from './lib/held-rows.mjs';

const pkg = (p) => new URL(`../packages/marketing/src/marketing/${p}`,
  import.meta.url).href;
const s = await import(pkg('services/talks-s.ts'));
const { marketingMemoryStore } = await import(pkg('memory/store.ts'));
const C = 'mubinflow-ae-site';
const job = 'C-0001-J001';
const now = '2026-12-25T09:00:00.000Z';
const i = { client: C, job, round: 1, maker: 'web-developer',
  reviewer: 'quality-reviewer', now };

/** A round whose change was refused `asked` times, then handed in again. */
async function world(t, asked) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'build-told-'));
  t.after(() => {
    fs.rmSync(root, { recursive: true, force: true });
    process.exitCode = 0;
  });
  fs.mkdirSync(path.join(root, 'site'));
  fs.writeFileSync(path.join(root, 'site', 'index.html'), '<h1>Menu</h1>');
  const order = { jobNumber: job, records: [{ artifact: 'website-build',
    buildDir: 'site' }] };
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const store = marketingMemoryStore();
  await store.create(C, 'job', { client: C, number: job, n: 1,
    kind: 'website', title: 'Site', order: 'o1', openedAt: now,
    openedBy: { kind: 'agent', id: 'account-manager' } });
  await s.marketingBuildTalk(store, i, 'asked', 'The price is missing.');
  for (let n = 1; n <= asked; n += 1) {
    await s.marketingBuildTalk(store, i, 'made', `Done ${n}.`);
    await s.marketingBuildTalk(store, i, 'asked', `Still missing ${n}.`);
  }
  const w = { client: C, job, env: { now: () => now }, store: { ...store,
    list: async (c, col, f) => (col === 'job-adjustment'
      ? { ok: true, records: [{ record: { request: 'Show the price.' } }] }
      : store.list(c, col, f)) },
  m: { MARKETING_BUILD_MAKER: i.maker, MARKETING_BUILD_REVIEWER: i.reviewer,
    marketingAdjustmentMade: async () => ({ ok: true }),
    marketingAdjustmentReviewed: async (...a) => ({ ok: true,
      backToClient: a[3] === 'approved' }) } };
  const run = (ask) => checkRound(w, { order, file, round: 1,
    change: 'I added the price.' }, { ask, walk: async () => [],
    'jobs-root': root });
  return { run, rows: () => openRows(file, job) };
}
const say = (v) => ({ text: JSON.stringify(v) });
const passes = async () => say({ pass: true, words: 'The price shows.' });
const one = (w, seat, words) => {
  const rows = w.rows();
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.equal(rows[0].matter, 'build-review/1');
  assert.equal(rows[0].to, 'account-manager');
  for (const part of ['I added the price.', seat, words, 'cd ']) {
    assert.ok(rows[0].why.includes(part), `${part}: ${rows[0].why}`);
  }
};

test('a reviewer with no verdict: one row, gone on its yes', async (t) => {
  const w = await world(t, 0);
  await w.run(async () => say({}));
  await w.run(async () => say({}));
  one(w, 'quality-reviewer', 'no words');
  await w.run(passes);
  assert.deepEqual(w.rows(), []);
});

test('a side that gives the ruling no yes: one row with its words',
  async (t) => {
    const w = await world(t, 3);
    await w.run(async (a) => (a.step === 'adjust-rule'
      ? say({ words: 'Add the price.', stands: false })
      : a.step === 'adjust-confirm'
        ? say({ confirmed: false, words: 'Which price is meant?' })
        : say({ pass: false, words: 'No price on the page.' })));
    one(w, 'web-developer', 'Which price is meant?');
  });

test('a seat call that throws: one row, and the throw stands',
  async (t) => {
    const w = await world(t, 0);
    const down = async () => { throw new Error('the seat is down'); };
    await assert.rejects(w.run(down), /seat is down/);
    await assert.rejects(w.run(down), /seat is down/);
    one(w, 'quality-reviewer', 'the seat is down');
    await w.run(passes);
    assert.deepEqual(w.rows(), []);
  });
