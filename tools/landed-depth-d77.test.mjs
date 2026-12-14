// Proves the D77 depth work landed: dated reads, sources, evals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rd = (p) => readFileSync(p, 'utf8');
const P = 'skills/marketing-strategist/';
const FILES = ['library/l3/behaviour-change-campaigns',
  'library/l3/pr-and-comms',
  'library/g9/strategy-tools', 'frameworks/funnel-conversion-diagnosis',
  'frameworks/test-and-learn', 'library/g9/new-offer-stage-gate',
  'library/g9/price-research', 'frameworks/behavioural-science',
  'frameworks/one-forecast-and-reserve', 'frameworks/forecast-peak-budget',
  'playbooks/launch-with-uncertain-date', 'frameworks/seasonality-planning',
  'playbooks/roadmap-90d', 'playbooks/competitor-watch'];

test('each file is dated 2026-12-14 and has Choosing', () => {
  for (const f of FILES) {
    const t = rd(P + f + '.md');
    assert.match(t, /Verified: 2026-12-14/, f);
    assert.match(t, /^## Choosing/m, f);
  }
});

test('own source ids exist', () => {
  const s = rd(P + 'sources.md');
  for (let i = 0; i <= 10; i++)
    assert.match(s, new RegExp(`^## S196${String(i).padStart(2, '0')}$`, 'm'));
});

test('evals exist', () => {
  const n = (rd('evals/marketing-strategist/d77-questions.md')
    .match(/^### D77-Q/gm) || []).length;
  assert.ok(n >= 30);
});
