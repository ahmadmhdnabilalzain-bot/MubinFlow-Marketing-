// The app's own look is a website order: every seat call of it must carry
// its order file and an order whose sector opens the bar, or the door
// refuses the call.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { newOrder } from './lib/app-look/order.mjs';
import { askSeat, contextOf, DIRECTOR } from './lib/app-look/seat.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { orderFileInHand } from './lib/sector-bar-door.mjs';

test('a seat call carries the order file and its sector', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-bar-'));
  const file = path.join(dir, 'order.json');
  const order = newOrder(file);
  assert.equal(barFor(order).ok, true, barFor(order).why);
  const carried = [];
  const ctx = contextOf(file, order, { ask: async () => {
    carried.push(orderFileInHand());
    return { text: 'Seen.', costUsd: 0 };
  } });
  await askSeat(ctx, { step: 'app-judging-states-1', role: DIRECTOR,
    system: '', task: 'Look.', judging: true });
  assert.deepEqual(carried, [file]);
});
