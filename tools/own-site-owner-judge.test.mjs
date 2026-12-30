// LEDGER 4xe: an order with judgeBy "owner" is judged by its owner
// alone. No judge seat and no floor judge is called, a concept ends
// awaiting-owner with its picture and hard-check results, and none is
// passed without an owner answer; an order without judgeBy still calls
// the judge. Every seam is a fake.
import { LIVE } from './lib/website-order.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { register } from 'tsx/esm/api';
import { previewOne } from './lib/preview-run.mjs';
import {
  applyOwnerAnswers, assertNoModelJudge, ownerFixOf, ownerJudges,
} from './lib/judge-by.mjs';
import { seatFaults, holdFaults, gatewayFaults } from
  './lib/preview-preflight.mjs';
import { summaryOf } from './lib/preview-summary.mjs';
import { previewLines, signoffPreviewProblems } from
  './lib/preview-flow.mjs';
import { floorVerdict } from './floor-gate.mjs';
import { concept, facts, seams, verdict } from './lib/preview-testkit.mjs';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const c = await import('../packages/contract/src/index.ts');
const OWNER = { judgeBy: 'owner' };
const run = (order, s, extra = {}) => previewOne(concept(),
  facts(order, { m, ...extra }), s.d);

test('4xe: judgeBy owner makes no judge call and ends awaiting-owner '
  + 'with the picture and its hard checks', async () => {
  const s = seams({ verdicts: [verdict('fail')] });
  const row = await run(OWNER, s);
  assert.equal(s.calls.floor, 0, 'the judge seat was called');
  assert.equal(s.calls.image, 1);
  assert.equal(row.outcome, 'awaiting-owner');
  assert.ok(row.image && row.prompt);
  assert.ok(row.hardChecks.length > 0);
  assert.equal(row.rounds, 1);
});

test('4xe: a concept is never marked passed without an owner answer, '
  + 'in any run of an owner order', async () => {
  for (const v of [verdict('pass'), verdict('fail')]) {
    const s = seams({ verdicts: [v] });
    const row = await run(OWNER, s);
    assert.notEqual(row.outcome, 'passed');
    assert.equal(s.calls.judged.length, 0);
  }
});

test('4xe: an order without judgeBy still calls the judge', async () => {
  const s = seams({ verdicts: [verdict('pass')] });
  const row = await run({}, s);
  assert.equal(s.calls.floor, 1);
  assert.equal(row.outcome, 'passed');
  const w = seams({ verdicts: [verdict('pass')] });
  await run({ judgeBy: 'model' }, w);
  assert.equal(w.calls.floor, 1);
});

test('4xe: every model-judge entry refuses an owner order', async () => {
  assert.throws(() => assertNoModelJudge(OWNER, 'x'), /judgeBy owner/);
  assert.doesNotThrow(() => assertNoModelJudge({}, 'x'));
  await assert.rejects(floorVerdict({ judgeBy: 'owner' }, { ensure() {} }),
    /judgeBy owner/);
  assert.deepEqual(holdFaults({ order: OWNER }), []);
  const g = (o) => gatewayFaults({ order: o, job: 'INT-x', jobsRoot: '/x',
    judge: 'claude', imageUsd: 0 }).join(' ');
  assert.doesNotMatch(g(OWNER), /judge call/);
  assert.ok(seatFaults('/nonexistent-root', OWNER).length > 0);
});

test('4xe: the owner answer passes a pick, holds a reject with reasons '
  + 'that feed the next loop', async () => {
  const s = seams();
  const row = await run(OWNER, s);
  const doc = { body: { previews: [row] } };
  assert.equal(summaryOf([row], 0.1, { estimateUsd: 1, noticeAtUsd: 3 })
    .outcome, 'awaiting owner');
  assert.match(previewLines(doc).join('\n'), /Awaiting the owner/);
  assert.match(signoffPreviewProblems({}, null, () => null).join(' '),
    /no concept preview/);
  assert.throws(() => applyOwnerAnswers(doc, [{ concept: 'council-1',
    decision: 'reject', reasons: [] }]), /needs reasons/);
  const picked = applyOwnerAnswers(doc, [{ concept: 'council-1',
    decision: 'pick' }]);
  assert.equal(picked.body.previews[0].outcome, 'passed');
  const rejected = applyOwnerAnswers(doc, [{ concept: 'council-1',
    decision: 'reject', reasons: ['Too dark.'] }]);
  assert.equal(rejected.body.previews[0].outcome, 'held');
  assert.deepEqual(ownerFixOf(rejected, 'council-1'), ['Too dark.']);
  assert.deepEqual(ownerFixOf(picked, 'council-1'), []);
  const s2 = seams();
  const again = await previewOne(concept(), facts(OWNER, { m,
    before: rejected }), s2.d);
  assert.match(s2.calls.tasks[0], /Too dark\./);
  assert.equal(again.outcome, 'awaiting-owner');
});

test('4xe: the contract carries the new state and refuses it bare',
() => {
  const base = { concept: 'council-1', headline: 'h', reasons: [],
    rounds: 1, costUsd: 0 };
  const ok = { ...base, outcome: 'awaiting-owner', image: 'a', prompt: 'b',
    hardChecks: ['gate: no fault'] };
  const body = (p) => ({ fingerprint: 'f', costUsd: 0, previews: [p] });
  assert.deepEqual(c.marketingConceptPreviewProblems(body(ok)), []);
  assert.equal(c.marketingConceptPreviewProblems(body({ ...ok,
    hardChecks: [] })).length, 1);
});

test('4xe: the own-site order carries judgeBy owner', () => {
  const o = JSON.parse(fs.readFileSync(new URL(
    `../${LIVE}/order.json`, import.meta.url), 'utf8'));
  assert.equal(ownerJudges(o), true);
});

test('4xl: the director may sign off concepts that await the owner',
async () => {
  const { conceptFingerprint } = await import('./lib/step-loop.mjs');
  const body = { landingConcepts: [] };
  const doc = (outcome) => JSON.stringify({ body: { fingerprint:
    conceptFingerprint([]), previews: [{ concept: 'council-1',
      outcome }] } });
  const order = (extra) => ({ ...extra, records: [{ artifact:
    'concept-preview', files: ['p.json'] }] });
  const ask = (o, outcome) => signoffPreviewProblems(o, body,
    () => doc(outcome));
  assert.deepEqual(ask(order(OWNER), 'awaiting-owner'), []);
  assert.match(ask(order(OWNER), 'held').join(' '), /every preview/);
  assert.match(ask(order({}), 'awaiting-owner').join(' '),
    /no preview passed/);
});
