// The finder of tests that cannot fail: each kind planted and caught, a
// sound test of the same shape let through, and the filed list may only
// shrink.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { scan } from './lib/weak-tests-scan.mjs';
import { KNOWN, compare, findings } from './weak-tests.mjs';

const rules = (body, top = '') => scan(`${top}\ntest('t', () => {
${body}
});`).map((f) => f.rule);

const PLANTED = [
  ['no-assertion', 'const x = load();'],
  ['constant', 'assert.ok(true);'],
  ['constant', 'expect(1).toBe(1);'],
  ['loop-only', 'for (const x of load()) assert.ok(x.ok);'],
  ['loop-only', 'load().forEach((x) => expect(x).toBeDefined());'],
  ['every', 'assert.ok(load().every((x) => x.ok));'],
  ['source-search', "const s = fs.readFileSync('a.ts', 'utf8');\n"
    + 'assert.match(s, /foo/);'],
];
const SOUND = [
  'assert.equal(load(), 2);',
  'const l = load(); assert.equal(l.length, 3);\n'
    + 'for (const x of l) assert.ok(x);',
  'for (const x of [1, 2]) assert.ok(x);',
  'for (const x of nonEmpty(load())) assert.ok(x);',
  'const l = load(); assert.ok(l.length && l.every(Boolean));',
  'execFileSync("node", ["check.mjs"]);',
];

test('each kind of test that cannot fail is found', () => {
  for (const [rule, body] of PLANTED) {
    assert.deepEqual(rules(body), [rule], body);
  }
});

test('a test that can fail is not named', () => {
  for (const body of SOUND) assert.deepEqual(rules(body), [], body);
});

test('the filed list may only shrink', () => {
  const found = [{ file: 'a', id: 'x:1' }, { file: 'a', id: 'x:2' }];
  assert.deepEqual(compare(found, { a: ['x:1'] }).fresh, [found[1]]);
  assert.deepEqual(compare([], { a: ['x:1'] }).gone, ['a x:1']);
});

test('the repository has no new one and no stale entry',
  { timeout: 120_000 }, () => {
    const known = JSON.parse(fs.readFileSync(KNOWN, 'utf8'));
    const { fresh, gone } = compare(findings(), known);
    assert.deepEqual(fresh.map((f) => `${f.file}:${f.line} ${f.rule}`), []);
    assert.deepEqual(gone, []);
  });
