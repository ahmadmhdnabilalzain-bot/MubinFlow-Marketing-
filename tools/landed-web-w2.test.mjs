// Checks that the W2 motion, scroll and transitions unit landed
// (LEDGER 4dv, 4gs, 4gt, 4gv): files, sources, libraries, playbooks,
// the audit script, the questions, the index and the router line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { auditMotion }
  from '../skills/web-developer/scripts/motion-audit.mjs';

const PACK = 'skills/web-developer';
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const flat = (t) => t.replace(/\s+/g, ' ');
const METHODS = ['gsap-core', 'gsap-plugins', 'scroll-recipes',
  'scroll-sequence', 'open-twins', 'smooth-scroll', 'css-scroll-vt',
  'page-transitions', 'type-and-arabic', 'rive-lottie', 'cursor-micro',
  'timing-easing'].map((n) => `library/w2/${n}.md`);
// smooth-scroll.md was rewritten on 2026-12-20 to native scroll only
// (LEDGER 4sh item 103): it is a rule page, not a measured library.
const MEASURED = METHODS.filter((f) => !f.endsWith('smooth-scroll.md'));
const PLAYBOOKS = ['playbook-story-scroll', 'playbook-case-study']
  .map((n) => `library/w2/${n}.md`);
const REPOS = 'library/w2/repos-w2.md';
const NEW = [...METHODS, ...PLAYBOOKS, REPOS, 'library/w2/index.md',
  'w2-index.md', 'scripts/motion-audit.mjs',
  'scripts/motion-audit.test.mjs'];

test('every new file exists and stays within the size rules', () => {
  for (const f of NEW) {
    assert.ok(fs.existsSync(path.join(PACK, f)), f);
    const lines = read(f).split('\n');
    assert.ok(lines.length <= 300, `${f} has ${lines.length} lines`);
    assert.ok(lines.every((l) => l.length <= 80), `${f} line length`);
  }
});

test('each method has a decision rule, default, departure and trap', () => {
  for (const f of METHODS) {
    const t = read(f);
    for (const w of ['Decision rule', 'Default', 'Depart when', 'Trap']) {
      assert.ok(t.includes(w), `${f}: ${w}`);
    }
    assert.match(t, MEASURED.includes(f) ? /Verified: 2026-12-13/
      : /Verified: 2026-12-20/, f);
  }
});

test('each pattern file says it was built, run and measured', () => {
  for (const f of MEASURED) {
    const t = flat(read(f));
    assert.match(t, /Chromium 158/, `${f}: browser`);
    assert.match(t, /Playwright/, `${f}: Playwright`);
    assert.match(t, /Measured/, `${f}: measured`);
    assert.match(t, /no (console )?error|No console error/i, `${f}: console`);
  }
  assert.match(read('w2-index.md'), /device scale factor 1/);
  for (const f of ['gsap-core', 'open-twins', 'rive-lottie']) {
    assert.match(flat(read(`library/w2/${f}.md`)),
      /60 frames|held at 60|stayed at 60/, f);
  }
});

test('code blocks exist where patterns are shown and fit 80 columns', () => {
  for (const f of METHODS) {
    const fences = read(f).split('\n').filter((l) => l.startsWith('```'));
    assert.ok(fences.length >= 2, `${f} has a code block`);
  }
});

test('sources S600 to S658 are listed, dated and cited', () => {
  const src = read('sources.md');
  const used = new Set();
  for (const f of [...METHODS, ...PLAYBOOKS, REPOS, 'w2-index.md']) {
    for (const m of read(f).matchAll(/\[S(\d+)\]/g)) used.add(Number(m[1]));
  }
  for (let i = 600; i <= 658; i++) {
    const head = new RegExp(`## S${i}\\n(- .*\\n){7}`);
    assert.match(src, head, `S${i} entry`);
    assert.match(src.split(`## S${i}\n`)[1].split('## S')[0],
      /retrieved: 2026-12-13/, `S${i} retrieved`);
    assert.ok(used.has(i), `S${i} cited`);
  }
  for (const n of used) {
    if (n >= 600) assert.ok(n <= 658, `S${n} defined`);
  }
});

test('the library list gives licence, activity and a verdict each', () => {
  const t = read(REPOS);
  const entries = t.split(/\n(?=- \*\*)/).filter((e) => e.startsWith('- **'));
  assert.ok(entries.length >= 25, `entries: ${entries.length}`);
  for (const e of entries) {
    const x = flat(e);
    assert.match(x, /licen[cs]e|MIT|ISC|OFL|Open Font|Standard/i,
      x.slice(0, 40));
    assert.match(x, /\*\*use\*\*|study only|\*\*reject\*\*|Verdict/i,
      x.slice(0, 40));
  }
  const all = flat(t);
  assert.ok((all.match(/Last activity/g) || []).length >= 20);
  for (const v of ['**use**', 'study only', '**reject**']) {
    assert.ok(all.includes(v), v);
  }
  assert.match(all, /Nothing is vendored/);
  assert.match(all, /Standard "No Charge"/);
});

