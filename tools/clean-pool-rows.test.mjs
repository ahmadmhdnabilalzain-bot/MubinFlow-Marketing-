import assert from 'node:assert/strict';
import test from 'node:test';
import { rowProblems } from './lib/clean-pool-rows.mjs';

const still = (t) => ({ video: 'v.mp4', t });
const spec = (...times) => ({ sheets: [{ stills: times.map(still) }] });
const table = (...rows) => ['| No. | Recording, second | Look at |',
  '|---|---|---|', ...rows.map(([n, s]) => `| ${n} | ${s} | x |`)]
  .join('\n');
const run = (rows, ...times) => rowProblems(table(...rows), spec(...times));

test('pairs, lists and ranges that match the plan pass', () => {
  assert.deepEqual(run([['1', 'walk, 1.5'], ['2-3', 'walk, 24 and 40'],
    ['4-6', 'desktop, 6 to 9.8'], ['7, 8', '8.3, 9.5']],
  2, 24, 40, 6.5, 7, 9, 8, 9.9), []);
  assert.deepEqual(run([['1-2', 'phone, 3-91']], 3, 91), []);
});
test('digits in a recording name are not seconds', () => {
  assert.deepEqual(run([['1', '2030, 50'], ['2', 'R2 page, 97'],
    ['3-4', 'film 1, 0.2 and 4']], 50, 97, 0.2, 4), []);
});
test('a second more than 1 s off names the row', () => {
  const [one, ...more] = run([['1-2', 'walk, 5 and 20']], 5, 21.5);
  assert.equal(more.length, 0);
  assert.match(one, /picture 2 is at 21\.5 s.*\| 1-2 \| walk, 5 and 20 \|/);
  assert.deepEqual(run([['1', 'walk, 5']], 6), []);
});
test('a range compares its first and last picture', () => {
  assert.deepEqual(run([['1-3', '1.8 to 5.4']], 1.8, 3, 5.4), []);
  assert.match(run([['1-3', '1.8 to 5.4']], 1.8, 3, 8).join(), /picture 3/);
});
test('a number off the sheet or missing from the table fails', () => {
  assert.match(run([['1-3', '1 to 3']], 1, 2).join(),
    /picture 3 is not on the sheets/);
  assert.match(run([['1', '1']], 1, 2).join(),
    /picture 2 is in no row of part 3/);
});
test('a row of picture files has no second to compare', () => {
  const png = { video: 'p.png', t: 0 };
  const plan = { sheets: [{ stills: [png, png, still(1.5)] }] };
  assert.deepEqual(rowProblems(table(['1', 'still'],
    ['2-3', 'still; film A 1.5']), plan), []);
});
test('a picture stands in one row only', () => {
  assert.match(run([['1-2', '1 to 2'], ['2', '2']], 1, 2).join(),
    /picture 2 is in two rows.*\| 2 \| 2 \|/);
});
test('a picture with no time in the plan needs no second', () => {
  assert.deepEqual(run([['1', 'still'], ['2-3', 'still; film A 1.5']],
    undefined, undefined, 1.5), []);
  assert.match(run([['1-2', 'still; film A 9']], undefined, 1.5).join(),
    /picture 2 is at 1\.5 s/);
});
test('a row with no readable number or second is refused', () => {
  assert.match(run([['one', '1']], 1).join(), /no picture number/);
  assert.match(run([['1', 'walk']], 1).join(), /no second/);
});
test('a range also spans the lowest and highest second of its pictures',
  () => {
    const [one, ...more] = run([['1-4', '3 to 18']], 3, 30, 22, 18);
    assert.equal(more.length, 0);
    assert.match(one, /run from 3 to 30 s.*not 3 to 18.*\| 1-4 \|/);
    assert.match(run([['1-3', '5 to 9']], 5, 2, 9).join(),
      /run from 2 to 9 s/);
    assert.deepEqual(run([['1-3', '5 to 9']], 5, 9.8, 9), []);
    assert.deepEqual(run([['1-3', 'still; 5 to 9']], undefined, 5, 9), []);
  });
