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

function tree(src, tst) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-'));
  fs.mkdirSync(path.join(root, 'lib'));
  fs.writeFileSync(path.join(root, 'lib/a.mjs'), src);
  fs.writeFileSync(path.join(root, 'a.test.mjs'), tst);
  return root;
}
const probe = { file: 'lib/a.mjs', fn: 'gateProblems', test: 'a.test.mjs' };
const GOOD = 'export function gateProblems() { return []; }\n';

test('a probe on real code and a naming test stands', () => {
  const root = tree(GOOD, "test('gateProblems refuses', () => {});");
  assert.deepEqual(probeProblems(root, probe, {}), []);
});

test('planted: the export is deleted', () => {
  const root = tree('function gateProblems() {}\n', 'gateProblems');
  assert.match(probeProblems(root, probe, {})[0], /does not export/);
});

test('planted: the test is renamed', () => {
  const root = tree(GOOD, 'gateProblems');
  fs.renameSync(path.join(root, 'a.test.mjs'), path.join(root, 'b.mjs'));
  assert.match(probeProblems(root, probe, {})[0], /test file .* missing/);
});

test('planted: the test no longer names the function', () => {
  const root = tree(GOOD, "test('other', () => {});");
  assert.match(probeProblems(root, probe, {})[0], /does not name/);
});

test('planted: the file is missing', () => {
  const root = tree(GOOD, 'gateProblems');
  fs.rmSync(path.join(root, 'lib/a.mjs'));
  assert.match(probeProblems(root, probe, {})[0], /file .* is missing/);
});

test('a lifecycle row probe checks the row and the test', () => {
  const root = tree(GOOD, 'final-approval');
  const p = { row: 'r', key: 'needsRecords', value: 'final-approval',
    test: 'a.test.mjs' };
  assert.deepEqual(probeProblems(root, p, { r: { needsRecords:
    ['final-approval'] } }), []);
  assert.match(probeProblems(root, p, { r: { needsRecords: [] } })[0],
    /does not hold it/);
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

test('planted: flow.json edited by hand is stale', () => {
  const f = path.resolve('docs/flow-map/flow.json');
  const before = fs.readFileSync(f, 'utf8');
  try {
    fs.writeFileSync(f, before.replace('"intake"', '"in-take"'));
    assert.match(flowMapProblems().join('\n'), /differs/);
  } finally { fs.writeFileSync(f, before); }
  assert.deepEqual(flowMapProblems(), []);
});

test('the page is made from flow.json alone and is current', () => {
  assert.deepEqual(pageProblems(), []);
  const map = JSON.parse(fs.readFileSync('docs/flow-map/flow.json', 'utf8'));
  const html = renderPage(map).replace(/\s+/g, ' ');
  assert.ok(!/<script|https?:\/\//.test(html));
  const esc = (t) => [].concat(t).join(' ').replace(/&/g, '&amp;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  for (const s of map.steps) assert.ok(html.includes(esc(s.title)), s.id);
  for (const g of map.gaps) assert.ok(html.includes(esc(g.gap)), g.step);
  assert.match(html, /class="no"/);
});
