// The talks of the tools road, by the one rule of the app (engine
// talks.ts). A record keeps its talks in `talks`; while one is not
// confirmed the step is not done and nothing of it is delivered.
//
// A channel is this: `settle(record.talks ??= [], { id, channel,
// opener, answerer, about, answer | handed, read, again, rule, have, save })`;
// `answer` is the answerer's own words, `handed` what the code states it did.
// Every function is the seat's own call; nothing is confirmed in its
// place.
//   read(talk, answer)  the opener, shown the answer: { settled, words }
//   again(words, talk)  the answerer answers what is still open: its own
//                       words, or { event, words? } where it handed work over
//   rule(talk)          the manager above both, after three rounds
//   have(who, talk)     each side, shown the ruling, confirms having it:
//                       { confirmed, words } (HAVE_ASK); only a yes counts
//   spent               the caller's tries are spent: the ruling is due now
// Every turn is on file as it happens: written whole to a file beside and
// renamed over (`keepJson`), read back by `readKept`, so a run that dies
// goes on from the last turn. `work()`, where given, is filed with the
// turn: what the caller must have to go on.
//
// The engine is TypeScript: the tool that runs this loads tsx at its own
// entry, never here (tools/web-imports.test.mjs).
//
// A seat that has not acted yet answers LATER (null): the talk is kept
// as it stands, holding the work, and a later run goes on. Where the
// answer is itself a later act, `answer` is left out.
import { askerOwes } from './talk-asker.mjs';
import { leftToClock } from './talk-left.mjs';
import { NotDue, runTime, silentCall } from './talk-ask.mjs';
import { asTalk, setKeepable } from './paid-held.mjs';
import { aloneOf, objectOf, settledOf, worded } from './strict-answer.mjs';
import { allJobs } from './held-rows.mjs';
import { fromList, homed, homeOf, atHome } from './talk-home.mjs';
import { rowClosed, talkRow } from './talk-row.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { fileSaid, onFile } from './work-print.mjs';
import { readAs, writeRead } from './file-lock.mjs';
import { FULL, UNCLEAR_ASK } from './talk-hollow.mjs';
import { holds } from './talk-content.mjs';
import { Unpointed } from './talk-door.mjs';
import { copyOf, leftOut, onRecord, onRoster, pointTurns, unfiled }
  from './talk-points.mjs';
import { leaseTalk } from './talk-lease.mjs';
import { parseJson } from './own-record.mjs';
import { spokenOf, unsaid } from './said-words.mjs';
import { carryOut, confirmHad, failedTries, ruling, silentHeld }
  from './talk-ruling.mjs';
import { due, woken } from './talk-due.mjs';
import { rulerAsks } from './talk-manager.mjs';
import { ruledText, unasked, unlifted, unsettled, waits, replaced,
  stillHolds } from './talk-state.mjs';

export { onRoster };

let loaded;
export const talkRules = () => (loaded ??= Promise.all([
  import('../../packages/engine/src/marketing/talks.ts'),
  import('../../packages/engine/src/marketing/talk-verdict.ts'),
  import('../../packages/engine/src/marketing/talk-calls.ts'),
]).then(([rules, verdict, calls]) => ({ ...rules,
  marketingTalkReader: calls.marketingTalkReader,
  marketingTalkForced: verdict.marketingTalkForced })));

/** A move not made yet. */
export const LATER = null;
/** A guard against a runaway reply, never a length to write to: a turn
 * over it is refused aloud, and nothing is ever cut. */
export const TALK_CHARS = 100_000;

/** `text` as it is, or a throw that says why it is not taken. */
export function whole(text, who) {
  if (text.length > TALK_CHARS) {
    throw new Error(`talk: ${who} gave ${text.length} characters, above the `
      + `${TALK_CHARS} a turn may hold; nothing is cut`);
  }
  return text;
}

export { FULL };

export { unsettled };

/** Who was asked to rule and gave none, where that is what holds it. */
const noRuling = (t) => (t.ruler && rulerAsks(t) > 0
  && !t.turns.some((x) => x.kind === 'ruling')
  ? ` (${t.ruler} was asked to rule and gave none)` : '');

