// The floors reports' totals are recomputed from the tree. Without main's
// commit nothing can be checked, and the run says so.
// Run: lab/w-services-landed/floors.txt
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { MAIN, dead, lost, lowered, readReasons }
  from './exam-floors.mjs';
import { gonePages } from './pages-gone.mjs';

const read = (f) => fs.readFileSync(`docs/verification/${f}`, 'utf8');
const has = () => {
  try {
    execFileSync('git', ['cat-file', '-e', `${MAIN}^{commit}`],
      { stdio: 'ignore' });
    return true;
  } catch { return false; }
};
const skip = has() ? false
  : `NOT CHECKED: main commit ${MAIN} is not in this clone, so the floors `
    + 'reports were not compared with the tree';
if (skip) console.warn(skip);

const stated = (text, label) =>
  Number(text.match(new RegExp(`${label}:\\s+(\\d+)`))?.[1]);

test('exam floors totals match the tree', { skip }, () => {
  const rows = lost(readReasons());
  const sum = (k) => rows.reduce((n, r) => n + k(r), 0);
  const text = read('exam-floors.md');
  assert.equal(stated(text, "under main's count"), rows.length);
  assert.equal(stated(text, 'on main'), sum((r) => r.main));
  assert.equal(stated(text, '; now'), sum((r) => r.now));
  assert.equal(stated(text, 'word for word'), sum((r) => r.gone.length));
});

test('lowered scenario and rubric counts match the tree', { skip }, () => {
  const text = read('exam-floors.md');
  assert.equal(stated(text, 'Scenario and rubric files lowered'),
    lowered(readReasons()).length);
});

test('no reason row is dead; a planted one is found', { skip }, () => {
  const reasons = readReasons();
  const rows = lost(reasons);
  const cases = lowered(reasons);
  assert.deepEqual(dead(reasons, rows, cases), []);
  const planted = 'evals/taste/questions.md Q9999';
  assert.deepEqual(dead({ ...reasons, [planted]: 'x' }, rows, cases),
    [planted]);
});

test('page floors total matches the tree', { skip }, () => {
  assert.equal(stated(read('pages-gone.md'), 'and not here'),
    gonePages().length);
});
