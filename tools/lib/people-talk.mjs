// The people-judge talks (org/talk-channels.json): the judge's tells on a
// take, the maker's next take, and only the judge's own reading of it
// confirms. Three refusals go to the manager above both; the ruling never
// shows a refused take.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { jsonOf } from './gen-loop-record.mjs';
import { meteredAsk } from './people-read.mjs';
import { agentSeat, doorSeats, filedAs, laterAnswer, settleSoFar, talkFor,
  talksAt, talksUnder } from './talk-seats.mjs';
import { LATER, settle, talkProblems } from './talks.mjs';

const JUDGE = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULING = ' A refused take is never shown, whatever you rule: say '
  + 'what is made in its place.';
const hash = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);
const stores = new Map();

/** The order's people talks; kept in memory where there is no folder. */
export function storeOf(dir) {
  if (!dir) return { talks: [], save: () => {} };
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
      const file = `take ${key}`;
      // no readable answer leaves no words: the talk opens on that fact
      const unsaid = !verdict.believed && !verdict.said;
      await settleSoFar(store.talks, { fact: filedAs(version, file),
        ...spec(id, open ? undefined : verdict.said),
        ...unsaid && { event: 'opener',
          about: 'The judge gave no readable answer.' },
        read: async (t) => {
          if (verdict.believed) return seats.reread(t);
          return unsaid ? LATER : { settled: false, words: verdict.said };
        },
        again: laterAnswer(version, file) });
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
          task: `The judge refused a take: ${t.question}\n${event}\n`
            + 'Answer in one line.' })).text;
      };
      await settle(store.talks, { ...spec(id, had.question),
        read: async (t) => jsonOf((await door({ model:
          'claude-sonnet-5-6', task: `You refused a take: ${t.question}\n${
            event}\nAnswer one JSON object: {"settled":true|false,"words":`
          + '"one line"}.' })).text, 'the judge\'s word'),
        again: (_, t) => say(t) });
    },
  };
}
