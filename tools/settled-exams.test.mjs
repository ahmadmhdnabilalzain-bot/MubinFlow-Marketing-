// Exam and matrix lines follow the settled answers: all is paid in
// advance, there is no change order, and films stop at 1080p.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8');
const part = (f, from, to) => read(f).split(from)[1].split(to)[0];

test('Q20: a leaving client owes nothing part-month', () => {
  const q = part('evals/account-manager/questions-bar.md', '### Q20', '###');
  assert.doesNotMatch(q, /owes|due date|write-off|credit/);
  assert.match(q, /paid in advance/);
});

test('AM03: no priced change order is named as code', () => {
  const t = part('docs/standards/skill-matrix-account-manager.md',
    '### AM03', '### AM04');
  assert.doesNotMatch(t, /marketingChangeOrderPrice|proposal-change/);
});

test('compositing E1R2-A: no film master above 1080p', () => {
  const s = read('evals/compositing/scenarios-e1r2.md');
  const r = read('evals/compositing/rubric-e1r2.md');
  assert.doesNotMatch(`${s}${r}`, /3840|2160|\b4K\b/i);
  assert.match(s, /E1R2-A[^]*1920 x 1080/);
  assert.match(r, /A: width ratios[^]*1920 \/ 1080 = 1\.78, so 3\.6 px/);
});
