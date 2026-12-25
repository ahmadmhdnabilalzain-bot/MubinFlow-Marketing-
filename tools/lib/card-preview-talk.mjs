// The card-preview talk (org/talk-channels.json): the fact reader refuses
// a picture and the prompt writer makes the second and last one. From
// there the talk is in words; after three rounds the manager above both
// rules whether the better picture stands. What code holds against a
// picture is an event, never a seat's words.
import path from 'node:path';
import { agentSeat, doorSeats, talksAt } from './talk-seats.mjs';
import { dataOf, FORM, verdictOf } from './talk-say.mjs';
import { settle } from './talks.mjs';

export const READER = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULE = ' Answer one JSON object: {"stands":true|false,"words":"your '
  + 'decision"}. "stands": the better of the two pictures is used; false: '
  + 'the card is held. No third picture is bought.';

const facts = (paid) => paid.pictures.map((p, n) => `picture ${n + 1}: ${
  (p.faults ?? []).join('; ') || 'not read'}`).join(' | ');
const spent = (words) => `The reader holds: ${words}\nEvent: both paid `
  + 'pictures are made and no third is bought. Answer in a few lines.';

/** An empty answer is asked once more; a second stops the talk. The
 * check's faults go beside each task. */
const door = (card, paid, d) => async (q) => {
  const task = `${q.task}\n\nEvent: held to the records: ${facts(paid)}`;
  const ask = () => d.ask({ ...q, task, step: 'review', card: card.id });
  const first = await ask();
  return first.text?.trim() ? first : ask();
};

/** One seat's own answer to `task`. */
async function wordOf(ask, agent, task) {
  const { model, system } = await agentSeat(agent);
  return ask({ channel: 'card-preview', agent, model, system, task });
}

/** `remake()` buys and reads the second picture, or answers null once
 * both are bought. Ends with `paid.verdict` where a manager ruled. */
export function talkCard(card, k, paid, d, remake) {
  const store = talksAt(path.join(k.out, `talks-${card.id}.json`));
  const ask = door(card, paid, d);
  const [first] = paid.pictures;
  let fresh = null;
  const seats = doorSeats(ask, RULE);
  return settle(store.talks, { id: `${k.job}/card-preview-${card.id}`,
    channel: 'card-preview', opener: READER, answerer: MAKER,
    save: store.save, about: first.said,
    facts: `held to the records: ${first.faults.join('; ')}`,
    again: async (words) => {
      fresh = await remake();
      if (fresh) return fresh.prompt;
      return (await wordOf(ask, MAKER, spent(words))).text;
    },
    read: async (t, answer) => {
      if (fresh) {
        const got = fresh;
        fresh = null;
        return { settled: !got.faults.length, words: got.said };
      }
      return verdictOf((await wordOf(ask, READER,
        `${FORM.confirm}\n${dataOf({ answer })}`)).text);
    }, have: seats.have,
    rule: async (t) => {
      const ruled = verdictOf(await seats.rule(t));
      if (typeof ruled.stands !== 'boolean') {
        throw new Error('talk: the ruling did not say stands or not');
      }
      paid.verdict = ruled;
      paid.save();
      return ruled.words;
    } });
}
