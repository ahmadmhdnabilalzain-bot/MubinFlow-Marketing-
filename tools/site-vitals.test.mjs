// LEDGER 4nj: the Core Web Vitals budget of a built site. The budget
// rules and the static server are tested always; the real Lighthouse
// run on the good fixture runs when LIGHTHOUSE_BIN names Lighthouse
// and Chromium is present (it is not a dependency of the repo).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { budgetProblems, serve, BUDGET, checkSiteVitals, fairReader,
  fairReading, medianOf, PHONE, settledProblems, slowdownFor }
  from './lib/site-vitals.mjs';
import { CHROME } from './site-vitals.mjs';
import { makeSite } from './lib/site-fixture.mjs';

const lhr = (over = {}, cat = {}) => ({ finalDisplayedUrl: '/',
  audits: Object.fromEntries(Object.entries(BUDGET).map(([k, v]) =>
    [k, { numericValue: over[k] ?? v / 2 }])),
  categories: { performance: { score: cat.performance ?? 0.95 },
    seo: { score: cat.seo ?? 1 }, accessibility: { score: 1 } } });
const has = (p, s) => assert.ok(p.some((x) => x.includes(s)),
  `${s} in ${JSON.stringify(p)}`);

test('a reading inside every budget passes', () => {
  assert.deepEqual(budgetProblems(lhr()), []);
});

test('each metric over its budget fails', () => {
  has(budgetProblems(lhr({ 'largest-contentful-paint': 3000 })),
    'largest-contentful-paint 3000 is over the budget 2500');
  has(budgetProblems(lhr({ 'cumulative-layout-shift': 0.2 })),
    'cumulative-layout-shift');
  has(budgetProblems(lhr({ 'total-blocking-time': 500 })),
    'total-blocking-time');
});

test('the median of three runs ignores one noisy visit', () => {
  const m = medianOf([lhr({ 'total-blocking-time': 4800 }),
    lhr({ 'total-blocking-time': 90 }), lhr({ 'total-blocking-time': 120 })]);
  assert.equal(m.audits['total-blocking-time'].numericValue, 120);
  assert.deepEqual(budgetProblems(m), []);
});

const at = (benchmarkIndex) => ({ environment: { benchmarkIndex } });

test('the slowdown follows the speed of the machine', () => {
  assert.equal(slowdownFor(PHONE * 4), 4);
  assert.equal(slowdownFor(PHONE / 3), 1);
  assert.ok(fairReading(at(PHONE * 4), 4));
  assert.ok(!fairReading(at(PHONE), 4), 'a busy machine at 4 is no phone');
  assert.ok(!fairReading(at(PHONE * 8), 4), 'nor is a very fast one');
});

test('a busy machine is waited for, then read at its speed', async () => {
  const speeds = [PHONE / 4, PHONE * 2, PHONE * 2], used = [];
  let waits = 0;
  const read = fairReader(async (cpu) => {
    used.push(cpu);
    return at(speeds.shift());
  }, { wait: async () => { waits += 1; } });
  assert.equal((await read()).environment.benchmarkIndex, PHONE * 2);
  assert.deepEqual([used, waits], [[4, 1, 2], 1]);
  const never = fairReader(async () => at(1), { tries: 2,
    wait: async () => {} });
  await assert.rejects(never(), /too busy/);
});

test('a slow page is refused, a disturbed visit is not', async () => {
  const over = async (times) => {
    let seen = 0;
    const bad = await settledProblems(async (n) => { seen += 1;
      return lhr({ 'total-blocking-time': times[n] }); }, times.length,
    (r) => budgetProblems(r));
    return [bad.length, seen];
  };
  assert.deepEqual(await over([900, 1300, 90, 800]), [0, 3]);
  assert.deepEqual(await over([900, 700, 800]), [1, 3]);
});

test('an ignored audit is left out, others still count', () => {
  const x = lhr({ 'total-blocking-time': 900 });
  assert.deepEqual(budgetProblems(x, '/', ['total-blocking-time']), []);
  has(budgetProblems(lhr({ 'cumulative-layout-shift': 1 }), '/',
    ['total-blocking-time']), 'cumulative-layout-shift');
});

test('a low score or a missing reading fails', () => {
  has(budgetProblems(lhr({}, { seo: 0.5 })), 'seo score 0.5');
  const x = lhr(); delete x.audits['total-blocking-time'];
  has(budgetProblems(x), 'no reading for total-blocking-time');
  has(budgetProblems({ audits: {}, categories: {} }, '/'), 'no seo score');
});

test('the static server serves files, index pages and a 404', async () => {
  const root = makeSite();
  const s = await serve(root);
  try {
    assert.equal((await fetch(`${s.url}/`)).status, 200);
    assert.match(await (await fetch(`${s.url}/ar/`)).text(), /dir="rtl"/);
    assert.equal((await fetch(`${s.url}/llms.txt`)).status, 200);
    assert.equal((await fetch(`${s.url}/nope`)).status, 404);
  } finally { await s.close(); }
});

const bin = process.env.LIGHTHOUSE_BIN;
test('a real Lighthouse run on the good fixture meets the budget',
  { skip: bin && fs.existsSync(CHROME) ? false
    : 'LIGHTHOUSE_BIN or Chromium missing',
    timeout: 300000 }, async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lh-'));
    const p = await checkSiteVitals({ root: makeSite(), paths: ['/'],
      bin, chrome: CHROME, tmp, cpu: process.env.LIGHTHOUSE_CPU,
      runs: Number(process.env.LIGHTHOUSE_RUNS) || 3,
      ignore: (process.env.LIGHTHOUSE_IGNORE ?? '').split(',') });
    assert.deepEqual(p, []);
  });
