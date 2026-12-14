// Proves unit L5 (improvement methods and agency strategy) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { check } from
  '../skills/operations-manager/scripts/spc-chart.mjs';
import { stress } from
  '../skills/managing-director/scripts/scenario-stress.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const PACKS = {
  om: { dir: 'skills/operations-manager', agent: 'operations-manager',
    topics: ['lean-value-stream', 'spc', 'rca', 'kpi-okr',
      'service-management'],
    ids: [9400, 9401, 9402, 9403, 9404, 9405, 9406, 9407, 9408, 9409,
      9410, 9411, 9412, 9413] },
  md: { dir: 'skills/managing-director', agent: 'managing-director',
    topics: ['rival-watch', 'strategy-test', 'scenarios', 'annual-plan',
      'agency-brand', 'pay-and-incentives', 'culture'],
    ids: [9412, 9414, 9415, 9416] },
};
const rd = (p, f) => fs.readFileSync(path.join(REPO, p.dir, f), 'utf8');
const L = 'library/l5/';

test('1 topic files carry the bar: Choosing, trap, why not', () => {
  for (const p of Object.values(PACKS)) {
    for (const n of p.topics) {
      const t = rd(p, `${L}${n}.md`);
      assert.ok(t.includes('Verified: 2026-12-14'), `${n} Verified`);
      assert.ok(/^## Choosing/m.test(t), `${n} lacks Choosing`);
      assert.ok(/trap/i.test(t), `${n} names no trap`);
      assert.ok(/Why not/i.test(t), `${n} lacks why-not`);
      assert.ok(/Fits:/.test(t) && /Does not\s+fit:/.test(t), `${n} fit`);
      const lines = t.split('\n');
      assert.ok(lines.length < 300, `${n} over 300 lines`);
      assert.ok(lines.every((l) => l.length <= 80), `${n} long line`);
    }
  }
});

test('1 sources are listed with a read date and cited', () => {
  for (const p of Object.values(PACKS)) {
    const src = rd(p, 'sources.md');
    const body = p.topics.map((n) => rd(p, `${L}${n}.md`)).join('\n');
    for (const id of p.ids) {
      const m = src.match(new RegExp(`## S${id}\\n([\\s\\S]*?)(?=\\n## |$)`));
      assert.ok(m, `S${id} missing in ${p.dir}`);
      assert.ok(m[1].includes('retrieved: 2026-12-14'), `S${id} date`);
      assert.ok(body.includes(`[S${id}`), `S${id} never cited`);
    }
  }
});

test('2 the examples match what the scripts print', () => {
  const ex = rd(PACKS.om, `${L}l5-example-spc.md`);
  const data = JSON.parse(ex.split('```json\n')[1].split('```')[0]);
  const r = check(data);
  assert.equal(r.limits.centre.toFixed(2), '30.67');
  assert.equal(r.limits.ucl.toFixed(2), '37.68');
  assert.equal(r.limits.lcl.toFixed(2), '23.65');
  assert.deepEqual(r.signals, [{ i: 4, rule: 'beyond limit' }]);
  assert.equal(r.cpk.toFixed(2), '3.35');
  assert.ok(ex.includes('centre 30.67 UCL 37.68 LCL 23.65'));
  const ex2 = rd(PACKS.md, `${L}l5-example-scenarios.md`);
  const plan = JSON.parse(ex2.split('```json\n')[1].split('```')[0]);
  const out = stress(plan);
  assert.equal(out[1].low, 150000);
  assert.equal(out[1].belowFloor, true);
  assert.equal(out[3].low, 53600);
  assert.equal(out[3].lowMonth, 4);
  assert.equal(out[2].belowFloor, false);
  const flat = ex2.replace(/\s+/g, ' ');
  assert.ok(flat.includes('lowest 53600 in month 4, never negative, '
    + 'BELOW FLOOR'));
});

test('3 a playbook per area with trigger, gate and worked example', () => {
  const rca = rd(PACKS.om, `${L}rca.md`);
  assert.ok(/Trigger/.test(rca) && /## Quality gate/.test(rca));
  const plan = rd(PACKS.md, `${L}annual-plan.md`);
  assert.ok(/## Trigger/.test(plan) && /## Quality gate/.test(plan));
  assert.ok(/Sahar Studio/.test(rd(PACKS.om, `${L}l5-example-spc.md`)));
  assert.ok(/Al Reem Creative/.test(
    rd(PACKS.md, `${L}l5-example-scenarios.md`)));
});

test('4 the scripts have two or more cases, one an edge', () => {
  for (const f of ['skills/operations-manager/scripts/spc-chart.test.mjs',
    'skills/managing-director/scripts/scenario-stress.test.mjs']) {
    const t = fs.readFileSync(path.join(REPO, f), 'utf8');
    assert.ok((t.match(/^test\(/gm) ?? []).length >= 2, f);
    assert.ok(/edge/i.test(t), `${f} has no edge case`);
  }
});

test('5 at least 30 questions, a third expert, eight selection', () => {
  for (const p of Object.values(PACKS)) {
    const f = path.join(REPO, 'evals', p.agent, 'l5-questions.md');
    const t = fs.readFileSync(f, 'utf8');
    assert.ok(t.split('\n').length <= 300);
    const heads = t.match(/^### QL5\d+ \[\w+\]/gm) ?? [];
    const n = heads.length;
    const expert = heads.filter((h) => h.includes('[expert]')).length;
    const sel = heads.filter((h) => h.includes('[selection]')).length;
    assert.ok(n >= 30, `${p.agent}: ${n} questions`);
    assert.ok(expert * 3 >= n, `${p.agent}: ${expert} expert of ${n}`);
    assert.ok(sel >= 8, `${p.agent}: ${sel} selection`);
    assert.ok((t.match(/^Key:/gm) ?? []).length >= n);
  }
});

test('6 index links every file; router line; SKILL under 250', () => {
  for (const p of Object.values(PACKS)) {
    const idx = rd(p, `${L}index.md`);
    for (const n of p.topics) assert.ok(idx.includes(`(${n}.md)`), n);
    const skill = rd(p, 'SKILL.md');
    assert.ok(skill.includes('(library/l5/index.md)'));
    assert.ok(skill.split('\n').length <= 250);
  }
});

test('8 the craft maps mark the topics as held with their files', () => {
  for (const p of Object.values(PACKS)) {
    const map = fs.readFileSync(path.join(REPO, 'docs/assessment/craft-map',
      `${p.agent}.md`), 'utf8');
    const filled = map.match(/Filled in L5: .*/g) ?? [];
    assert.ok(filled.length >= (p === PACKS.om ? 7 : 9), p.agent);
    for (const l of filled) assert.ok(l.includes(`${p.agent}/library/l5/`));
  }
});
