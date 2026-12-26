// Runs the real card road (cards-review): the ranking's notes go to each
// writer, the ranker scores the adjusted cards again. Stand-in seats.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import { standInAsk } from '../lib/cards-standin.mjs';
import { finish, runCards } from '../lib/cards-run.mjs';
import { MODELS, ownOrder } from '../lib/cards-test-kit.mjs';
import { rankSystem } from '../lib/concept-select.mjs';
import { TALK_FORM } from '../lib/gen-loop-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';

/** A scratch folder: the rule read refuses where it cannot file. */
const folder = () => ({
  jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(), 'cards-')) });

/** The ranker never passes the card with this headline once reviewing. */
function marking(order, low) {
  const real = standInAsk(order);
  let reviewing = false;
  return async (q) => {
    if (q.task.startsWith(TALK_FORM.rule)) return {
      text: ruled('drop.', false) };
    if (q.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
    reviewing ||= /notes: stand-in score/.test(q.task);
    const r = await real(q);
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
  const run = (low) => runCards(order, { ...folder(),
    models: MODELS, job: 'J1',
    ask: counted(marking(order, low)) });
  const good = await run();
  const victim = good.kept[0];
  const never = await run(victim.filled.headline);
  const open = { rounds: 1, seats: [], gateDropped: [], readerDropped: [],
    judgeDropped: [], costUsd: 0, talks: good.talks.map((t) =>
      ({ ...t, state: 'answered' })) };
  const held = finish(order, open, { ranked: [] }, []);
  return { block: held.status === 'held' ? held.reasons : [],
    confirmed: good.talks[0], third: never.talks.find((t) => t.ruler) };
}
