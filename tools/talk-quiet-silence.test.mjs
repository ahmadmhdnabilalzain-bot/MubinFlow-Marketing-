// A seat that says nothing is silent on every road, also the ones that
// ask through `quiet`: the clock's count goes by how the call ended, and a
// failed call never takes a matter to the one above.
import test from 'node:test';
import assert from 'node:assert/strict';
import { quiet } from './lib/talk-quiet.mjs';
import { askUntil } from './lib/talk-ask.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { Unpointed } from './lib/talk-door.mjs';

const talk = () => ({ id: 'o1:p', asker: 'quality-reviewer',
  to: 'copywriter', turns: [] });

/** How the engine's record says one call through `quiet` ended. */
async function ended(fault) {
  const t = talk();
  await askUntil(t, t.asker, () => quiet(async () => { throw fault; }),
    () => undefined, async () => {});
  return t.calls.at(-1).end;
}

test('a seat with no answer ended silent', async () => {
  assert.equal(await ended(noAnswer('claude gave an empty answer')),
    'silent');
  assert.equal(await ended(new Error('read', { cause: noAnswer('x') })),
    'silent');
});

test('a reply turned back for its points ended silent', async () => {
  assert.equal(await ended(new Unpointed('the seat', ['no points'], '')),
    'silent');
});

test('a call that broke ended failed', async () => {
  assert.equal(await ended(new Error('the service failed')), 'failed');
});
