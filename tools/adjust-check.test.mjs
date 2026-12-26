// The reviewer's yes on a round of change is filed in the reviewer's
// words; the maker's text is only the change on record.
import { inTalk } from './lib/paid-held.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkRound } from './lib/adjust-check.mjs';

test('a pass hands on the reviewer\'s own words', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'adjust-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'));
  fs.writeFileSync(path.join(root, 'site', 'index.html'),
    '<h1>Kitchens fitted</h1>');
  const order = { records: [{ artifact: 'website-build',
    buildDir: 'site' }] };
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  let got;
  const w = { client: 'c', job: 'C-0001-J001', env: {},
    store: { list: async () => ({ ok: true,
      records: [{ record: { request: 'Larger.' } }] }),
    get: async () => ({ ok: false }) },
    m: { MARKETING_BUILD_MAKER: 'web-developer',
      MARKETING_BUILD_REVIEWER: 'quality-reviewer',
      marketingAdjustmentMade: async () => ({ ok: true }),
      marketingAdjustmentReviewed: async (...a) => {
        got = a.slice(3);
        return { ok: true, backToClient: true };
      } } };
  const ask = async () => ({ text: JSON.stringify({ pass: true,
    words: 'The headline reads well.' }) });
  await checkRound(w, { order, file, round: 1,
    change: 'I made the headline larger.' },
  { ask, walk: async () => [], 'jobs-root': root });
  assert.deepEqual(got, ['approved', 'The headline reads well.',
    'I made the headline larger.']);
});

test('a ruler that never says whether it stands is asked twice', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'adjust-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'));
  fs.writeFileSync(path.join(root, 'site', 'index.html'), '<h1>Menu</h1>');
  const order = { records: [{ artifact: 'website-build',
    buildDir: 'site' }] };
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const pkg = (p) => new URL(`../packages/marketing/src/marketing/${p}`,
    import.meta.url).href;
  const s = await import(pkg('services/talks-s.ts'));
  const { marketingMemoryStore } = await import(pkg('memory/store.ts'));
  const store = marketingMemoryStore();
  const C = 'mubinflow-ae-site';
  const now = '2026-12-25T09:00:00.000Z';
  const job = 'C-0001-J001';
  await store.create(C, 'job', { client: C, number: job, n: 1,
    kind: 'website', title: 'Site', order: 'o1', openedAt: now,
    openedBy: { kind: 'agent', id: 'account-manager' } });
  const i = { client: C, job, round: 1, maker: 'web-developer',
    reviewer: 'quality-reviewer', now };
  await s.marketingBuildTalk(store, i, 'asked', 'The price is missing.');
  for (const n of [1, 2, 3]) {
    await s.marketingBuildTalk(store, i, 'made', `Done ${n}.`);
    await s.marketingBuildTalk(store, i, 'asked', `Still missing ${n}.`);
  }
  let rulings = 0;
  const marks = [];
  const ask = async (a) => (marks.push([a.step, inTalk()]), { text: a.step === 'adjust-rule
        const ask = async (a) => (marks.push([a.step, inTalk()]), { text: a.step === 'adjust-rule'
    ? (rulings += 1, JSON.stringify({ words: 'Add the price.' }))
    : JSON.stringify({ pass: false, words: 'No price on the page.' }) });
  const w = { client: C, job, env: { now: () => now }, store,
    m: { MARKETING_BUILD_MAKER: i.maker,
      MARKETING_BUILD_REVIEWER: i.reviewer,
      marketingAdjustmentMade: async () => ({ ok: true }),
      marketingAdjustmentReviewed: async () => ({ ok: true }) } };
  await store.create(C, 'job-adjustment', { client: C, jobNumber: job,
    round: 1, request: 'Show the price.' });
  const run = () => checkRound({ ...w, store: { ...store,
    list: async (c, col, f) => col === 'job-adjustment'
      ? { ok: true, records: [{ record: { request: 'Show the price.' } }] }
      : store.list(c, col, f) } },
  { order, file, round: 1, change: 'I moved the logo.' },
  { ask, walk: async () => [], 'jobs-root': root });
  t.after(() => { process.exitCode = 0; });
  await run();
  await run();
  await run();
  assert.equal(rulings, 2);
  // the manager's question is a talk's: never answered from the store
  assert.deepEqual(marks.filter(([step, marked]) => step === 'adjust-rule'
    && !marked), []);
  const got = await store.get(C, 'consult',
    s.marketingBuildTalkId(C, job, 1));
  assert.equal(got.record.turns.filter((x) => x.kind === 'ruling').length, 0);
  const told = await store.list(C, 'alarm');
  assert.equal(told.records.length, 1);
});
