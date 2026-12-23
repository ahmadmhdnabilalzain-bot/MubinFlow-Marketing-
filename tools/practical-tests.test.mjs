import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync,
  readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { assertPracticalTests, loadManifest, practicalTestProblems,
  PRACTICAL_DIR, runFaults } from './lib/practical-tests.mjs';

const IDS = ['A', 'B', 'C', 'D', 'E', 'F'];
const PASS = 'score: 92\ncritical failures: none\nmaker: studio\n'
  + 'reviewer: viewer\n';
function temp(ids) {
  const dir = mkdtempSync(join(tmpdir(), 'pt-'));
  cpSync(join(PRACTICAL_DIR, 'manifest.json'), join(dir, 'manifest.json'));
  mkdirSync(join(dir, 'runs'));
  for (const id of ids) {
    writeFileSync(join(dir, 'runs', `${id}-2027-01-20.md`), PASS);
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
test('a run that does not record a pass does not count (4x)', () => {
  assert.deepEqual(runFaults(PASS), []);
  assert.deepEqual(runFaults(PASS.replace('92', '89')),
    ['score under 90']);
  assert.deepEqual(runFaults(PASS.replace('none', 'a claim unsupported')),
    ['critical failures not none']);
  assert.deepEqual(runFaults(PASS.replace('reviewer: viewer',
    'reviewer: Studio')), ['the maker is the reviewer']);
  assert.deepEqual(runFaults('score: 95\ncritical failures: none\n'),
    ['no maker or reviewer named']);
  assert.deepEqual(runFaults('run\n').length, 3);
  const dir = temp(IDS.slice(1));
  writeFileSync(join(dir, 'runs', 'A-2027-01-20.md'),
    PASS.replace('92', '60'));
  assert.match(practicalTestProblems(dir).join(), /test A/);
});
test('the repo has no run file that is not a pass', (t) => {
  const runs = join(PRACTICAL_DIR, 'runs');
  if (!existsSync(runs)) return t.skip('no run is filed yet');
  for (const f of readdirSync(runs)) {
    assert.deepEqual(runFaults(readFileSync(join(runs, f), 'utf8')), [], f);
  }
});
