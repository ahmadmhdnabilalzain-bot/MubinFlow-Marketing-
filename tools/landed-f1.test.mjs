// Checks that unit F1 landed (LEDGER 4gt, 4gw, 4gx): the image craft,
// layout craft and free-tool files of the graphic-designer pack, their
// playbooks and examples, the spec script, the evals, the index and
// the craft map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { check } from
  '../skills/graphic-designer/scripts/asset-spec-check.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/graphic-designer';
const LIB = path.join(PACK, 'library/f1');
const read = (p) => fs.readFileSync(p, 'utf8');
const lib = (n) => read(path.join(LIB, `${n}.md`));

const CRAFT = ['retouching', 'photo-direction', 'illustration',
  'iconography', 'geometric-pattern', 'mockups', 'grids',
  'density-and-rhythm', 'long-documents', 'slide-design', 'email-design',
  'share-image-matrix', 'stickers'];
const TOOLS = ['tools-inkscape', 'tools-krita-gimp', 'tools-scribus',
  'tools-fontforge', 'tools-figma-depth', 'tools-canva-depth'];
const PLAYBOOKS = ['image-craft', 'layout-craft', 'free-tool-route'];
const EXAMPLES = ['rimal-share-sticker-email', 'sahaab-retouch-and-icons',
  'daleel-free-tool-brochure', 'marjan-pattern-and-mockup'];
const ALL = [...CRAFT, ...TOOLS, ...PLAYBOOKS, ...EXAMPLES];

test('every topic has a file inside the size and line limits', () => {
  for (const n of ALL) {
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
    assert.match(t, /Trap|Traps/, `${n} trap`);
    assert.match(t, /\b(Not|not) /, `${n} says what does not fit`);
  }
  for (const n of ['retouching', 'photo-direction', 'grids',
    'long-documents', 'share-image-matrix', 'stickers']) {
    const t = lib(n);
    assert.match(t, /Rule:|Start:|Depart when/, `${n} method parts`);
  }
});

test('methods that can run here say so; paid tools need the owner', () => {
  for (const n of ['retouching', 'mockups', 'tools-inkscape',
    'tools-fontforge', 'tools-scribus']) {
    assert.match(lib(n), /\b(Ran here|Running it here)\b/, n);
  }
  for (const n of ['retouching', 'tools-inkscape', 'tools-krita-gimp',
    'tools-scribus', 'tools-fontforge', 'tools-figma-depth']) {
    assert.match(lib(n), OWN, n);
  }
});

test('sources are in the S5100 range, listed and cited', () => {
  const src = read(path.join(PACK, 'sources.md'));
  const ids = [...src.matchAll(/^## (S51\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 25, 'at least 25 sources');
  const text = ALL.map(lib).join('\n');
  for (const id of ids) assert.ok(text.includes(`[${id}]`), `${id} cited`);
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
    assert.match(t, /Not |not /, `${n} reasons against alternatives`);
  }
});

test('the script and its test exist and the script judges a limit', () => {
  const s = path.join(PACK, 'scripts/asset-spec-check');
  assert.ok(fs.existsSync(`${s}.mjs`) && fs.existsSync(`${s}.test.mjs`));
  assert.ok(read(`${s}.test.mjs`).match(/edge/i));
  assert.equal(check('sticker', { w: 512, h: 512, bytes: 100 * 1024 }).ok,
    true);
  assert.equal(check('sticker', { w: 512, h: 512, bytes: 102401 }).ok,
    false);
});

test('at least 30 questions: a third expert, 6 selection, all keyed', () => {
  const dir = 'evals/graphic-designer';
  const files = fs.readdirSync(dir).filter((f) =>
    /^f1-questions(-\d)?\.md$/.test(f));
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
  const top = read(path.join(PACK, 'f1-index.md'));
  for (const n of ALL) {
    assert.ok(idx.includes(`(${n}.md)`), `${n} in library index`);
    assert.ok(top.includes(`library/f1/${n}.md`) || n.startsWith('rimal')
      || EXAMPLES.includes(n), `${n} in f1-index`);
  }
  const skill = read(path.join(PACK, 'SKILL.md'));
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  const router = skill.split('## Router')[1];
  assert.equal(router.split('(f1-index.md)').length - 1, 1);
  assert.ok(router.includes('(library/f1/index.md)'));
});

test('the craft map marks the topics held with their files', () => {
  const map = read('docs/assessment/craft-map/graphic-designer.md');
  for (const topic of ['Retouching and image editing technique',
    'Illustration styles and commissioning',
    'Iconography and pictogram systems',
    'Mockups and product rendering',
    'Presentation and slide design',
    'Email and HTML newsletter design',
    'Stickers, emoji and messaging assets',
    'Open-source suite (Inkscape, Krita, GIMP, Scribus)']) {
    const i = map.indexOf(`- ${topic}`);
    assert.ok(i > -1, topic);
    const entry = map.slice(i, i + 220).split('\n- ')[0];
    assert.match(entry, /: held/, topic);
    assert.match(entry, /library\/f1\//, topic);
  }
});
