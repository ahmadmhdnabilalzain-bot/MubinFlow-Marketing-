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
import { held } from './talk-ruling.mjs';
import { ruling, seatsOf, TALK_FORM, verdict } from './gen-loop-talk.mjs';
import { ruledStop } from './judge-talk.mjs';
import { spoken } from './seat-words.mjs';
import { askerCheck } from './talk-seat.mjs';
import { settle, unsettled } from './talks.mjs';
import { holds } from './talk-say.mjs';

export const HELD_FOR = 'held for the Account Manager';
const MADE_ON_RULING = 'It was made again on the ruling.';
export const madeTalkId = (job) => `${job.id}/made`;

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

/** After a ruling: its whole words reach the maker where a make is left,
 * and the judge reads what was made. A make already bought on it and not
 * yet read is read, never bought again. No new make, or a no: held. A
 * judge's call that fails is the run's failure, and is asked again. */
function ruledRemake(ctx, make, seats, reviewer) {
  return Object.assign(async (order, t) => {
    if (!make.unread()) {
      if (!make.left()) return { nothing: true };
      const before = thing(make.made());
      try {
        await make.rebuy(`The ruling, which you follow: ${order}`);
      } catch (e) {
        return { nothing: true, why: e.message };
      }
      if (!make.unread()) return { nothing: true };
      // the same thing again is no work: read as before, and not asked
      if (thing(make.made()) === before) {
        make.read(ctx.record.judged.at(-1));
        return { nothing: true };
      }
    }
    const ok = await askerCheck(t, (task) => seats.say(reviewer, 'confirm',
      task, make.made().files), make.sheet(), () => seats.save());
    heard(ctx, make, ok ? [] : [{ what: t.turns.at(-1).text }]);
    return ok ? { event: MADE_ON_RULING } : { nothing: true };
  }, { counted: true });
}

/** The manager's ruling on a made thing; `left()`: a make can still be had. */
const madeRule = (ask, left) => (t) => ask(t.ruler, 'rule', ruling(t.ruler,
  `${TALK_FORM.rule}${RULED}${left() ? ONCE_MORE : NONE}\n\n`
  + `--- the talk ---\n${said(t)}`), (reply) => reply);

const asking = (seats) => (who, step, task, read) => spoken(
  (words) => seats.say(who, step, words), task, read);

/** A ruling given and not yet confirmed by both. */
const unheard = (t) => t.state !== 'confirmed'
  && t.turns.some((x) => x.kind === 'ruling');

/** Such a make talk on file: only the confirmation that is missing is asked,
 * before anything is made again; else TalkHeld. Carrying the ruling out,
 * and any talk not yet ruled, are the make's own. */
export function earlierMade(ctx, seats, left) {
  const id = madeTalkId(ctx.job);
  const { reviewer } = seatsOf(ctx);
  const ask = asking(seats);
  return unfinished({ talks: ctx.record.talks, save: seats.save,
    ...rowsFor(ctx), matter: id, nextRun: true,
    // a confirmed talk stays in sight, so that its row is removed
    // (one held for another reason is the make's own to refuse)
    of: (t) => t.id === id && (unheard(t)
      || (t.state === 'confirmed' && !held(t))),
    lift: liftSeat((s, task) => ask(s, 'rule', task, (r) => r)),
    rule: madeRule(ask, left),
    have: (who, t) => ask(who, who === reviewer ? 'have' : 'ack',
      `--- the ruling ---\n${t.answer}`) });
}

/** `seats`: { say(seat, step, task, files), mend(plan, faults) }.
 * `make`: { left(), unread(), read(faults), made(), sheet(), rebuy(points) }:
 * `rebuy` buys a new version where one is left: { words, bought }, or null;
 * `unread()` stays true, over runs, until `read` files the judge's verdict. */
export async function madeTalk(ctx, faults, make, seats) {
  const talks = ctx.record.talks;
  const id = madeTalkId(ctx.job);
  const had = talks.find((t) => t.id === id);
  if (had && !unsettled(had)) return had;
  const { maker, reviewer } = seatsOf(ctx);
  const ask = asking(seats);
  const read = (t) => spoken((words) => seats.say(reviewer, 'confirm',
    words, make.made().files), `${make.sheet()}\n\n--- the talk ---\n${
    said(t)}`, verdict).then((v) => {
    heard(ctx, make, v.settled ? [] : [{ what: v.words }]);
    return v;
  });
  const again = async (points) => {
    const got = await make.rebuy(points);
    if (got?.words) return got.words;
    const what = got?.bought ? AGAIN : got ? SAME : SPENT;
    return ask(maker, 'ack', `--- the judge holds ---\n${points}\n\n${what}`);
  };
  const act = ruledRemake(ctx, make, seats, reviewer);
  return settle(talks, {
    id, channel: 'make-judge', opener: reviewer, answerer: maker,
    material: () => ({ text: make.sheet(), files: make.made().files ?? [] }),
    // a talk taken up keeps its question: a made thing not yet read has none
    about: had?.question ?? faults.map((f) => f.what).join('; '),
    read, again,
    lift: liftSeat((s, task) => ask(s, 'rule', task, (r) => r)),
    rule: madeRule(ask, make.left),
    have: (who, t) => ask(who, who === reviewer ? 'have' : 'ack',
      `--- the ruling ---\n${t.answer}`),
    // with no make left the loop's own row says so (gen-loop-make)
    save: seats.save, act, nextRun: true,
  });
}

/** The words that refuse a thing the ruling stops. */
export function stopped(t, makes) {
  if (keptRefused(t)) return new LoopRefusal(whyRefused(t.id));
  if (!ruledStop(t) || t.acted) return null;
  const last = t.turns.findLast((x) => ['ask', 'again'].includes(x.kind));
  return new LoopRefusal(`${HELD_FOR}: made ${makes} times and still `
    + `faulty: ${last.text}`);
}
