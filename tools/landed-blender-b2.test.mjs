// Checks that the Blender vehicles and action unit (B2) landed: topic
// files, playbooks, repositories file, script, questions, index, router
// line and sources (LEDGER 4gs, 4gt, 4gu).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'skills/blender/library/vehicles-action';
const rd = (p) => fs.readFileSync(p, 'utf8');
const inDir = (f) => rd(path.join(DIR, f));
const TOPICS = ['vehicle-modelling-rigs', 'vehicle-motion-paths',
  'speed-cues-and-camera', 'vehicle-materials-lighting', 'destruction',
  'fire-smoke-explosions', 'shooter-style-action', 'sim-caches-and-cost'];
const PLAYBOOKS = ['playbook-car-film', 'playbook-destruction-explosion',
  'playbook-shooter-style'];
const ALL = [...TOPICS, ...PLAYBOOKS, 'repos-vehicles-action', 'index']
  .map((n) => `${n}.md`);
const ids = (s) => [...s.matchAll(/\[S(6\d\d)\]/g)].map((m) => `S${m[1]}`);

test('every unit file exists, within length limits', () => {
  for (const f of ALL) {
    const lines = inDir(f).split('\n');
    assert.ok(lines.length <= 300, `${f} length`);
    for (const l of lines) assert.ok(l.length <= 80, `${f} line`);
  }
});

test('topic files carry rules, traps, cost and an FFmpeg route', () => {
  for (const t of TOPICS) {
    const s = inDir(`${t}.md`);
    assert.match(s, /Starting point|Rule|rule/, `${t} default or rule`);
    assert.match(s, /Trap|trap|Pass when/, `${t} trap or gate`);
    assert.match(s, /\[judgment\]|\[S\d+\]/, `${t} tags`);
  }
  const ff = ['speed-cues-and-camera', 'destruction', 'vehicle-motion-paths',
    'fire-smoke-explosions', 'shooter-style-action'];
  for (const t of ff) {
    assert.match(inDir(`${t}.md`), /tool-ffmpeg-assembly\.md/, t);
  }
  for (const t of ['vehicle-materials-lighting', 'shooter-style-action',
    'sim-caches-and-cost']) {
    assert.match(inDir(`${t}.md`), /render-engines-and-cost\.md/, t);
  }
});

test('every file opens with a Choosing section (4gx)', () => {
  for (const f of [...TOPICS, ...PLAYBOOKS]) {
    assert.ok(inDir(`${f}.md`).includes('## Choosing'), f);
    assert.doesNotMatch(inDir(`${f}.md`), /^- Default:/m, f);
  }
});

test('each playbook has steps, a gate and a UAE worked example', () => {
  for (const p of PLAYBOOKS) {
    const s = inDir(`${p}.md`);
    for (const h of ['## Steps', '## Quality gate', '## FFmpeg finish',
      '## Worked example (invented client)', '## Failure modes']) {
      assert.ok(s.includes(h), `${p} ${h}`);
    }
    assert.match(s, /[؀-ۿ]{3,}/, `${p} Arabic line`);
    assert.match(s, /AED/, `${p} AED`);
  }
});

test('the repositories file gives licence, activity and a verdict', () => {
  const s = inDir('repos-vehicles-action.md');
  const items = s.split('\n### ').slice(1);
  assert.ok(items.length >= 12, `${items.length} entries`);
  for (const it of items) {
    const name = it.split('\n')[0];
    assert.match(it, /Licence|licence/, name);
    assert.match(it, /Verdict|verdict|Gives/, name);
  }
  for (const w of ['Use', 'Study only', 'Reject']) {
    assert.ok(s.includes(`## ${w}`), w);
  }
  assert.match(s, /CC0/);
  assert.match(s, /GPL-3\.0/);
});

test('the script and its test exist', () => {
  const dir = 'skills/blender/scripts/';
  assert.ok(fs.existsSync(dir + 'vehicle-path-rig.py'));
  assert.ok(fs.existsSync(dir + 'vehicle-path-rig.test.mjs'));
  assert.ok(fs.existsSync(dir + 'b2-proofs.py'));
});

test('questions: at least 30, a third at expert depth, with keys', () => {
  const s = rd('evals/blender/b2-questions.md') + '\n'
    + rd('evals/blender/b2-questions-2.md');
  const qs = s.split('\n### ').slice(1);
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const expert = qs.filter((q) => q.split('\n')[0].includes('(expert)'));
  assert.ok(expert.length * 3 >= qs.length, `${expert.length} expert`);
  assert.ok(qs.filter((q) => /Choose|choose/.test(q)).length >= 5,
    'selection questions');
  for (const q of qs) {
    assert.match(q, /Expected answer:/);
    assert.match(q, /File: `skills\/blender\/library\/vehicles-action\//);
  }
});

test('the index links every file and the router links the index', () => {
  const idx = inDir('index.md');
  for (const f of ALL.filter((n) => n !== 'index.md')) {
    assert.ok(idx.includes(`(${f})`), `index links ${f}`);
  }
  const skill = rd('skills/blender/SKILL.md');
  assert.ok(skill.split('\n').length <= 250, 'SKILL.md length');
  const router = skill.split('## Router')[1];
  assert.match(router, /library\/vehicles-action\/index\.md/);
});

test('sources S600 to S635 exist and every one is cited', () => {
  const src = rd('skills/blender/sources.md');
  const text = ALL.map(inDir).join('\n');
  const used = new Set(ids(text));
  for (let n = 600; n <= 635; n++) {
    assert.match(src, new RegExp(`^## S${n}$`, 'm'), `S${n} listed`);
    assert.ok(used.has(`S${n}`), `S${n} cited`);
  }
});

test('UAE only, invented designs, no compliance claim', () => {
  const text = ALL.map(inDir).join('\n');
  assert.doesNotMatch(text, /compliant with|certified by|approved by/i);
  assert.match(text, /invented/i);
  assert.match(text, /Guidance for marketers, not legal advice/);
  for (const w of ['London', 'Paris', 'New York', 'Mumbai', 'Riyadh']) {
    assert.ok(!text.includes(w), w);
  }
});
