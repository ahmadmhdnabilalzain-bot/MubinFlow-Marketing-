// LEDGER 4wq: every judged run is on the judged-run list (what, why,
// which rule, by whom). The judge door refuses one that is not, held or
// not. For the website the one order listed is our own site.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { entryProblems, judgedRuns, unlisted }
  from './lib/judged-runs.mjs';
import { assertJudgingOpen, judgingOpenHere, withScope }
  from './lib/judging-hold.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judged-'));
const file = (name, data) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, JSON.stringify(data));
  return f;
};
const OPEN = file('hold.json', { held: false, needs: [] });
const entry = { order: 'o-1', what: 'w', why: 'y', rule: '4wq',
  by: 'owner' };
const withFiles = (hold, runs, fn) => {
  process.env.MF_JUDGING_HOLD_FILE = hold;
  process.env.MF_JUDGED_RUNS_FILE = file('runs.json', { runs });
  try { return fn(); } finally {
    delete process.env.MF_JUDGING_HOLD_FILE;
    delete process.env.MF_JUDGED_RUNS_FILE;
  }
};

test('after the lift an unlisted run is still refused', () => {
  withFiles(OPEN, [entry], () => {
    assert.throws(() => assertJudgingOpen('judge', 'o-2'),
      /judged-run list.*o-2/);
    assert.throws(() => assertJudgingOpen('judge', null), /no order/);
    assert.doesNotThrow(() => assertJudgingOpen('judge', 'o-1'));
  });
});

test('an entry missing any of the four fields opens nothing', () => {
  for (const k of ['what', 'why', 'rule', 'by']) {
    const bad = { ...entry, [k]: '' };
    assert.ok(entryProblems(bad).length, k);
    withFiles(OPEN, [bad], () => assert.throws(
      () => assertJudgingOpen('judge', 'o-1'), /judged-run list/));
  }
});

test('the list lifts nothing: a held run stays held', () => {
  const held = file('held.json', { held: true, needs: ['4og'] });
  withFiles(held, [entry], () => assert.throws(
    () => assertJudgingOpen('judge', 'o-1'), /held by the owner/));
});

test('a scoped run needs its scope on the list', () => {
  withFiles(OPEN, [entry], () => {
    assert.equal(withScope('pool-exam', () => judgingOpenHere()), false);
  });
  withFiles(OPEN, [{ ...entry, order: undefined, scope: 'pool-exam' }],
    () => assert.equal(withScope('pool-exam', () => judgingOpenHere()),
      true));
});

test('the real list is whole, and its one website order is ours', () => {
  const runs = judgedRuns();
  assert.deepEqual(runs.flatMap(entryProblems), []);
  const sites = runs.filter((r) => r.service === 'website');
  assert.deepEqual(sites.map((r) => r.order), ['mubinflow-ae-site']);
  assert.equal(unlisted('mubinflow-ae-site'), null);
});

test('only the dry runs with a fake seat set the hold override', () => {
  const root = new URL('.', import.meta.url).pathname;
  const sets = [...fs.readdirSync(root), ...fs.readdirSync(`${root}lib`)
    .map((f) => `lib/${f}`)].filter((f) => f.endsWith('.mjs')
    && !/test|cases|kit/.test(f)).filter((f) =>
    /env(\.|\[['"])MF_JUDGING_HOLD_FILE(['"]\])?\s*=[^=]/.test(
      fs.readFileSync(`${root}${f}`, 'utf8')));
  assert.deepEqual(sets.sort(), ['door-ab.mjs', 'pool-exam.mjs']);
});
