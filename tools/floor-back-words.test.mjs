// Words close nothing: a maker that comes back "I take it" with nothing
// handed in keeps the one row, with an order file and without one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { ROADS } from './lib/held-roads-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';

test('no order: taken and nothing handed in keeps its one row', async () => {
  const road = await ROADS.floor();
  await road.hold();
  await road.back();
  assert.equal(road.rows().length, 1);
});

test('with an order: the same, and a sweep adds no second', async () => {
  const road = await ROADS.floor();
  const dir = path.join(process.env.MF_JOBS_ROOT, 'internal', 'J1');
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"J1"}');
  await road.hold();
  await road.back();
  assert.equal(openRows(order, 'J1').length, 1);
  sweepHeld(order, 'J1');
  assert.equal(openRows(order, 'J1').length, 1);
});
