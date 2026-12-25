// The people-judge talks (org/talk-channels.json): the judge's tells on a
// take, the maker's next take, and only the judge's own reading of it
// confirms. Three refusals go to the manager above both; the ruling never
// shows a refused take.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { jsonOf } from './gen-loop-record.mjs';
import { meteredAsk } from './people-read.mjs';
import { agentSeat, doorSeats, settleSoFar, spokeOf, talkFor, talksAt,
  talksUnder, TalkWaits, versionTag } from './talk-seats.mjs';
import { settle, talkProblems } from './talks.mjs';

const JUDGE = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULING = ' A refused take is never shown, whatever you rule: say '
  + 'what is made in its place.';
const refusal = (t) => t.turns.findLast((x) => x.kind === 'again'
  || x.kind === 'ask')?.text ?? t.question;
const hash = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);
const stores = new Map();

/** A take made since is handed over as a fact, nobody's speech; the same
 * take read again moves nothing. */
const handed = (version) => async (_, t) => {
  if (spokeOf(t, version)) {
    throw new TalkWaits('the new take is not made yet');
  }
  return { event: `${versionTag(version)} Another take was handed over.` };
};

/** The order's people talks, on file in its folder. */
export function storeOf(dir) {
  if (!dir) throw new Error('people talks: no order folder to keep them in');
  const file = path.resolve(dir, 'people', 'talks.json');
  if (!stores.has(file)) stores.set(file, talksAt(file));
  return stores.get(file);
}

/** `heard({ key, verdict, bytes })` after each reading of a take,
 * `replaced({ key, by })` where another take serves in its place. */
export function peopleTalks({ job, dir, ask }) {
  const store = storeOf(dir);
  const door = ({ agent: _a, ...q }) => meteredAsk(job, ask)({
    step: 'talk', files: [], ...q });
  const seats = doorSeats(door, RULING);
  const idOf = (key) => `${job}/people-${hash(String(key))}`;
  // only where the look itself gave no words
  const judgeLine = async ({ believed, youngest }) => {
    const s = await agentSeat(JUDGE);
    return (await door({ model: s.model, system: s.system, task: 'You '
      + `looked at a picture and ${believed ? 'accept' : 'refuse'} it`
      + `${youngest ? ` (youngest seen: ${youngest})` : ''}. Say so in one `
      + 'line.' })).text;
  };
  const spec = (id, about) => ({ id, channel: 'people-judge', opener: JUDGE,
    answerer: MAKER, about, save: store.save, ...seats });
  return {
    /** Why takes under these keys still hold the work. */
    problems: (keys) => talkProblems(keys.flatMap((k) =>
      talksUnder(store.talks, idOf(k)))),
    async heard({ key, verdict, bytes }) {
      const version = hash(bytes);
      const { id, open } = talkFor(store.talks, idOf(key), version);
      if (verdict.believed && !open) return;
      await settleSoFar(store.talks, { ...spec(id,
        `${versionTag(version)} A take was handed over to be judged.`),
      event: 'opener', again: handed(version),
      read: async () => ({ settled: !!verdict.believed,
        words: verdict.words || await judgeLine(verdict) }) });
    },
    /** No take left: the manager rules, and both have the ruling. */
    async spent({ key }) {
      const had = talksUnder(store.talks, idOf(key)).at(-1);
      if (!had || had.state === 'confirmed') return;
      await settle(store.talks, { ...spec(had.id, had.question),
        spent: true });
    },
    async replaced({ key, by }) {
      const had = talksUnder(store.talks, idOf(key)).at(-1);
      if (!had || had.state === 'confirmed') return;
      const { id } = had;
      const event = `Event: the refused take is left out; ${by} serves in `
        + 'its place.';
      // the maker's answer is its own seat's words, or there is none
      const say = async (t) => {
        const s = await agentSeat(MAKER);
        return (await door({ model: s.model, system: s.system,
          task: `The judge refused a take: ${refusal(t)}\n${event}\n`
            + 'Answer in one line.' })).text;
      };
      await settle(store.talks, { ...spec(id, had.question),
        read: async (t) => jsonOf((await door({ model:
          'claude-sonnet-5-6', task: `You refused a take: ${refusal(t)}\n${
            event}\nAnswer one JSON object: {"settled":true|false,"words":`
          + '"one line"}.' })).text, 'the judge\'s word'),
        again: (_, t) => say(t) });
    },
  };
}
