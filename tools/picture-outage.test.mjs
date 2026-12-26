// A provider outage says nothing about a picture model: the model is not
// counted as tried, the one remake is kept, and nothing is composed
// without its picture. The same outage three times does count, so a
// step is never held for good. Stand-ins only.
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { pointsOf } from './media-review.mjs';
import { remake } from './lib/picture-remake.mjs';
import { isOutage } from './lib/picture-outage.mjs';

const STEP = 'website-visuals';
const REVIEW = 'VERDICT: changes-asked\nVersion: v1\n- the sky is flat\n';
const DOWN = [
  'image call failed: fal HTTP 429: too many calls; wait for Retry-After',
  'image call failed: fal: the submit went out and no answer came; '
    + 'whether it was accepted is not known',
  'image call failed: fal: HTTP 503: the model is paused; switch it',
  'image call failed: fal: accepted as r1, charge not known (HTTP 500)',
  'fetch failed'];

function order(rounds) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outage-'));
  const png = path.join(dir, 'p.png');
  fs.writeFileSync(png, 'p');
  const o = { client: 'c', signed: [], records: rounds.map((round) =>
    ({ artifact: STEP, kind: 'make', round, files: [png] })) };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(o));
  return { file, o };
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const flow = { main: async () => {
  throw new Error('nothing was made to file');
} };
const pass = (file, o, make) => remake({ file, step: STEP,
  order: o, made: o.records.at(-1), flow,
  deps: { make }, sign: async () => { throw new Error('signed'); } },
pointsOf(REVIEW));

for (const rounds of [[1]]) {
  test(`round ${rounds.length}: an outage is neither a try nor a `
    + 'composition', async () => {
    for (const why of DOWN) {
      for (const make of [async () => { throw new Error(why); },
        async () => ({ ok: false, code: 'failed', message: why })]) {
        const { file, o } = order(rounds);
        const r = await pass(file, o, make);
        assert.equal(r.code, 'not-connected', why);
        assert.match(r.message, /provider was out/);
        assert.deepEqual(read(file).remakeTried ?? [], []);
      }
    }
  });
}

test('a free outage never spends the one new picture', async () => {
  const { file, o } = order([1]);
  const make = async () => { throw new Error(DOWN[0]); };
  for (let n = 0; n < 5; n += 1) await pass(file, o, make);
  assert.deepEqual(read(file).remakeTried ?? [], []);
});

test('the third try that may have been charged spends it', async () => {
  const { file, o } = order([1]);
  const make = async () => { throw new Error(DOWN[3]); };
  await pass(file, o, make);
  await pass(file, o, make);
  assert.deepEqual(read(file).remakeTried ?? [], []);
  await pass(file, o, make);
  assert.deepEqual(read(file).remakeTried, [STEP]);
});

test('a refused picture or a bad request is not an outage', () => {
  for (const why of ['image call failed: fal HTTP 422: the request was '
    + 'invalid', 'image plan refused: no', 'no picture came back']) {
    assert.equal(isOutage(why), false, why);
  }
});

test('a paid picture not settled: no try counted, no other model asked',
  async () => {
    for (const rounds of [[1]]) {
      const { file, o } = order(rounds);
      let asked = 0;
      const r = await pass(file, o, async () => {
        asked += 1;
        throw new Error('hero-draft: a paid call got no answer and is '
          + 'filed for a person; no answer came');
      });
      assert.equal(r.code, 'not-connected');
      assert.match(r.message, /not settled/);
      assert.equal(asked, 1);
      assert.deepEqual(read(file).remakeTried ?? [], []);
      assert.equal(read(file).outages, undefined);
    }
  });
