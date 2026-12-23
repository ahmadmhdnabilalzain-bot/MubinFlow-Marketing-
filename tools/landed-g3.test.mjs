// Proves unit G3 (contracts, pricing, negotiation) landed: items 1-8.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { nonEmpty } from './lib/non-empty.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const MD = ['skills', 'managing-director'];
const CA = ['skills', 'costing-analyst'];

const MD_METHODS = ['contract-terms', 'ip-and-ai-output-rights',
  'data-and-confidentiality', 'liability-and-insurance',
  'collections-and-disputes', 'negotiation', 'procurement-and-spec-work',
  'value-pricing-and-rises'].map((f) => [...MD, 'frameworks', `${f}.md`]);
const CA_METHODS = ['price-research', 'discount-ladder', 'cost-to-serve',
  'vendor-benchmarking', 'price-rises']
  .map((f) => [...CA, 'frameworks', `${f}.md`]);
const MD_ALL = [...MD_METHODS,
  [...MD, 'frameworks', 'client-ai-policy-template.md'],
  [...MD, 'checklists', 'msa-review.md'],
  [...MD, 'playbooks', 'contract-negotiation.md'],
  [...MD, 'examples', 'msa-negotiation-case.md'],
  [...MD, 'g3-index.md']];
const CA_ALL = [...CA_METHODS,
  [...CA, 'playbooks', 'run-a-price-study.md'],
  [...CA, 'examples', 'price-study-gulf-clinic.md'],
  [...CA, 'g3-index.md']];

test('1 method files: rule, depart, trap and a Choosing part', () => {
  for (const f of [...MD_METHODS, ...CA_METHODS]) {
    const t = rd(...f);
    assert.ok(t.includes('Choosing'), `${f.at(-1)} lacks Choosing`);
    assert.ok(/Misfit/.test(t), `${f.at(-1)} lacks a misfit`);
    assert.ok(/[Tt]rap/.test(t), `${f.at(-1)} lacks a trap`);
  }
  for (const f of [...MD_METHODS.slice(0, 7), ...CA_METHODS.slice(0, 3)]) {
    const t = rd(...f);
    assert.ok(/Rule/.test(t), `${f.at(-1)} lacks a rule`);
    assert.ok(/depart/i.test(t), `${f.at(-1)} lacks when to depart`);
  }
});

test('2 sources S5800 on: defined, enough, every citation resolves', () => {
  for (const [pack, files] of [[MD, MD_ALL], [CA, CA_ALL]]) {
    const src = rd(...pack, 'sources.md');
    const ids = [...src.matchAll(/^## S(\d+)$/gm)].map((m) => +m[1]);
    assert.ok(ids.filter((i) => i >= 5800 && i < 5900).length >= 8);
    const cited = files.flatMap((f) => [...rd(...f).matchAll(/\[S(\d+)\]/g)]
      .map((m) => +m[1]));
    assert.ok(cited.length > 10, 'few citations');
    for (const c of new Set(cited)) assert.ok(ids.includes(c), `S${c}`);
  }
});

test('3 law files say the adviser confirms and claim no compliance', () => {
  for (const f of MD_METHODS.slice(0, 5)) {
    assert.ok(rd(...f).includes('not legal advice'), f.at(-1));
  }
  const idx = rd(...MD, 'g3-index.md');
  assert.ok(idx.includes('no claim of compliance'));
  assert.ok(rd(...CA, 'g3-index.md').includes('adviser confirms'));
});

test('4 free tools run and paid tools say needs the owner', () => {
  const t = rd(...CA, 'frameworks', 'price-research.md');
  assert.ok(t.includes('Ran here'));
  assert.ok(t.match(OWN));
  assert.ok(rd(...CA, 'frameworks', 'discount-ladder.md')
    .includes('breakeven --margin 0.8'));
});

test('5 playbooks have a quality gate and fictional UAE examples', () => {
  for (const f of [[...MD, 'playbooks', 'contract-negotiation.md'],
    [...CA, 'playbooks', 'run-a-price-study.md']]) {
    const t = rd(...f);
    for (const w of ['Quality gate', 'Steps', 'Failure modes']) {
      assert.ok(t.includes(w), `${f.at(-1)} lacks ${w}`);
    }
  }
  for (const f of [[...MD, 'examples', 'msa-negotiation-case.md'],
    [...CA, 'examples', 'price-study-gulf-clinic.md']]) {
    assert.ok(rd(...f).includes('fictional'), f.at(-1));
  }
});

test('6 the script and its test run and pass', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const out = execFileSync('node', ['--test',
    'skills/costing-analyst/scripts/price-research.test.mjs'],
  { cwd: ROOT, encoding: 'utf8', env });
  assert.ok(/# fail 0/.test(out));
  const n = [...rd(...CA, 'scripts', 'price-research.test.mjs')
    .matchAll(/^test\(/gm)].length;
  assert.ok(n >= 6, `tests ${n}`);
});

test('7 at least 30 questions, a third expert, six selection', () => {
  const files = [['evals', 'managing-director', 'g3-questions.md'],
    ['evals', 'costing-analyst', 'g3-questions.md']];
  let total = 0, expert = 0, selection = 0;
  for (const f of files) {
    const t = rd(...f);
    total += [...t.matchAll(/^### Q\d+$/gm)].length;
    expert += [...t.matchAll(/^Level: expert$/gm)].length;
    selection += [...t.matchAll(/^Level: selection$/gm)].length;
    assert.ok(t.split('\n').length <= 300, f.join('/'));
  }
  assert.ok(total >= 30, `total ${total}`);
  assert.ok(expert * 3 >= total, `expert ${expert}`);
  assert.ok(selection >= 6, `selection ${selection}`);
});

test('8 one router item per pack, at the end, links every file', () => {
  for (const [pack, files] of [[MD, MD_ALL], [CA, CA_ALL]]) {
    const skill = rd(...pack, 'SKILL.md');
    assert.ok(skill.trimEnd().split('\n').length <= 250);
    const router = skill.split('## Router')[1];
    const at = router.indexOf('- [G3 index](g3-index.md)');
    assert.ok(at > 0, 'router item missing');
    const tail = router.slice(at);
    for (const f of files) {
      const rel = f.slice(2).join('/');
      assert.ok(tail.includes(`(${rel})`) || rel === 'g3-index.md',
        `router item lacks ${rel}`);
    }
  }
});

test('9 index files link every file of the unit', () => {
  const md = rd(...MD, 'g3-index.md');
  for (const f of nonEmpty(MD_ALL.filter((x) => x.at(-1) !== 'g3-index.md'))) {
    assert.ok(md.includes(f.slice(2).join('/')), f.at(-1));
  }
  const ca = rd(...CA, 'g3-index.md');
  for (const f of CA_ALL.filter((x) => x.at(-1) !== 'g3-index.md')) {
    assert.ok(ca.includes(f.slice(2).join('/')), f.at(-1));
  }
});

test('10 craft maps mark the filled topics held with their file', () => {
  const md = rd('docs', 'assessment', 'craft-map', 'managing-director.md');
  for (const w of ['HELD: Negotiation craft',
    'HELD: Master services agreement structure',
    'HELD: Liability caps, indemnity and insurance',
    'HELD: Dispute resolution, arbitration and mediation']) {
    assert.ok(md.includes(w), w);
  }
  const ca = rd('docs', 'assessment', 'craft-map', 'costing-analyst.md');
  for (const w of ['HELD: Price research', 'HELD: Discount design',
    'HELD: Customer profitability']) assert.ok(ca.includes(w), w);
});
