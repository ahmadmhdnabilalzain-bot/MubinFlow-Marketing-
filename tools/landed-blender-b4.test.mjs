// Proves unit B4 (product, motion design, daily line) landed: items 1-7.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const BL = path.join(ROOT, 'skills', 'blender');
const read = (p) => fs.readFileSync(p, 'utf8');
const bl = (f) => read(path.join(BL, f));

const METHODS = ['b4-product-films.md', 'b4-liquids-and-sims.md',
  'b4-abstract-loops.md', 'b4-logo-and-type-3d.md',
  'b4-generated-hybrid.md', 'b4-daily-production-line.md'];
const PLAYBOOKS = ['b4-playbook-product.md', 'b4-playbook-liquid.md',
  'b4-playbook-loop.md', 'b4-playbook-logo.md'];
const ALL = [...METHODS, ...PLAYBOOKS, 'repos-b4.md', 'b4-index.md'];

test('1 method files state rules, cost and the FFmpeg finish', () => {
  for (const f of METHODS.slice(0, 4)) {
    const t = bl(f);
    for (const w of ['Rule', 'Starting point', 'Trap',
      'render-engines-and-cost.md',
      'tool-ffmpeg-assembly.md']) {
      assert.ok(t.includes(w), `${f} lacks "${w}"`);
    }
    assert.ok(/depart/i.test(t), `${f} lacks when to depart`);
  }
  for (const f of METHODS) assert.ok(/ffmpeg/i.test(bl(f)), f);
  assert.ok(bl('b4-generated-hybrid.md').includes('generation-specialist'));
  assert.ok(bl('b4-logo-and-type-3d.md').includes('three-d-arabic-text.md'));
});

test('2 sources S800 onward are defined and every citation resolves', () => {
  const src = bl('sources.md');
  const ids = [...src.matchAll(/^## S(\d+)$/gm)].map((m) => +m[1]);
  assert.ok(ids.filter((i) => i >= 800 && i < 900).length >= 30);
  const cited = ALL.flatMap((f) => [...bl(f).matchAll(/\[S(\d+)\]/g)]
    .map((m) => +m[1]));
  for (const c of new Set(cited)) assert.ok(ids.includes(c), `S${c}`);
});

test('3 repos file: licence, activity, headless, verdict per entry', () => {
  const t = bl('repos-b4.md');
  for (const h of ['## Use', '## Use with care', '## Study only',
    '## Reject', '## Free libraries']) assert.ok(t.includes(h), h);
  const entries = t.split('\n- **').slice(1);
  assert.ok(entries.length >= 14, `entries ${entries.length}`);
  for (const e of entries.filter((x) => /\/[A-Za-z]/.test(x.slice(0, 60)))) {
    assert.ok(/Verdict/.test(e), e.slice(0, 50));
  }
  for (const l of ['MIT', 'GPL-3.0', 'GPL-2.0', 'CC0']) {
    assert.ok(t.includes(l), l);
  }
  assert.ok(/Nothing vendored|nothing vendored/.test(t));
});

test('4 four playbooks: gate, finish and a worked UAE example', () => {
  for (const f of PLAYBOOKS) {
    const t = bl(f);
    for (const w of ['## Quality gate', '## FFmpeg finish',
      '## Worked example (invented business)', '## Steps']) {
      assert.ok(t.includes(w), `${f} lacks ${w}`);
    }
    assert.ok(/AED/.test(t), `${f} states no cost`);
  }
});

test('5 the script exists with its test', () => {
  const dir = path.join(BL, 'scripts');
  assert.ok(fs.existsSync(path.join(dir, 'turntable-loop.mjs')));
  assert.ok(fs.existsSync(path.join(dir, 'turntable-loop.test.mjs')));
});

test('6 at least 30 questions, a third expert, files exist', () => {
  const t = ['b4-questions.md', 'b4-questions-2.md'].map((f) => read(
    path.join(ROOT, 'evals', 'blender', f))).join('\n');
  const qs = t.split(/\n(?=### B4-Q)/).slice(1);
  assert.ok(qs.length >= 30, `questions ${qs.length}`);
  const expert = qs.filter((q) => q.includes('(expert)')).length;
  assert.ok(expert * 3 >= qs.length, `expert ${expert}/${qs.length}`);
  for (const q of qs) {
    assert.ok(q.includes('Expected answer:'));
    const f = q.match(/File: `([^`]+)`/)[1];
    assert.ok(fs.existsSync(path.join(BL, f)), f);
  }
});

test('7 the index links every new file; one Router line; size ok', () => {
  const idx = bl('b4-index.md');
  for (const f of [...METHODS, ...PLAYBOOKS, 'repos-b4.md',
    'scripts/turntable-loop.mjs']) assert.ok(idx.includes(f), f);
  assert.ok(idx.includes('evals/blender/b4-questions.md'));
  const skill = bl('SKILL.md');
  assert.ok(skill.split('\n').length <= 250);
  const router = skill.split('## Router')[1];
  assert.equal(router.split('b4-index.md').length - 1, 1);
});

test('rules: lines, size, no stray claims', () => {
  for (const f of ALL) {
    const t = bl(f);
    assert.ok(t.split('\n').length <= 300, `${f} too long`);
    for (const l of t.split('\n')) assert.ok(l.length <= 80, `${f}: ${l}`);
    assert.ok(!/\bcertified\b|\bcompliant\b/i.test(t.replace(
      /no claim[^.]*\./gi, '')), `${f} claims compliance`);
  }
});
