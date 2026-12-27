// Faults the creative director still holds on a picked direction are
// carried into the build and must be mended; and a direction is judged
// against its own stated idea, the owner's page saying what it shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { clearCarried, heldFaults, keepHeld } from
  './lib/app-look/carried.mjs';
import { published, reviewAsk } from './lib/app-look/directions.mjs';
import { load, newOrder, save } from './lib/app-look/order.mjs';
import { upSeats } from './lib/talk-seats.mjs';
import { standinSeat } from './lib/talk-standin.mjs';
import { lifting, toTalk } from './lib/had-testkit.mjs';

const talking = () => ({ id: 'APP-1/held/x', talks: [], save: () => {},
  up: upSeats(async (agent, task) => {
    const lift = lifting(task, { 'It is still clipped': 'crop' });
    if (lift) return lift;
    if (/"settled":true\|false/.test(task)) {
      return '{"settled":true,"words":"Mended: I accept it."}';
    }
    return /"stands"|"confirmed"/.test(task) ? toTalk(task, 'Understood.')
      : standinSeat('It is still clipped.')(agent, task);
  }) });

/** An order whose directions step left `id` faulted, `id` picked. */
function picked(id = 'b') {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'alc-')),
    'order.json');
  newOrder(file);
  const order = load(file);
  order.records.push({ artifact: 'app-directions', points: [{ id,
    kind: 'advisory', status: 'open' }] },
  { artifact: 'app-pick', role: 'owner', pick: id });
  save(file, order);
  return file;
}

const answer = (file, round, faults) => {
  const dir = path.join(path.dirname(file), 'private', 'answers');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `app-directions-review-${round}-x.txt`),
    JSON.stringify({ faults }));
};

test('the picked direction\'s held faults are found', () => {
  const file = picked();
  keepHeld(file, { a: ['other'], b: ['the ring is clipped'] });
  assert.deepEqual(heldFaults(file), ['the ring is clipped']);
});

test('an order made before they were kept: the last review says', () => {
  const file = picked();
  answer(file, 1, { b: ['old'] });
  answer(file, 3, { b: ['still there'] });
  assert.deepEqual(heldFaults(file), ['still there']);
});

test('planted: recorded as open and the words gone: refused', () => {
  assert.throws(() => heldFaults(picked()), /words are not here/);
});

test('planted: the order does not pass while a held fault stands',
  async () => {
    const made = [];
    await assert.rejects(clearCarried(['clipped'], { ...talking(),
      look: async () => ['clipped'], remake: async (l) => made.push(l) }),
    /still stands/);
    // three rounds, then the manager rules (no more two-round counter)
    assert.equal(made.length, 3);
  });

test('a mended fault closes by the director', async () => {
  let n = 0;
  const points = await clearCarried(['clipped'], { ...talking(),
    look: async () => ((n += 1) === 1 ? ['clipped'] : []),
    remake: async () => {} });
  assert.deepEqual(points.map((p) => [p.status, p.closedBy]),
    [['closed', 'creative-director']]);
});

const briefs = [{ id: 'a', name: 'A', idea: 'glass and rings' },
  { id: 'b', name: 'B', idea: 'folded paper' }];

test('each direction is judged against its own stated idea', () => {
  const ask = reviewAsk(briefs);
  assert.match(ask, /"a": glass and rings/);
  assert.match(ask, /"b": folded paper/);
  assert.match(ask, /its own stated idea/);
});

test('a repaired direction states what its picture shows', () => {
  const out = published(briefs, ['b'], { a: 'x', b: 'paper on glass' });
  assert.equal(out[0].idea, 'glass and rings');
  assert.equal(out[1].idea, 'paper on glass');
  assert.throws(() => published(briefs, ['b'], {}), /says nothing of b/);
});
