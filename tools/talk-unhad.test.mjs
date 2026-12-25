// A ruling lets the work stand and one side never says it has it: the step
// must hold, on every row, whichever side withholds. The same command run
// once more must hold again with nothing made. Each probe says what its
// step did (`step` in talk-probes/plant.mjs); one that cannot fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planted, rows } from './lib/talk-rows.mjs';
import { unhadFault } from './lib/talk-unhad-verdict.mjs';

// A code check holds these whatever is ruled, so the missing confirmation
// cannot be what lets them through: they must hold with both confirming too.
const NEVER_GOES_ON = {
  'card-preview': 'the card must carry the signed copy, exactly',
  'wish-check': 'a client\'s standing wish is never overruled',
  'ruled-carried': 'a fault held on the picked direction is mended or no pass',
  'ruled-preview': 'a concept whose picture was ruled out never passes',
  'film-bar': 'a ruled film is held, whatever the next compare says',
};

// Nothing is kept between runs, so there is no same command to run again: a
// second question is a new reply.
const NO_SECOND_RUN = {
  'chat-reply': 'a chat keeps no talk between questions',
};

const queue = rows();
const faults = [];
const all = Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const id = queue.shift();
    const both = await planted(id, 'unhad0');
    for (const mode of ['unhad1', 'unhad2']) {
      const why = unhadFault(both, await planted(id, mode),
        { never: id in NEVER_GOES_ON, once: id in NO_SECOND_RUN });
      if (why) faults.push(`${id} ${mode}: ${why}`);
    }
  }
}));

test('every row listed as an exception is a row', () => {
  const all = rows();
  assert.deepEqual(Object.keys({ ...NEVER_GOES_ON, ...NO_SECOND_RUN })
    .filter((id) => !all.includes(id)), []);
});

test('no step goes on where a side never confirms the ruling', async () => {
  await all;
  assert.deepEqual(faults.sort(), []);
});
