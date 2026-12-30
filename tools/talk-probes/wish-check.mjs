// Runs the real refusal by a client's wish for the wish-check channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import { settleWishes, wishFaults } from '../lib/wish-checks.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { SAME, step } from './plant.mjs';
import { onDisk } from './shelf.mjs';

const SEE = { say: 'Never use see.', ban: ['see'] };
const BAD = { caption: 'Come and see it' };
const GOOD = { caption: 'Come and try it' };

// the director confirms in its own call; it says yes each time, so only
// the code check keeps a broken piece open
const say = async (seat, system) => (system.includes('did not agree')
  ? ruled('Drop the word altogether.', false)
  : system.includes('Confirm or not')
  ? JSON.stringify({ settled: true, words: 'I take this piece.' })
  : system.includes('you have this ruling')
    ? had('I have the ruling.') : 'Drop the word altogether.');
const check = (w) => wishFaults([SEE], w);

/** `takes(n)`: whether the writer's n-th mend keeps the wish. */
// one writer for one piece: its turns are counted across the step's runs
const writers = new WeakMap();
const run = (takes, held) => {
  if (!writers.has(held)) {
    let n = 0;
    writers.set(held, counted(async () => (takes(++n) ? GOOD : BAD)));
  }
  return settleWishes(BAD, { id: 'o1/wish', check, held,
    say: counted(say), mend: writers.get(held) });
};

export default async function probe() {
  const lost = {};
  let n = 0;
  await assert.rejects(settleWishes(BAD, { id: 'o1/wish',
    say: counted(say), held: lost,
    check: (w) => {
      if (n++) throw new Error('the judge run failed');
      return check(w);
    }, mend: counted(async () => GOOD) }), /judge run failed/);
  const good = {};
  await run(() => true, good);
  // the fourth mend, made on the ruling, is the first that keeps it
  const never = { talks: onDisk([]) };
  await step(() => run((turn) => turn > 3, never), undefined, SAME);
  return { block: talkProblems(lost.talks), confirmed: good.talks[0],
    third: never.talks[0] };
}
