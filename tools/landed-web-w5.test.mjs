// Checks that unit W5 landed (LEDGER 4gw): the shared design-foundations
// pack, its font catalogue, checker, evals and holders.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkCss } from '../skills/design-foundations/scripts/check-scale.mjs';

const PACK = 'skills/design-foundations';
const read = (p) => fs.readFileSync(p, 'utf8');
const mdFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? mdFiles(path.join(dir, e.name))
    : e.name.endsWith('.md') ? [path.join(dir, e.name)] : []));
const entries = (f) => [...read(path.join(PACK, 'fonts', f))
  .matchAll(/^- \*\*(.+?)\*\* · /gm)];

test('the pack has 20 or more topic files and its registry entry', () => {
  const topics = mdFiles(PACK).filter((f) => !/(SKILL|sources)\.md$/.test(f));
  assert.ok(topics.length >= 20, `${topics.length} topic files`);
  const reg = JSON.parse(read('org/packs.json')).packs['design-foundations'];
  assert.deepEqual(reg, { kind: 'shared', minTopicFiles: 20,
    minSources: 30, minQuestions: 40 });
});

test('catalogue: 60 or more families, 20 or more Arabic, all OFL', () => {
  const ar = ['catalogue-arabic-sans.md', 'catalogue-arabic-display-serif.md']
    .flatMap(entries);
  const la = ['catalogue-latin-sans.md', 'catalogue-latin-serif-display.md']
    .flatMap(entries);
  assert.ok(ar.length >= 20, `${ar.length} Arabic`);
  assert.ok(ar.length + la.length >= 60, `${ar.length + la.length} total`);
  const names = [...ar, ...la].map((m) => m[1]);
  assert.equal(new Set(names).size, names.length, 'no duplicate family');
  assert.match(read(`${PACK}/fonts/licences-in-practice.md`),
    /logo[\s\S]*print[\s\S]*app|By medium/);
});

test('each catalogue entry carries fits, fails, pair and metrics', () => {
  for (const f of ['catalogue-arabic-sans.md', 'catalogue-latin-sans.md']) {
    const text = read(`${PACK}/fonts/${f}`);
    const n = entries(f).length;
    assert.equal((text.match(/Fits:/g) || []).length, n);
    assert.equal((text.match(/Fails:/g) || []).length, n);
    assert.equal((text.match(/Pair:/g) || []).length, n);
    assert.equal((text.match(/line box [\d.]+ em;/g) || []).length, n);
    assert.equal((text.match(/OFL 1\.1 \[S3\]/g) || []).length, n);
  }
});

test('sources start at S1 and number 30 or more', () => {
  const ids = [...read(`${PACK}/sources.md`).matchAll(/^## (S\d+)$/gm)]
    .map((m) => m[1]);
  assert.equal(ids[0], 'S1');
  assert.ok(ids.length >= 30, `${ids.length} sources`);
});

test('the evals hold 40 or more questions, a third at expert depth', () => {
  const text = read('evals/design-foundations/questions.md');
  const all = text.match(/^### Q\d+/gm) || [];
  const expert = text.match(/^### Q\d+ \(expert\)/gm) || [];
  assert.ok(all.length >= 40, `${all.length} questions`);
  assert.ok(expert.length * 3 >= all.length, `${expert.length} expert`);
  assert.ok(!/practical|render a clip/i.test(text), 'no hands-on task');
});

test('the checker flags a bad stylesheet and passes a good one', () => {
  const bad = 'input { font-size: 13px; } .btn { height: 30px; margin: 13px; }';
  assert.deepEqual(checkCss(bad).map((x) => x.rule).sort(),
    ['input-zoom', 'space-off-scale', 'target-small', 'type-off-scale']);
  assert.deepEqual(checkCss('.btn { min-height: 44px; margin: 16px; }'), []);
  assert.ok(fs.existsSync(`${PACK}/scripts/check-scale.test.mjs`));
});

test('every holder links the pack from its SKILL.md', () => {
  const holders = ['web-developer', 'graphic-designer', 'creative-director',
    'logo-designer', 'business-kit-designer', 'cro-specialist'];
  for (const h of holders) {
    const text = read(`skills/${h}/SKILL.md`);
    assert.match(text, /\.\.\/design-foundations\/SKILL\.md/, h);
    const n = text.trimEnd().split('\n').length;
    assert.ok(n <= 250, `${h} within 250 lines`);
  }
});

test('code patterns are marked as built and run', () => {
  const text = mdFiles(PACK).map(read).join('\n');
  assert.ok((text.match(/Built and run/g) || []).length >= 10);
});
