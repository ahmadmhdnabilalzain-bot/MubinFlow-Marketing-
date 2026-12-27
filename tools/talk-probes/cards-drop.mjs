// Runs the real card run (cards-drop) on recorded stand-ins: every card a
// dropper loses is answered by its writer and the dropper confirms. The
// planted part goes through the real card step, with its journal and its
// filed record.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import { lifting } from '../lib/had-testkit.mjs';
import { readOrder } from '../lib/card-record.mjs';
import { runCardStep } from '../lib/card-steps.mjs';
import { cardOrder, standInDeps } from '../lib/card-steps-testkit.mjs';
import { standInAsk } from '../lib/cards-standin.mjs';
import { runCards } from '../lib/cards-run.mjs';
import { MODELS, ownOrder } from '../lib/cards-test-kit.mjs';
import { doneProblems } from '../lib/step-loop.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { makes, PASSED, SAME, seesNew, step, walking }
  from './plant.mjs';

/** A scratch folder: the rule read refuses where it cannot file. */
export const folder = () => ({
  jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(), 'cards-')) });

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
    // a card nobody could read is no matter of taste
    const lift = lifting(q.task, { 'I hold my drop': 'none' });
    if (lift) return { text: lift, ownLift: true, costUsd: 0, model: q.model };
    asked.push(q);
    return { text: silent ? '' : JSON.stringify(reply(q, say)), costUsd: 0,
      model: q.model };
  };
  const rec = await runCards(order, { ...folder(),
    ask: counted(ask), models: MODELS,
    job: 'INT-talk-drop' });
  return { rec, asked };
}

/** The cards a plain run drafts from the step's own made-up order. */
export async function stepCards() {
  const file = cardOrder();
  return (await runCards(readOrder(file), { ...folder(),
    models: MODELS, job: 'J1',
    ask: standInDeps(file).deps.ask })).kept;
}

/** The real card step (journal, filed record, held rows) on a made-up
 * order file, held and run once more; the record the first run filed.
 * `seats(base)` is the model door. */
export async function stepRun(seats, outer = (door) => door) {
  const file = cardOrder();
  const filed = path.join(path.dirname(file), 'docs', 'concept-cards.json');
  let first;
  const { deps } = standInDeps(file);
  const door = outer(counted(seats(deps.ask)), deps.ask);
  await step(async () => {
    const out = await runCardStep('concept-cards', { file,
      deps: { ...deps, ask: door }, jobNumber: 'job-1' });
    first ??= JSON.parse(fs.readFileSync(filed, 'utf8'));
    return out;
  }, (r) => (r.ok ? '' : r.message), SAME);
  return first;
}

/** Under the walk the writer marks its new word only where told the
 * ruling, and the dropper passes only what carries the mark. */
function walked(q) {
  // a card the walk's new words put past the gates: the ranker's word
  if (q.task.startsWith('You ranked a card and noted')) {
    return '{"settled":false,"words":"It stays out."}';
  }
  if (walking() && q.task.includes('"settled"')) {
    return seesNew(q.task) ? PASSED
      : '{"settled":false,"words":"Nothing is moved."}';
  }
  const said = reply(q, { agrees: false });
  if (walking() && said.words) said.words += makes(q.task);
  return JSON.stringify(said);
}

const dropsOf = (rec) => rec.talks.filter((t) => t.channel
  === 'cards-drop');

export default async function probe() {
  const talks = dropsOf((await run()).rec);
  const block = doneProblems({ done: true, talks: talks.map((t) =>
    ({ ...t, state: 'answered' })) });
  const lost = (base) => async (q) => (q.channel === 'cards-drop'
    || (walking() && q.task.startsWith('You ranked a card and noted'))
    ? { text: walked(q), costUsd: 0, model: q.model }
    : base(q));
  const third = dropsOf(await stepRun(lost))[0];
  return { block, confirmed: talks[0], third };
}
