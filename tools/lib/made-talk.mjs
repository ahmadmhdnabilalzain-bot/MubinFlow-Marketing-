// The make-judge channel (org/talk-channels.json): the judge of a made
// thing opens with its own faults, sees them again on every new version
// and alone confirms. No make is bought past the two allowed: then the
// maker answers in words. After three rounds the manager above both
// rules whether the thing is used.
import { liftSeat } from './talk-seats.mjs';
import { keptRefused, whyRefused } from './lift-gate.mjs';
import { createHash } from 'node:crypto';
import { markOf } from './really-changed.mjs';
import { rowsFor } from './gen-loop-part.mjs';
import { LoopRefusal } from './gen-loop-config.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { isTry } from './talk-held.mjs';
import { held, silentHeld } from './talk-ruling.mjs';
import { heldRowOf, ruling, seatsOf, TALK_FORM }
  from './gen-loop-talk.mjs';
import { ruledStop } from './judge-talk.mjs';
import { broken } from './talk-ruling.mjs';
import { watch } from './usage-watch.mjs';
import { answerOrFile, lastPoints, makerWords, MEND_NOTE, mendOrHold, quiet,
  readable } from './talk-quiet.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { LATER, settle, unsettled } from './talks.mjs';
import { holds } from './talk-say.mjs';

export const HELD_FOR = 'held for the Account Manager';
/** What `rebuy` answers when both makes are used. It is never LATER: the
 * maker then answers the judge in words and the talk goes on. */
export const NO_MAKE = Symbol('no make left');
const MADE_ON_RULING = 'It was made again on the ruling.';
// a job that makes one piece of many names it: its talk, row and release
// are that piece's alone
export const madeTalkId = (job) => (job.talkPiece
  ? `${job.id}:${job.talkPiece}/made` : `${job.id}/made`);

/** Talks kept under the job's shared name (before each piece had its own)
 * take the piece's: the same talk, with what it has used. */
export function ownTalks(talks, job) {
  const old = `${job.id}/made`, own = madeTalkId(job);
  let moved = false;
  for (const t of talks) {
    if (own === old || (t.id !== old && !t.id.startsWith(`${old}#`))) continue;
    t.id = `${own}${t.id.slice(old.length)}`;
    moved = true;
  }
  return moved ? old : undefined;
}

/** What was said, for a seat that reads the talk. */
const said = (t) => t.turns.map((x) => `${x.by} (${x.kind}): ${x.text}`)
  .join('\n');

const RULED = ' stands true: the thing is used as it stands; stands false: '
  + 'it is not used: ';
const ONCE_MORE = 'the maker follows your ruling in the one make that is '
  + 'left, and the judge reads what comes out.';
const NONE = 'it is held for the Account Manager and nothing more is '
  + 'bought.';

// what a maker with no words yet is told: what did happen, never more
const ASK = `Answer the judge. ${holds('answer')}`;
const SPENT = `Event: no further make is bought. ${ASK}`;
const AGAIN = `Event: It was made again. ${ASK}`;
const SAME = 'Event: the sheet is unchanged, so nothing was made again. '
  + ASK;

/** The judge's verdict on the thing as it stands, filed. */
function heard(ctx, make, faults) {
  ctx.record.judged.push(faults);
  make.read(faults);
}

/** The made thing as one mark: its content and what its files hold. */
const thing = (m) => markOf({ content: m?.content, files: (m?.files ?? [])
  .map((f) => (f?.bytes ? createHash('sha256').update(f.bytes)
    .digest('hex') : f)) });

/** A person released the talk since the try before this one. */
const releasedSince = (t) => {
  const last = t.turns.findLastIndex((x) => x.released);
  return last > (t.turns.map((x, i) => (isTry(x) ? i : -1))
    .filter((i) => i >= 0).at(-2) ?? last);
};

/** After a ruling: its whole words reach the maker where a make is left,
 * and the judge reads what was made. A make already bought on it, or not
 * yet read, is read and never bought again. No new make, or a no: held. A
 * judge who says nothing leaves it unread, for the clock. */
function ruledRemake(ctx, make, seats, reviewer) {
  /** The judge's own no on what was made on the ruling is on the talk. */
  const refused = (t) => t.turns.slice(t.turns
    .findLastIndex((x) => x.kind === 'ruling'))
    .some((x) => x.by === reviewer && x.kind === 'again');
  /** A make bought on the ruling, or on file, that nobody has read. */
  const pending = (t) => make.unread() || (make.replaced() !== undefined
    && !refused(t) && thing(make.made()) !== make.replaced());
  const remake = Object.assign(async (order, t) => {
    const freed = releasedSince(t);
    if (refused(t) && !freed) return { nothing: true };
    // bought on this ruling already: its verdict may be on file. A later
    // release buys again, once what is on file has been read
    if (make.replaced() === undefined || (freed && !pending(t))) {
      if (make.unread()) return { event: MADE_ON_RULING };
      if (!make.left()) return { nothing: true };
      const had = thing(make.made());
      const sent = [];
      try {
        await watch(sent, () => make.rebuy(
          `The ruling, which you follow: ${order}`, had));
      } catch (e) {
        return broken(e, sent);
      }
      if (make.replaced() !== had) return { nothing: true };
    }
    // the same thing again is no work: read as before, and not asked
    if (thing(make.made()) === make.replaced()) {
      if (make.unread()) make.read(ctx.record.judged.at(-1) ?? []);
      return { nothing: true };
    }
    return { event: MADE_ON_RULING };
  }, { counted: true });
  const act = checked(remake, async (t) => {
    const ok = await askerCheck(t, (task) => quiet(() => seats.say(reviewer,
      'confirm', task, make.made().files)), make.sheet(), () => seats.save());
    // not due yet is no verdict: the make stays unread
    if (ok !== LATER && !t.turns.at(-1).silent) {
      heard(ctx, make, ok ? [] : [{ what: t.turns.at(-1).text }]);
    }
    return ok;
  });
  // a make on file whose verdict the talk does not have: a run may die
  // between filing the verdict and saving the talk
  return Object.assign(act, { unread: pending });
}

