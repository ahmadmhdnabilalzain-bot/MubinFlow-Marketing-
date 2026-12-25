// Proves the D38 depth work landed: Choosing sections, sources, evals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const rd = (p) => readFileSync(p, 'utf8');
const FILES = {
  'performance-lead': [
    'frameworks/incrementality-and-holdouts', 'frameworks/unit-economics',
    'frameworks/blended-vs-platform', 'frameworks/marginal-returns',
    'frameworks/demand-creation-capture', 'frameworks/creative-lever',
    'frameworks/ltv-and-payback', 'frameworks/guaranteed-buy-pacing',
    'frameworks/when-to-call-a-lift-test', 'frameworks/channel-roles',
    'frameworks/automation-governance',
    'playbooks/accept-or-constrain-automation',
    'playbooks/scale-decision', 'playbooks/weekly-review',
    'frameworks/risk-controls', 'frameworks/testing-roadmap',
    'frameworks/platform-rep-advice', 'playbooks/budget-allocation',
    'playbooks/kpis-and-guardrails', 'playbooks/measurement-governance',
  ],
  'marketing-strategist': [
    'playbooks/competitor-analysis', 'playbooks/budget-forecast',
    'frameworks/strategy-kernel', 'playbooks/objectives-kpi-tree',
    'frameworks/content-planning', 'frameworks/emerging-channels',
    'frameworks/lifecycle-strategy',
    'frameworks/content-inventory-and-authorship',
    'playbooks/positioning-messaging', 'playbooks/situation-analysis',
    'playbooks/audience-segmentation', 'playbooks/naming',
    'playbooks/launch-with-uncertain-date', 'playbooks/effectiveness-case',
    'playbooks/roadmap-90d', 'playbooks/strategy-document',
  ],
};
const IDS = {
  'performance-lead': [15708, 15718],
  'marketing-strategist': [15700, 15707],
};

test('each deepened file has a Choosing section', () => {
  for (const [pack, list] of Object.entries(FILES))
    for (const f of list)
      assert.match(rd(`skills/${pack}/${f}.md`), /^## Choosing/m, f);
});

test('own source ids exist in each pack', () => {
  for (const [pack, [a, b]] of Object.entries(IDS)) {
    const s = rd(`skills/${pack}/sources.md`);
    for (let i = a; i <= b; i++)
      assert.match(s, new RegExp(`^## S${i}$`, 'm'), `${pack} S${i}`);
  }
});

test('evals and score tables exist', () => {
  const n = (d) => readdirSync(d).filter((f) => f.startsWith('d38-'))
    .map((f) => (rd(`${d}/${f}`).match(/^### D38-Q/gm) || []).length)
    .reduce((a, b) => a + b, 0);
  for (const [pack, list] of Object.entries(FILES)) {
    assert.ok(n(`evals/${pack}`) >= list.length * 2, pack);
    assert.match(rd(`docs/assessment/depth/${pack}.md`), /^- \d>\d /m);
    assert.ok(existsSync(`docs/assessment/depth/${pack}.md`));
  }
});
