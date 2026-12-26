// Runs the real card road (cards-review): the ranking's notes go to each
// writer, the ranker scores the adjusted cards again. Stand-in seats.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import { folder, stepCards, stepRun } from './cards-drop.mjs';
import { standInAsk } from '../lib/cards-standin.mjs';
import { finish, runCards } from '../lib/cards-run.mjs';
import { MODELS, ownOrder } from '../lib/cards-test-kit.mjs';
import { rankSystem } from '../lib/concept-select.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, PASSED, seesNew, walking } from './plant.mjs';

/** The ranker's word on the card as handed to it: yes only where the
 * writer's change is in it. WALK_JUDGE=no: it passes nothing. */
const judged = (q) => ({ text: seesNew(q.task)
  && process.env.WALK_JUDGE !== 'no' ? PASSED
  : '{"settled":false,"words":"The card is as it was."}' });

/** The adjusted card `low`, marked where its writer was told the ruling. */
function marked(q, r, low) {
  const word = makes(q.task);
  const body = word && JSON.parse(r.text);
  if (!low || body?.card?.headline !== low) return r;
  body.card.idea += word;
  return { ...r, text: JSON.stringify(body) };
}

/** Under the walk an adjusted card is the writer's own, not the helper's
 * renewed one, which the card gates refuse; the plant still hears the ask. */
const asWritten = (low) => (door, base) => async (q) => {
  const got = await door(q);
  return walking() && q.step === 'adjust'
    ? marked(q, await base(q), low) : got;
};

/** The ranker never passes the card with this headline once reviewing. */
function marking(real, low) {
  let reviewing = false;
  return async (q) => {
    if (q.task.startsWith(TALK_FORM.rule)) return {
      text: ruled('drop.', false) };
    if (q.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    if (walking() && q.task.startsWith('You ranked a card')) {
      return { text: '{"settled":false,"words":"It stays out."}' };
    }
    if (walking() && q.system === 'You ranked concept cards. Answer JSON '
      + 'only.' && !q.task.startsWith('You ranked a card')) return judged(q);
    reviewing ||= /notes: stand-in score/.test(q.task);
    const r = marked(q, await real(q), low);
    if (!low || !reviewing || q.system !== rankSystem) return r;
    const body = JSON.parse(r.text);
    for (const [letter, s] of Object.entries(body.scores)) {
      const part = q.task.split(`[${letter}]\n`)[1].split('\n[')[0];
      if (part.includes(low)) Object.assign(s, { reads: 1, hero: 1 });
    }
    return { ...r, text: JSON.stringify(body) };
  };
}

export default async function probe() {
  const order = ownOrder();
  const run = (low) => runCards(order, { ...folder(), models: MODELS,
    job: 'J1', ask: counted(marking(standInAsk(order), low)) });
  // the planted part goes through the real card step; its victim is a
  // card the step's own order drafts
  const low = (await stepCards())[0].filled.headline;
  // the planted part goes first: under a plant the plain run after it
  // meets the same silent side and may stop
  const never = await stepRun((base) => marking(base, low),
    asWritten(low));
  const good = await run();
  const open = { rounds: 1, seats: [], gateDropped: [], readerDropped: [],
    judgeDropped: [], costUsd: 0, talks: good.talks.map((t) =>
      ({ ...t, state: 'answered' })) };
  const held = finish(order, open, { ranked: [] }, []);
  return { block: held.status === 'held' ? held.reasons : [],
    confirmed: good.talks[0], third: never.talks.find((t) => t.ruler) };
}
