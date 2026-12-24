// The one engraved plate picture for an order: three tries and 1.50 USD
// at most, judging included, checked before each paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conceptRef, platePicture } from './plate-picture.mjs';

const order = { orderId: 'o1', spend: { pictures: { model: 'nano_banana_3',
  order: 'o1' } } };
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const fresh = () => fs.mkdtempSync(path.join(os.tmpdir(), 'plate-'));
const made = (out) => JSON.parse(fs.readFileSync(path.join(out,
  'made.json')));

/** Stand-ins that note every call and what it was handed. */
function stand({ verdicts = ['FAIL: flat'], image = 0.1, text = 0.05,
  estimate = 0.05 } = {}) {
  const log = [];
  let judged = 0;
  return { log,
    estimate: () => estimate,
    ask: async (a) => { log.push(['ask', a]);
      return { text: 'a plate', costUsd: text }; },
    image: async (a) => { log.push(['image', a]);
      return { png, costUsd: image }; },
    judge: async (a) => { log.push(['judge', a]);
      return { text: verdicts[judged++] ?? verdicts.at(-1),
        costUsd: text }; } };
}
const run = (out, d) => platePicture({ order, out, ref: png,
  refFile: 'card.png' }, d);
const kinds = (d) => d.log.map(([k]) => k);

test('writer, maker and judge are each handed the picked concept',
  async () => {
    const out = fresh();
    const d = stand({ verdicts: ['PASS: cut in metal'] });
    await run(out, d);
    const [ask, image, judge] = d.log.map(([, a]) => a);
    assert.deepEqual(ask.files, ['card.png']);
    assert.equal(image.refs[0].bytes, png);
    assert.deepEqual(judge.files,
      ['card.png', path.join(out, 'plate-1.png')]);
  });

test('it stops at the first yes and files what was spent', async () => {
  const out = fresh();
  const d = stand({ verdicts: ['FAIL: flat', 'PASS: cut'] });
  const got = await run(out, d);
  assert.deepEqual([got.passed, got.try], [true, 2]);
  assert.equal(made(out).tries.length, 2);
  assert.equal(made(out).calls.length, 6);
  assert.ok(Math.abs(got.spentUsd - 0.4) < 1e-9);
  assert.match(d.log[3][1].task, /FAIL: flat/);
});

test('three tries and no more, across runs', async () => {
  const out = fresh();
  const got = await run(out, stand({ text: 0.01 }));
  assert.deepEqual([got.passed, got.try], [false, 3]);
  assert.ok(fs.existsSync(path.join(out, 'plate-3.png')));
  await assert.rejects(run(out, stand()), /three tries/);
});

test('no call starts that could pass 1.50, judging included',
  async () => {
    const out = fresh();
    const d = stand({ image: 1.41, estimate: 0.06 });
    await assert.rejects(run(out, d), /1\.5/);
    assert.deepEqual(kinds(d), ['ask', 'image']); // no judge
    assert.equal(made(out).calls.length, 2);
  });

test('a call that reports no cost is counted at its estimate',
  async () => {
    const out = fresh();
    const d = stand({ verdicts: ['PASS: ok'], text: null,
      estimate: 0.2 });
    const got = await run(out, d);
    assert.ok(Math.abs(got.spentUsd - 0.5) < 1e-9);
  });

test('the task asks for cut metal like the concept, not hairlines',
  async () => {
    const d = stand({ verdicts: ['PASS: ok'] });
    await run(fresh(), d);
    const { task } = d.log[0][1];
    assert.match(task, /bolder/);
    assert.doesNotMatch(task, /hundreds/);
  });

test('an order with no picture go makes nothing', async () => {
  await assert.rejects(platePicture({ order: { orderId: 'o1' },
    out: fresh(), ref: png }, {}), /picture go/);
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
