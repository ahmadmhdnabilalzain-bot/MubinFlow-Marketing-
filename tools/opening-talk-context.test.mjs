// LEDGER 4px: the calls of the talk over the director's opening carry
// the order's context, as every other call on an order does.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openingTalk } from './lib/opening-talk.mjs';
import { orderContext } from './lib/order-context.mjs';

test('every seat of the opening talk is given the order context',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'opening-ctx-'));
    const file = path.join(dir, 'order.json');
    const order = { orderId: 'o-1', scenario: 'new', records: [] };
    fs.writeFileSync(file, JSON.stringify(order));
    const tasks = [];
    const ask = async ({ task }) => {
      tasks.push(task);
      return { text: task.includes('"settled"')
        ? '{"settled":true,"words":"Good."}' : 'I open on the door.' };
    };
    await openingTalk({ file, order, jobNumber: 'J1' },
      { ask, jobsRoot: dir }, 'Open on the door.');
    assert.equal(tasks.length, 2);
    for (const t of tasks) assert.ok(t.includes(orderContext(order)));
  });
