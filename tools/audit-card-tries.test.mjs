// A card picture that was never judged (the call was not sent or did
// not finish, or its inputs were missing) spends none of the card's
// tries: once the cause is gone, the same step makes it. Stand-ins only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

const step = (file, name, deps) => runCardStep(name, { file, deps,
  jobNumber: 'job-1' });

async function toPictures() {
  const file = cardOrder();
  const { deps, calls } = standInDeps(file);
  await step(file, 'concept-cards', deps);
  return { file, deps, calls };
}

test('a call that was not sent does not use up a card', async () => {
  const { file, deps, calls } = await toPictures();
  const real = deps.image;
  let down = true;
  deps.image = async (q) => {
    if (down) throw new Error('usage refused: the cap is reached');
    return real(q);
  };
  const held = await step(file, 'card-preview', deps);
  assert.equal(held.ok, false);
  assert.match(held.message, /usage refused/);
  down = false;
  const r = await step(file, 'card-preview', deps);
  assert.equal(r.ok, true, r.message);
  assert.equal(calls.filter((c) => c === 'image').length, 5);
});

test('a picture paid for before a lost reading is not bought twice',
  async () => {
    const { file, deps, calls } = await toPictures();
    const real = deps.ask;
    let down = true;
    deps.ask = async (q) => {
      if (down && q.card) throw new Error('the reader is down');
      return real(q);
    };
    assert.equal((await step(file, 'card-preview', deps)).ok, false);
    down = false;
    const r = await step(file, 'card-preview', deps);
    assert.equal(r.ok, true, r.message);
    assert.equal(calls.filter((c) => c === 'image').length, 5);
  });

test('a missing wordmark holds the step only until it is there',
  async () => {
    const { file, deps } = await toPictures();
    const mark = path.join(path.dirname(file), 'acme.svg');
    const bytes = fs.readFileSync(mark);
    fs.rmSync(mark);
    const held = await step(file, 'card-preview', deps);
    assert.match(held.message, /wordmark/);
    fs.writeFileSync(mark, bytes);
    const r = await step(file, 'card-preview', deps);
    assert.equal(r.ok, true, r.message);
  });

test('a picture call that may have been sent is still counted',
  async () => {
    const { file, deps } = await toPictures();
    let n = 0;
    deps.image = async () => {
      n += 1;
      throw new Error('the connection dropped after the call was sent');
    };
    assert.equal((await step(file, 'card-preview', deps)).ok, false);
    await step(file, 'card-preview', deps);
    assert.equal(n, 5 * 2, 'two paid tries a card in all (4k), then held');
  });
