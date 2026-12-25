// The make-judge channel (org/talk-channels.json): the judge of a made
// thing opens with its own faults, sees them again on every new version
// and alone confirms. No make is bought past the two allowed: then the
// maker answers in words. After three rounds the manager above both
// rules whether the thing is used.
import { LoopRefusal } from './gen-loop-config.mjs';
import { ruling, seatsOf, TALK_FORM, verdict } from './gen-loop-talk.mjs';
import { ruledStop } from './judge-talk.mjs';
import { spoken } from './seat-words.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { askerCheck } from './talk-seat.mjs';
import { LATER, settle, unsettled } from './talks.mjs';

export const HELD_FOR = 'held for the Account Manager';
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
const ASK = 'Answer the judge in a few lines.';
const SPENT = `Event: no further make is bought. ${ASK}`;
const AGAIN = `Event: It was made again. ${ASK}`;
const SAME = 'Event: the sheet is unchanged, so nothing was made again. '
  + ASK;

/** `seats`: { say(seat, step, task, files), mend(plan, faults) }.
 * `make`: { count(), left(), made(), sheet(), again(points) }: `again` buys
 * a new version where one is left: { words, bought }, or null with none. */
export async function madeTalk(ctx, faults, make, seats) {
  const talks = ctx.record.talks;
  const id = madeTalkId(ctx.job);
  const had = talks.find((t) => t.id === id);
  if (had && !unsettled(had)) return had;
  const { maker, reviewer } = seatsOf(ctx);
  const put = (who, step, task, read) => spoken(
    (words) => seats.say(who, step, words), task, read);
  const read = (t) => spoken((words) => seats.say(reviewer, 'confirm',
    words, make.made().files), `${make.sheet()}\n\n--- the talk ---\n${
    said(t)}`, verdict).then((v) => {
    ctx.record.judged.push(v.settled ? [] : [{ what: v.words }]);
    return v;
  });
  const again = async (points) => {
    const got = await make.again(points);
    if (got?.words) return got.words;
    const what = got?.bought ? AGAIN : got ? SAME : SPENT;
    return put(maker, 'ack', `--- the judge holds ---\n${points}\n\n${what}`);
  };
  // the ruling's whole words reach the maker where a make is left; the
  // judge then reads what was made. No new make, or a no, and it is held.
  const made = onNewWork(() => String(make.count()), async (order) => {
    if (make.left()) await make.again(`The ruling, which you follow: ${order}`);
  });
  const act = Object.assign(async (order, t) => {
    const did = await made(order, t);
    if (did === LATER || did?.nothing) return did;
    const ok = await askerCheck(t, (task) => seats.say(reviewer, 'confirm',
      task, make.made().files), make.sheet(), () => seats.save(talks));
    ctx.record.judged.push(ok ? [] : [{ what: t.turns.at(-1).text }]);
    return ok ? did : { nothing: true };
  }, { counted: true });
  return settle(talks, {
    id, channel: 'make-judge', opener: reviewer, answerer: maker,
    about: faults.map((f) => f.what).join('; '), read, again,
    rule: (t) => put(t.ruler, 'rule', ruling(t.ruler,
      `${TALK_FORM.rule}${RULED}${make.left() ? ONCE_MORE : NONE}\n\n`
      + `--- the talk ---\n${said(t)}`),
    (reply) => reply),
    have: (who, t) => put(who, who === reviewer ? 'have' : 'ack',
      `--- the ruling ---\n${t.answer}`),
    save: seats.save, act,
  });
}

/** The words that refuse a thing the ruling stops. */
export function stopped(t, makes) {
  if (!ruledStop(t) || t.acted) return null;
  const last = t.turns.findLast((x) => ['ask', 'again'].includes(x.kind));
  return new LoopRefusal(`${HELD_FOR}: made ${makes} times and still `
    + `faulty: ${last.text}`);
}
