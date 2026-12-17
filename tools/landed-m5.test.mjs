// Checks that unit M5 landed (LEDGER 4gt-4gx): costing-analyst
// estimating science, vendor price mechanics and control files,
// script, evals, router item and craft-map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { simulate, rebuildSheet }
  from '../skills/costing-analyst/scripts/cost-simulate.mjs';

const DIR = 'skills/costing-analyst';
const M5 = path.join(DIR, 'library/m5');
const rd = (p) => fs.readFileSync(p, 'utf8');
const TOPICS = ['estimate-classes', 'cost-simulation',
  'estimate-calibration', 'analogy-and-parametric', 'contingency-sizing',
  'learning-curves', 'ai-model-pricing-rules',
  'generation-pricing-per-vendor', 'hosting-and-shared-allocation',
  'saas-seats-and-quotas', 'fx-and-foreign-vendor-vat',
  'pricing-strategy-methods', 'quote-validity-and-change-orders',
  'standard-costing-and-mix', 'margin-bridge-and-dashboards',
  'forecast-and-anomalies', 'savings-ranking', 'audit-trail-and-sign-off',
  'model-craft-and-documents', 'agency-cost-per-role'];
const PLAYBOOKS = ['build-an-estimate-with-range',
  'month-forecast-and-margin-report'];
const EXAMPLES = ['example-clinic-range', 'example-month-forecast'];

function ownSources() {
  const text = rd(path.join(DIR, 'sources.md'));
  const blocks = text.split(/^## /m).slice(1);
  const mine = {};
  for (const b of blocks) {
    const id = b.split('\n')[0].trim();
    const n = Number(id.slice(1));
    if (/^S\d+$/.test(id) && n >= 10400 && n < 10500) mine[id] = b;
  }
  return mine;
}

test('1 every topic file is dated, sourced and has Choosing', () => {
  const mine = ownSources();
  assert.ok(Object.keys(mine).length >= 12);
  for (const id of Object.keys(mine)) {
    assert.match(mine[id], /retrieved: 2026-12-14/, id);
  }
  for (const t of TOPICS) {
    const x = rd(path.join(M5, `${t}.md`));
    assert.match(x, /^Verified: 2026-12-14$/m, t);
    assert.match(x, /^## Choosing$/m, t);
    assert.match(x, /Does not fit|Not chosen|does not fit/, t);
    for (const s of new Set(x.match(/\[S\d+\]/g) || [])) {
      const id = s.slice(1, -1);
      const known = rd(path.join(DIR, 'sources.md'));
      assert.ok(known.includes(`## ${id}\n`), `${t} cites ${id}`);
    }
  }
});

test('2 playbooks and examples exist with a gate and a Choosing', () => {
  for (const p of PLAYBOOKS) {
    const x = rd(path.join(M5, `${p}.md`));
    assert.match(x, /## Quality gate/, p);
    assert.match(x, /^## Choosing$/m, p);
    assert.match(x, /Brief to hand-in/, p);
  }
  for (const e of EXAMPLES) {
    const x = rd(path.join(M5, `${e}.md`));
    assert.match(x, /Fictional/i, e);
    assert.match(x, /Non-expert version/, e);
  }
});

test('3 the index links every file', () => {
  const idx = rd(path.join(M5, 'index.md'));
  for (const f of [...TOPICS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(idx.includes(`${f}.md`), `index lacks ${f}`);
  }
});

test('4 the script runs and its test sits beside it', () => {
  const r = simulate([{ name: 'a', low: 1, likely: 2, high: 4 }],
    { runs: 2000, seed: 3 });
  assert.ok(r.pAt >= r.base);
  assert.equal(rebuildSheet([{ name: 'x', qty: 1, unitUsd: 1 }]).aed, 3.67);
  assert.equal('price' in rebuildSheet([{ name: 'x', qty: 1, unitUsd: 1 }]),
    false); // a cost only, never a price (4ml)
  const t = rd(path.join(DIR, 'scripts/cost-simulate.test.mjs'));
  assert.ok((t.match(/^test\(/gm) || []).length >= 2);
  assert.match(t, /edge/);
});

test('5 at least 30 questions, a third expert, 6 selection', () => {
  const dir = 'evals/costing-analyst';
  let n = 0;
  let expert = 0;
  let selection = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /^m5-/.test(x))) {
    const text = rd(path.join(dir, f));
    assert.ok(text.trimEnd().split('\n').length <= 300, f);
    for (const b of text.split(/^### M5-Q\d+ /m).slice(1)) {
      n += 1;
      assert.match(b, /Expected:/);
      const file = b.match(/File: (\S+)/);
      assert.ok(file && fs.existsSync(path.join(DIR, file[1])), b);
      if (b.startsWith('(expert)')) expert += 1;
      if (b.startsWith('(selection)')) selection += 1;
    }
  }
  assert.ok(n >= 30, `${n} questions`);
  assert.ok(expert * 3 >= n, `${expert} expert`);
  assert.ok(selection >= 6, `${selection} selection`);
});

test('6 one Router item, SKILL.md within 250 lines', () => {
  const skill = rd(path.join(DIR, 'SKILL.md'));
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  const hits = skill.match(/library\/m5\/index\.md/g) || [];
  assert.equal(hits.length, 1);
});

test('7 the craft map holds the topics with their files', () => {
  const m = rd('docs/assessment/craft-map/costing-analyst.md');
  for (const t of TOPICS) {
    assert.ok(m.includes(`library/m5/${t}.md`), `map lacks ${t}`);
  }
  assert.match(m, /^Topics: 74\. Held: 74\. Thin: 0\. Missing: 0\.$/m);
  assert.doesNotMatch(m, /^- (THIN|MISSING):/m);
});

test('8 the shared rules hold: no price rule break, no claim', () => {
  for (const t of [...TOPICS, ...PLAYBOOKS]) {
    const x = rd(path.join(M5, `${t}.md`));
    assert.doesNotMatch(x, /\b(certified|compliant|accepted by)\b/i, t);
  }
});