/** A side that has said no since the ruling, in its whole words, the one
 * who asked first: the other side's yes closes nothing. */
const stillAsked = (t) => {
  if (!t.ruler) return '';
  for (const who of [t.asker, t.to]) {
    const last = t.turns.findLast((x) => x.by === who && x.kind !== 'event');
    if (last?.kind === 'again') return ` (${who} still asks: ${last.text})`;
  }
  return '';
};

/** Why an unconfirmed talk rests. One side's standing no is told before
 * the other's silence, which the clock asks about by itself. */
const whyOpen = (t) => {
  if (!silentHeld(t)) return noRuling(t) || stillAsked(t);
  const mute = t.turns.findLast((x) => x.refusal);
  const asks = stillAsked(t);
  return asks && !asks.startsWith(` (${mute.by} `) ? asks : ` (${mute.text})`;
};

const heldBy = (t) => {
  // another build is on its way through: that is what is waited for
  if (unlifted(t) && t.judging) return 'waiting: a new build is being judged';
  if (unlifted(t)) return 'ruled "stands", not lifted';
  if (unasked(t)) return 'ruled "stands", not yet looked at';
  if (!waits(t)) return `${t.state}, not confirmed${whyOpen(t)}`;
  if (onFile(t)) return `held: ${fileSaid(t)}`;
  const tries = failedTries(t);
  return `ruled and not acted on${tries ? ` (${tries})` : ''}: the ruling is "${
    t.turns ? ruledText(t) : ''}"`;
};

/** Why talks still hold the work; [] when every one is confirmed. */
export const talkProblems = (talks) => (!Array.isArray(talks)
  ? ['no talks on the record: nothing was confirmed']
  : stillHolds(talks).map((t) => (replaced(t)
    ? `replaced, not yet judged: ${t.id}`
    : `talk ${t.id}: ${t.asker} with ${t.to} is ${heldBy(t)}`)));

/** What `file` keeps; `empty` where there is none. A file that cannot
 * be read may hold a talk, so nothing starts over on it. */
export function readKept(file, empty) {
  if (!fs.existsSync(file)) return readAs(empty, '');
  try {
    const filedBytes = fs.readFileSync(file, 'utf8');
    return readAs(homed(parseJson(filedBytes, file), file), filedBytes);
  } catch (e) {
    throw new Error(`talk: ${file} is half written or broken (${e.message}); `
      + 'mend it by hand, nothing is started over', { cause: e });
  }
}

/** Files `value` whole: a reader meets the old file or the new one. */
export function keepJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeRead(file, value, `${JSON.stringify(value, null, 1)}\n`);
  homed(value, file);
}

/** The talks filed at `file` (a list), and how they are saved. */
export function talksAt(file) {
  const talks = atHome(readKept(file, []), { file });
  return { talks, save: () => keepJson(file, talks) };
}

/** What every seat shown a ruling is asked, after the ruling. */
export const HAVE_ASK = 'Reply with one JSON object only: {"confirmed": '
  + 'true or false, "words": "exactly what you will change and how, in your '
  + 'own words, or your question about the ruling"}. Ask yourself: can you '
  + 'do this without guessing? The ruling stands; you do not refuse it. '
  + '"confirmed": true only if you can. "confirmed": false means the ruling '
  + 'does not tell you: put your question in "words", and the manager '
  + `answers it in full. ${UNCLEAR_ASK} ${FULL} ${
    holds('answer', 'question')}`;
/** What the manager above both is asked, after what was said. */
export const RULE_ASK = 'Reply with one JSON object only: {"stands": true or '
  + 'false, "words": "your ruling; where it does not stand, what the maker '
  + 'must now do"}. stands true: the work goes on as it is. stands false: the '
  + `maker does what you say before anything goes on or is paid. ${FULL} ${
    holds('decision', 'decision')}`;

export { worded };

