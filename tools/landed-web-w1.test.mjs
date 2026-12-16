// Checks that unit W1 (real-time 3D on the web, LEDGER 4dv, 4gs, 4gt,
// 4gv) landed: methods, sources, code that ran, libraries, playbooks,
// the budget script, the questions and the index.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkGlb } from '../skills/web-developer/scripts/check-glb-budget.mjs';

const PACK = 'skills/web-developer';
const LIB = `${PACK}/library/w1`;
const read = (p) => fs.readFileSync(p, 'utf8');
const flat = (p) => read(p).replace(/\s+/g, ' ');
const METHODS = ['3d-engine-choice', '3d-gltf-pipeline', '3d-three-core',
  '3d-r3f-patterns', '3d-shaders-glsl-tsl', '3d-post-and-budgets',
  '3d-camera-and-picking'].map((n) => `${LIB}/${n}.md`);
const PLAYBOOKS = ['3d-menu-site', '3d-configurator-site']
  .map((n) => `${LIB}/${n}.md`);
const ALL = [...METHODS, ...PLAYBOOKS, `${LIB}/repos-w1.md`,
  `${LIB}/index.md`];

test('every method has a rule, a default, a departure and a trap', () => {
  for (const f of METHODS) {
    const t = read(f);
    for (const w of [/decision rule/i, /default/i, /depart/i, /trap/i]) {
      assert.match(t, w, `${f} lacks ${w}`);
    }
    assert.match(t, /^Verified: 2026-12-13/m, f);
  }
});

test('every file with code says the code was built and run', () => {
  for (const f of METHODS) {
    const t = flat(f);
    if (!t.includes('```')) continue;
    assert.match(t, /built and run/i, f);
    assert.match(t, /Playwright|Chrome for Testing/, f);
  }
});

test('sources S500 to S532 are dated 2026-12-13 and cited', () => {
  const src = read(`${PACK}/sources.md`);
  const body = ALL.map(read).join('\n');
  for (let n = 500; n <= 532; n++) {
    const block = src.split(`## S${n}\n`)[1];
    assert.ok(block, `S${n} missing`);
    assert.match(block.split('## S')[0], /retrieved: 2026-12-13/, `S${n}`);
    assert.ok(body.includes(`S${n}]`), `S${n} never cited`);
  }
});

test('libraries: licence, activity and a verdict on every entry', () => {
  const t = flat(`${LIB}/repos-w1.md`);
  const entries = t.split(/ - \*\*/).slice(1);
  assert.ok(entries.length >= 30, `${entries.length} entries`);
  for (const e of entries) {
    assert.match(e, /Verdict: (use|study|reject)/i, e.slice(0, 40));
    assert.match(e, /licen|MIT|Apache|Zlib|CC-BY/i, e.slice(0, 40));
  }
  for (const v of ['use', 'study', 'reject']) {
    assert.match(t, new RegExp(`Verdict: ${v}`, 'i'), v);
  }
});

test('playbooks hold a gate and a worked example for the UAE', () => {
  for (const f of PLAYBOOKS) {
    const t = read(f);
    assert.match(t, /^## Quality gate/m, f);
    assert.match(t, /^## Worked example \(fictional\)/m, f);
    assert.match(t, /AED/, f);
    assert.match(t, /[؀-ۿ]/, `${f} needs Arabic text`);
    assert.match(t, /Non-expert version/, f);
  }
});

test('the budget script flags a heavy file and passes a light one', () => {
  const doc = (extra) => {
    const j = Buffer.from(JSON.stringify({ asset: { version: '2.0' },
      accessors: [{ count: 3 }], meshes: [{ primitives: [
        { attributes: { POSITION: 0 } }] }], nodes: [{ mesh: 0 }],
      ...extra }));
    const pad = Buffer.alloc((4 - (j.length % 4)) % 4, 0x20);
    const body = Buffer.concat([j, pad]);
    const h = Buffer.alloc(20);
    h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4);
    h.writeUInt32LE(20 + body.length, 8);
    h.writeUInt32LE(body.length, 12); h.writeUInt32LE(0x4e4f534a, 16);
    return Buffer.concat([h, body]);
  };
  assert.equal(checkGlb(doc({})).pass, true);
  const lit = checkGlb(doc({ extensions: {
    KHR_lights_punctual: { lights: [] } } }));
  assert.equal(lit.pass, false);
  assert.ok(fs.existsSync(`${PACK}/scripts/check-glb-budget.test.mjs`));
});

test('questions: at least 30, a third at expert depth, with keys', () => {
  const t = read('evals/web-developer/w1-questions.md');
  const qs = t.split(/^### Q/m).slice(1);
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const expert = qs.filter((q) => /^\d+ \(expert\)/.test(q)).length;
  assert.ok(expert * 3 >= qs.length, `${expert} expert of ${qs.length}`);
  for (const q of qs) {
    assert.match(q, /Expected: /);
    const file = q.match(/^File: (.+)$/m)[1];
    assert.ok(fs.existsSync(path.join(PACK, 'library/w1',
      path.basename(file))) || fs.existsSync(path.join(PACK, file)), file);
  }
});

test('the index links every file and the router has its line', () => {
  const idx = read(`${LIB}/index.md`);
  for (const f of [...METHODS, ...PLAYBOOKS, `${LIB}/repos-w1.md`]) {
    assert.ok(idx.includes(`(${path.basename(f)})`), f);
  }
  const skill = read(`${PACK}/SKILL.md`);
  const lines = skill.trimEnd().split('\n');
  assert.match(skill, /\]\(library\/w1\/index\.md\)/);
  assert.ok(lines.length <= 250, `${lines.length} lines`);
});

test('new files keep to 80 columns and about 300 lines', () => {
  const files = [...ALL, 'evals/web-developer/w1-questions.md',
    `${PACK}/scripts/check-glb-budget.mjs`,
    `${PACK}/scripts/check-glb-budget.test.mjs`];
  for (const f of files) {
    const lines = read(f).split('\n');
    assert.ok(lines.length <= 300, `${f} has ${lines.length} lines`);
    assert.ok(lines.every((l) => l.length <= 80), `${f} has a long line`);
  }
});

test('the minimum bar names the gates the code runs (4gv, 4iq)', async () => {
  const bar = read('skills/web-developer/checklists/minimum-bar.md');
  const idx = await import('../packages/site-check/src/bar/index.mjs');
  const items = bar.match(/^\d+\. /gm) || [];
  assert.equal(items.length, idx.BAR_ITEMS);
  for (const id of ['canvas', 'static fallback', 'pure black or white',
    'preloader', 'cursor']) {
    assert.ok(idx.REQUIRED_CHECKS.includes(id), id);
    assert.ok(bar.replace(/\s+/g, ' ').includes(`\`${id}\``), id);
  }
});
