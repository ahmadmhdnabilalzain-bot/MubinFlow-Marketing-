// Checks that producer money and development (H6) landed: topic files,
// playbooks, script, questions, index, router line and sources S7300+.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PACK = 'skills/film-producer';
const DIR = `${PACK}/library/money-development`;
const rd = (p) => fs.readFileSync(p, 'utf8');
const inDir = (f) => rd(path.join(DIR, f));
const TOPICS = ['budget-lines', 'contingency-and-insurance',
  'uae-rate-table', 'talent-and-buyout-terms', 'crew-and-vendors',
  'schedule-and-float', 'uae-shoot-windows',
  'drone-and-permit-lead-times', 'treatment', 'concept-pitch-and-test',
  'look-book', 'series-bible'];
const PLAYBOOKS = ['stripboard-and-call-sheet', 'recce-and-sun-windows',
  'set-safety-and-offload', 'playbook-quote-a-shoot',
  'playbook-develop-a-concept'];
const ALL = [...TOPICS, ...PLAYBOOKS, 'index'].map((n) => `${n}.md`);

test('every file exists, within length limits', () => {
  for (const f of ALL) {
    const lines = inDir(f).split('\n');
    assert.ok(lines.length <= 300, `${f} length`);
    for (const l of lines) assert.ok(l.length <= 80, `${f} line`);
  }
});

test('topic files and playbooks have Choosing, rules and a run note', () => {
  for (const f of [...TOPICS, ...PLAYBOOKS]) {
    const s = inDir(`${f}.md`);
    assert.ok(s.includes('## Choosing'), `${f} Choosing`);
    assert.match(s, /Verified: 2026-12-14/, f);
    assert.match(s, /## (Run here|Not run)/, `${f} run note`);
    assert.match(s, /invented/, `${f} worked example`);
  }
  for (const f of TOPICS.filter((t) => t !== 'budget-lines')) {
    assert.match(inDir(`${f}.md`), /Rule|rule|Method|method/, f);
  }
});

test('no foreign market is named and costing-analyst is named', () => {
  const text = ALL.map(inDir).join('\n');
  assert.doesNotMatch(text, /\b(USD|GBP|EUR|Hollywood|Britain|Saudi)\b/);
  assert.doesNotMatch(text, /\$\s?\d/);
  assert.match(inDir('budget-lines.md'), /costing-analyst/);
  assert.match(inDir('talent-and-buyout-terms.md'), /costing-analyst/);
});

test('the sun script and its test exist; the month table is real', () => {
  assert.ok(fs.existsSync(`${PACK}/scripts/sun-times.mjs`));
  assert.ok(fs.existsSync(`${PACK}/scripts/sun-times.test.mjs`));
  const s = inDir('uae-shoot-windows.md');
  assert.match(s, /\| Aug \| 42\.1 \|/);
  assert.match(s, /\[S7300\]/);
});

test('questions: at least 30, a third expert, 6 selection, with keys', () => {
  const s = rd('evals/film-producer/money-development-questions.md') + '\n'
    + rd('evals/film-producer/money-development-questions-2.md');
  const qs = s.split('\n### ').slice(1);
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const kind = (q) => q.split('\n')[0];
  const expert = qs.filter((q) => /: expert/.test(kind(q)));
  assert.ok(expert.length * 3 >= qs.length, `${expert.length} expert`);
  assert.ok(qs.filter((q) => /: selection/.test(kind(q))).length >= 6);
  for (const q of qs) {
    assert.match(q, /Answer: /);
    assert.match(q, /File:\s+`[a-z-]+\.md`/);
  }
});

test('index links every file and the router links the index', () => {
  const idx = inDir('index.md');
  for (const f of ALL.filter((n) => n !== 'index.md')) {
    assert.ok(idx.includes(`(${f})`), `index links ${f}`);
  }
  const skill = rd(`${PACK}/SKILL.md`);
  assert.ok(skill.split('\n').length <= 250, 'SKILL.md length');
  assert.match(skill.split('## Router')[1],
    /library\/money-development\/index\.md/);
});

test('sources S7300 to S7303 exist and are cited', () => {
  const src = rd(`${PACK}/sources.md`);
  const text = ALL.map(inDir).join('\n');
  for (let n = 7300; n <= 7303; n++) {
    assert.match(src, new RegExp(`^## S${n}$`, 'm'), `S${n} listed`);
    assert.ok(text.includes(`[S${n}]`), `S${n} cited`);
  }
});

test('the craft map marks the topics held', () => {
  const m = rd('docs/assessment/craft-map/film-producer.md');
  for (const t of ['T03', 'T12', 'T16', 'T17', 'T30', 'T37', 'T44']) {
    assert.match(m, new RegExp(`- ${t} [^\\n]*: HELD\\.`), t);
  }
});
