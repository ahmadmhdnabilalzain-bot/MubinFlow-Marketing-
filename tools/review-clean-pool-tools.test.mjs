// Review of the clean pool tools: what is missing, empty or made up must
// stop the check, never pass in silence.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  computed, END, load, problems, START, write,
} from './clean-pool-finder.mjs';
import { check, fetchSheets } from './clean-pool-pictures.mjs';
import { fill, missingSheets } from './clean-pool-sheets.mjs';
import { rowProblems } from './lib/clean-pool-rows.mjs';

const CASE = (time, load_ = '2.2 MB') => `# A case
## 3. The pictures
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-3 | arrival | the first screen |
| 9 | end | the last screen |
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|---|---|---|---|---|
| Loader ring | load | ${time} | eases | timed |
## 8. Pointer, sound, phone, load
- Load: ${load_}, first picture 0.6 s.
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
const MASTER = '## What makes these good\n1. One idea: one (1-3).\n';

function temp(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'clean-pool', 'websites');
  fs.mkdirSync(path.join(dir, 'cases'), { recursive: true });
  const put = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  return { root, dir, put };
}

/** A sound pool of two cases, with whatever `over` changes in it. */
function pool(t, over = {}) {
  const o = { finder: FINDER, master: MASTER, facts: {}, times: {},
    one: CASE('about 2 s'), ...over };
  const p = temp(t);
  p.put('cases/one.md', o.one);
  p.put('cases/two.md', CASE('3 to 5 s'));
  p.put('facts.json', JSON.stringify({ absent: ['sparkle'],
    cases: { one: fact, two: fact, ...o.facts } }));
  p.put('times.json', JSON.stringify({ one: { loader: ['Loader'] },
    two: { loader: ['Loader'] }, ...o.times }));
  p.put('cases/finder.md', o.finder);
  p.put('standard/cases-share.md', `${START}\n${END}\n`);
  p.put('standard/cases-share.md',
    `${START}\n${computed(load(p.root))}\n${END}\n`
    + o.master);
  return p;
}
const found = (t, over) => problems(pool(t, over).root).join('\n');

test('the sound pool passes', (t) => {
  assert.equal(found(t), '');
});
test('facts or times of a case that does not exist fail', (t) => {
  assert.match(found(t, { facts: { ghost: fact } }), /ghost.*no such case/);
  assert.match(found(t, { times: { ghost: { loader: ['Loader'] } } }),
    /ghost.*no such case/);
});
test('a time of an unknown kind is not skipped', (t) => {
  assert.match(found(t, { times: { one: { laoder: ['Loader'] } } }),
    /one: unknown kind "laoder"/);
});
test('a figure inside a longer number is not a quote', (t) => {
  assert.match(found(t, { one: CASE('about 2 s', '12.2 MB') }),
    /"2.2 MB" is not in the case/);
  assert.match(found(t, { one: CASE('12 s'),
    finder: FINDER.replace('about 2 s', '2 s') }), /no time "2 s"/);
});
test('every picture of a cited range must exist', (t) => {
  assert.match(found(t, { finder: FINDER.replace('1-3 |', '1-9 |') }),
    /one has no picture 4/);
  assert.match(found(t, { master: MASTER.replace('1-3', '2-9') }),
    /one has no picture 4/);
});
test('a movement row with no pictures fails', (t) => {
  assert.match(found(t, { finder: FINDER.replace('| 1-3 |', '|  |') }),
    /no pictures named \(Ring\)/);
});
test('a case or picture cited in the finder prose must exist', (t) => {
  assert.match(found(t, { finder: `${FINDER}As ghost, pictures 1-2.\n` }),
    /no case "ghost"/);
  assert.match(found(t, { finder: `${FINDER}As one, pictures 7.\n` }),
    /one has no picture 7/);
});
test('a lost master list or finder table fails', (t) => {
  assert.match(found(t, { master: '' }), /no master lines/);
  assert.match(found(t, { finder: FINDER.split('| Effect')[0] }),
    /no "Effect" table/);
});
test('an empty pool is not a sound one', (t) => {
  const p = temp(t);
  p.put('facts.json', '{"cases":{},"absent":[]}');
  p.put('times.json', '{}');
  p.put('cases/finder.md', '');
  p.put('standard/cases-share.md', '');
  assert.throws(() => problems(p.root), /no cases/);
});
test('write refuses a standard with no end mark and leaves it', (t) => {
  const p = pool(t);
  p.put('standard/cases-share.md', `${START}\nkeep me\n`);
  assert.throws(() => write(p.root), /markers/);
  assert.equal(fs.readFileSync(path.join(p.dir, 'standard/cases-share.md'),
    'utf8'),
    `${START}\nkeep me\n`);
});

const row = (n, a) => ({ file: `x-${n}-a.webp`, stills: [a, a],
  sha256: 'a'.repeat(64), stored: `s${n}` });
const plan = JSON.stringify({ sheets: [1, 2].map(() => ({ name: 'a',
  cols: 1, width: 100, stills: [{ video: 'v.mp4', t: 1 }] })) });

test('a listed site whose case is gone fails the check', (t) => {
  const p = temp(t);
  p.put('cases/x.md', 'x');
  p.put('pictures.json', JSON.stringify({ gone: { sheets: [row(1, 1)] } }));
  assert.match(check(p.root).join('\n'), /gone\.md: listed, but no case/);
});
test('sheets that are not what the plan says fail the check', (t) => {
  const p = temp(t);
  p.put('cases/x.md', 'x');
  p.put('sheets/x.json', plan);
  p.put('pictures.json', JSON.stringify({ x: { sheets: [row(1, 1),
    row(2, 7)] } }));
  assert.match(check(p.root).join('\n'), /sheets are not the plan's/);
});
test('an empty sheet list stops before a machine is rented', async (t) => {
  const p = temp(t);
  p.put('pictures.json', '{}');
  let rented = 0;
  const d = { store: async () => { rented++; }, stop: async () => {},
    fetchKept: async () => {} };
  await assert.rejects(fetchSheets(undefined, 'r', p.root, d),
    /no sheets are listed/);
  assert.equal(rented, 0);
});
test('no sheets listed is not a filled store', async (t) => {
  for (const all of ['{}', '{"x":{"sheets":[]}}']) {
    const p = temp(t);
    p.put('pictures.json', all);
    const env = { MF_SHEETS_DIR: path.join(p.root, 'store') };
    await assert.rejects(fill({ root: p.root, env }), /no sheets/);
    await assert.rejects(missingSheets({ root: p.root, env }), /no sheets/);
  }
});

test('a picked timed row with no readable seconds fails', (t) => {
  assert.match(found(t, { one: CASE('follows the wheel') }),
    /one: speed row "Loader" has no readable seconds/);
});

const part3 = (cell) => ['| No. | Second | Look at |', '|---|---|---|',
  `| 1-3 | ${cell} | x |`].join('\n');
const rows = (cell, ...times) => rowProblems(part3(cell), { sheets: [
  { stills: times.map((s) => ({ video: 'v.mp4', t: s })) }] }).join('\n');

test('one second for several pictures claims every one', () => {
  assert.equal(rows('desktop, 169', 169, 169.4, 169.9), '');
  assert.match(rows('desktop, 169', 169, 169.4, 190), /picture 3 is at 190/);
});
test('"N on" starts at N and nothing is earlier', () => {
  assert.equal(rows('desktop, 193.7 on', 193.7, 195, 199), '');
  assert.match(rows('desktop, 193.7 on', 200, 201, 202), /picture 1 is at/);
  assert.match(rows('desktop, 193.7 on', 193.7, 20, 199), /picture 2 is at/);
});
