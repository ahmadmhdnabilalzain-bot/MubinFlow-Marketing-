// Checks that unit W3 landed (LEDGER 4gv): the teardown of current
// sites, the methods drawn from it, sources, libraries, playbooks, the
// stack detector, the questions, and the index with its router line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { detectStack } from
  '../skills/web-developer/scripts/detect-stack.mjs';

const PACK = 'skills/web-developer';
const BENCH = 'docs/benchmarks/web-award-sites';
const W3 = `${PACK}/library/w3`;
const read = (p) => fs.readFileSync(p, 'utf8');
const METHODS = ['idea-patterns-from-the-best',
  'first-frame-and-gates', 'weight-ledger-from-teardowns',
  'recurring-stacks-by-site-kind', 'showroom-and-configurator-choices',
  'food-and-hospitality-3d', 'bilingual-and-crawlable-rich-sites',
  'probe-a-site'];
const PLAYBOOKS = ['restaurant-3d-menu-site', 'showroom-configurator-site',
  '3d-launch-or-story-site', 'studio-showcase-site', 'tech-product-page']
  .map((n) => `playbook-${n}`);
const FILES = [...METHODS, ...PLAYBOOKS, 'repos-w3', 'index']
  .map((n) => `${W3}/${n}.md`);
const GROUPS = ['studios', 'showcase-3d', 'tech', 'automotive',
  'food-hospitality'];

test('every new file exists, is dated and fits the line rules', () => {
  for (const f of FILES) {
    assert.ok(fs.existsSync(f), f);
    const text = read(f);
    assert.match(text, /Verified: 2026-12-13/, f);
    assert.ok(text.split('\n').length <= 300, `${f} over 300 lines`);
    for (const l of text.split('\n')) assert.ok(l.length <= 80, f);
    assert.ok(!/TODO|TBD|lorem ipsum/i.test(text), `${f} placeholder`);
  }
});

test('each method has a rule, a default, a departure and a trap', () => {
  for (const n of METHODS.filter((m) => m !== 'probe-a-site')) {
    const text = read(`${W3}/${n}.md`);
    for (const w of ['Rule', 'Default', 'Depart when', 'Trap']) {
      assert.ok(text.includes(`**${w}`) || text.includes(w), `${n}: ${w}`);
    }
    assert.match(text, /\[S7\d\d\]/, `${n} cites a W3 source`);
  }
});

test('code patterns say they were built and run, and name the tool', () => {
  const needRun = ['first-frame-and-gates', 'weight-ledger-from-teardowns',
    'showroom-and-configurator-choices', 'food-and-hospitality-3d',
    'bilingual-and-crawlable-rich-sites', 'probe-a-site'];
  for (const n of needRun) {
    const text = read(`${W3}/${n}.md`);
    assert.match(text, /[Bb]uilt and run|was built|ran on|Code that was run/,
      n);
    assert.match(text, /Playwright|Chromium|Node 22/, `${n} names the tool`);
  }
});

