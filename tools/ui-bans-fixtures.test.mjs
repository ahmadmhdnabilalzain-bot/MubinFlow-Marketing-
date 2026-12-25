import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { scanText } from './check-ui-bans.mjs';
import {
  fixtureProblems, readFixtures,
} from './lib/ui-bans-fixtures.mjs';

const BIG = '<svg width="320" height="200" viewBox="0 0 320 200"></svg>';
const rules = (p, t, f) => scanText(p, t, f).map((x) => x.rule);
const listed = [{ kind: 'supplied-fixture', path: 'lab/x/logo.svg',
  reason: 'client input',
  usedBy: 'lab/x/run.ts' }];

test('a listed supplied fixture is exempt from svg-art', () => {
  assert.ok(!rules('lab/x/logo.svg', BIG, listed).includes('svg-art'));
});

test('an unlisted SVG still fails', () => {
  assert.ok(rules('lab/x/other.svg', BIG, listed).includes('svg-art'));
  assert.ok(rules('lab/x/other.svg', BIG, readFixtures())
    .includes('svg-art'));
});

test('a fixture exempts svg-art only, not other rules', () => {
  const bad = '<svg width="320" height="200">'
    + '<rect style="box-shadow:0 0 20px #00ff66"/>'
    + '</svg>';
  const got = rules('lab/x/logo.svg', bad, listed);
  assert.ok(!got.includes('svg-art'));
  assert.ok(got.includes('neon-glow'));
});

test('a listed fixture that no run uses fails', () => {
  const files = { 'lab/x/logo.svg': BIG, 'lab/x/run.ts': 'nothing' };
  const read = (p) => files[p] ?? null;
  assert.equal(fixtureProblems(listed, read).length, 1);
  files['lab/x/run.ts'] = 'upload("logo.svg")';
  assert.deepEqual(fixtureProblems(listed, read), []);
  delete files['lab/x/logo.svg'];
  assert.equal(fixtureProblems(listed, read).length, 1);
});

test('the real list is valid', () => {
  const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8')
    : null);
  assert.ok(readFixtures().length > 0);
  assert.deepEqual(fixtureProblems(readFixtures(), read), []);
});

const SPHERE = 'new SphereGeometry(1, 32, 32)';
const vend = [{ kind: 'vendored-bundle', path: 'lab/x/lib.js',
  reason: 'library code' }];

test('a vendored bundle is exempt from decorative-3d only', () => {
  assert.ok(!rules('lab/x/lib.js', SPHERE, vend)
    .includes('decorative-3d'));
  assert.ok(rules('lab/x/other.js', SPHERE, vend)
    .includes('decorative-3d'));
  const t = SPHERE + '\nnew THREE.WebGLRenderer();';
  assert.ok(rules('lab/x/lib.js', t, vend).includes('webgl-budget'));
  assert.ok(rules('lab/x/lib.svg', BIG, vend).includes('svg-art'));
});

test('a vendored entry that does not exist fails', () => {
  const none = () => null;
  assert.equal(fixtureProblems(vend, none).length, 1);
  assert.deepEqual(fixtureProblems(vend, () => 'x'), []);
  assert.equal(fixtureProblems([{ ...vend[0], kind: 'other' }],
    () => 'x').length, 1);
});

// LEDGER 4tn: a lab study folder is exempt from the register's gates only.
const study = [{ kind: 'lab-study', path: 'lab/s', reason: 'a study' }];
test('a lab study folder is exempt from register gates, not W-K5 gates', () => {
  const css = '<style>\nsection{padding-bottom:13px}\n'
    + 'x{box-shadow:0 0 20px #00ff66}\n'
    + '</style>';
  assert.ok(rules('lab/s/a.html', css, []).includes('spacing-scale'));
  const got = rules('lab/s/a.html', css, study);
  assert.ok(!got.includes('spacing-scale'));
  assert.ok(got.includes('neon-glow'));
  assert.ok(rules('lab/other/a.html', css, study).includes('spacing-scale'));
});

test('a lab study entry with no reason fails; the real list is sound', () => {
  assert.equal(fixtureProblems([{ kind: 'lab-study', path: 'lab/s' }],
    () => null).length, 1);
  assert.deepEqual(fixtureProblems(study, () => null), []);
  for (const f of readFixtures().filter((x) => x.kind === 'lab-study')) {
    assert.ok(fs.existsSync(f.path), `${f.path} does not exist`);
  }
});

// FIX-GREEN-4: a lab-capture folder is exempt from every gate; any client
// output path and any other lab folder are still scanned.
const cap = [{ kind: 'lab-capture', path: 'lab/c', reason: 'a capture' }];
test('a lab capture folder is exempt from all gates, nothing else is', () => {
  const css = '<style>\nsection{padding-bottom:13px}\n'
    + 'x{box-shadow:0 0 20px #00ff66}\n'
    + '</style>';
  const got = rules('lab/c/a.html', css, cap);
  assert.ok(!got.includes('spacing-scale') && !got.includes('neon-glow'));
  for (const p of ['lab/other/a.html', 'apps/web/src/a.html',
    'lab/cc/a.html', 'lab/c.html']) {
    assert.ok(rules(p, css, cap).includes('neon-glow'), p);
  }
  assert.equal(fixtureProblems([{ kind: 'lab-capture', path: 'lab/c' }],
    () => null).length, 1);
  assert.deepEqual(fixtureProblems(cap, () => null), []);
});

test('the real capture folders exist and are not client paths', () => {
  const real = readFixtures().filter((x) => x.kind === 'lab-capture');
  assert.ok(real.length >= 2);
  for (const f of real) {
    assert.ok(fs.existsSync(f.path), `${f.path} does not exist`);
    assert.ok(f.path.startsWith('lab/') && !f.path.startsWith('apps/'),
      f.path);
  }
});
