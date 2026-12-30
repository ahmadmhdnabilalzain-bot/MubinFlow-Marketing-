// LEDGER 5dr: nothing of the old is left beside the new. Every order from
// 5db on has a row, every row finds nothing, and every row catches the
// old line planted for it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compile, DATA, due, flatten, kept, ordersFrom, ROOT, rowFaults,
  rowHits, str, treeHits, unrowed } from './lib/old-ways.mjs';
import { fileHits } from './lib/five-services.mjs';

const { rows } = DATA;
const own = rows.filter((r) => r.words || r.paths);

test('every order of the ledger from 5db on has a row', () => {
  const ledger = fs.readFileSync(path.join(ROOT, 'LEDGER.md'), 'utf8');
  assert.deepEqual(unrowed(ordersFrom(ledger, DATA.first), rows), []);
});

test('planted: an order with no row is seen', () => {
  const orders = ordersFrom('- **5da** x\n- **5db** y\n- **5zz** z', '5db');
  assert.deepEqual(unrowed(orders, rows), ['5zz']);
});

test('every row has a search that is there to be run', () => {
  assert.deepEqual(rows.flatMap((r) => rowFaults(r)), []);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
});

test('planted: a row with no search and no reason is seen', () => {
  const row = { id: 'x', order: '5zz', old: 'o' };
  assert.deepEqual(rowFaults(row), ['x: no search']);
  assert.deepEqual(rowFaults({ ...row, nothing: 'an order of work' }), []);
  assert.deepEqual(rowFaults({ ...row, nothing: 'n', held: ['a'],
    waits: { file: 'x', done: 'y' } }), ['x: nothing, yet searched']);
});

test('planted: an open order is red with no date or a passed one', () => {
  const row = { id: 'x', order: '5zz', old: 'o' };
  const at = (open, day) => rowFaults({ ...row, open }, ROOT, day);
  const open = { due: '2027-01-01', words: 'what still stands' };
  assert.deepEqual(at(open, '2027-01-01'), []);
  assert.deepEqual(at(open, '2027-01-02'),
    ['x: open until 2027-01-01, which has passed']);
  assert.deepEqual(at({ words: 'w' }, '2026-12-30'),
    ['x: open with no date']);
  assert.deepEqual(at({ due: '2027-01-01' }, '2026-12-30'),
    ['x: open with no words']);
});

test('every row that searches here catches its planted line', () => {
  assert.ok(own.length > 0);
  for (const row of own.map(compile)) {
    const file = str(row.plant.file), text = str(row.plant.text);
    assert.ok(!kept(file), `${row.id}: planted where nothing is read`);
    assert.notDeepEqual(rowHits(row, file, text), [], row.id);
  }
});

test('a row that waits for a task fails only once it is done', () => {
  const row = rows.find((r) => r.waits);
  const file = str(row.waits.file);
  const at = (text) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'old-ways-'));
    fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
    return [due(row, root), rowFaults(row, root).length];
  };
  assert.deepEqual(at('- **7.1** Every task\n  `----` no'), [false, 0]);
  assert.deepEqual(at('- **7.1** Every task\n  `yyy-` yes'),
    [true, row.held.length]);
});

test('planted: the five services search catches a sixth', () => {
  assert.equal(fileHits('a.md', 'we do email marketing').length, 1);
});

test('a phrase is found over a wrapped line and an added string', () => {
  assert.match(flatten('  // ask them\n  // later').flat, /ask them later/);
  assert.match(flatten("x('ask them '\n  + 'later')").flat, /them later/);
  assert.equal(flatten('a\nb').lineAt(2), 2);
});

const found = treeHits(rows);
for (const row of own) {
  test(`${row.id}: nothing of "${str(row.old)}"`, () => {
    assert.deepEqual(found[row.id].map((h) => `${h.file}:${h.at} ${h.hit}`),
      []);
  });
}