test('sources S700 onward are dated and cited', () => {
  const src = read(`${PACK}/sources.md`);
  const ids = [...src.matchAll(/^## (S7\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 50, `${ids.length} sources`);
  for (const id of ['S700', 'S703', 'S717', 'S724', 'S730', 'S762']) {
    assert.ok(ids.includes(id), id);
  }
  const block = src.split('## S700')[1];
  assert.ok(!block.includes('retrieved: 2026-12-1[0-2]'));
  const retrieved = block.match(/- retrieved: .+/g);
  assert.ok(retrieved.every((l) => l.endsWith('2026-12-13')));
  const pack = FILES.map(read).join('\n');
  for (const id of ids) {
    assert.ok(pack.includes(`[${id}]`) || pack.includes(`${id}]`), id);
  }
});

test('libraries list licence, release and a valid verdict', () => {
  const text = read(`${W3}/repos-w3.md`);
  const entries = text.split('\n## ').slice(1)
    .filter((e) => /- Verdict:/.test(e));
  assert.ok(entries.length >= 30, `${entries.length} libraries`);
  for (const e of entries) {
    assert.match(e, /- Licence: .+/);
    assert.match(e, /- Latest, released: .+/);
    assert.match(e, /- Verdict: (use|study only|reject)/);
  }
  assert.match(text, /GSAP[\s\S]*?Verdict: study only/);
  assert.match(text, /LYGIA[\s\S]*?Verdict: reject/);
});

test('five playbooks have a gate and a UAE worked example', () => {
  for (const n of PLAYBOOKS) {
    const text = read(`${W3}/${n}.md`);
    assert.match(text, /## Quality gate/, n);
    assert.match(text, /## Worked example \(fictional/, n);
    assert.match(text, /\*\*Trigger\*\*/, n);
    assert.match(text, /Arabic/, n);
    assert.match(text, /phone profile/, n);
  }
});

test('the benchmark holds at least 30 measured site records', () => {
  let count = 0;
  for (const g of GROUPS) {
    const text = read(`${BENCH}/${g}.md`);
    const recs = text.split('\n## ').slice(1);
    for (const r of recs) {
      count += 1;
      for (const k of ['What it does', 'Libraries and tools seen',
        'How it loads', 'Speed, desktop', 'What makes it stand out']) {
        assert.ok(r.includes(`- ${k}:`), `${r.split('\n')[0]}: ${k}`);
      }
      assert.match(r, /\d+\.\d MB in \d+ requests/);
    }
  }
  assert.ok(count >= 30, `${count} records`);
  for (const f of ['index', 'findings', 'libraries-seen']) {
    assert.ok(fs.existsSync(`${BENCH}/${f}.md`), f);
  }
});

test('the detector finds libraries and ignores a lone renderer name', () => {
  const r = detectStack({
    urls: ['https://x.ae/_nuxt/a.js'],
    texts: ['WebGLRenderer BufferGeometry', 'ScrollTrigger'],
    globals: ['Lenis'],
  }).map((f) => f.id);
  for (const id of ['three', 'nuxt', 'lenis', 'scrolltrigger']) {
    assert.ok(r.includes(id), id);
  }
  assert.ok(!detectStack({ texts: ['WebGLRenderer'] })
    .some((f) => f.id === 'three'));
  assert.ok(fs.existsSync(`${PACK}/scripts/detect-stack.test.mjs`));
});

test('the questions: 30 or more, a third at expert depth, keys resolve', () => {
  const text = read('evals/web-developer/w3-questions.md');
  const qs = text.split(/^### Q\d+$/m).slice(1);
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const expert = qs.filter((q) => q.includes('(expert)')).length;
  assert.ok(expert * 3 >= qs.length, `${expert} expert of ${qs.length}`);
  for (const q of qs) {
    assert.match(q, /Expected: /);
    const f = q.match(/^File: (.+)$/m);
    assert.ok(f, 'has a file');
    const target = f[1].startsWith('docs/') ? f[1] : `${PACK}/${f[1]}`;
    assert.ok(fs.existsSync(target), target);
  }
});

test('the index links every new file and the router has one line', () => {
  const idx = read(`${W3}/index.md`);
  for (const f of [...METHODS, ...PLAYBOOKS, 'repos-w3']) {
    assert.ok(idx.includes(`(${f}.md)`), `index links ${f}`);
  }
  const skill = read(`${PACK}/SKILL.md`);
  assert.ok(skill.split('\n').length <= 250);
  const lines = skill.split('\n').filter((l) => l.includes('library/w3/'));
  assert.equal(lines.length, 1);
  const router = skill.split('## Router')[1].trim().split('\n');
  assert.ok(router[router.length - 1].includes('library/w3/index.md'));
  assert.ok(path.basename(lines[0]).length > 0);
});
