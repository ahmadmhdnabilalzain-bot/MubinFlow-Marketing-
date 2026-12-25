// The people-judge talks (org/talk-channels.json): the judge's tells on a
// take, the maker's next take, and only the judge's own reading of it
// confirms. Three refusals go to the manager above both; the ruling never
// shows a refused take.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { jsonOf } from './gen-loop-record.mjs';
import { meteredAsk } from './people-read.mjs';
import { agentSeat, doorSeats, laterAnswer, settleSoFar, talkFor, talksAt,
  talksUnder, versionTag } from './talk-seats.mjs';
import { settle, talkProblems } from './talks.mjs';

const JUDGE = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULING = ' A refused take is never shown, whatever you rule: say '
  + 'what is made in its place.';
const hash = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);
const stores = new Map();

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
      const said = `${versionTag(version)} ${verdict.believed ? 'Believed.'
        : verdict.change || 'refused as looking made'}`;
      await settleSoFar(store.talks, { ...spec(id, said),
        read: async () => ({ settled: !!verdict.believed, words: said }),
        again: laterAnswer(version) });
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
