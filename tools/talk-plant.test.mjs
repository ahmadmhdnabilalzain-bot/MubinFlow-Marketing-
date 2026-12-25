// The planted stand-in's own rule: under `same` a seat repeats its own
// work from before the ruling, never the ruling and never another's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MARK, plant, seen } from './talk-probes/plant.mjs';

test('the maker repeats its own last work, not the ruling', () => {
  process.env.TALK_PLANT = 'same';
  let n = 0;
  const seat = plant((role) => (role === 'manager'
    ? '{"stands":true,"words":"Fine."}' : `${role} work ${(n += 1)}`));
  assert.equal(seat('maker', 'write'), 'maker work 1');
  assert.equal(seat('reader', 'read'), 'reader work 2');
  assert.ok(seat('manager', 'rule').includes(MARK));
  assert.equal(seat('maker', `act on ${MARK}`), 'maker work 1');
  assert.equal(seen.reached, 1);
  delete process.env.TALK_PLANT;
});

test('a seat that speaks by its session message is heard too', async () => {
  process.env.TALK_PLANT = 'mark';
  const run = plant(async (r) => {
    r.emit({ kind: 'message', text: '{"stands":true,"words":"Fine."}' });
  });
  const got = [];
  await run({ role: 'manager', emit: (e) => got.push(e.text) });
  assert.ok(got[0].includes(MARK), got[0]);
  delete process.env.TALK_PLANT;
});

test('a confirmation by session message is not the maker reached', async () => {
  process.env.TALK_PLANT = 'mark';
  const run = plant(async (r) => {
    r.emit({ kind: 'message', text: r.role === 'manager'
      ? '{"stands":true,"words":"Fine."}'
      : '{"confirmed":true,"words":"I have it."}' });
  });
  const emit = () => {};
  await run({ role: 'manager', emit });
  const before = seen.reached;
  // the code asks for a side's confirmation from confirmHad alone
  const confirmHad = async () => {
    await run({ role: 'maker', system: `ruling: ${MARK}`, emit });
  };
  await confirmHad();
  assert.equal(seen.reached, before);
  delete process.env.TALK_PLANT;
});

test("a maker's work that says confirmed is the maker reached", async () => {
  process.env.TALK_PLANT = 'mark';
  const seat = plant((role) => (role === 'manager'
    ? '{"stands":true,"words":"Fine."}'
    : '{"confirmed":true,"words":"Done: the thing is moved."}'));
  seat('manager', 'rule');
  const before = seen.reached;
  seat('maker', `The manager ruled on your piece: ${MARK}`);
  assert.equal(seen.reached, before + 1);
  delete process.env.TALK_PLANT;
});
