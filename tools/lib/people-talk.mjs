// The people-judge talks (org/talk-channels.json): the judge's tells on a
// take, the maker's next take, and only the judge's own reading of it
// confirms. Three refusals go to the manager above both; the ruling never
// shows a refused take.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { jsonOf } from './gen-loop-record.mjs';
import { TALK_FORM, verdict as yesOrNo } from './gen-loop-talk.mjs';
import { meteredAsk } from './people-read.mjs';
import { modelOfAgent } from './seat-model.mjs';
import { agentSeat, askedTwice, doorSeats, laterAnswer, rulingOf, settleSoFar,
  spoken, TalkWaits, talkFor, talksAt, talksUnder, versionTag }
  from './talk-seats.mjs';
import { settle, talkProblems } from './talks.mjs';

const JUDGE = 'quality-reviewer';
const MAKER = 'generation-specialist';
const RULING = ' A refused take is never shown, whatever you rule: say '
  + 'what is made in its place.';
const NOBODY = 'This picture was asked with nobody and no part of a person '
  + 'in it.';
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

/** The judge looks at the take and says itself whether it is answered. */
async function judgeLooks(door, fact, bytes) {
  const s = await agentSeat(JUDGE);
  const files = Buffer.isBuffer(bytes) ? [{ name: 'frame.png', bytes }] : [];
  return askedTwice(async () => (await door({ model: s.model,
    system: s.system, files, task: `${NOBODY}\n${fact}\n\n`
      + `${TALK_FORM.confirm}` })).text, yesOrNo);
}

/** The maker's own line on what it asks for next. */
async function makerSays(door, question) {
  const s = await agentSeat(MAKER);
  return askedTwice(async () => (await door({ model: s.model,
    system: s.system, task: `${NOBODY}\nThe judge: ${question}\nSay in `
      + 'one line what you changed for the next take.' })).text, spoken);
}

/** A take where nobody was asked: what the age reading saw is an event,
 * and only the judge's own answer confirms. */
async function nobodyTalk({ store, idOf, spec, door },
  { key, believed, bytes }) {
  const version = hash(bytes);
  const { id, open } = talkFor(store.talks, idOf(key), version);
  if (believed && !open) return;
  const tag = versionTag(version);
  const fact = `Event: the age reading of this take sees ${believed
    ? 'nobody' : 'a person'}.`;
  return rulingOf(await settleSoFar(store.talks, {
    ...spec(id, `${tag} ${fact}`), event: 'opener',
    read: async () => {
      const got = await judgeLooks(door, fact, bytes);
      return { settled: got.settled, words: `${tag} ${got.words}` };
    },
    again: async (what, t) => {
      // a take already looked at, met again, is no new answer
      if (t.turns.some((x) => x.text.startsWith(tag))) {
        throw new TalkWaits('the next take is not made yet');
      }
      return makerSays(door, what);
    } }));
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
    nobody: (read) => nobodyTalk({ store, idOf, spec, door }, read),
    async heard({ key, verdict, bytes }) {
      const version = hash(bytes);
      const { id, open } = talkFor(store.talks, idOf(key), version);
      if (verdict.believed && !open) return;
      const said = `${versionTag(version)} ${verdict.believed ? 'Believed.'
        : verdict.change || 'refused as looking made'}`;
      return rulingOf(await settleSoFar(store.talks, { ...spec(id, said),
        read: async () => ({ settled: !!verdict.believed, words: said }),
        again: laterAnswer(version) }));
    },
    /** No take left: the manager rules, and both have the ruling. */
    async spent({ key }) {
      const had = talksUnder(store.talks, idOf(key)).at(-1);
      if (!had || had.state === 'confirmed') return;
      return rulingOf(await settle(store.talks, {
        ...spec(had.id, had.question), spent: true }));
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
      return rulingOf(await settle(store.talks, {
        ...spec(id, had.question),
        read: async (t) => jsonOf((await door({ model:
          modelOfAgent(JUDGE), task: `You refused a take: ${t.question}\n${
            event}\nAnswer one JSON object: {"settled":true|false,"words":`
          + '"one line"}.' })).text, 'the judge\'s word'),
        again: (_, t) => say(t) }));
    },
  };
}
