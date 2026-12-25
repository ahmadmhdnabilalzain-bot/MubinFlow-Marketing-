// Checks that the motion catalogue unit landed (W6): at least 80 named
// techniques with the required fields, files within the pack limits, the
// index and router line, sources from S900, 40 or more questions with a
// third at expert depth, and the spec checker.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkSpec }
  from '../skills/motion-design/scripts/check-motion-spec.mjs';
import RANGES
  from '../skills/motion-design/scripts/catalogue-ranges.mjs';

const PACK = 'skills/motion-design';
const DIR = path.join(PACK, 'catalogue');
const read = (p) => fs.readFileSync(p, 'utf8');
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.md')
  && !['index.md', 'choosing.md', 'vendor-reads.md'].includes(f)).sort();
const FIELDS = ['Looks', 'Fits', 'Not for', 'Numbers', 'Reduced motion',
  'Phone cost', 'RTL', 'Checked'];
const techniques = [];
const byNumber = {};
for (const f of files) {
  const text = read(path.join(DIR, f));
  for (const m of text.matchAll(/^## (\d+)\. (.*)$/gm)) {
    byNumber[Number(m[1])] = { name: m[2] };
  }
  for (const part of text.split(/^## \d+\. /m).slice(1)) {
    techniques.push({ file: f, name: part.split('\n')[0], body: part });
  }
}

test('the catalogue holds at least 80 named techniques', () => {
  assert.ok(techniques.length >= 80, `${techniques.length} techniques`);
  const names = new Set(techniques.map((t) => t.name));
  assert.equal(names.size, techniques.length, 'names are unique');
});

test('every technique has the fields and a code block', () => {
  // 4ep: a GSAP entry is only a note that points elsewhere, with no code
  const out = techniques.filter((t) => /GSAP/.test(t.name));
  assert.equal(out.length, 3);
  for (const t of out) {
    assert.match(t.body, /^Not used: GSAP is never used on any site\./m);
    assert.doesNotMatch(t.body, /^```/m, `${t.name}: no code`);
  }
  for (const t of techniques.filter((x) => !out.includes(x))) {
    for (const k of FIELDS) {
      assert.match(t.body, new RegExp(`^- ${k}: `, 'm'), `${t.name}: ${k}`);
    }
    assert.match(t.body, /^```(html|css|js|jsx|sh)$/m, `${t.name}: code`);
    assert.match(t.body, /\[S9\d\d\]/, `${t.name}: source tag`);
  }
});

test('files stay within limits and carry a map when long', () => {
  assert.ok(files.length >= 10);
  for (const f of files) {
    const lines = read(path.join(DIR, f)).split('\n');
    assert.ok(lines.length <= 301, `${f} has ${lines.length} lines`);
    assert.ok(lines.every((l) => l.length <= 80), `${f} long line`);
    assert.match(lines.slice(0, 14).join('\n'), /read from its line/);
    assert.ok(lines.some((l) => l.startsWith('Verified: 2026-12-13')));
  }
});

test('the five groups are all present', () => {
  const all = files.join(' ');
  for (const g of ['interface', 'routes', 'scroll', 'type', 'canvas',
    'video']) assert.match(all, new RegExp(g));
  const body = techniques.map((t) => t.name.toLowerCase()).join('|');
  for (const w of ['hover', 'press', 'toggle', 'view transition',
    'shared element', 'reorder', 'loader', 'parallax', 'horizontal',
    'sequence', 'scramble', 'tilt', 'particle', 'ken burns', 'lottie',
    'arabic']) assert.ok(body.includes(w), `no technique for ${w}`);
});

test('the index links every file and the router has its line', () => {
  const index = read(path.join(DIR, 'index.md'));
  const skill = read(path.join(PACK, 'SKILL.md'));
  for (const f of files) {
    assert.ok(index.includes(`(${f})`), `index misses ${f}`);
    assert.ok(skill.includes(`catalogue/${f}`), `router misses ${f}`);
  }
  assert.match(skill, /\[Motion catalogue\]\(catalogue\/index\.md\)/);
  assert.ok(skill.split('\n').length <= 250);
});

test('sources S900 onward are registered and cited', () => {
  const src = read(path.join(PACK, 'sources.md'));
  const cited = read(path.join(DIR, 'index.md')) + files
    .map((f) => read(path.join(DIR, f))).join('\n')
    // 4ep: a GSAP page's source is cited by the vendor reads alone
    + read(path.join(DIR, 'vendor-reads.md'));
  for (let n = 900; n <= 926; n += 1) {
    assert.match(src, new RegExp(`^## S${n}$`, 'm'), `S${n} missing`);
    assert.match(cited, new RegExp(`\\[S${n}\\]`), `S${n} never cited`);
  }
});

test('40 or more questions, a third at expert depth', () => {
  const qs = ['catalogue-questions.md', 'catalogue-questions-2.md']
    .map((f) => read(path.join('evals/motion-design', f))).join('\n');
  const heads = qs.match(/^### Q\d+.*$/gm);
  assert.ok(heads.length >= 40, `${heads.length} questions`);
  const expert = heads.filter((h) => h.includes('[expert]')).length;
  assert.ok(expert * 3 >= heads.length, `${expert} expert of ${heads.length}`);
  assert.ok((qs.match(/^Expected answer:/gm) || []).length >= heads.length);
});

test('ranges cover every technique and the checker accepts defaults', () => {
  const ids = Object.keys(RANGES.techniques);
  assert.equal(ids.length, techniques.length);
  const rows = ids.map((id) => {
    const t = RANGES.techniques[id];
    return { technique: id, durationMs: t.scrollLinked ? 0 : t.default,
      easing: t.ease, reduced: 'calm variant' };
  });
  const r = checkSpec(rows, RANGES);
  assert.deepEqual(r.findings, []);
  const bad = checkSpec([{ technique: 'hover-lift', durationMs: 900,
    easing: 'ease-in', reduced: '' }], RANGES);
  assert.equal(bad.findings.length, 3);
});

test('the choosing guide names real techniques by number', () => {
  const text = read(path.join(DIR, 'choosing.md'));
  const want = { 63: 'tilt', 71: 'turntable', 17: 'shared element',
    34: 'image sequence', 76: 'logo', 27: 'reveal on enter' };
  for (const [n, word] of Object.entries(want)) {
    const t = byNumber[Number(n)];
    assert.ok(t.name.toLowerCase().includes(word.split(' ')[0]),
      `${n} is ${t.name}`);
    assert.match(text, new RegExp(`\\(${n}\\)`));
  }
  assert.match(read(path.join(DIR, 'index.md')), /\(choosing\.md\)/);
  assert.match(read(path.join(PACK, 'SKILL.md')), /catalogue\/choosing\.md/);
});
