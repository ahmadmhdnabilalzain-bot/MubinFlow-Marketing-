// The judge talk's seats and a ruling against the work: the ruler is told
// the maker works once more; with no rework the talk is held, not acted.
import { REFUSED } from './lib/ruled-order.mjs';
import { atHome } from './lib/talk-home.mjs';
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgeTalk, ruledStop, upSeats } from './lib/judge-talk.mjs';
import { talkProblems } from './lib/talks.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

async function judged(t, act) {
  const talks = atHome([], { on: {}, job: 'J1' });
  const tasks = [];
  const up = upSeats(async (_who, { task }) => {
    tasks.push(task);
    return task.startsWith('Rule on') ? ruled('Cut it.', false)
      : had('I have it.');
  }, act);
  let talk;
  for (let n = 0; n < 5 && talk?.stands !== false; n += 1) {
    talk = await judgeTalk(talks, { base: 'INT-h/x', channel: 'media-review',
      material: () => 'the take',
      opener: 'creative-director', answerer: 'web-developer',
      about: 'the piece', answer: 'v1', up, remake: async () => {},
      look: async () => ({ settled: false, words: 'crowded' }) });
  }
  return { talk, tasks, talks };
}

test('the ruler is told the maker works once more', async (t) => {
  const { tasks } = await judged(t);
  const rule = tasks.find((x) => x.startsWith('Rule on'));
  assert.match(rule, /your words go to the maker, who works once more/);
});

test('with no rework the ruled talk is held, never acted', async (t) => {
  const { talk, talks } = await judged(t);
  assert.ok(ruledStop(talk));
  assert.equal(talk.acted, undefined);
  assert.match(talkProblems(talks).join(), /ruled and not acted on/);
});

test('a rework passed as `act` is run on the ruling', async (t) => {
  const given = [];
  const { talk } = await judged(t, async (order) => {
    given.push(order);
    return { event: 'Made again.' };
  });
  // the ruling, then the work it refused
  assert.equal(given.length, 1);
  assert.ok(given[0].startsWith(`Cut it.\n\n${REFUSED}\nthe take`));
  assert.ok(talk.acted);
});
