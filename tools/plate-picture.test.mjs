// The one engraved plate picture for an order: three tries and 1.50 USD
// at most, each counted, none made past either limit.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conceptRef, platePicture } from './plate-picture.mjs';

const order = { orderId: 'o1', spend: { pictures: { model: 'nano_banana_3',
  order: 'o1' } } };
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const stand = (costUsd, verdict = 'PASS: it matches', seen = []) => ({
  ask: async () => 'a plate',
  image: async (a) => { seen.push(a.refs[0].bytes); return { png,
    costUsd }; },
  judge: async (a) => { seen.push(a.files); return verdict; } });
const run = (out, costUsd = 0.1) => platePicture({ order, out,
  ref: png }, stand(costUsd));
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

test('the creative director judges each plate beside the concept',
  async () => {
    const out = fresh();
    const seen = [];
    const got = await platePicture({ order, out, ref: png,
      refFile: 'card.png' }, stand(0.1, 'FAIL: lines too thick', seen));
    assert.equal(got.passed, false);
    assert.equal(seen[0], png);
    assert.deepEqual(seen[1], ['card.png', path.join(out, 'plate-1.png')]);
    const made = JSON.parse(fs.readFileSync(path.join(out, 'made.json')));
    assert.equal(made.tries[0].verdict, 'FAIL: lines too thick');
  });

test('the reference is the picked concept card-b-1 itself', () => {
  const dir = fresh();
  const orderFile = path.join(dir, 'order.json');
  assert.throws(() => conceptRef(orderFile), /card-b-1/);
  const file = path.join(dir, 'docs/card-preview/card-b-1/preview.png');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
  assert.equal(conceptRef(orderFile), file);
});
