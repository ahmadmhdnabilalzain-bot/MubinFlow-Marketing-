// The one engraved plate picture for an order: three tries and 1.50 USD
// at most, each counted, none made past either limit.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { platePicture } from './plate-picture.mjs';

const order = { orderId: 'o1', spend: { pictures: { model: 'nano_banana_3',
  order: 'o1' } } };
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const run = (out, costUsd = 0.1) => platePicture({ order, out,
  ref: png }, { ask: async () => 'a plate', image: async () => ({ png,
  costUsd }) });
const fresh = () => fs.mkdtempSync(path.join(os.tmpdir(), 'plate-'));

test('each try is filed with its cost, and a fourth is refused',
  async () => {
    const out = fresh();
    for (let n = 1; n <= 3; n++) assert.equal((await run(out)).try, n);
    await assert.rejects(run(out), /three tries/);
    const made = JSON.parse(fs.readFileSync(path.join(out, 'made.json')));
    assert.deepEqual(made.tries.map((t) => t.costUsd), [0.1, 0.1, 0.1]);
    assert.ok(fs.existsSync(path.join(out, 'plate-3.png')));
  });

test('no try starts that could pass the budget', async () => {
  const out = fresh();
  await run(out, 1.45);
  await assert.rejects(run(out), /1\.5/);
});

test('an order with no picture go makes nothing', async () => {
  await assert.rejects(platePicture({ order: { orderId: 'o1' },
    out: fresh(), ref: png }, {}), /picture go/);
});
