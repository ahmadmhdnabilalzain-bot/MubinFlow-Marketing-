// Runs the real card run (cards-drop) on recorded stand-ins: every card a
// dropper loses is answered by its writer and the dropper confirms. The
// planted part goes through the real card step, with its journal and its
// filed record.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { counted } from './calls.mjs';
import { runCardStep } from '../lib/card-steps.mjs';
import { cardOrder, standInDeps } from '../lib/card-steps-testkit.mjs';
import { standInAsk } from '../lib/cards-standin.mjs';
import { runCards } from '../lib/cards-run.mjs';
import { MODELS, ownOrder } from '../lib/cards-test-kit.mjs';
import { doneProblems } from '../lib/step-loop.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { SAME, step } from './plant.mjs';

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

export async function run({ silent = false, ...say } = {},
  order = ownOrder()) {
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

/** The real card step (journal, filed record, held rows) on a made-up
 * order file, held and run once more; the record it filed last.
 * `seats(base)` is the model door. */
export async function stepRun(seats, more) {
  const file = cardOrder(more);
  const { deps } = standInDeps(file);
  const door = counted(seats(deps.ask));
  await step(() => runCardStep('concept-cards', { file,
    deps: { ...deps, ask: door }, jobNumber: 'job-1' }),
  (r) => (r.ok ? '' : r.message), SAME);
  return JSON.parse(fs.readFileSync(path.join(path.dirname(file), 'docs',
    'concept-cards.json'), 'utf8'));
}

const dropsOf = (rec) => rec.talks.filter((t) => t.channel
  === 'cards-drop');

export default async function probe() {
  const talks = dropsOf((await run()).rec);
  const block = doneProblems({ done: true, talks: talks.map((t) =>
    ({ ...t, state: 'answered' })) });
  const lost = (base) => async (q) => (q.channel === 'cards-drop'
    ? { text: JSON.stringify(reply(q, { agrees: false })), costUsd: 0,
      model: q.model }
    : base(q));
  const third = dropsOf(await stepRun(lost))[0];
  return { block, confirmed: talks[0], third };
}
