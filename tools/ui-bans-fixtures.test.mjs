import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { scanText } from './check-ui-bans.mjs';
import {
  fixtureProblems, readFixtures,
} from './lib/ui-bans-fixtures.mjs';

const BIG = '<svg width="320" height="200" viewBox="0 0 320 200"></svg>';
const rules = (p, t, f) => scanText(p, t, f).map((x) => x.rule);
const listed = [{ path: 'lab/x/logo.svg', reason: 'client input',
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
  const bad = '<svg width="320" height="200"><rect style="background:#000"/>'
    + '</svg>';
  const got = rules('lab/x/logo.svg', bad, listed);
  assert.ok(!got.includes('svg-art'));
  assert.ok(got.includes('pure-black'));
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