/** The manager's ruling on a made thing; `left()`: a make can still be had. */
const madeRule = (seats, left) => (t) => quiet(() => seats.say(t.ruler,
  'rule', ruling(t.ruler, `${TALK_FORM.rule}`
    + `${RULED}${left() ? ONCE_MORE : NONE}\n\n--- the talk ---\n${said(t)}`)));

/** A side's word on the ruling, as given. */
const madeHave = (seats, reviewer) => (who, t) => quiet(() => seats.say(who,
  who === reviewer ? 'have' : 'ack', `--- the ruling ---\n${t.answer}`));

/** The two seats of a "stands", asked as the talk's other seats are. */
const madeLift = (seats) => liftSeat((s, task) => quiet(() => seats.say(s,
  'rule', task)));

/** A ruling given and not yet confirmed by both. */
const unheard = (t) => t.state !== 'confirmed'
  && t.turns.some((x) => x.kind === 'ruling');

/** Such a make talk on file: only the confirmation that is missing is asked,
 * before anything is made again; else TalkHeld. Carrying the ruling out,
 * and any talk not yet ruled, are the make's own. */
export function earlierMade(ctx, seats, left) {
  const id = madeTalkId(ctx.job);
  const { reviewer } = seatsOf(ctx);
  return unfinished({ talks: ctx.record.talks, save: seats.save,
    ...rowsFor(ctx), matter: id, nextRun: true,
    // a confirmed talk stays in sight, so that its row is removed
    // (one held for another reason is the make's own to refuse)
    // a ruled no that refuses the thing keeps its row as it is
    of: (t) => t.id === id && (unheard(t)
      || (t.state === 'confirmed' && !held(t)
        && !(ruledStop(t) && !t.acted))),
    lift: madeLift(seats),
    rule: madeRule(seats, left), have: madeHave(seats, reviewer) });
}

/** True where the maker was asked for words on the judge's last points and
 * gave none: the make on them is bought, only the words are owed. */
const wordsOwed = (t, maker, judge) => t.turns.slice(t.turns
  .findLastIndex((x) => x.by === judge && x.kind === 'again') + 1)
  .some((x) => x.by === maker && x.silent
    && !x.text.startsWith(MEND_NOTE));

/** `seats`: { say(seat, step, task, files), mend(plan, faults) }.
 * `make`: { left(), unread(), replaced(), read(faults), made(), sheet(),
 * rebuy(points, was) }:
 * `rebuy` buys a new version where one is left: { words, bought }, or
 * NO_MAKE;
 * `unread()` stays true, over runs, until `read` files the judge's verdict. */
export async function madeTalk(ctx, faults, make, seats) {
  const talks = ctx.record.talks;
  const id = madeTalkId(ctx.job);
  const had = talks.find((t) => t.id === id);
  const { maker, reviewer } = seatsOf(ctx);
  const row = { lift: madeLift(seats), rule: madeRule(seats, make.left),
    have: madeHave(seats, reviewer), save: () => seats.save() };
  if (had && !unsettled(had)) return heldRowOf(ctx, id, row);
  const read = async (t) => {
    const v = await answerOrFile(t, reviewer, () => seats.say(reviewer,
      'confirm', `${make.sheet()}\n\n--- the talk ---\n${said(t)}`,
      make.made().files), readable, row.save);
    if (v !== LATER) {
      heard(ctx, make, v.settled ? [] : [{ what: v.words }]);
    }
    return v;
  };
  const again = async (_, t) => {
    if (silentHeld(t)) return LATER;
    const points = lastPoints(t, reviewer);
    let what = ASK;
    if (!wordsOwed(t, maker, reviewer)) {
      const got = await mendOrHold(t, maker, () => make.rebuy(points),
        row.save, (e) => e.mend === true);
      if (got === LATER) return LATER;
      if (got === NO_MAKE) what = SPENT;
      else if (got.words) return got.words;
      else what = got.bought ? AGAIN : SAME;
    }
    return answerOrFile(t, maker, () => seats.say(maker, 'ack',
      `--- the judge holds ---\n${points}\n\n${what}`),
    makerWords, row.save);
  };
  const act = ruledRemake(ctx, make, seats, reviewer);
  const done = await settle(talks, {
    id, channel: 'make-judge', opener: reviewer, answerer: maker,
    material: () => ({ text: make.sheet(), files: make.made().files ?? [] }),
    // a talk taken up keeps its question: a thing not yet read has none
    about: had?.question ?? faults.map((f) => f.what).join('; '),
    read, again, ...row, act, nextRun: true,
  }).catch(async (e) => {
    await heldRowOf(ctx, id, row);
    throw e;
  });
  return heldRowOf(ctx, done.id, row);
}

/** The words that refuse a thing the ruling stops. */
export function stopped(t, makes) {
  if (keptRefused(t)) return new LoopRefusal(whyRefused(t.id));
  // a make that brought nothing back is still to be tried: nothing is said
  // nor of a ruling a side has not confirmed: the clock asks it first
  if (!ruledStop(t) || t.acted || t.state !== 'confirmed'
    || (t.broke && !held(t))) return null;
  const last = t.turns.findLast((x) => ['ask', 'again'].includes(x.kind));
  return new LoopRefusal(`${HELD_FOR}: made ${makes} times and still `
    + `faulty: ${last.text}`);
}
