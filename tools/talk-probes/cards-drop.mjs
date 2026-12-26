// Runs the real card run (cards-drop) on recorded stand-ins: every card a
// dropper loses is answered by its writer and the dropper confirms.
import 'tsx';
import { counted } from './calls.mjs';
import { standInAsk } from '../lib/cards-standin.mjs';
import { runCards } from '../lib/cards-run.mjs';
import { MODELS } from '../lib/cards-test-kit.mjs';
import { madeOwnSite } from '../lib/made-order.mjs';
import { doneProblems } from '../lib/step-loop.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';

/** A seat of the talk as `say` gives it: `agrees` for the writer,
 * `yes` for the dropper's confirmation, `stands` for the manager. */
const reply = (q, { agrees = true, yes = agrees, stands = true }) => {
  if (q.task.startsWith('Your cards below')) {
    return { agrees, words: 'My answer in my own words.' };
  }
  if (q.task.startsWith(TALK_FORM.rule)) return { stands, words: 'Ruled.' };
  if (q.task.startsWith(TALK_FORM.have)) {
    return { confirmed: true, words: 'I have it.' };
  }
  return { confirmed: yes, words: yes ? 'Closed.' : 'I hold my drop.' };
};

export async function run({ silent = false, ...say } = {}) {
  const order = madeOwnSite();
  const stand = standInAsk(order);
  const asked = [];
  const ask = async (q) => {
    if (q.channel !== 'cards-drop') return stand(q);
    asked.push(q);
    return { text: silent ? '' : JSON.stringify(reply(q, say)), costUsd: 0,
      model: q.model };
  };
  const rec = await runCards(order, { ask: counted(ask), models: MODELS,
    job: 'INT-talk-drop' });
  return { rec, asked };
}

const dropsOf = (rec) => rec.talks.filter((t) => t.channel
  === 'cards-drop');

export default async function probe() {
  const talks = dropsOf((await run()).rec);
  const block = doneProblems({ done: true, talks: talks.map((t) =>
    ({ ...t, state: 'answered' })) });
  const third = dropsOf((await run({ agrees: false })).rec)[0];
  return { block, confirmed: talks[0], third };
}