/** The ruling as the seat gave it, text or object; null without a flag. */
export function ruleOf(reply) {
  // stands or not, a ruling counts only alone: its words send work on
  const got = typeof reply === 'string' ? objectOf(reply) : undefined;
  const o = got ? !got.beside && got.value : reply;
  const said = worded(o?.words) ? o.words.trim() : '';
  return typeof o?.stands === 'boolean' && said
    ? { stands: o.stands, words: said } : null;
}

/** The manager's answer to a take-back question, in a field of its own:
 * "stands" is never read as one, and anything but a true `takeBack` keeps
 * the decision. null where the manager said nothing. */
export function takeBackOf(reply) {
  let o = reply;
  if (typeof reply === 'string') o = aloneOf(reply);
  return worded(o?.words)
    ? { takeBack: o.takeBack === true, words: o.words.trim() } : null;
}

/** A side's reply to a ruling, as its seat gave it: text or the object
 * read from it. Without the flag it is words that confirm nothing. */
export function haveOf(reply) {
  let o = reply;
  if (typeof reply === 'string') {
    const got = objectOf(reply);
    // a yes counts only alone; a no may stand by words and say "fault"
    const no = got.value?.confirmed === false
      && String(got.value.verdict ?? '').toLowerCase() === 'fault';
    o = got.value && (!got.beside || no) ? got.value : undefined;
    if (!o) return { confirmed: false, words: reply.trim(), unread: true };
  }
  return { confirmed: o?.confirmed === true,
    // marks alone are no words
    words: worded(o?.words) ? o.words.trim() : '',
    ...(typeof o?.confirmed !== 'boolean' || o.unread
      ? { unread: true } : {}) };
}

/** May a door keep `answer` to `asked`? Only a ruling that can be read
 * and a side's yes are kept: after anything else, asking again must reach
 * the seat (a kept no would be replayed on a released talk). */
export function keepable(asked, answer) {
  // an opener's reading of an answer is settled or not, in its own words
  if (asked.includes('{"settled":true|false')) {
    return settledOf(answer) !== null;
  }
  if (asked.includes(RULE_ASK)) return ruleOf(answer) !== null;
  if (!asked.includes(HAVE_ASK)) return true;
  const h = haveOf(answer);
  return h.confirmed && !h.unread && h.words !== '';
}

setKeepable(keepable);

export const words = (v, what) => {
  if (typeof v !== 'string' || v.trim() === '') {
    throw new Error(`talk: ${what} gave no words`);
  }
  return whole(v.trim(), what);
};

const firstAnswer = (t) => t.turns.find((x) => x.kind === 'answer')?.text;

/** True where a confirmed talk was about something else: what is new
 * has not been confirmed and gets a talk of its own. A caller that only
 * takes a talk up again states neither. */
const moved = (t, spec) => !unsettled(t)
  && ((spec.about !== undefined && t.question !== words(spec.about, 'about'))
    || (spec.answer !== undefined
      && firstAnswer(t) !== words(spec.answer, 'answer'))
    || (spec.handed !== undefined && !t.turns.some((x) => x.kind === 'event'
      && x.text === words(spec.handed, 'the event'))));

/** The print of the work a talk is about, or null where it names none. */
const workPrint = (spec) => {
  // called on the spec: some of these read their own object, and a road
  // that only takes a talk up may hold no work to read
  let work;
  try {
    work = spec.material?.() ?? spec.work?.() ?? spec.shown?.();
  } catch (e) {
    if (!(e instanceof TypeError)) throw e;
  }
  return work === undefined ? null : printOf(work);
};

/** Puts the work's print on a confirmed talk; true where it changed. */
const stamp = (talks, i, spec) => {
  const print = talks[i].state === 'confirmed' ? workPrint(spec) : null;
  if (!print || talks[i].settledOn === print) return false;
  talks[i] = { ...talks[i], settledOn: print };
  // the copy is still the list's talk: it keeps the list's home
  fromList(talks, talks[i]);
  return true;
};

/** True where the call brings an answer the talk does not hold. */
const saysNew = (t, spec) => spec.answer !== undefined && !t.turns.some(
  (u) => u.text === words(spec.answer, 'answer'));

