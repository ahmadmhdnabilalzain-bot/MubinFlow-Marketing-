// Unit "ar": rule text in skills/arabic-editor and skills/copywriter
// must not bring back phrases that were removed by the pool fixes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PACKS = ["skills/arabic-editor", "skills/copywriter"];

// [name, regex]: a removed stale phrase.
export const STALE = [
  ['4cx marker', /\[AU pending\]|\[4cx pending\]|\(4cx\b|ledger 4cx/],
  ['person-in-loop reader', /native (reader|listener)|a native speaker read/i],
  ['reader panel', /reader[- ]panel|three blind readers|three-reader/i],
  ['attested-usage lane', /attested-usage|gulf-reader's/i],
  ['white dialect default', /white[- ]dialect|light Khaleeji/i],
  ['dialect as equal choice', /MSA or Khaleeji|MSA \| Khaleeji/],
  ['sheet-decided dialect', /msa unless the sheet/i],
  ['AI never in copy',
    /word "AI" never appears in client copy/],
  ['answer block restated', /40 to 60 words/],
  ['title length old', /40 to 60 characters/],
  ['foreign standards', /GOV\.UK|\bGCC\b|\bMENA\b|Levantine|Egyptian/],
  ['person releases', /a person releases/i],
  ['calligrapher', /commission a calligrapher/i],
  ['marks paragraph', /line whose failure may block the document/],
  ['long headline', /headline \((?:6 to 12|at most twelve) words/i],
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

export function findStale(text) {
  return STALE.filter(([, re]) => re.test(text)).map(([n]) => n);
}

// sources.md files hold cited external titles; they are not rule text.
const files = PACKS.flatMap((p) => walk(path.join(ROOT, p)))
  .filter((f) => !f.endsWith('sources.md'));

test('ar: no removed stale phrase in the two packs', () => {
  const hits = [];
  for (const f of files) {
    const bad = findStale(fs.readFileSync(f, 'utf8'));
    if (bad.length) hits.push(`${path.relative(ROOT, f)}: ${bad}`);
  }
  assert.deepEqual(hits, []);
});

test('ar: a planted stale copy is caught', () => {
  const planted = [
    'The register is msa unless the sheet says otherwise.',
    'Every Arabic line carries [AU pending] until checked.',
    'Register: MSA or Khaleeji.',
    'The word "AI" never appears in client copy.',
  ].join('\n');
  const found = findStale(planted);
  assert.ok(found.includes('sheet-decided dialect'));
  assert.ok(found.includes('4cx marker'));
  assert.ok(found.includes('dialect as equal choice'));
  assert.ok(found.includes('AI never in copy'));
});

test('ar: msa is the default, dialect only on client ask', () => {
  const f = 'skills/arabic-editor/frameworks/gulf-dialect-by-placement.md';
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(t, /4rh/);
  assert.match(t, /Arabic\s+gate\s+\((LEDGER\s+)?4me\)/);
});

test('ar: Latin brand names stay Latin (4pu), one source', () => {
  const src = fs.readFileSync(path.join(ROOT,
    'skills/arabic-editor/frameworks/transliteration-of-names.md'), 'utf8');
  assert.match(src, /4pu/);
  const craft = fs.readFileSync(path.join(ROOT,
    'skills/copywriter/frameworks/arabic-craft.md'), 'utf8');
  assert.match(craft, /transliteration-of-names/);
});

test('ar: checklist marks live in one file', () => {
  const dir = path.join(ROOT, 'skills/arabic-editor/checklists');
  for (const f of fs.readdirSync(dir)) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.doesNotMatch(t, /failure may block the document/, f);
  }
  assert.ok(fs.existsSync(path.join(ROOT,
    'skills/arabic-editor/frameworks/checklist-marks.md')));
});

test('ar: AI exception words present (4kl, 4to, 4ip)', () => {
  const t = fs.readFileSync(path.join(ROOT,
    'skills/copywriter/library/ambition/before-after-first-screens.md'),
  'utf8');
  for (const k of ['4kl', '4to', '4ip']) assert.match(t, new RegExp(k));
});
