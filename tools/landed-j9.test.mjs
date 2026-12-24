// Checks that unit J9 landed: library files with the method parts, the
// index and router line, sources S8501 to S8506, 30 or more questions with
// a third at expert depth and six selection questions, and the script.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { studioCapacity }
  from '../skills/creative-director/scripts/studio-capacity.mjs';

const PACK = 'skills/creative-director';
const DIR = path.join(PACK, 'library/j9');
const read = (p) => fs.readFileSync(p, 'utf8');
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.md')
  && f !== 'index.md').sort();

test('at least 17 files within the limits', () => {
  assert.ok(files.length >= 17, `${files.length} files`);
  for (const f of files) {
    const lines = read(path.join(DIR, f)).split('\n');
    assert.ok(lines.length <= 301, `${f} has ${lines.length} lines`);
    assert.ok(lines.every((l) => l.length <= 80), `${f}: long line`);
    assert.ok(lines.some((l) => l.startsWith('Verified: 2026-12-14')));
  }
});

test('topic files have a Choosing part and a worked example', () => {
  const topic = files.filter((f) => !['choosing.md',
    'playbook-platform-brief.md'].includes(f));
  assert.equal(topic.length, 15);
  for (const f of topic) {
    const t = read(path.join(DIR, f));
    assert.match(t, /^## Choosing/m, `${f}: Choosing`);
    assert.match(t, /^## Worked example/m, `${f}: example`);
  }
});

test('playbook has steps, hand-in, gate and three examples', () => {
  const t = read(path.join(DIR, 'playbook-platform-brief.md'));
  for (const h of ['## Steps', '## Hand-in template',
    '## Quality gate', '## Worked example 1', '## Worked example 3']) {
    assert.ok(t.includes(h), h);
  }
});

test('the index links every file and the router has its line', () => {
  const index = read(path.join(DIR, 'index.md'));
  const skill = read(path.join(PACK, 'SKILL.md'));
  for (const f of files) assert.ok(index.includes(`(${f})`), f);
  assert.ok(skill.includes('library/j9/index.md'));
  assert.ok(skill.trimEnd().split("\n").length <= 250);
});

test('sources S8501 to S8506 are registered and cited', () => {
  const src = read(path.join(PACK, 'sources.md'));
  const cited = files.map((f) => read(path.join(DIR, f))).join('\n');
  for (let n = 8501; n <= 8506; n += 1) {
    assert.match(src, new RegExp(`^## S${n}$`, 'm'), `S${n}`);
    assert.match(cited, new RegExp(`\\[S${n}\\]`), `S${n} never cited`);
  }
});

test('30 or more questions, a third expert, six selection', () => {
  const qs = ['j9-questions.md', 'j9-questions-2.md']
    .map((f) => read(path.join('evals/creative-director', f))).join('\n');
  const heads = qs.match(/^### Q\d+ \[.*$/gm);
  assert.ok(heads.length >= 30, `${heads.length}`);
  const n = (t) => heads.filter((h) => h.includes(`[${t}]`)).length;
  assert.ok(n('expert') * 3 >= heads.length, `${n('expert')} expert`);
  assert.ok(n('selection') >= 6);
  assert.ok((qs.match(/^Expected answer:/gm) || []).length >= heads.length);
});

test('the capacity script works and has an edge case', () => {
  const r = studioCapacity({ people: [{ hours: 40 }],
    jobs: [{ hours: 20 }] });
  assert.equal(r.status, 'ok');
  assert.equal(studioCapacity({ people: [] }).status, 'no-capacity');
});

test('the craft map marks the J9 topics as held', () => {
  const t = read('docs/assessment/craft-map/creative-director.md');
  assert.match(t, /library\/j9\/green-claims\.md/);
  assert.match(t, /library\/j9\/studio-capacity\.md/);
});
