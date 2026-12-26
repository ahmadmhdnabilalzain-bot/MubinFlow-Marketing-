// Runs the real seat door (claudeAsk) for the open-talk channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import { openTalkWorld } from '../lib/open-talk-testkit.mjs';
import { folderTalkProblems } from '../lib/talk-gate.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, PASSED, reading, SAME, seesNew, step }
  from './plant.mjs';

const ASK = JSON.stringify({ ask: { to: 'web-developer',
  question: 'How long may the hero line be on a phone?' } });

/** The copywriter asks once; `settled` says how it takes the answer. */
const seats = (settled) => (c) => {
  if (c.agent === 'web-developer') {
    const mark = makes(c.task);
    if (mark) {
      return JSON.stringify({ confirmed: true,
        words: `Forty at most.${mark}` });
    }
    return c.task.includes('"confirmed"') ? had('I have it.')
      : 'Forty characters.';
  }
  if (c.task.includes('rule on it')) {
    return ruled('Keep it to forty characters.');
  }
  if (c.agent !== 'copywriter') return 'Keep it to forty characters.';
  if (seesNew(c.task) && c.task.includes('"settled"')) {
    return PASSED;
  }
  if (c.task.includes('was ruled on')) return had('I have it: forty at most.');
  if (!c.task.includes('## Your talks')) return ASK;
  if (c.task.includes('has answered') && !c.task.includes('(confirmed)')) {
    return settled || seesNew(c.task)
      ? 'SETTLED: I keep it under forty.\nBuilt for Ajman.' : ASK;
  }
  return 'Built for Ajman.';
};

export default async function probe() {
  const good = openTalkWorld();
  const lost = (c) => {
    if (c.task.includes('has answered')) throw new Error('lost run');
    return seats(true)(c);
  };
  await assert.rejects(good.run(counted(lost)), /lost run/);
  const block = folderTalkProblems(good.dir);
  await good.run(counted(seats(true)));
  const never = openTalkWorld();
  // the line built after the ruling was never built before: that call is
  // the step going on, not a make done over
  const real = counted(seats(false));
  const first = reading(real);
  const built = (c) => c.agent === 'copywriter'
    && c.task.includes('## Your talks') && c.task.includes('(confirmed)');
  await step(() => never.run((c) => (built(c) ? first : real)(c)),
    undefined, SAME);
  return { block, confirmed: good.talks()[0], third: never.talks()[0] };
}
