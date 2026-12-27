// The people-judge talks (org/talk-channels.json): the judge's tells on a
// take, the maker's next take, and only the judge's own reading of it
// confirms. Three refusals go to the manager above both; the ruling never
// shows a refused take.
import { takeWork } from './ruling-case.mjs';
import { goesOn, ruledText, waits } from './talk-state.mjs';
import { orderText } from './ruled-order.mjs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { settledOf } from './strict-answer.mjs';
import { meteredAsk } from './people-read.mjs';
import { modelOfAgent } from './seat-model.mjs';
import { agentSeat, askedTwice, doorSeats, filedAs, settleSoFar, spokeOf,
  talkFor, talksUnder, TalkWaits, versionTag }
  from './talk-seats.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { verdictOf } from './talk-seat.mjs';
import { LATER, settle, talkProblems } from './talks.mjs';
import { holds } from './talk-say.mjs';
import { heldError } from './held-row.mjs';
import { TASTE_IS, TASTE_RULING } from './taste-class.mjs';
import { atHome } from './talk-home.mjs';
import { inTurns, storeOf } from './people-store.mjs';
import { answered } from './people-answers.mjs';

export { storeOf };
import { heldFor, refuseRuled, ruledRefusals, tellHeld }
  from './people-takes.mjs';
import { bar, barred, claimed, claimRelease, gaveNothing, keepRefused,
  loseRelease,
  NO_ANSWER, refusedTake, releasesOf } from './picture-identity.mjs';
import { rowGoneIn } from './held-file.mjs';

const DEFECT = 'a manager cannot lift this; ways out: release one more take, '
  + 'or another person';
const JUDGE = 'quality-reviewer';
const MAKER = 'generation-specialist';
const NOBODY = 'This picture was asked with nobody and no part of a person '
  + 'in it.';
/** The judge's "settled", said alone; anything else is no word. */
const settledSaid = (text) => {
  const got = settledOf(text);
  if (!got) throw new Error('the judge\'s word is not one JSON object');
  return got;
};

const RULING = ' A refused take is never shown, whatever you rule: say '
  + 'what is made in its place.';
export const CLASS = `In the same object give "taste": ${TASTE_IS}`;
const lookOf = (text) => {
  const v = verdictOf(text);
  return { believed: v.settled, words: v.words,
    taste: JSON.parse(/\{[\s\S]*\}/.exec(text)[0]).taste === true };
};
const refusal = (t) => t.turns.findLast((x) => x.kind === 'again'
  || x.kind === 'ask')?.text ?? t.question;
const hash = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);

/** The ruling's words where the work does not stand and no take has been
 * made under it yet: the next paid take does what they say. */
const ordered = (t) => (t && waits(t)
  ? orderText(t) : undefined);
/** As `ordered`, for the maker: a "stands" that could not lift says nothing
 * to the next take, which follows the judge. */
const toMaker = (t) => (t?.notLifted ? undefined : ordered(t));
/** The take the ruling asks for is made outside the talk. */
const later = async () => LATER;

/** A take made since is handed over as a fact, nobody's speech; the same
 * take read again is no new one. */
const handed = (version) => async (_, t) => {
  if (spokeOf(t, version)) return LATER;
  return { event: filedAs(version) };
};

/** `heard({ key, verdict, bytes, carried })` after each reading of a take,
 * `replaced({ key, by })` where another take serves in its place. */