/** The talk that settled this very work, asked the same, or -1: finished
 * work, with nothing new said about it, gets no new number. A new fact, or
 * a finding the caller says is `found`, is put in a talk of its own. */
const settledOver = (talks, spec) => {
  if (spec.fact || spec.found) return -1;
  const base = spec.id.replace(/#\d+$/, '');
  const i = talks.findLastIndex((t) => t.id === base
    || t.id.startsWith(`${base}#`));
  const last = talks[i];
  if (!last?.settledOn) return -1;
  return !unsettled(last) && last.settledOn === workPrint(spec)
    && !saysNew(last, spec)
    && (spec.about === undefined || last.question === spec.about.trim())
    ? i : -1;
};

async function opened(r, talks, spec, at) {
  const done = settledOver(talks, spec);
  if (done >= 0) return done;
  const same = talks.filter((t) => t.id === spec.id
    || t.id.startsWith(`${spec.id}#`));
  const last = same.at(-1);
  if (last && !replaced(last) && !moved(last, spec)) {
    return talks.indexOf(last);
  }
  for (const id of [spec.opener, spec.answerer]) {
    if (!onRoster(id)) {
      throw new Error(`talk ${spec.id}: ${id} is not on the roster`);
    }
  }
  const id = last ? `${spec.id}#${same.length + 1}` : spec.id;
  // the place is taken before any await: talks opened side by side
  // would else all read the last one
  const i = talks.push(r.marketingTalkOpen({ id, client: spec.client ?? 'us',
    channel: spec.channel, opener: spec.opener, to: spec.answerer,
    question: words(spec.about, 'about'),
    ...(spec.event ? { event: spec.event } : {}),
    answered: spec.answer === undefined
      ? undefined : words(spec.answer, spec.answerer) }, at())) - 1;
  // work handed over as it opens: a new version may be handed over later
  const given = [spec.answer, spec.handed, spec.fact]
    .some((x) => x !== undefined);
  if (given || spec.event === 'opener' || spec.handedOver) {
    talks[i] = { ...talks[i], handed: true };
  }
  if (spec.handed !== undefined) talks[i] = handedOn(r, talks[i], spec, at);
  if (spec.fact) {
    talks[i] = r.marketingTalkEvent(talks[i], spec.answerer, spec.fact, at());
  }
  return i;
}

/** Work handed over as the talk opens: an event line, nobody's speech.
 * An open talk then stands to be confirmed. */
function handedOn(r, t, spec, at) {
  const fact = words(spec.handed, 'the fact');
  return t.state === 'open' ? r.marketingTalkHanded(t, fact, at()).talk
    : r.marketingTalkEvent(t, t.to, fact, at());
}

/** Each talk as last filed, to go back to where a turn is not pointed. */
const lastGood = new WeakMap();
const good = (talks, i) => lastGood.set(talks,
  { ...lastGood.get(talks), [i]: copyOf(talks[i]) });

async function kept(talks, i, spec) {
  // the points call needs the job the talk is filed for
  fromList(talks, talks[i]);
  await pointTurns(talks[i]);
  onRecord(talks[i]);
  if (spec.work) talks[i] = { ...talks[i], work: spec.work() };
  good(talks, i);
  await spec.save?.();
}

/** A "stands" on a talk filed outside this engine (the floor's), put to
 * the seats by the one function that sets a lift. `put` files the talk. */
export async function liftFiled(t, { lift, work, put }) {
  const talks = [t];
  onRecord(t);
  await liftOn(talks, 0, { lift, material: () => work,
    save: () => put(talks[0]) }, true);
  return talks[0];
}

/** The answerer's turn. What the code knows of its act is an event line;
 * only words its seat returned are filed as its speech. */
function answerOf(r, t, said, at) {
  if (said?.event === undefined) {
    return r.marketingTalkAnswer(t, t.to, words(said, t.to), at());
  }
  const fact = words(said.event, 'the fact');
  if (!said.words) return r.marketingTalkHanded(t, fact, at());
  const noted = r.marketingTalkEvent(t, t.to, fact, at());
  return r.marketingTalkAnswer(noted, t.to, words(said.words, t.to), at());
}

/** The one next move of a talk, made by the seat it waits for; LATER
 * where that seat has not acted. */
async function move(r, t, spec, at, file) {
  const ruled = (t.turns ?? []).some((x) => x.kind === 'ruling');
  if (t.ruler && !ruled) {
    return ruling(r, t, spec, at);
  }
  if (t.ruler) return confirmHad(r, t, spec, at, file);
  if (t.state === 'open') {
    const said = await asTalk(() => spec.again(t.turns.at(-1).text, t),
      t);
    return said === LATER ? LATER : answerOf(r, t, said, at);
  }
  // a silent asker is read again only when the clock has woken it
  if (silentHeld(t)) return LATER;
  let v = await asTalk(() => spec.read(t, t.answer), t);
  // a reply with no words of its own is asked once more
  if (typeof v?.settled === 'boolean' && spokenOf(v) === undefined) {
    const more = await asTalk(() => spec.read(t, t.answer,
      { wordsWanted: true }), t);
    // a reader of one call a run: what it gave is what there is
    if (more !== LATER) v = more;
  }
  if (v === LATER) return LATER;
  if (typeof v?.settled !== 'boolean') {
    throw new Error('talk: the opener did not say settled or not');
  }
  const said = spokenOf(v);
  // still none: the seat is silent, and code settles nothing for it
  if (said === undefined) {
    await silentCall(t, t.asker);
    await file(unsaid(t, t.asker, at()));
    return LATER;
  }
  return v.settled
    ? r.marketingTalkConfirm(t, t.asker, words(said, t.asker), at())
    : r.marketingTalkAgain(t, t.asker, words(said, t.asker),
      at());
}

/** Runs one talk as far as its seats act, to its confirmation. It is
 * kept in `talks` after each move, so a run that fails is taken up where
 * it stopped. */
export async function settle(talks, spec,
  at = () => new Date().toISOString()) {
  // the host's sweep leaves a talk alone for as long as a run works on it
  const at0 = homeOf(talks);
  const free = leaseTalk(spec.id, at0?.file ?? at0?.rows
    ?? (at0?.dir && path.join(at0.dir, 'order.json')));
  try {
    const turn = runTime.getStore()?.turn;
    return await runTime.run({ turn, instant: turn ?? at(), now: at },
      () => settled(talks, spec, at));
  } finally { free(); }
}

const sameTalk = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** What comes before the moves: a hold whose time has come is lifted,
 * and a talk with no try left goes up. */
async function takeUp(r, talks, i, spec, at) {
  // a talk held by silence whose time has come is asked before anything;
  // a call that only opens a talk has no one to ask, unless its act has
  // the asker's check and made work waits for it
  if ((spec.have || spec.read
    || (spec.act?.check && askerOwes(talks[i]))) && due(talks[i], at())) {
    const up = woken(talks[i], at());
    // a wake that lifts no hold writes nothing
    const lifted = up !== talks[i];
    talks[i] = up;
    if (lifted) await kept(talks, i, spec);
  }
  // the caller has no try left: the manager rules now
  if (spec.spent && !talks[i].ruler && talks[i].state !== 'confirmed') {
    talks[i] = r.marketingTalkForced(talks[i]);
    await kept(talks, i, spec);
  }
}

async function settled(talks, spec, at) {
  const r = await talkRules();
  const before0 = talks.length;
  const i = await opened(r, talks, spec, at);
  const fresh = talks.length > before0;
  if (!fresh) {
    onRecord(talks[i]);
    good(talks, i);
  }
  // a talk confirmed before this run is not held anew by a missing seat
  const before = talks[i].state === 'confirmed';
  const file = async (t) => {
    talks[i] = t;
    await kept(talks, i, spec);
  };
  try {
    try {
      // opening is a move too: a run that fails here finds the talk filed
      if (fresh) await kept(talks, i, spec);
      await takeUp(r, talks, i, spec, at);
      await moves();
    } catch (e) {
      if (!(e instanceof Unpointed)) throw e;
      const held = unfiled(talks[i], lastGood.get(talks)?.[i]);
      await file(leftOut(held, e, at()));
    }
    // before the row is looked at: what a "stands" did not lift has one
    await liftOn(talks, i, spec, !before);
  } finally {
    // however the road then stops (a throw, an exit code, a printed
    // line): a talk left ruled or silent has told, a closed one is off
    fromList(talks, talks[i]);
    // a row on the order in memory is saved with it
    const clock = await leftToClock(talks[i], at());
    if (told(talks[i], spec, clock)) await spec.save?.();
  }
  // the work may have moved since the move that confirmed it
  if (stamp(talks, i, spec)) await kept(talks, i, spec);
  return talks[i];

  async function moves() {
    while (talks[i].state !== 'confirmed' || r.marketingTalkDue(talks[i])) {
      let m = LATER;
      try {
        m = await (talks[i].state === 'confirmed' ? carryOut : move)(r,
          talks[i], spec, at, file);
      } catch (e) {
        if (!(e instanceof NotDue)) throw e;
      }
      if (m === LATER) break;
      if (!m.ok) throw new Error(`talk ${spec.id}: ${m.why}`);
      // the same talk would ask the same move again, and pay for it
      if (!m.stop && !m.held && sameTalk(talks[i], m.talk)) {
        throw new Error(`talk ${spec.id}: a move changed nothing`);
      }
      talks[i] = m.talk;
      // where a client waits, the matter goes up before the third round
      const again = m.talk.turns.filter((x) => x.kind === 'again').length;
      if (spec.rounds && !m.talk.ruler && again >= spec.rounds) {
        talks[i] = r.marketingTalkRaise(m.talk).talk;
      }
      stamp(talks, i, spec);
      await kept(talks, i, spec);
      if (m.stop) throw new Error(m.stop);
      if (m.held) break;
    }
  }
}

function told(t, { nextRun }, clock) {
  if (!unsettled(t)) return rowClosed(t);
  // a talk that only waits, with nowhere at all to file, wakes nothing
  if (t.ruler === undefined && !silentHeld(t)
    && !(clock && (homeOf(t) ?? allJobs()))) return false;
  talkRow(t, { nextRun, clock });
  return Boolean(homeOf(t)?.on);
}

/** A confirmed "stands": whether it lifts is asked once, on the talk, on
 * every road. A road that has no seats to ask lets nothing through;
 * `lift: 'own'` is a road whose own judge alone takes a finding back, and
 * `liftsOn` the ruling that lifts, where "does not stand" is the one. */
async function liftOn(talks, i, spec, fresh) {
  const t = talks[i];
  // where a "stands" is not what lifts, the talk says it was seen
  if (unasked(t) && (spec.lift === 'own' || spec.liftsOn === false)) {
    talks[i] = { ...t, lifted: 'own' };
    await kept(talks, i, spec);
    return;
  }
  if (spec.lift === 'own' || t.state !== 'confirmed'
    || t.stands !== (spec.liftsOn ?? true)
    || (t.lifted !== undefined && !t.liftWaits)) return;
  if (!spec.lift) {
    if (!fresh) return;
    talks[i] = { ...t, lifted: false,
      notLifted: 'no two seats can be asked on this road' };
    await kept(talks, i, spec);
    return;
  }
  const work = await (spec.material ?? spec.work ?? spec.shown)?.();
  const got = await spec.lift(t, { work, save: () => kept(talks, i, spec) });
  // while a seat is silent the piece is held all the same
  if (got.waiting) {
    talks[i] = { ...talks[i], lifted: false, liftWaits: true };
    await kept(talks, i, spec);
    return;
  }
  const { liftWaits: _, ...now } = talks[i];
  talks[i] = { ...now, lifted: got.lifted,
    ...(got.lifted ? { liftedBy: got.by, liftedWhat: got.what }
      : { notLifted: got.why }) };
  await kept(talks, i, spec);
}
