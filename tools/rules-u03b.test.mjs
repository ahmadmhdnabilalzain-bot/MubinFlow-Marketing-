// Ledger build-out, unit U03 (LEDGER 4mx), second file: 4t and 4x.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  loadManifest, practicalTestProblems, runFaults,
} from './lib/practical-tests.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');

// ---- 4t: the eval writes the record the gate counts.
test('4t: the eval writes pack, date, grader and score for the gate', () => {
  const src = read('packages/eval-run/src/assessed.ts');
  for (const key of ['pack', 'date', 'grader', 'score']) {
    assert.match(src, new RegExp(`${key}: `), `no ${key} line`);
  }
  assert.match(src, /\$\{r\.pack\}-\$\{date\}\.md/);
  assert.match(read('packages/eval-run/src/cli.ts'), /lab.*assessed/s);
});

test('4t, 4uc: the release scorecard is the six review-bar scores', () => {
  const src = read('packages/contract/src/'
    + 'marketing-art-review-decision-release.ts');
  assert.match(src, /MARKETING_SCORECARD_ASPECTS = MARKETING_CD_WEIGHTS/);
  assert.doesNotMatch(src, /MARKETING_SCORECARD_AREAS/);
  const w = Object.values(JSON.parse(read('org/cd-rubric.json')).weights);
  assert.equal(w.length, 6);
  assert.equal(w.reduce((a, b) => a + b, 0), 100);
});

// ---- 4x: the media work is called ready only after the six tests.
const READY = 'lab/practical-tests/status.json';

test('4x: media is not called ready without six passing run files', () => {
  const { mediaReady } = JSON.parse(read(READY));
  assert.equal(typeof mediaReady, 'boolean');
  if (mediaReady) assert.deepEqual(practicalTestProblems(), []);
});

test('4x: the manifest holds the six tests and the pass line', () => {
  const m = loadManifest();
  assert.deepEqual(m.tests.map((t) => t.id), ['A', 'B', 'C', 'D', 'E', 'F']);
  assert.match(`${m.pass} ${m.passNote}`, /90 or more.*no critical/s);
});

test('4x: a run under 90, with a critical failure, or self-reviewed '
  + 'is not a pass', () => {
  const ok = 'score: 91\ncritical failures: none\nmaker: a\nreviewer: b\n';
  assert.deepEqual(runFaults(ok), []);
  assert.equal(runFaults(ok.replace('91', '89')).length, 1);
  assert.equal(runFaults(ok.replace('none', 'rights')).length, 1);
  assert.equal(runFaults(ok.replace('reviewer: b', 'reviewer: a')).length, 1);
});
