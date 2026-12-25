// Checks that unit H5 landed (LEDGER 4gt, 4gw, 4gx): the compositing
// craft files, playbooks, examples, the check script, the evals, the
// index and the craft map lines of the compositing pack.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { check, blurPx } from '../skills/compositing/scripts/comp-check.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/compositing';
const LIB = path.join(PACK, 'library/h5');
const read = (p) => fs.readFileSync(p, 'utf8');
const lib = (n) => read(path.join(LIB, `${n}.md`));

const CRAFT = ['matte-craft-2', 'ai-matting', 'camera-match',
  'relight-with-depth', 'camera-solve-and-screens',
  'clean-plates-and-beauty', 'set-extension', 'element-library'];
const TOOLS = ['tools-nuke', 'tools-fusion', 'tools-natron',
  'tools-open-code'];
const PLAYBOOKS = ['matte-job', 'integration-match-job',
  'set-and-elements-job', 'clean-and-screen-job'];
const EXAMPLES = ['marsa-sky-and-extension', 'nakhil-screen-and-solve',
  'qamar-matte-and-clean'];
const ALL = [...CRAFT, ...TOOLS, ...PLAYBOOKS, ...EXAMPLES];

test('every topic has a file inside the size and line limits', () => {
  for (const n of [...ALL, 'index']) {
    const lines = lib(n).split('\n');
    assert.ok(lines.length <= 300, `${n} is ${lines.length} lines`);
    assert.ok(lines.every((l) => l.length <= 80), `${n} has a long line`);
  }
});

test('craft and tool files carry the 4gt and 4gx parts', () => {
  for (const n of [...CRAFT, ...TOOLS]) {
    const t = lib(n);
    assert.match(t, /^Verified: 2026-12-\d\d$/m, `${n} Verified`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Trap/, `${n} trap`);
    assert.match(t, /\b(Not|not|Does not fit)\b/, `${n} what does not fit`);
  }
  for (const n of ['matte-craft-2', 'camera-match', 'relight-with-depth',
    'camera-solve-and-screens', 'clean-plates-and-beauty']) {
    assert.match(lib(n), /Rule:/, `${n} rule`);
    assert.match(lib(n), /Start:/, `${n} start`);
    assert.match(lib(n), /Depart when:/, `${n} depart`);
  }
});

test('methods that ran say so; paid tools need the owner', () => {
  for (const n of ['matte-craft-2', 'camera-match', 'relight-with-depth',
    'camera-solve-and-screens', 'clean-plates-and-beauty',
    'tools-open-code']) {
    assert.match(lib(n), /Ran here/, n);
  }
  assert.match(lib('tools-nuke'), OWN);
  assert.match(lib('tools-nuke'), /Nothing was run in Nuke/);
  assert.match(lib('ai-matting'), /no model was run/);
});

test('sources S7200 to S7228 are listed and cited', () => {
  const src = read(path.join(PACK, 'sources.md'));
  const ids = [...src.matchAll(/^## (S72\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 25, `${ids.length} sources`);
  const text = ALL.map(lib).join('\n');
  for (const id of ids) assert.ok(text.includes(id), `${id} cited`);
});

test('playbooks have a gate; examples are fictional UAE clients', () => {
  for (const n of PLAYBOOKS) {
    const t = lib(n);
    for (const h of ['## Trigger', '## Steps', '## Quality gate',
      '## Output', '## Failure modes']) assert.ok(t.includes(h), n + h);
  }
  for (const n of EXAMPLES) {
    const t = lib(n);
    assert.match(t, /fictional/i, `${n} fictional`);
    assert.match(t, /Alternatives rejected/, `${n} alternatives`);
    assert.match(t, /- Not /, `${n} reasons against alternatives`);
  }
});

test('UAE only: no other country is named in the files', () => {
  const text = ALL.map(lib).join('\n');
  for (const w of ['India', 'Saudi', 'Egypt', 'Qatar', 'London', 'Paris',
    'Hollywood', 'United States', 'USA']) {
    assert.ok(!text.includes(w), `${w} appears`);
  }
});

test('the script and its test exist and judge a limit', () => {
  const s = path.join(PACK, 'scripts/comp-check');
  assert.ok(fs.existsSync(`${s}.mjs`) && fs.existsSync(`${s}.test.mjs`));
  assert.ok(read(`${s}.test.mjs`).match(/edge/i));
  assert.equal(check('solve', { rms: 0.5, width: 1920 }).ok, true);
  assert.equal(check('solve', { rms: 0.51, width: 1920 }).ok, false);
  assert.equal(blurPx(40, 180), 20);
});

test('at least 30 questions: a third expert, 6 selection, all keyed', () => {
  const dir = 'evals/compositing';
  const files = fs.readdirSync(dir).filter((f) =>
    /^(h5-questions-\d|questions)\.md$/.test(f));
  assert.ok(files.length >= 1);
  const qs = files.flatMap((f) => {
    const t = read(path.join(dir, f));
    assert.ok(t.split('\n').length <= 300, `${f} over 300 lines`);
    return t.split(/^### /m).slice(1);
  });
  assert.ok(qs.length >= 30, `${qs.length} questions`);
  const expert = qs.filter((q) => /^Q\d+ \(expert\)/.test(q)).length;
  const select = qs.filter((q) => /^Q\d+ \(selection\)/.test(q)).length;
  assert.ok(expert >= qs.length / 3, `${expert} expert`);
  assert.ok(select >= 6, `${select} selection`);
  for (const q of qs) {
    assert.match(q, /Expected answer:/);
    assert.match(q, /File:/);
  }
});

test('the index links every file and the router has one item', () => {
  const idx = lib('index');
  for (const n of ALL) assert.ok(idx.includes(`(${n}.md)`), `${n} in index`);
  const skill = read(path.join(PACK, 'SKILL.md'));
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  const router = skill.split('## Router')[1];
  assert.equal(router.split('(library/h5/index.md)').length - 1, 1);
});

test('the craft map marks the topics held with their files', () => {
  const map = read('docs/assessment/craft-map/compositing.md');
  const want = {
    T08: 'matte-craft-2', T09: 'matte-craft-2', T10: 'matte-craft-2',
    T11: 'ai-matting', T13: 'matte-craft-2', T18: 'relight-with-depth',
    T19: 'relight-with-depth', T21: 'camera-match', T22: 'camera-match',
    T23: 'camera-match', T25: 'camera-match', T26: 'camera-match',
    T28: 'camera-solve-and-screens', T31: 'camera-solve-and-screens',
    T32: 'camera-solve-and-screens', T34: 'clean-plates-and-beauty',
    T35: 'clean-plates-and-beauty', T46: 'clean-plates-and-beauty',
    T48: 'element-library', T49: 'element-library',
    T50: 'element-library', T51: 'set-extension', T52: 'set-extension',
    T53: 'element-library', T75: 'tools-open-code',
    T76: 'tools-open-code', T80: 'matte-craft-2',
  };
  for (const [t, f] of Object.entries(want)) {
    const i = map.indexOf(`- ${t} `);
    assert.ok(i > -1, t);
    const entry = map.slice(i, i + 260).split('\n- ')[0];
    assert.match(entry, /HELD\./, t);
    assert.ok(entry.replace(/\s+/g, '').includes(`library/h5/${f}.md`), t);
  }
  for (const t of ['T70', 'T71', 'T74']) {
    const i = map.indexOf(`- ${t} `);
    assert.match(map.slice(i, i + 220).split('\n- ')[0], /not run/, t);
  }
});
