import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, writeFileSync }
  from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assertPracticalTests, loadManifest, practicalTestProblems,
  PRACTICAL_DIR } from './lib/practical-tests.mjs';

const IDS = ['A', 'B', 'C', 'D', 'E', 'F'];
function temp(ids) {
  const dir = mkdtempSync(join(tmpdir(), 'pt-'));
  cpSync(join(PRACTICAL_DIR, 'manifest.json'), join(dir, 'manifest.json'));
  mkdirSync(join(dir, 'runs'));
  for (const id of ids) {
    writeFileSync(join(dir, 'runs', `${id}-2027-01-20.md`), 'run\n');
  }
  return dir;
}

test('the manifest lists tests A to F', () => {
  assert.deepEqual(loadManifest().tests.map((t) => t.id), IDS);
});
test('no run files: the release is refused for all six', () => {
  const p = practicalTestProblems(temp([]));
  assert.equal(p.length, 6);
  assert.throws(() => assertPracticalTests(temp([])), /test A/);
});
test('five run files: the missing one is named', () => {
  const p = practicalTestProblems(temp(IDS.slice(0, 5)));
  assert.equal(p.length, 1);
  assert.match(p[0], /test F/);
});
test('six dated run files: the release passes', () => {
  assert.deepEqual(practicalTestProblems(temp(IDS)), []);
  assertPracticalTests(temp(IDS));
});
test('an undated, impossible-dated or empty run file does not count', () => {
  const dir = temp(IDS.slice(1));
  writeFileSync(join(dir, 'runs', 'A.md'), 'run\n');
  writeFileSync(join(dir, 'runs', 'A-2027-13-45.md'), 'run\n');
  writeFileSync(join(dir, 'runs', 'A-2027-01-20.md'), ' \n');
  assert.equal(practicalTestProblems(dir).length, 1);
});