test('each playbook has a gate, steps and a UAE worked example', () => {
  for (const f of PLAYBOOKS) {
    const t = read(f);
    assert.match(t, /^## Quality gate$/m, f);
    assert.match(t, /^## Worked example: .*\(fictional\)$/m, f);
    assert.match(t, /^## 1\. /m, f);
    assert.match(t, /motion-audit\.mjs/, f);
  }
  assert.match(read(PLAYBOOKS[0]), /Al Ain/);
  assert.match(read(PLAYBOOKS[0]), /AED 85/);
  assert.match(read(PLAYBOOKS[1]), /Sharjah/);
});

test('the Arabic and right-to-left rules are in the method files', () => {
  const t = read('library/w2/type-and-arabic.md');
  assert.match(t, /11,032/);
  assert.match(t, /تمور/);
  assert.match(read('library/w2/css-scroll-vt.md'), /dir\(rtl\)/);
  assert.match(read('library/w2/cursor-micro.md'), /RTL/);
});

test('the audit script flags the traps and passes clean code', () => {
  const bad = [{ name: 'a.css', text: '.a{transition: all 1.4s ease-in}'
    + '\n:lang(ar) h1{letter-spacing:.1em}\n.reveal{opacity:0}'
    + '\n@keyframes k{from{width:0}to{width:9px}}' }];
  const rules = new Set(auditMotion(bad).map((f) => f.rule));
  for (const r of ['transition-all', 'ease-in-ui', 'long-duration',
    'arabic-letter-spacing', 'hidden-by-default', 'no-reduced-motion']) {
    assert.ok(rules.has(r), r);
  }
  const good = [{ name: 'a.css', text: '@media (prefers-reduced-motion: '
    + 'no-preference){.a{transition: opacity 200ms ease-out}}' }];
  assert.deepEqual(auditMotion(good), []);
});

test('at least thirty questions, a third at expert depth', () => {
  const t = fs.readFileSync('evals/web-developer/w2-questions.md', 'utf8');
  const qs = t.split(/\n(?=### Q)/).slice(1);
  assert.ok(qs.length >= 30, `questions: ${qs.length}`);
  const expert = qs.filter((q) => q.startsWith('### Q')
    && /^### Q\d+ \(expert\)/.test(q)).length;
  assert.ok(expert * 3 >= qs.length, `expert ${expert} of ${qs.length}`);
  for (const q of qs) {
    assert.match(q, /Expected: /);
    const f = q.match(/^File: (.+)$/m);
    assert.ok(f, 'file line');
    assert.ok(fs.existsSync(path.join(PACK, f[1])), f[1]);
  }
  assert.doesNotMatch(t, /render a clip|build a page/i);
});

test('the index links every new file; the router line exists', () => {
  const idx = read('w2-index.md');
  const group = read('library/w2/index.md');
  for (const f of [...METHODS, ...PLAYBOOKS, REPOS]) {
    assert.ok(idx.includes(`](${f})`), `index: ${f}`);
    assert.ok(group.includes(`](${path.basename(f)})`), `group: ${f}`);
  }
  assert.ok(idx.includes('scripts/motion-audit.mjs'));
  const skill = read('SKILL.md');
  const lines = skill.trimEnd().split('\n');
  assert.ok(lines.length <= 250, `SKILL.md ${lines.length} lines`);
  const last = lines.find((l) => l.includes('(w2-index.md)'));
  assert.ok(last, 'router line');
  assert.match(last, /\(w2-index\.md\)/);
  assert.match(last, /\(library\/w2\/index\.md\)/);
  const router = skill.split('## Router')[1];
  assert.ok(router.includes(last));
});

test('no placeholders and no other country in the new files', () => {
  for (const f of NEW) {
    const t = read(f);
    assert.doesNotMatch(t, /\bTODO\b|\bTBD\b|lorem ipsum/i, f);
    assert.doesNotMatch(t, /\b(Saudi|Egypt|India|Pakistan|Riyadh)\b/, f);
  }
});

test('selection questions and fit sections exist (LEDGER 4gx)', () => {
  const t = fs.readFileSync('evals/web-developer/w2-selection-questions.md',
    'utf8');
  assert.ok((t.match(/^### S\d+/gm) || []).length >= 6);
  for (const f of METHODS) {
    assert.match(read(f), /^## Fits and does not fit$/m, f);
  }
});
