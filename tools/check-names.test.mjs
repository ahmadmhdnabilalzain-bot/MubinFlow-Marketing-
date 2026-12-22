// The undefined-name check: a planted leftover is found, a clean file
// passes, a checker that cannot run is an error and never a pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkNames, undefinedNames } from './check-names.mjs';

const base = JSON.parse(fs.readFileSync(
  new URL('./tsconfig.names.json', import.meta.url), 'utf8'));

function config(t, code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'names-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'a.mjs'), code);
  const types = new URL('../node_modules/@types', import.meta.url).pathname;
  const f = path.join(dir, 'tsconfig.json');
  fs.writeFileSync(f, JSON.stringify({ ...base, compilerOptions: {
    ...base.compilerOptions, typeRoots: [types] } }));
  return f;
}

test('a leftover name is found, also as a shorthand property', (t) => {
  const found = checkNames(config(t,
    'export const a = () => capUsd;\nexport const b = () => ({ room });\n'));
  assert.equal(found.length, 2);
  assert.match(found[0], /a\.mjs\(1,\d+\).*capUsd/);
  assert.match(found[1], /room/);
});

test('a file whose names are all defined passes', (t) => {
  assert.deepEqual(checkNames(config(t,
    'const n = 1;\nexport const a = () => [n, process.pid];\n')), []);
});

test('a check that cannot run is an error, never a pass', () => {
  assert.throws(() => checkNames('/nowhere/tsconfig.json'), /did not run/);
});

test('other type errors are not this check\'s business', () => {
  assert.deepEqual(undefinedNames(
    'a.mjs(1,1): error TS2339: Property x does not exist.'), []);
});
