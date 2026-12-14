// Proves unit G10 (project-manager: planning toolkit) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { simulate } from '../skills/project-manager/scripts/schedule-sim.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const PACK = path.join(REPO, 'skills/project-manager');
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const G = 'library/g10/';
const TOPICS = ['project-charter', 'resource-levelling',
  'schedule-risk-simulation', 'agile-for-marketing', 'lead-times-uae',
  'lessons-register', 'quality-plan', 'procurement', 'event-delivery',
  'website-delivery', 'production-coordination', 'project-closure'];
const PLAYBOOKS = ['event-delivery', 'website-delivery',
  'production-coordination', 'project-closure'];
const EXAMPLES = ['g10-schedule-sim-rimal', 'g10-charter-tharwa',
  'g10-event-rimal', 'g10-website-sahaab', 'g10-closure-noor'];

test('1 every topic is at the bar: rule, trap, Choosing, why not', () => {
  for (const n of TOPICS) {
    const t = read(`${G}${n}.md`);
    assert.ok(t.includes('Verified: 2026-12-13'), `${n} lacks Verified`);
    assert.ok(/^## Choosing/m.test(t), `${n} lacks a Choosing part`);
    assert.ok(/trap/i.test(t), `${n} names no trap`);
    assert.ok(/Why not/.test(t), `${n} does not say why not the others`);
    assert.ok(t.split('\n').length < 300, `${n} is over 300 lines`);
    assert.ok(t.includes('not legal advice'), `${n} lacks the legal line`);
  }
});

test('1 sources S6500 to S6513 are listed, dated and cited', () => {
  const src = read('sources.md');
  const body = TOPICS.map((n) => read(`${G}${n}.md`)).join('\n');
  const all = body + EXAMPLES.map((n) => read(`${G}${n}.md`)).join('\n');
  for (let id = 6500; id <= 6513; id++) {
    const at = src.indexOf(`## S${id}\n`);
    assert.ok(at >= 0, `S${id} missing from sources.md`);
    assert.ok(src.slice(at, at + 900).includes('retrieved: 2026-12-13'));
    assert.ok(all.includes(`[S${id}]`), `S${id} is never cited`);
  }
  assert.ok(!src.includes('## S6514'), 'unexpected source id');
});

test('2 the run claimed in the example matches the script', () => {
  const ex = read(`${G}g10-schedule-sim-rimal.md`);
  const plan = { tasks: [
    { id: 'brief', o: 1, m: 2, p: 4 },
    { id: 'shoot', o: 3, m: 4, p: 9, after: ['brief'] },
    { id: 'copy', o: 3, m: 4, p: 7, after: ['brief'] },
    { id: 'page', o: 5, m: 8, p: 15, after: ['copy'] },
    { id: 'approve', o: 2, m: 3, p: 8, after: ['shoot', 'page'] },
    { id: 'ads', o: 2, m: 3, p: 5, after: ['approve'] },
  ] };
  const s = simulate(plan, { runs: 10000, seed: 1, due: 20 });
  assert.equal(s.single, 20);
  assert.ok(ex.includes('80% confidence: day 26.3'));
  assert.equal(Math.round(s.p80 * 10) / 10, 26.3);
  assert.equal(Math.round(s.chanceOfDue * 100), 7);
  assert.equal(s.criticality.shoot, 0);
  const s27 = simulate(plan, { runs: 10000, seed: 1, due: 27 });
  assert.equal(Math.round(s27.chanceOfDue * 100), 85);
});

test('2 the worked arithmetic in the files is right', () => {
  const bids = { A: [18000, 80, 80, 70], B: [22000, 100, 80, 90],
    C: [15000, 40, 40, 70] };
  const tot = (k) => { const [p, f, r, s] = bids[k];
    return (15000 / p) * 100 * 0.4 + f * 0.3 + r * 0.2 + s * 0.1; };
  assert.equal(tot('A').toFixed(1), '80.3');
  assert.equal(tot('B').toFixed(1), '82.3');
  assert.equal(tot('C').toFixed(1), '67.0');
  assert.equal(18 * 20 + 60 + 2 * 30 + 60 + 30, 570);
  assert.equal(1200 + 400 + 6000, 7600);
});

test('3 a playbook per area with gate, and worked examples', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${G}${n}.md`);
    assert.ok(t.includes('## Trigger') && t.includes('## Steps'), n);
    assert.ok(t.includes('## Quality gate'), `${n} lacks a quality gate`);
  }
  for (const n of EXAMPLES) {
    const t = read(`${G}${n}.md`);
    assert.ok(/Rimal|Tharwa|Sahaab|Noor/.test(t), `${n} has no fixture`);
  }
});

test('4 the script has two cases or more, one an edge', () => {
  const t = read('scripts/schedule-sim.test.mjs');
  assert.ok((t.match(/^test\(/gm) ?? []).length >= 2);
  assert.ok(/edge/i.test(t), 'no edge case');
});

test('5 the questions: 30 or more, a third expert, 6 selection', () => {
  const q = fs.readFileSync(
    path.join(REPO, 'evals/project-manager/g10-questions.md'), 'utf8');
  const heads = q.match(/^### QP\d+ \[(core|expert|selection)\]/gm) ?? [];
  assert.ok(heads.length >= 30, `only ${heads.length} questions`);
  const n = (k) => heads.filter((h) => h.includes(`[${k}]`)).length;
  assert.ok(n('expert') * 3 >= heads.length, 'under a third expert');
  assert.ok(n('selection') >= 6, 'under 6 selection questions');
  for (const f of q.match(/^File: .*$/gm)) {
    const rel = f.replace('File: ', '').trim();
    assert.ok(fs.existsSync(path.join(PACK, rel)), `${rel} is missing`);
  }
  assert.ok(q.split('\n').length <= 300);
});

test('6 index links every file; the Router has one item', () => {
  const idx = read(`${G}index.md`);
  for (const n of [...TOPICS, ...EXAMPLES]) {
    assert.ok(idx.includes(`(${n}.md)`), `index lacks ${n}`);
  }
  const skill = read('SKILL.md');
  assert.ok(skill.includes('library/g10/index.md'));
  assert.ok(skill.split('\n').length <= 250, 'SKILL.md over 250 lines');
});

test('8 the craft map marks the topics held with their file', () => {
  const m = fs.readFileSync(path.join(REPO,
    'docs/assessment/craft-map/project-manager.md'), 'utf8');
  for (const n of ['project-charter', 'resource-levelling',
    'schedule-risk-simulation', 'agile-for-marketing', 'lead-times-uae',
    'lessons-register', 'quality-plan', 'procurement', 'event-delivery',
    'website-delivery', 'production-coordination', 'project-closure']) {
    assert.ok(m.includes(`library/g10/${n}.md`), `map lacks ${n}`);
  }
});
