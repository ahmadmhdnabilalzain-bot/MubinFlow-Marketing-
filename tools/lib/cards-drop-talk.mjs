// The cards-drop talk (org/talk-channels.json): the reader or the ranker
// dropped cards, their writer answers once in its own words for the whole
// set, and the one who dropped them confirms having it. The drop stands.
import { FRESH_SYSTEM } from './fresh-eyes.mjs';
import { dataOf } from './talk-say.mjs';
import { settle } from './talks.mjs';
import { withUsage } from './usage.mjs';

export const READER = 'quality-reviewer';
export const RANKER = 'graphic-designer';

/** The dropper's own seat: the model and instructions it dropped with. */
const SEATS = {
  [READER]: (m) => ({ model: m.sonnet, system: FRESH_SYSTEM }),
  [RANKER]: (m) => ({ model: m.cd, system: 'You ranked concept cards.' }),
};

const answerAsk = (held, drops) => 'Your cards below were dropped, and the '
  + `drop stands. The one who dropped them holds: ${held}\nEvent: answer `
  + `once, in a few lines.\n\n${dataOf({ drops })}`;
const confirmAsk = (answer) => 'You dropped these cards and the drop stands.'
  + ` Say in one line that you have the writer's answer.\n\n${dataOf({
    answer })}`;

/** An empty answer is asked once more; a second stops the run. */
const sayer = (d) => async (role, seat, task) => {
  const ask = () => withUsage({ job: d.job, step: 'concept-talk', role,
    service: 'website', root: d.jobsRoot }, () => d.ask({ ...seat, task,
    channel: 'cards-drop', step: 'review' }));
  const first = await ask();
  return first.text?.trim() ? first : ask();
};

const byLens = (drops) => drops.reduce((m, x) => m.set(x.draft.lens,
  [...m.get(x.draft.lens) ?? [], x]), new Map());

/** One talk for each dropper and writer of this round's drops.
 * `lists`: [[dropper, dropped cards]]; `writerOf(card)` its seat. */
export async function answerDrops(lists, round, d, writerOf, talks) {
  const say = sayer(d);
  for (const [dropper, dropped] of lists) {
    for (const [lens, mine] of byLens(dropped)) {
      const writer = writerOf(mine[0].draft);
      const drops = mine.map((x) => ({ headline: x.draft.headline,
        said: x.said }));
      await settle(talks, {
        id: `${d.job}/drops-${round}-${lens}-${dropper}`,
        channel: 'cards-drop', opener: dropper, answerer: writer.role,
        about: JSON.stringify(drops.map((x) => x.said)),
        facts: mine.flatMap((x) => x.faults).join('; '),
        again: async (held) => (await say(writer.role, { model: writer.model,
          system: writer.system }, answerAsk(held, drops))).text,
        read: async (t, answer) => ({ settled: true, words: (await say(
          dropper, SEATS[dropper](d.models), confirmAsk(answer))).text }) });
    }
  }
}
