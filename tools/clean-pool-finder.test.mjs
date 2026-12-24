import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  computed, END, load, pictures, problems, seconds, START, wrap,
} from './clean-pool-finder.mjs';

const CASE = (time) => `# A case
## 3. The pictures
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-3 | arrival | the first screen |
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|---|---|---|---|---|
| Loader ring | load | ${time} | eases | timed |
## 8. Pointer, sound, phone, load
- Load: 2.2 MB, first picture 0.6 s.
`;
const fact = { theme: 'd', product: 1, made: '3', phone: 'col',
  load: '2.2 MB', first: '0.6 s', head: '', body: '' };
const FINDER = `| Business | Cases | Why |
|---|---|---|
| Shop | one, two | a |
| Cafe | two, one | b |
| Need | Cases | Why |
|---|---|---|
| Sell | one | c |
| Effect | Case | Time | Pictures |
|---|---|---|---|
| Ring | one | about 2 s | 1-3 |
`;

/** A pool of two cases whose standard is freshly computed. */
function pool(t, finder = FINDER, facts = { one: fact, two: fact }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'finder-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'clean-pool', 'websites');
  const put = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  put('cases/one.md', CASE('about 2 s'));
  put('cases/two.md', CASE('3 to 5 s'));
  put('facts.json', JSON.stringify({ cases: facts, absent: ['sparkle'] }));
  put('times.json', JSON.stringify({ one: { loader: ['Loader'] },
    two: { loader: ['Loader'] } }));
  put('cases/finder.md', finder);
  put('standard/cases-share.md', '');
  put('standard/cases-share.md', `${START}\n${computed(load(root))}\n${END}\n`
    + '## What makes these good\n1. One idea: one (1-3).\n');
  return { root, put };
}

test('a time cell gives its low and high seconds', () => {
  assert.deepEqual(seconds('1.7 to 2.3 s'), [1.7, 2.3]);
  assert.deepEqual(seconds('0.8 s + 1.1 s'), [0.8, 0.8]);
  assert.equal(seconds('follows wheel'), null);
});

test('picture ranges are read from the pictures table', () => {
  assert.deepEqual([...pictures(CASE('1 s'))], [1, 2, 3]);
});

test('the figures name the cases at both ends', (t) => {
  const { root } = pool(t);
  const row = /Loader, timed \| 2 \| 2 one \| 3 \| 5 two/;
  assert.match(computed(load(root)), row);
  assert.deepEqual(problems(root), []);
});

test('5cq: the block makes no claim of what no case shows', (t) => {
  // word matching is not proof of absence: cases do carry customers' words
  assert.doesNotMatch(computed(load(pool(t).root)), /In no case/);
});

test('a case that stands in no table fails', (t) => {
  const { root } = pool(t, FINDER.replace(/two, /, '').replace(/, two/, ''));
  assert.ok(problems(root).some((p) => /two stands under twice/.test(p)));
});

test('a case or a picture that does not exist fails', (t) => {
  const finder = FINDER.replace('1-3', '1-9').replace('| one, two |',
    '| one, ghost |');
  const found = problems(pool(t, finder).root).join('\n');
  assert.match(found, /no picture 9/);
  assert.match(found, /no case "ghost"/);
});

test('a figure the cases do not give fails', (t) => {
  const { root, put } = pool(t);
  put('cases/two.md', CASE('3 to 7 s'));
  assert.ok(problems(root).some((p) => /computed block/.test(p)));
});

test('a fact with no quote in its case fails', (t) => {
  const bad = { ...fact, load: '9 MB' };
  const { root } = pool(t, FINDER, { one: bad, two: fact });
  assert.ok(problems(root).some((p) => /"9 MB" is not in the case/.test(p)));
});

test('long list lines wrap at 80', () => {
  const out = wrap(`- ${'word '.repeat(40)}`);
  assert.ok(out.split('\n').length > 2);
  assert.ok(out.split('\n').every((l) => l.length <= 80));
});
