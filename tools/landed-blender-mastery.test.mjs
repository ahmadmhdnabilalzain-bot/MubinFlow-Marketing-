// Proves the Blender mastery unit landed (LEDGER 4gs, 4gt, 4gu): the gap
// audit, the city files, the repository register, the script, the holder
// router lines, the pack minimum and the technical questions.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { nonEmpty } from './lib/non-empty.mjs';

const PACK = 'skills/blender';
const read = (p) => fs.readFileSync(p, 'utf8');
const pack = (p) => read(path.join(PACK, p));
const CITY = ['city-buildings-procedural', 'city-streets-blocks-terrain',
  'city-scatter-and-instancing', 'city-sky-light-atmosphere',
  'city-materials-at-scale', 'city-traffic-and-crowds',
  'city-flythrough-camera', 'city-render-cost'].map((n) => `${n}.md`);
const PLAYBOOK = 'playbook-city-and-environment.md';
const REPOS = 'repos-and-add-ons.md';
const HOLDERS = ['film-editor', 'compositing', 'film-producer',
  'generation-specialist'];

test('every city file says which approach fits and which does not', () => {
  for (const f of CITY) {
    assert.match(pack(f), /## Which approach fits/, f);
  }
});

test('every city file has the four parts of a rule', () => {
  for (const f of CITY) {
    const t = pack(f);
    for (const w of ['Decision rule', 'Default', 'Depart when', 'Trap']) {
      assert.ok(t.includes(w), `${f} lacks "${w}"`);
    }
  }
});

test('the pack router links the new files', () => {
  const router = pack('SKILL.md').split('## Router')[1];
  for (const f of [...CITY, PLAYBOOK, REPOS]) {
    assert.ok(router.includes(`(${f})`), `${f} is not in the router`);
  }
  assert.ok(router.indexOf(PLAYBOOK) < router.indexOf(CITY[0]));
});

test('the gap audit names every closing file', () => {
  const t = read('docs/assessment/blender-mastery-gaps.md');
  for (const f of [...CITY, PLAYBOOK, REPOS, 'build-tower-block.py']) {
    assert.ok(t.includes(f), `gap audit does not name ${f}`);
  }
  assert.match(t, /## Gaps left open/);
  const n = t.split('\n').filter((l) => /^\d+\. \*\*/.test(l)).length;
  assert.ok(n >= 14, `${n} gaps listed`);
});

test('the playbook runs from brief to render and names the script', () => {
  const t = pack(PLAYBOOK);
  for (let i = 1; i <= 10; i += 1) {
    assert.match(t, new RegExp(`^## Step ${i}\\.`, 'm'), `step ${i}`);
  }
  assert.match(t, /build-tower-block\.py/);
  assert.match(t, /-- --cycles-device/);
  for (const f of CITY) assert.ok(t.includes(f), `playbook skips ${f}`);
});

test('the register gives licence, activity and a verdict per tool', () => {
  const t = pack(REPOS);
  for (const w of ['**Use**', '**Study only**', '**Reject**']) {
    assert.ok(t.includes(w), w);
  }
  for (const name of ['BlenderGIS', 'Blosm', 'OpenScatter',
    'Procedural Building Grammar', 'Building Tools', 'Poly Haven',
    'ambientCG', 'OpenStreetMap']) {
    assert.ok(t.includes(name), `register lacks ${name}`);
  }
  assert.match(t, /GPL-3\.0/);
  assert.match(t, /Apache-2\.0/);
  assert.match(t, /CC0/);
  assert.match(t, /Last push 20\d\d-\d\d-\d\d/);
  assert.match(t, /Nothing here is vendored/);
});

test('no vendored code or asset beside the one script', () => {
  const files = fs.readdirSync(path.join(PACK, 'scripts'));
  for (const f of ['build-tower-block.py', 'build-tower-block.test.mjs',
    'prove-city-methods.py']) {
    assert.ok(files.includes(f), f);
  }
  for (const f of files) assert.match(f, /\.(mjs|py)$/, f);
  const other = fs.readdirSync(PACK).filter((f) => !f.endsWith('.md'));
  for (const d of other) assert.ok(['scripts', 'library'].includes(d), d);
});

test('the proof script prints one ok line per method', () => {
  const t = pack('scripts/prove-city-methods.py');
  for (const m of ['realize', 'lod', 'traffic', 'library', 'seed', 'ocean']) {
    assert.ok(t.includes(`report("${m}"`), m);
  }
  assert.match(t, /"ok: "/);
  assert.match(t, /blender -b --factory-startup -P prove-city-methods\.py/);
});

test('the script is headless and takes a seed', () => {
  const t = pack('scripts/build-tower-block.py');
  assert.match(t, /--seed/);
  assert.match(t, /--dry-run/);
  assert.match(t, /GeometryNodeInstanceOnPoints/);
  assert.match(t, /bpy\.ops\.render\.render\(write_still=True\)/);
});

test('each holder routes to the playbook and stays within 250 lines', () => {
  for (const h of HOLDERS) {
    const t = read(`skills/${h}/SKILL.md`);
    const router = t.split('## Router')[1];
    assert.match(router, /\.\.\/blender\/playbook-city-and-environment\.md/,
      `${h} has no city line`);
    assert.ok(t.trimEnd().split('\n').length <= 250, `${h} over 250`);
  }
});

test('the pack minimum holds the cities work', () => {
  const cfg = JSON.parse(read('org/packs.json'));
  const min = findBlender(cfg);
  assert.ok(min.minTopicFiles >= 52,
    `minTopicFiles ${min.minTopicFiles} below 52`);
});

function findBlender(o) {
  if (!o || typeof o !== 'object') return null;
  if (o.blender && o.blender.minTopicFiles) return o.blender;
  for (const v of Object.values(o)) {
    const r = findBlender(v);
    if (r) return r;
  }
  return null;
}

test('thirty technical questions, a third at expert depth', () => {
  const qs = ['questions-4.md', 'questions-5.md', 'questions-6.md']
    .map((f) => read(path.join('evals/blender', f)))
    .flatMap((t) => t.split(/^### Q\d+$/m).slice(1));
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const expert = qs.filter((q) => /\(expert\)/.test(q)).length;
  assert.ok(expert * 3 >= qs.length, `${expert} expert of ${qs.length}`);
  for (const q of qs) {
    assert.match(q, /Expected answer:/);
    assert.match(q, /File: `[a-z0-9-]+\.md`/);
    const f = q.match(/File: `([a-z0-9-]+\.md)`/)[1];
    assert.ok(fs.existsSync(path.join(PACK, f)), `${f} is missing`);
    assert.doesNotMatch(q, /render a|build a clip|make a film/i);
  }
});

test('every new source is cited in the pack', () => {
  const src = pack('sources.md');
  const body = CITY.concat([PLAYBOOK, REPOS]).map(pack).join('\n');
  for (const id of
    nonEmpty(src.match(/^## S4(0[1-9]|[12]\d|3[01])$/gm) || [])) {
    const sid = id.slice(3);
    assert.ok(body.includes(`[${sid}]`), `${sid} is not cited`);
  }
});
