// The make-judge channel (org/talk-channels.json): the judge of a made
// thing opens with its own faults, sees them again on every new version
// and alone confirms. No make is bought past the two allowed: then the
// maker answers in words. After three rounds the manager above both
// rules whether the thing is used. Every message here holds the points of
// its kind (org/talk-content.json) before it is filed or acted on.
import { LoopRefusal } from './gen-loop-config.mjs';
import { ruling, seatsOf, TALK_FORM } from './gen-loop-talk.mjs';
import { ruledStop } from './judge-talk.mjs';
import { spoken } from './seat-words.mjs';
import { HAD, RULING, sent, taken, VERDICT, whole }
  from './talk-road.mjs';
import { dataOf } from './talk-say.mjs';
import { askerCheck } from './talk-seat.mjs';
import { settle, unsettled } from './talks.mjs';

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

// what the maker is told: what did happen, never more
const SPENT = 'Event: no further make is bought. Answer the judge.';
const AGAIN = 'Event: It was made again. Show the judge the work.';
const SAME = 'Event: the sheet is unchanged, so nothing was made again. '
  + 'Answer the judge.';
const MAKER_NO = { field: 'kind', of: { disagree: 'disagree',
  question: 'question', blocked: 'blocked' } };

/** The judge's verdict on the thing as it stands, filed. */
function heard(ctx, make, faults) {
  ctx.record.judged.push(faults);
  make.read(faults);
}

/** The two seats' messages on this road. */
function road(ctx, make, seats) {
  const { maker, reviewer } = seatsOf(ctx);
  const ask = (who, step, files) => (task) => spoken(
    (words) => seats.say(who, step, words, files), task);
  const toMaker = { from: 'reader', to: 'maker' };
  const faults = async (list) => (await sent(
    ask(reviewer, 'confirm', make.made().files), 'change',
    `Say your faults to ${maker} as changes.\n\n--- your faults ---\n`
    + `${list}\n\n${make.sheet()}`, toMaker)).text;
  const judge = (task) => whole(
    ask(reviewer, 'confirm', make.made().files), VERDICT, task, toMaker);
  const verdict = async (t) => {
    const task = `${TALK_FORM.confirm}\n${make.sheet()}\n\n--- the talk `
      + `---\n${said(t)}`;
    const got = await judge(task);
    if (!got.message) {
      throw new LoopRefusal(`the confirmation is not whole: ${
        got.holes.join(' ')}`);
    }
    const { settled } = got.message;
    heard(ctx, make, settled ? [] : [{ what: got.text }]);
    return { settled, words: got.text };
  };
  const restated = (points, from, sender) => taken(points, { from,
    maker: ask(maker, 'ack'), sender: ask(sender, 'confirm') });
  return { maker, reviewer, ask, faults, judge, verdict, restated };
}

/** A round's answer: the next make where one is left, said whole. */
const rounds = (make, to) => async (points) => {
  const full = make.left()
    ? await to.restated(points, 'reader', to.reviewer) : points;
  const got = await make.again(full);
  const what = got?.bought ? AGAIN : got ? SAME : SPENT;
  return (await sent(to.ask(to.maker, 'ack'),
    got?.bought ? 'work' : MAKER_NO,
    `--- the judge holds ---\n${full}\n\n${what}\n${got?.words ?? ''}`,
    { from: 'maker', to: 'reader' })).text;
};

/** After a ruling: its whole words reach the maker where a make is left,
 * and the judge reads what was made. A make already bought on it and not
 * yet read is read, never bought again. No new make, or a no: held. A
 * judge's call that fails is the run's failure, and is asked again. */
function ruledRemake(ctx, make, seats, to) {
  return Object.assign(async (order, t) => {
    if (!make.unread()) {
      if (!make.left()) return { nothing: true };
      try {
        await make.again(await to.restated(
          `The ruling, which you follow: ${order}`, 'manager', t.ruler));
      } catch (e) {
        return { nothing: true, why: e.message };
      }
      if (!make.unread()) return { nothing: true };
    }
    const ok = await askerCheck(t, async (task) => {
      const got = await to.judge(task);
      return got.message ? JSON.stringify({
        settled: got.message.settled, words: got.text }) : '';
    }, make.sheet(), () => seats.save());
    heard(ctx, make, ok ? [] : [{ what: t.turns.at(-1).text }]);
    return ok ? { event: MADE_ON_RULING } : { nothing: true };
  }, { counted: true });
}

/** The manager's ruling and each side's word that it has it. One that is
 * never whole reads as none given; `lacking` keeps what it was sent back
 * with. */
function above(make, to, lacking) {
  const rule = async (t) => {
    // the brief, the client's own words and the work (the channel's seen)
    const shown = t.seen ? `\n\n--- shown to you ---\n${dataOf({
      brief: t.seen.brief, clientWords: t.seen.client ?? 'none on file',
      work: t.seen.work })}` : '';
    const got = await whole(to.ask(t.ruler, 'rule'), RULING, ruling(t.ruler,
      `${TALK_FORM.rule}${RULED}${make.left() ? ONCE_MORE : NONE}\n\n`
      + `--- the talk ---\n${said(t)}${shown}`),
    { from: 'manager', to: 'maker' });
    if (!got.message) {
      lacking.push(...got.holes);
      return '{}';
    }
    return JSON.stringify({ stands: got.message.stands, words: got.text });
  };
  const have = async (who, t) => {
    const from = who === to.maker ? 'maker' : 'reader';
    const step = who === to.maker ? 'ack' : 'have';
    const got = await whole(to.ask(who, step), HAD,
      `${TALK_FORM.have}\n\n--- the ruling ---\n${t.answer}`,
      { from, to: 'manager' });
    if (!got.message) return '{"unread":true}';
    return JSON.stringify({ confirmed: got.message.confirmed,
      words: got.text });
  };
  return { rule, have };
}

/** `seats`: { say(seat, step, task, files), mend(plan, faults) }.
 * `make`: { left(), unread(), read(faults), made(), sheet(), again(points),
 * held(why) }: `again` buys a new version where one is left:
 * { words, bought }, or null; `unread()` stays true, over runs, until
 * `read` files the judge's verdict; `held` files why the thing waits. */
export async function madeTalk(ctx, faults, make, seats) {
  const talks = ctx.record.talks;
  const id = madeTalkId(ctx.job);
  const had = talks.find((t) => t.id === id);
  if (had && !unsettled(had)) return had;
  const to = road(ctx, make, seats);
  const lacking = [];
  // a talk taken up keeps its question: a made thing not yet read has none
  const about = had?.question
    ?? await to.faults(faults.map((f) => f.what).join('; '));
  try {
    return await settle(talks, { id, channel: 'make-judge',
      opener: to.reviewer, answerer: to.maker, about, read: to.verdict,
      again: rounds(make, to), ...above(make, to, lacking),
      seen: () => ({ brief: ctx.job.task, work: make.sheet() }),
      save: seats.save, act: ruledRemake(ctx, make, seats, to) });
  } catch (e) {
    if (lacking.length) {
      make.held(`no whole ruling: ${[...new Set(lacking)].join(' ')}`);
    }
    throw e;
  }
}

/** The words that refuse a thing the ruling stops. */
export function stopped(t, makes) {
  if (!ruledStop(t) || t.acted) return null;
  const last = t.turns.findLast((x) => ['ask', 'again'].includes(x.kind));
  return new LoopRefusal(`${HELD_FOR}: made ${makes} times and still `
    + `faulty: ${last.text}`);
}
