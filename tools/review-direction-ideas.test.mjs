// The campaign the client chose is binding: the writer's own ideas are
// made inside it. A client who never chose has the recommended one in
// the same place, so nothing waits (LEDGER 4zd, 4zh). Model stand-ins.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { briefForAll } from './lib/social-comment-ports.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';

const l = (say) => ({ say, from: 'the client' });
const positioning = { buyer: l('The owner of a UAE florist'),
  today: [l('Orders sit in a phone and a paper book')],
  cost: [l('A wedding date is missed')],
  difference: [l('One book for orders, stock and the driver')] };
const CHOSEN = 'Never miss a wedding morning.';

const taskFor = async (order) => {
  const records = { get: async (c) => (c === 'social-order' ? order
    : undefined), list: async () => [] };
  const brief = await briefForAll(records, async () => ({
    business: 'Test Flowers', positioning }))('c', 'o');
  let task;
  const ideas = ideaChooser(async (r) => {
    task = r.task;
    throw new Error('seen');
  });
  await assert.rejects(ideas({ brief, door: (_s, _r, fn) => fn() }), /seen/);
  return task;
};

test('every idea is made inside the chosen campaign', async () => {
  const task = await taskFor({ direction: { chosen: CHOSEN } });
  assert.match(task, new RegExp(`binding: "${CHOSEN}"`));
  assert.match(task, /every idea is made inside it/i);
});

test('with no campaign chosen nothing is bound', async () => {
  assert.doesNotMatch(await taskFor({}), /binding/);
});
