// Checks that producer money and development (H6) landed: topic files,
// playbooks, questions, index and router line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PACK = 'skills/film-producer';
const DIR = `${PACK}/library/money-development`;
const rd = (p) => fs.readFileSync(p, 'utf8');
const inDir = (f) => rd(path.join(DIR, f));
const TOPICS = ['schedule-and-float', 'treatment', 'concept-pitch-and-test',
  'look-book', 'series-bible'];
const PLAYBOOKS = ['playbook-develop-a-concept'];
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
  for (const f of TOPICS) {
    assert.match(inDir(`${f}.md`), /Rule|rule|Method|method/, f);
  }
});

test('no foreign market is named', () => {
  const text = ALL.map(inDir).join('\n');
  assert.doesNotMatch(text, /\b(USD|GBP|EUR|Hollywood|Britain|Saudi)\b/);
  assert.doesNotMatch(text, /\$\s?\d/);
});

test('questions: at least 12, a third expert, 2 selection, with keys', () => {
  const s = rd('evals/film-producer/money-development-questions.md') + '\n'
    + rd('evals/film-producer/money-development-questions-2.md');
  const qs = s.split('\n### ').slice(1);
  assert.ok(qs.length >= 12, `${qs.length} questions`);
  const kind = (q) => q.split('\n')[0];
  const expert = qs.filter((q) => /: expert/.test(kind(q)));
  assert.ok(expert.length * 3 >= qs.length, `${expert.length} expert`);
  assert.ok(qs.filter((q) => /: selection/.test(kind(q))).length >= 2);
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

test('the craft map marks the topics held', () => {
  const m = rd('docs/assessment/craft-map/film-producer.md');
  for (const t of ['T03', 'T12', 'T16', 'T17', 'T30']) {
    // cut (5di): T37 recce, T44 set safety
    assert.match(m, new RegExp(`- ${t} [^\\n]*: HELD\\.`), t);
  }
});
