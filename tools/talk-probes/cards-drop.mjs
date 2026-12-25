// Runs the real card run (cards-drop) on recorded stand-ins: every card a
// dropper loses is answered by its writer and the dropper confirms.
import 'tsx';
import { counted } from './calls.mjs';
import { standInAsk } from '../lib/cards-standin.mjs';
import { runCards } from '../lib/cards-run.mjs';
import { MODELS, ownOrder } from '../lib/cards-test-kit.mjs';
import { doneProblems } from '../lib/step-loop.mjs';

export async function run({ silent = false } = {}) {
  const order = ownOrder();
  const stand = standInAsk(order);
  const asked = [];
  const ask = async (q) => {
    if (q.channel !== 'cards-drop') return stand(q);
    asked.push(q);
    return { text: silent ? '' : 'My answer in my own words.',
      costUsd: 0, model: q.model };
  };
  const rec = await runCards(order, { ask: counted(ask), models: MODELS,
    job: 'INT-talk-drop' });
  return { rec, asked };
}

export default async function probe() {
  const { rec } = await run();
  const talks = rec.talks.filter((t) => t.channel === 'cards-drop');
  const block = doneProblems({ done: true, talks: talks.map((t) =>
    ({ ...t, state: 'answered' })) });
  return { block, confirmed: talks[0] };
}
