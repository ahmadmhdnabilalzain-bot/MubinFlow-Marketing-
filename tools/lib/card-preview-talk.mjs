// The card-preview talk (org/talk-channels.json): the fact reader
// refuses a picture, the prompt writer makes it again, and only the
// reader's own reading confirms. Still refused after three rounds: the
// manager above both rules. No ruling passes a picture the records
// refuse.
import path from 'node:path';
import { doorSeats, talksAt, talksUnder } from './talk-seats.mjs';
import { settle, unsettled } from './talks.mjs';

export const READER = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULING = ' A picture the records refuse is never used, whatever you '
  + 'rule: say what is made in its place.';

/** An empty answer is asked once more; a second stops the talk. */
const door = (card, d) => async (q) => {
  const ask = () => d.ask({ ...q, step: 'review', card: card.id });
  const first = await ask();
  return first.text?.trim() ? first : ask();
};

/** `k.faults`, `k.said`, `k.prompt`: the picture as it stands, the
 * reader's answer on it and the writer's words. `remake(faults)` makes
 * and reads the next one. */
export function talkCard(card, k, d, remake) {
  const store = talksAt(path.join(k.out, `talks-${card.id}.json`));
  const root = `${k.job}/card-preview-${card.id}`;
  const had = talksUnder(store.talks, root);
  const last = had.at(-1);
  const id = last && !unsettled(last)
    ? `${root}#${had.length + 1}` : last?.id ?? root;
  return settle(store.talks, { id, channel: 'card-preview', opener: READER,
    answerer: MAKER, save: store.save,
    about: `${k.said}\nEvent: held to the records: ${k.faults.join('; ')}`,
    again: async () => {
      await remake(k.faults);
      return k.prompt;
    },
    read: async () => ({ settled: !k.faults.length, words: k.said }),
    // the tries are paid for: a ruling stops the card, it buys none
    ...doorSeats(door(card, d), RULING), act: null });
}
