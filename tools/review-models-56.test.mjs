// Review of W-MODELS-56 (4yr): records of past runs on 5.5 still hold,
// and a call's expected cost uses the 5.6 prices.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { benchProblems, MODEL } from './lib/concept-bench.mjs';
import { judgeProblems, JUDGE_MODEL }
  from './lib/concept-distinct-judge.mjs';
import { judgementProblems } from './media-review.mjs';
import { estimateSeatUsd, estimateSeatTokens, EXPECTED_OUT_TOKENS }
  from './lib/seat-cost.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');
const FILED = `${LIVE}/docs/website-concept-bench.json`;
const judged = (model) => () => JSON.stringify(
  { ...JSON.parse(read(FILED)), model });
const notBy = (l) => /not (judged|made) by/.test(l);

test('the filed bench, judged on 5.5, still holds', () => {
  assert.deepEqual(benchProblems(FILED, read), []);
});

test('a bench by the seat of today holds; by a stranger it does not',
  () => {
    assert.deepEqual(benchProblems('b', judged(MODEL)), []);
    for (const m of ['claude-haiku-5-5', 'claude-sonnet-5-5']) {
      assert.ok(benchProblems('b', judged(m)).some(notBy), m);
    }
  });

test('a distinctness rating filed on 5.5 still holds', () => {
  const rec = (model) => () => JSON.stringify(
    { model, costUsd: 0, pairs: [] });
  const by = (m) => judgeProblems('r', rec(m), []).filter(notBy);
  assert.deepEqual(by('claude-sonnet-5-5'), []);
  assert.deepEqual(by(JUDGE_MODEL), []);
  assert.equal(by('claude-opus-5-5').length, 1);
});

test('the expected cost of a call is at the 5.6 list prices', () => {
  const { rows } = JSON.parse(read('tools/lib/usage-prices.json'));
  const text = 'a'.repeat(52_000);
  const tokens = estimateSeatTokens(text, '');
  const pre = Math.ceil(text.length / 2.6);
  // Haiku has no 5.6: its seat is the 5.5 one
  for (const [alias, v] of [['sonnet', '5-6'], ['opus', '5-6'],
    ['haiku', '5-5']]) {
    const at = (k) => rows[`anthropic/claude-${alias}-${v}:${k}`].micros;
    const want = (rate) => ((tokens - pre) * at('cache-write-1h')
      + pre * rate + EXPECTED_OUT_TOKENS * at('out')) / 1e6;
    const got = (warm) => estimateSeatUsd(alias, text, '', 0,
      { prefix: text, warm });
    assert.equal(got(false), want(at('cache-write-1h')), `${alias} cold`);
    assert.equal(got(true), want(at('cache-read')), `${alias} warm`);
  }
});

test('a review the provider served by a newer release still counts', () => {
  const file = (m) => () => `Model: ${m}\nCost: USD 0.4\n`
    + 'Talk: none nothing-refused\n';
  const rec = { artifact: 'website-concept', role: 'creative-director',
    kind: 'sign-off', reviewFile: 'r.md' };
  for (const m of ['claude-opus-5-6', 'claude-opus-5-5',
    'claude-opus-5-7']) {
    assert.deepEqual(judgementProblems(rec, file(m)), [], m);
  }
  for (const m of ['claude-opus-5-4', 'claude-sonnet-5-6', 'other']) {
    assert.equal(judgementProblems(rec, file(m)).length, 1, m);
  }
});
