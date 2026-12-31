// A legal must the business read lacks holds the order for the team
// (5dq); every other gap is a note that holds nothing.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { tellReadGaps } from './lib/read-gaps.mjs';
import { orderRows, openRows } from './lib/held-rows.mjs';

const READ = `8. Open fields:
- Not known: the trade licence number.
- Not known: the opening hours.
`;

test('a missing licence holds the order, opening hours hold nothing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gaps-'));
  process.env.MF_JOBS_ROOT = dir;
  const file = path.join(dir, 'order.json');
  const order = { jobNumber: 'MF-1' };
  fs.writeFileSync(file, JSON.stringify(order));
  tellReadGaps(order, READ, 'marketing-strategist', file);
  const held = orderRows(file, 'MF-1');
  assert.deepEqual(held.map((r) => r.matter),
    ['read-gap:trade-licence-number']);
  assert.match(held[0].why, /legal must/i);
  assert.deepEqual(openRows(file, 'MF-1').filter((r) => r.team)
    .map((r) => r.matter), ['read-gap:opening-hours']);
});
