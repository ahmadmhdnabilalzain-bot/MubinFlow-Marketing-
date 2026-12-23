// A probe fails when the file, the export or the test it names is
// gone (LEDGER 4ln). Faults are planted in a small temporary tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { exportsName, probeProblems, requirementInfo }
  from './lib/flow-map-probe.mjs';
import { flowMapProblems } from './flow-map.mjs';
import { pageProblems, renderPage } from './flow-map-html.mjs';

const CALLER = "import { gateProblems } from '../lib/a.mjs';\n"
  + 'gateProblems();\n';

function tree(src, tst, wired = true) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
  fs.mkdirSync(path.join(root, 'lib'));
  fs.mkdirSync(path.join(root, 'tools'));
  if (wired) fs.writeFileSync(path.join(root, 'tools/user.mjs'), CALLER);
  fs.writeFileSync(path.join(root, 'lib/a.mjs'), src);
  fs.writeFileSync(path.join(root, 'a.test.mjs'), tst);
  return root;
}
const probe = { file: 'lib/a.mjs', fn: 'gateProblems', test: 'a.test.mjs' };
const GOOD = 'export function gateProblems() { return []; }\n';
const USES = "import { gateProblems } from './lib/a.mjs';\n"
  + 'gateProblems();\n';

test('a probe on real code and a naming test stands', () => {
  const root = tree(GOOD, USES);
  assert.deepEqual(probeProblems(root, probe, {}), []);
});

test('planted: the export is deleted', () => {
  const root = tree('function gateProblems() {}\n', USES);
  assert.match(probeProblems(root, probe, {})[0], /does not export/);
});

test('planted: the test is renamed', () => {
  const root = tree(GOOD, USES);
  fs.renameSync(path.join(root, 'a.test.mjs'), path.join(root, 'b.mjs'));
  assert.match(probeProblems(root, probe, {})[0], /test file .* missing/);
});

test('planted: the test no longer names the function', () => {
  const root = tree(GOOD, "test('other', () => {});");
  assert.match(probeProblems(root, probe, {})[0], /does not import/);
});

test('planted: the test names it but never calls it', () => {
  const root = tree(GOOD, "import { gateProblems } from './lib/a.mjs';\n"
    + '// gateProblems is the gate\n');
  assert.match(probeProblems(root, probe, {})[0], /does not import/);
});

test('a kit the test imports may do the calling', () => {
  const root = tree(GOOD, "import { run } from './kit.mjs';\nrun();\n");
  fs.writeFileSync(path.join(root, 'kit.mjs'), USES.replace('./lib',
    './lib'));
  assert.deepEqual(probeProblems(root, probe, {}), []);
});

test('planted: the file is missing', () => {
  const root = tree(GOOD, USES);
  fs.rmSync(path.join(root, 'lib/a.mjs'));
  assert.match(probeProblems(root, probe, {})[0], /file .* is missing/);
});

test('a lifecycle row probe checks the row and the test', () => {
  const root = tree(GOOD, "life['r'].needsRecords final-approval");
  const p = { row: 'r', key: 'needsRecords', value: 'final-approval',
    test: 'a.test.mjs' };
  assert.deepEqual(probeProblems(root, p, { r: { needsRecords:
    ['final-approval'] } }), []);
  assert.match(probeProblems(root, p, { r: { needsRecords: [] } })[0],
    /does not hold it/);
});

test('built and tested but called by nothing is a gap, not a pass', () => {
  const root = tree(GOOD, USES, false);
  const [why] = probeProblems(root, probe, {});
  assert.match(why, /no code of the flow calls it/);
  assert.deepEqual(probeProblems(tree(GOOD, USES), probe, {}), []);
});

function pkgTree(withUser) {
  const root = tree(GOOD, USES, false);
  const pkg = path.join(root, 'packages/lib-a');
  fs.mkdirSync(path.join(pkg, 'src'), { recursive: true });
  fs.writeFileSync(path.join(pkg, 'package.json'),
    JSON.stringify({ name: '@x/lib-a' }));
  fs.writeFileSync(path.join(pkg, 'src/caller.ts'), CALLER);
  if (withUser) fs.writeFileSync(path.join(root, 'tools/use.mjs'),
    'import "@x/lib-a";\n');
  return root;
}

test('a package no flow code reaches does not make a function wired', () => {
  assert.match(probeProblems(pkgTree(false), probe, {})[0],
    /no code of the flow/);
  assert.deepEqual(probeProblems(pkgTree(true), probe, {}), []);
});

test('a re-export list over several lines is not a use', () => {
  const root = tree(GOOD, USES, false);
  fs.writeFileSync(path.join(root, 'tools/barrel.mjs'),
    "export {\n  other,\n  gateProblems,\n} from '../lib/a.mjs';\n");
  assert.match(probeProblems(root, probe, {})[0], /no code of the flow/);
});

test('exports are found in lists, types and consts', () => {
  assert.ok(exportsName('export const A = 1;', 'A'));
  assert.ok(exportsName('export { x as B, C };', 'C'));
  assert.ok(exportsName('export type D = 1;', 'D'));
  assert.ok(!exportsName('const E = 1;', 'E'));
});

test('a requirement with no probe is a gap with the ledger wording', () => {
  const r = requirementInfo('.', { id: 'x', ledger: '4lm 9', text: 't',
    gap: '4lm 9: nothing does it' }, {});
  assert.equal(r.proven, false);
  assert.equal(r.gap, '4lm 9: nothing does it');
});

// the edit is made on a copy: flow-map.test.mjs reads the real file
// while this runs
test('planted: flow.json edited by hand is stale', () => {
  const real = fs.readFileSync('docs/flow-map/flow.json', 'utf8');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-'));
  const copy = path.join(dir, 'flow.json');
  fs.writeFileSync(copy, real.replace('"intake"', '"in-take"'));
  assert.match(flowMapProblems(undefined, copy).join('\n'), /differs/);
  fs.rmSync(dir, { recursive: true, force: true });
  assert.deepEqual(flowMapProblems(), []);
});

test('the page is made from flow.json alone and is current', () => {
  assert.deepEqual(pageProblems(), []);
  const map = JSON.parse(fs.readFileSync('docs/flow-map/flow.json', 'utf8'));
  const html = renderPage(map).replace(/\s+/g, ' ');
  assert.ok(!/<script|https?:\/\//.test(html));
  const joined = (t) => [].concat(t).reduce((a, l) => (
    a === '' || a.endsWith('/') ? a + l : `${a} ${l}`), '');
  const esc = (t) => joined(t).replace(/&/g, '&amp;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  for (const s of map.steps) assert.ok(html.includes(esc(s.title)), s.id);
  for (const g of map.gaps) assert.ok(html.includes(esc(g.gap)), g.step);
  assert.match(html, /class="no"/);
  for (const n of map.graph.nodes) {
    assert.ok(html.includes(esc(n.label)), n.id);
  }
  assert.ok(!/<text[^>]*>[^<]*,,/.test(html));
});
