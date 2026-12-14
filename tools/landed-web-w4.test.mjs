// Checks that unit W4 landed (LEDGER 4dv, 4gs, 4gt, 4gv): rich sites that
// stay fast and rank. Methods, playbooks, libraries, script, questions,
// index and router line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { checkPage, checkSceneBudget }
  from '../skills/web-developer/scripts/rich-site-check.mjs';

const PACK = 'skills/web-developer';
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const flat = (t) => t.replace(/\s+/g, ' ').replace(/\( /g, '(');
const METHODS = ['loading-order', 'fonts-arabic-english',
  'threads-and-budgets', 'field-measurement', 'search-visibility',
  'accessibility-3d-motion'].map((n) => `library/rich/${n}.md`);
const PLAYBOOKS = ['3d-configurator', '3d-menu', 'scroll-story']
  .map((n) => `library/rich/playbook-${n}.md`);
const NEW = [...METHODS, ...PLAYBOOKS, 'library/rich/index.md',
  'repos-w4.md', 'w4-index.md'];

test('every new file exists, is dated and stays within the line rules', () => {
  for (const f of NEW) {
    const text = read(f);
    assert.match(text, /Verified: 2026-12-13/, f);
    const lines = text.split('\n');
    assert.ok(lines.length <= 300, `${f} has ${lines.length} lines`);
    for (const l of lines) assert.ok(l.length <= 80, `${f}: ${l}`);
    assert.doesNotMatch(text, /WCAG[- ](compliant|certified)/i, f);
  }
});

test('each method has a rule, was built and run, cites sources', () => {
  for (const f of METHODS) {
    const raw = read(f);
    const text = flat(raw);
    assert.match(raw, /^Decision rule:/m, f);
    assert.match(text, /Built and run here/, f);
    assert.match(text, /Playwright/, f);
    assert.match(text, /\bDefault\b/, f);
    assert.match(text, /\b(Depart|Trap)\b/, f);
    assert.match(text, /\[S8\d\d\]/, `${f} cites an S8xx source`);
  }
});

test('sources S800 to S852 are listed, dated and tiered', () => {
  const src = read('sources.md');
  for (let n = 800; n <= 852; n++) {
    const m = src.match(new RegExp(`## S${n}\\n([\\s\\S]*?)(?=\\n## S|$)`));
    assert.ok(m, `S${n} is listed`);
    assert.match(m[1], /retrieved: 2026-12-13/, `S${n}`);
    assert.match(m[1], /tier: [PSX]/, `S${n}`);
  }
  const cited = new Set(METHODS.concat(PLAYBOOKS).flatMap((f) =>
    [...read(f).matchAll(/\[S(8\d\d)\]/g)].map((m) => m[1])));
  for (const id of cited) assert.ok(Number(id) <= 852, `S${id} exists`);
});

test('libraries carry licence, activity and a verdict', () => {
  const text = read('repos-w4.md');
  const items = text.split(/\n(?=- \*\*)/).filter((x) => x.startsWith('- **'));
  assert.ok(items.length >= 30, `${items.length} libraries`);
  for (const it of items) {
    const flat = it.replace(/\s+/g, ' ');
    assert.match(flat, /(MIT|Apache-2\.0|MPL-2\.0|LGPL|OFL-1\.1|Zlib)/, flat);
    assert.match(flat, /Last activity (20\d\d|n\.d\.)/, flat);
    assert.match(flat, /Verdict: (use|study only|reject)/, flat);
  }
  assert.match(text, /Verdict: reject/);
  assert.match(text, /Nothing here\s+is vendored/);
});

test('three playbooks have a gate and a worked UAE example', () => {
  for (const f of PLAYBOOKS) {
    const text = read(f);
    assert.match(text, /^## Quality gate$/m, f);
    assert.match(text, /^## Worked example \(invented business\)$/m, f);
    assert.match(text, /Dubai|Abu Dhabi|Al Ain/, f);
    assert.match(text, /^\*\*Trigger\*\*/m, f);
    assert.match(text, /^## Steps$/m, f);
  }
});

test('the script has a test and does what the pack says', () => {
  assert.ok(fs.existsSync(`${PACK}/scripts/rich-site-check.test.mjs`));
  const bad = '<html><body><canvas></canvas><img loading="lazy" src="a">';
  const ids = checkPage(bad).map((x) => x.id);
  for (const id of ['lazy-hero', 'canvas-unnamed', 'no-h1', 'no-lang']) {
    assert.ok(ids.includes(id), id);
  }
  const r = checkSceneBudget({ tier: 'mid', pixelRatio: 3, drawCalls: 400 });
  assert.deepEqual(r.findings.map((x) => x.id).sort(), ['dpr', 'draw-calls']);
  for (const f of METHODS) {
    if (f.includes('threads') || f.includes('search')) {
      assert.match(read(f), /rich-site-check\.mjs/, f);
    }
  }
});

test('at least 30 questions with keys, a third at expert depth', () => {
  const text = fs.readFileSync('evals/web-developer/w4-questions.md', 'utf8');
  const sel = fs.readFileSync(
    'evals/web-developer/w4-selection-questions.md', 'utf8');
  assert.ok((sel.match(/^### S\d+/gm) || []).length >= 8, 'selection');
  assert.match(sel, /why the near\s+alternatives do not/);
  const qs = text.split(/\n(?=### Q)/).filter((x) => x.startsWith('### Q'));
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const expert = qs.filter((q) => /^### Q\d+ \[Expert\]/.test(q)).length;
  assert.ok(expert * 3 >= qs.length, `${expert} expert of ${qs.length}`);
  for (const q of qs) {
    assert.match(q, /Expected:/, q.slice(0, 20));
    const file = q.match(/^File: (.+)$/m);
    assert.ok(file, q.slice(0, 20));
    const p = file[1].startsWith('scripts/') || file[1].startsWith('library/')
      ? path.join(PACK, file[1]) : file[1];
    assert.ok(fs.existsSync(p), `${file[1]} exists`);
  }
  assert.doesNotMatch(text, /render a|practical task|hands-on task:/i);
});

test('the index links every file and the router has one line', () => {
  const index = flat(read('w4-index.md'));
  const group = read('library/rich/index.md');
  for (const f of [...METHODS, ...PLAYBOOKS]) {
    assert.ok(index.includes(`(${f})`), `index ${f}`);
    assert.ok(group.includes(`(${path.basename(f)})`), `group ${f}`);
  }
  assert.ok(index.includes('(repos-w4.md)'));
  const skill = read('SKILL.md').trimEnd().split('\n');
  assert.ok(skill.length <= 250, `SKILL.md ${skill.length} lines`);
  const last = skill.find((l) => l.includes('(w4-index.md)'));
  assert.ok(last, 'router line for w4 exists');
  assert.match(last, /\(w4-index\.md\)/);
  assert.match(last, /\(library\/rich\/index\.md\)/);
  assert.ok(last.length <= 80);
});

test('nothing under packages or apps was changed by this unit', () => {
  let out = '';
  try {
    out = execFileSync('git', ['diff', '--name-only',
      'origin/claude/adoring-franklin-htqrwx...HEAD'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch { return; }          // no base ref in this checkout: skip
  const touched = out.split('\n').filter((f) =>
    /^(packages|apps)\//.test(f));
  assert.deepEqual(touched, []);
});
