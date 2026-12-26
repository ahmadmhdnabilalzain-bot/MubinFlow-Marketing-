// A filed record keeps rows only for lines that still exist: a dead row
// is red (mend: node tools/arabic-retire.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { liveIds, records } from './arabic-retire.mjs';

const dead = (rows, live) => rows.map((l) => [l.id].flat().join(''))
  .filter((id) => !live.has(id));

test('no filed record has a row of a line that is gone', () => {
  const left = records().flatMap(({ file, group }) => {
    const raw = JSON.parse(fs.readFileSync(new URL(
      `../org/client-arabic/${file}`, import.meta.url), 'utf8'));
    return dead((raw.body ?? raw).lines, liveIds(group))
      .map((id) => `${file}: ${id}`);
  });
  assert.deepEqual(left, []);
});

test('planted: a row of no living line is found', () => {
  assert.deepEqual(dead([{ id: ['client.order.', 'gone'] }],
    liveIds('order')), ['client.order.gone']);
});