export function peopleTalks({ job, dir, ask }) {
  // read anew for each thing asked of them; they name their job, for the
  // row a held one files
  const load = () => {
    const store = storeOf(dir);
    atHome(store.talks, { file: path.join(dir, 'people', 'talks.json'), job });
    return store;
  };
  load();
  const door = ({ agent: _a, ...q }) => answered(dir, q, () => meteredAsk(
    job, ask)({ step: 'talk', channel: 'people-judge', files: [], ...q }));
  // only a no of taste may be ruled through: no other asks the lift
  const seats = { ...doorSeats(door, RULING), lift: null };
  const idOf = (key) => `${job}/made-${hash(String(key))}`;
  // a talk of an order already running, filed under a work's old key,
  // holds that work alone: nothing is matched by guess
  const before = new Map();
  const oldKeyed = (store, key) => before.has(key) && talksUnder(store.talks,
    `${job}/people-${hash(before.get(key))}`).some((t) => !goesOn(t));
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
  const takes = new Map();
  const spec = (store, id, about, refusal = store.talks
    .find((t) => t.id === id)?.work?.refusal) => ({ id,
    channel: 'people-judge', opener: JUDGE,
    answerer: MAKER, about, save: store.save,
    // the take as read in this run; after a restart its verdicts are all
    material: () => takes.get(id.split('#')[0]) ?? 'No take was read in '
      + 'this run: the talk holds the verdicts on it.',
    ...(refusal === 'taste' ? doorSeats(door, TASTE_RULING) : seats),
    // the class of the last no is kept on the talk's record
    ...(refusal && { work: () => ({ refusal }) }) });
  // the words as things stand, a release that gave nothing said first
  const asNow = (base, why) => (gaveNothing(dir, base)
    ? 'released, tried, nothing came back: release once more; '
      + why : why);
  const how = (base) => 'no further take is bought; a person may release '
    + `one in people/releases.json: {"talk": "${base}", "by": "...", `
    + '"on": "..."}';
  /** Two refused takes in all (4k), and one for each a person released. */
  const usedUp = (base) => ruledRefusals(dir, base).length
    >= 2 + releasesOf(dir, base).length;
  /** Ends the run once the takes made on a ruling are used up. */
  const holdSpent = (store, base) => {
    const t = talksUnder(store.talks, base).at(-1);
    if (!ordered(t) || !usedUp(base)) return;
    const why = 'the work is still refused after two takes made on the '
      + `ruling: ${ruledRefusals(dir, base).at(-1).words}`;
    throw heldError(tellHeld(dir, base, why, job, undefined, store.talks),
      how(base));
  };
  /** A take made on the ruling acts it only on the judge's own yes. */
  const judgeRuled = async (store, due, verdict, version, base) => {
    const got = await reading(verdict, due);
    if (got.settled) {
      const acted = await settle(store.talks, { ...spec(store, due.id,
        due.question), act: async () => ({ words: got.words,
        event: `${versionTag(version)} A take made after the ruling `
          + 'was accepted.' }) });
      if (!acted.acted) throw new Error(`talk ${due.id}: not acted on`);
      return true;
    }
    refuseRuled(dir, base, version, got.words);
    return false;
  };
  const closed = (base) => rowGoneIn(path.join(dir, 'people'), base);
  // a no that is not of taste (a person who does not look real) is a
  // defect: the ruling is filed as said and the work does not stand
  const unliftable = async (store, t) => {
    if (t?.stands !== true || t.work?.refusal === 'taste') return t;
    const i = store.talks.findIndex((x) => x.id === t.id);
    store.talks[i] = { ...t, stands: false, notLifted: DEFECT };
    await store.save();
    return store.talks[i];
  };
  const port = {
    /** Why takes under these keys still hold the work. */
    problems(keys) {
      const { talks } = load();
      return talkProblems(keys.flatMap((k) => talksUnder(talks, idOf(k))));
    },
    /** The judge's own reading of a take asked with nobody in it. */
    async looks(bytes) {
      const s = await agentSeat(JUDGE);
      return askedTwice(async () => (await door({ model: s.model,
        system: s.system, files: [{ name: 'frame.png', bytes }],
        task: `${NOBODY}\n\n${TALK_FORM.confirm} ${CLASS}` })).text,
      lookOf);
    },
    /** The ruling on this work, where there was one. */
    ruledOn(key) {
      const t = talksUnder(load().talks, idOf(key)).at(-1);
      const all = t && ruledText(t);
      // only a no of taste both seats agree on is lifted (lift-ask.mjs)
      return all && { stands: t.stands === true && t.lifted === true
        && goesOn(t), words: all };
    },
    /** What holds the next take of this work: the ruling's words still to
     * be carried out, the takes a person released, and how to release. */
    gate(key) {
      const base = idOf(key);
      const store = load();
      const t = talksUnder(store.talks, base).at(-1);
      // a release under a ruling nobody confirmed waits, unspent
      const waiting = Boolean(t && t.state !== 'confirmed'
        && t.turns.some((x) => x.kind === 'ruling'));
      const old = oldKeyed(store, key);
      const rows = waiting || old ? [] : releasesOf(dir, base);
      const order = old ? 'a talk of this work is filed under an old key'
        : toMaker(t) ?? (waiting ? ruledText(t) : undefined);
      return { order, releases: rows.length,
        refused: refusedTake(dir, base),
        spent: Boolean(ordered(t)) && usedUp(base),
        kinds: rows.map((r) => r.take ?? 'change'),
        how: waiting ? 'the release waits, unspent, until the ruling is '
          + `confirmed; ${how(base)}` : how(base) };
    },
    /** The key this work was talked under before each had its own. */
    formerly: (key, was) => before.set(key, was),
    /** True where the make named `slot` has a release to run on. */
    spend: (key, slot) => claimRelease(dir, idOf(key), slot),
    /** Whether `slot` holds a release whose take has not arrived. */
    waiting: (key, slot) => claimed(dir, idOf(key), slot),
    /** A released make that got no answer uses its release: the row
     * opens again and says so, and only a new release buys. */
    unanswered(key, slot, e) {
      const base = idOf(key);
      if (!NO_ANSWER.test(e.message) || !loseRelease(dir, base, slot)) return;
      throw heldError(tellHeld(dir, base, asNow(base, 'the take is not made'),
        job, undefined, load().talks), how(base));
    },
    /** A picture no ruling lifts: never to be filed for use. */
    barred: (bytes) => barred(dir, bytes),
    /** The one take a ruling lets stand: the last refused, refused for
     * taste by its own verdict. Undefined keeps the work held. */
    lifted(key) {
      const base = idOf(key);
      const t = talksUnder(load().talks, base).at(-1);
      const took = refusedTake(dir, base);
      return t?.stands === true && t.lifted === true && goesOn(t)
        && took?.taste
        && !barred(dir, took.bytes) ? took : undefined;
    },
    /** The row already standing on this work, or undefined. */
    standing: (key) => heldFor(dir, idOf(key)),
    /** Tells the Account Manager, once, why this work is held. */
    told: ({ key, why }) => {
      const { talks } = load();
      const hard = talksUnder(talks, idOf(key)).at(-1)?.notLifted;
      return tellHeld(dir, idOf(key), `${asNow(idOf(key), why)}${
        hard ? `; ${DEFECT}` : ''}`, job, undefined, talks);
    },
    async heard({ key, verdict, bytes, carried, prompt }) {
      const version = hash(bytes);
      const base = idOf(key);
      if (!verdict.believed) {
        keepRefused(dir, base, { bytes, prompt, taste: verdict.taste,
          underage: verdict.underage,
          why: verdict.words || verdict.change || '' });
        if (verdict.underage || verdict.taste === false) bar(dir, bytes);
      }
      const tag = versionTag(version);
      takes.set(base, takeWork(`${tag} the take judged last`, bytes));
      const store = load();
      let { id, open } = talkFor(store.talks, base, version);
      const due = talksUnder(store.talks, base).at(-1);
      if (ordered(due)) {
        // only a take whose writer had the ruling's words is its act; a
        // caller that says nothing of it (a film's shot) is not held to it
        // nor is a take already read: a filed one read again on a rerun
        // a take already judged on the ruling is not judged again
        if (talksUnder(store.talks, base).some((x) => spokeOf(x, version))
          || ruledRefusals(dir, base).some((x) => x.version === version)
          || (carried !== undefined && carried !== ordered(due))) {
          holdSpent(store, base);
          return toMaker(due);
        }
        if (!await judgeRuled(store, due, verdict, version, base)) {
          holdSpent(store, base);
          return toMaker(due);
        }
        id = `${base}#${talksUnder(store.talks, base).length + 1}`;
        open = false;
      }
      if (verdict.believed && !open) return closed(base);
      const refusal = verdict.taste === undefined || verdict.believed
        ? undefined : verdict.taste ? 'taste' : 'hard';
      const t = await settleSoFar(store.talks, { ...spec(store, id,
        `${tag} A take was handed over to be judged.`, refusal),
      event: 'opener', again: handed(version), act: later,
      read: (t) => reading(verdict, t) });
      if (goesOn(t)) closed(base);
      return toMaker(t);
    },
    /** No take left: the manager rules, and both have the ruling. Gives
     * the ruling's words where the work does not stand. */
    async spent({ key }) {
      const store = load();
      const had = talksUnder(store.talks, idOf(key)).at(-1);
      if (!had || had.state === 'confirmed') return toMaker(had);
      const t = await settle(store.talks, { ...spec(store, had.id,
        had.question), spent: true, act: later });
      return toMaker(await unliftable(store, t));
    },
    async replaced({ key, by }) {
      const store = load();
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
      return settle(store.talks, { ...spec(store, id, had.question),
        act: async (order, t) => ({ event, words: await say(t, order) }),
        read: async (t) => settledSaid((await door({ model:
          modelOfAgent(JUDGE), task: `You refused a take: ${refusal(t)}\n${
            event}\nAnswer one JSON object: {"settled":true|false,"words":`
          + `"…"}. ${holds('approval', 'change')}` })).text),
        again: (_, now) => say(now) });
    },
  };
  // what writes a talk takes its turn on that work; one that never stops
  // changing holds, and tells so
  return inTurns(port, ['heard', 'spent', 'replaced'],
    (a) => `${path.resolve(dir)} ${idOf(a.key)}`, (a, e) => {
      const base = idOf(a.key);
      const why = e.lockWait ? e.message : 'the talk keeps changing while '
        + 'the work waits on it: nothing more was written';
      throw heldError(tellHeld(dir, base, why, job, undefined,
        load().talks), how(base));
    });
}
