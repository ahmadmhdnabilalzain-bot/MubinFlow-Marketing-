// Checks that unit H3 landed (LEDGER 4gt, 4gw, 4gx): the colour pipeline
// reference of the colour-grading pack, its playbooks and examples, the
// colour check script, the evals, the index, the router item and the
// craft map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkTags, contrast, parseColour } from
  '../skills/colour-grading/scripts/colour-check.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/colour-grading';
const LIB = path.join(PACK, 'library/h3');
const read = (p) => fs.readFileSync(p, 'utf8');
const lib = (n) => read(path.join(LIB, `${n}.md`));

const REFERENCE = ['camera-curves', 'aces-transforms',
  'resolve-colour-management', 'container-tags',
  'dolby-vision-and-hdr-trims', 'tonemap-operators',
  'phone-screens-and-peaks', 'delivery-limits', 'chroma-and-illuminants',
  'memory-colours', 'day-for-night', 'colour-scripts', 'looks-catalogue',
  'relight-and-primaries'];
const PLAYBOOKS = ['pipeline-for-a-source', 'hdr-master-and-sdr-trim',
  'look-and-time-of-day'];
const EXAMPLES = ['rimal-phone-launch-pipeline', 'daleel-night-call-film',
  'sahaab-hdr-or-sdr-decision'];
const ALL = [...REFERENCE, ...PLAYBOOKS, ...EXAMPLES];

test('every topic has a file inside the size and line limits', () => {
  for (const n of ALL) {
    const lines = lib(n).split('\n');
    assert.ok(lines.length <= 300, `${n} is ${lines.length} lines`);
    assert.ok(lines.every((l) => l.length <= 80), `${n} has a long line`);
  }
});

test('reference files carry the 4gt and 4gx parts', () => {
  for (const n of REFERENCE) {
    const t = lib(n);
    assert.match(t, /^Verified: 2026-12-\d\d$/m, `${n} Verified`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Trap|Traps/, `${n} trap`);
    assert.match(t, /\b(Not|not) /, `${n} says what does not fit`);
    assert.match(t, /\[(S\d+|judgment|unverified)\]/, `${n} tags`);
  }
  for (const n of ['camera-curves', 'tonemap-operators',
    'day-for-night', 'colour-scripts', 'relight-and-primaries']) {
    assert.match(lib(n), /Rule|Start:|Depart when/, `${n} method parts`);
  }
});

test('methods that can run here say so; paid items need the owner', () => {
  for (const n of ['camera-curves', 'aces-transforms', 'container-tags',
    'tonemap-operators', 'delivery-limits', 'chroma-and-illuminants',
    'memory-colours', 'day-for-night', 'colour-scripts',
    'looks-catalogue', 'relight-and-primaries']) {
    assert.match(lib(n), /\b(Ran here|Run here|ran here|run here)\b/, n);
  }
  for (const n of ['dolby-vision-and-hdr-trims',
    'resolve-colour-management', 'hdr-master-and-sdr-trim']) {
    assert.match(lib(n), OWN, n);
  }
});

test('sources are in the S7000 range, listed and cited', () => {
  const src = read(path.join(PACK, 'sources.md'));
  const ids = [...src.matchAll(/^## (S70\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 25, `${ids.length} sources`);
  const text = [...ALL.map(lib), read(path.join(LIB, 'index.md'))]
    .join('\n');
  for (const id of ids) assert.ok(text.includes(`[${id}]`), `${id} cited`);
});

test('playbooks have a gate; examples are fictional with reasons', () => {
  for (const n of PLAYBOOKS) {
    const t = lib(n);
    for (const h of ['## Trigger', '## Steps', '## Quality gate',
      '## Output', '## Failure modes']) assert.ok(t.includes(h), n + h);
  }
  for (const n of EXAMPLES) {
    const t = lib(n);
    assert.match(t, /Fictional client/, `${n} fictional`);
    assert.match(t, /\bNot /, `${n} reasons against alternatives`);
    assert.match(t, /(Fixture|fixture)-?\s*clients/, `${n} fixture`);
  }
});

test('the script and its test exist and the script judges a limit', () => {
  const s = path.join(PACK, 'scripts/colour-check');
  assert.ok(fs.existsSync(`${s}.mjs`) && fs.existsSync(`${s}.test.mjs`));
  assert.ok(read(`${s}.test.mjs`).match(/edge/i));
  const ok = { pix_fmt: 'yuv420p', color_range: 'tv', color_space: 'bt709',
    color_transfer: 'bt709', color_primaries: 'bt709' };
  assert.equal(checkTags(ok).ok, true);
  assert.equal(checkTags({ ...ok, color_range: 'pc' }).ok, false);
  const gold = parseColour('212,175,55');
  assert.equal(contrast(parseColour('#fff'), gold).ok, false);
  assert.equal(contrast(parseColour('#000'), gold).ok, true);
});

test('at least 30 questions: a third expert, 6 selection, all keyed', () => {
  const dir = 'evals/colour-grading';
  const files = fs.readdirSync(dir).filter((f) =>
    /^h3-questions(-\d)?\.md$/.test(f));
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
  const idx = read(path.join(LIB, 'index.md'));
  for (const n of ALL) assert.ok(idx.includes(`(${n}.md)`), `${n} index`);
  const skill = read(path.join(PACK, 'SKILL.md'));
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  const router = skill.split('## Router')[1];
  assert.equal(router.split('(library/h3/index.md)').length - 1, 1);
});

test('the craft map marks the topics held with their files', () => {
  const map = read('docs/assessment/craft-map/colour-grading.md');
  const topics = ['T01', 'T04', 'T05', 'T09', 'T11', 'T12', 'T14', 'T15',
    'T16', 'T21', 'T22', 'T24', 'T27', 'T29', 'T30', 'T33', 'T38', 'T39',
    'T43', 'T44', 'T45', 'T49', 'T50', 'T51', 'T64', 'T71'];
  for (const t of topics) {
    const i = map.indexOf(`- ${t} `);
    assert.ok(i > -1, t);
    const entry = map.slice(i, i + 330).split('\n- ')[0];
    assert.match(entry, /HELD/, t);
    assert.match(entry, /library\/h3\//, t);
  }
});
