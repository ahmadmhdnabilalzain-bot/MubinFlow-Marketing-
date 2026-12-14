// Checks that unit H9 landed (LEDGER 4gt, 4gw, 4gx): the open-tools
// frameworks and playbooks of the film-editor and video-editing packs,
// the checks script, the questions, the indexes, the router items, the
// sources and the craft-map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkShots } from '../skills/film-editor/scripts/otio-check.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const FE = 'skills/film-editor';
const VE = 'skills/video-editing';
const read = (p) => fs.readFileSync(p, 'utf8');
const FE_FW = ['interchange-reference', 'otio-scripting',
  'scene-and-shot-detection', 'scripted-editing', 'open-desktop-editors',
  'ffprobe-reports'];
const FE_PB = ['playbook-conform-by-otio', 'playbook-auto-assembly',
  'playbook-scripted-cutdown'];
const VE_FW = ['python-audio-measures', 'image-measures-oiio'];
const VE_PB = ['playbook-sound-check-by-script',
  'playbook-frame-check-by-image'];
const files = (dir, names) => names.map((n) => [n, read(`${dir}/${n}.md`)]);
const FW = [...files(`${FE}/library/h9`, FE_FW),
  ...files(`${VE}/library/h9`, VE_FW)];
const PB = [...files(`${FE}/library/h9`, FE_PB),
  ...files(`${VE}/library/h9`, VE_PB)];

test('every topic has a file and each pack has an index', () => {
  for (const d of [FE, VE]) {
    assert.ok(fs.existsSync(`${d}/library/h9/index.md`), d);
  }
  assert.equal(FW.length + PB.length, 13);
});

test('frameworks hold rule, starting point, departure, trap, Choosing', () => {
  for (const [n, t] of FW) {
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Starting point|Choosing fields/, `${n} start`);
    assert.match(t, /Trap/, `${n} trap`);
    assert.match(t, /Rule/, `${n} rule`);
    assert.match(t, /depart|When to use/i, `${n} depart`);
    assert.match(t, /why not|does not fit|do not fit|nearest/i, `${n} why`);
  }
});

test('playbooks have a gate, Choosing and an invented example', () => {
  for (const [n, t] of PB) {
    assert.match(t, /^## Quality gate$/m, `${n} gate`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /^## Worked example \(invented\)$/m, `${n} example`);
  }
});

test('sources S7600 to S7615 are listed and cited', () => {
  const src = read(`${FE}/sources.md`) + read(`${VE}/sources.md`);
  const text = [...FW, ...PB].map(([, t]) => t).join('\n')
    + read('evals/film-editor/h9-questions.md');
  for (let i = 7600; i <= 7615; i++) {
    assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
    assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
  }
  assert.match(src, /retrieved: 2026-12-14/);
});

test('runs are stated and nothing is bought', () => {
  assert.match(read(`${FE}/library/h9/index.md`), /What was run here/);
  assert.match(read(`${VE}/library/h9/index.md`), /What was run here/);
  for (const n of ['interchange-reference', 'scene-and-shot-detection',
    'scripted-editing', 'ffprobe-reports']) {
    assert.match(read(`${FE}/library/h9/${n}.md`), /Run here/, n);
  }
  for (const n of VE_FW) {
    assert.match(read(`${VE}/library/h9/${n}.md`), /Run here/, n);
  }
  assert.match(read(`${FE}/library/h9/index.md`), OWN);
});

test('the script has two tests per command and runs', () => {
  const t = read(`${FE}/scripts/otio-check.test.mjs`);
  for (const cmd of ['check', 'shots']) {
    const n = (t.match(new RegExp(`test\\('${cmd}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${cmd} has ${n} tests`);
  }
  const csv = 'x\nScene Number,Start Frame,End Frame\n1,0,4\n';
  assert.deepEqual(checkShots(csv, 5), []);
  assert.equal(checkShots(csv, 6).length, 1);
});

test('questions: 30 or more, a third expert, six selection', () => {
  const q = read('evals/film-editor/h9-questions.md');
  assert.ok(q.split('\n').length <= 300);
  const heads = q.match(/^### .+$/gm) || [];
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const expert = heads.filter((h) => /\(expert\)/.test(h)).length;
  const select = heads.filter((h) => /\(selection\)/.test(h)).length;
  assert.ok(expert >= heads.length / 3 - 1, `${expert} expert`);
  assert.ok(select >= 6, `${select} selection`);
});

test('indexes link every file; the routers carry one item each', () => {
  const fe = read(`${FE}/library/h9/index.md`);
  for (const n of [...FE_FW, ...FE_PB]) {
    assert.ok(fe.includes(`](${n}.md)`), `fe index links ${n}`);
  }
  assert.match(fe, /otio-check\.mjs/);
  const ve = read(`${VE}/library/h9/index.md`);
  for (const n of [...VE_FW, ...VE_PB]) {
    assert.ok(ve.includes(`](${n}.md)`), `ve index links ${n}`);
  }
  for (const d of [FE, VE]) {
    const skill = read(`${d}/SKILL.md`);
    assert.ok(skill.trimEnd().split('\n').length <= 250, d);
    const n = (skill.match(/library\/h9\/index\.md/g) || []).length;
    assert.equal(n, 1, `${d} router items`);
  }
});

test('the craft map marks T25, T57, T58 and T59 held', () => {
  const map = read('docs/assessment/craft-map/film-editor.md');
  for (const t of ['T25 Interchange', 'T57 Scripted', 'T58 Open',
    'T59 Scene']) {
    const line = map.split('\n').find((l) => l.startsWith(`- ${t}`));
    assert.match(line, /HELD/, t);
  }
  for (const n of [...FE_FW.slice(0, 5), 'playbook-auto-assembly',
    'playbook-scripted-cutdown']) {
    assert.ok(map.includes(`${n}.md`), `map names ${n}`);
  }
});

test('no file claims compliance; lines stay within 80 characters', () => {
  for (const [n, t] of [...FW, ...PB]) {
    assert.doesNotMatch(t, /\bcertified by\b|\bcompliant with\b/i, n);
    for (const l of t.split('\n')) assert.ok(l.length <= 80, `${n} line`);
  }
});
