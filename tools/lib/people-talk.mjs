// The people-judge talks (org/talk-channels.json): the judge's tells on a
// take, the maker's next take, and only the judge's own reading of it
// confirms. Three refusals go to the manager above both; the ruling never
// shows a refused take.
import { ruledText, waits } from './talk-state.mjs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { jsonOf } from './gen-loop-record.mjs';
import { meteredAsk } from './people-read.mjs';
import { agentSeat, askedTwice, doorSeats, settleSoFar, spokeOf, talkFor,
  talksAt, talksUnder, filedAs, TalkWaits, versionTag }
  from './talk-seats.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { verdictOf } from './talk-seat.mjs';
import { LATER, settle, talkProblems } from './talks.mjs';
import { holds } from './talk-say.mjs';

const JUDGE = 'quality-reviewer';
const MAKER = 'generation-specialist';
const NOBODY = 'This picture was asked with nobody and no part of a person '
  + 'in it.';
const RULING = ' A refused take is never shown, whatever you rule: say '
  + 'what is made in its place.';
const refusal = (t) => t.turns.findLast((x) => x.kind === 'again'
  || x.kind === 'ask')?.text ?? t.question;
const hash = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);
const stores = new Map();

/** The ruling's words where the work does not stand and no take has been
 * made under it yet: the next paid take does what they say. */
const ordered = (t) => (t && waits(t)
  ? ruledText(t) : undefined);
/** The take the ruling asks for is made outside the talk. */
const later = async () => LATER;

/** A take made since is handed over as a fact, nobody's speech; the same
 * take read again is no new one. */
const handed = (version) => async (_, t) => {
  if (spokeOf(t, version)) return LATER;
  return { event: filedAs(version) };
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
  // a refusal the look gave no words for (code's age finding among them)
  const judgeLine = async ({ believed, youngest }) => {
    const s = await agentSeat(JUDGE);
    return askedTwice(async () => (await door({ model: s.model,
      system: s.system, task: 'You looked at a picture and '
      + `${believed ? 'accept' : 'refuse'} it`
      + `${youngest ? ` (youngest seen: ${youngest})` : ''}. Say so. ${
        holds('work').replace('"words"', 'your reply')}` })).text, (text) => {
      if (!text?.trim()) throw new Error('talk: the judge gave no words');
      return text.trim();
    });
  };
  // the look's own words; the judge is asked only where it gave none
  const reading = async (verdict, t) => {
    if (verdict.believed) {
      return verdict.words ? { settled: true, words: verdict.words }
        : seats.reread(t);
    }
    const words = verdict.words || (!verdict.underage && verdict.change)
      || await judgeLine(verdict);
    return { settled: false, words };
  };
  const spec = (id, about) => ({ id, channel: 'people-judge', opener: JUDGE,
    answerer: MAKER, about, save: store.save, ...seats });
  return {
    /** Why takes under these keys still hold the work. */
    problems: (keys) => talkProblems(keys.flatMap((k) =>
      talksUnder(store.talks, idOf(k)))),
    /** The judge's own reading of a take asked with nobody in it. */
    async looks(bytes) {
      const s = await agentSeat(JUDGE);
      const v = await askedTwice(async () => (await door({ model: s.model,
        system: s.system, files: [{ name: 'frame.png', bytes }],
        task: `${NOBODY}\n\n${TALK_FORM.confirm}` })).text, verdictOf);
      return { believed: v.settled, words: v.words };
    },
    async heard({ key, verdict, bytes }) {
      const version = hash(bytes);
      const base = idOf(key);
      const tag = versionTag(version);
      let { id, open } = talkFor(store.talks, base, version);
      const due = talksUnder(store.talks, base).at(-1);
      if (ordered(due)) {
        if (spokeOf(due, version)) return ordered(due);
        const acted = await settle(store.talks, { ...spec(due.id,
          due.question), act: async () => ({ event: `${tag} A take made `
          + 'after the ruling was handed over.' }) });
        if (!acted.acted) throw new Error(`talk ${due.id}: not acted on`);
        id = `${base}#${talksUnder(store.talks, base).length + 1}`;
        open = false;
      }
      if (verdict.believed && !open) return undefined;
      const t = await settleSoFar(store.talks, { ...spec(id,
        `${tag} A take was handed over to be judged.`),
      event: 'opener', again: handed(version), act: later,
      read: (t) => reading(verdict, t) });
      return ordered(t);
    },
    /** No take left: the manager rules, and both have the ruling. Gives
     * the ruling's words where the work does not stand. */
    async spent({ key }) {
      const had = talksUnder(store.talks, idOf(key)).at(-1);
      if (!had || had.state === 'confirmed') return ordered(had);
      return ordered(await settle(store.talks, { ...spec(had.id,
        had.question), spent: true, act: later }));
    },
    async replaced({ key, by }) {
      const had = talksUnder(store.talks, idOf(key)).at(-1);
      if (!had || (had.state === 'confirmed' && !ordered(had))) return had;
      const { id } = had;
      const event = `Event: the refused take is left out; ${by} serves in `
        + 'its place.';
      // the maker's answer is its own seat's words, or there is none
      const say = async (t, order) => {
        const s = await agentSeat(MAKER);
        return (await door({ model: s.model, system: s.system,
          task: `The judge refused a take: ${refusal(t)}\n${event}\n`
            + (order ? `The manager ruled: ${order}\n` : '')
            + holds('answer') })).text;
      };
      return settle(store.talks, { ...spec(id, had.question),
        act: async (order, t) => ({ event, words: await say(t, order) }),
        read: async (t) => jsonOf((await door({ model:
          'claude-sonnet-5-6', task: `You refused a take: ${refusal(t)}\n${
            event}\nAnswer one JSON object: {"settled":true|false,"words":`
          + `"…"}. ${holds('approval', 'change')}` })).text,
          'the judge\'s word'),
        again: (_, t) => say(t) });
    },
  };
}
