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
import { HAD, sent, taken, VERDICT, whole } from './talk-road.mjs';
import { settle, unsettled } from './talks.mjs';

export const HELD_FOR = 'held for the Account Manager';
export const madeTalkId = (job) => `${job.id}/made`;

/** What was said, for a seat that reads the talk. */
const said = (t) => t.turns.map((x) => `${x.by} (${x.kind}): ${x.text}`)
  .join('\n');

// both makes are bought by the time it is ruled: nothing is remade
const RULED = ' stands true: the thing is used as it stands; stands false: '
  + 'it is not used: it is held for the Account Manager and nothing more '
  + 'is bought.';

// what the maker is told: what did happen, never more
const SPENT = 'Event: no further make is bought. Answer the judge.';
const AGAIN = 'Event: It was made again. Show the judge the work.';
const SAME = 'Event: the sheet is unchanged, so nothing was made again. '
  + 'Answer the judge.';
const MAKER_NO = { field: 'kind', of: { disagree: 'disagree',
  question: 'question', blocked: 'blocked' } };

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
  const verdict = async (t) => {
    const got = await sent(ask(reviewer, 'confirm', make.made().files),
      VERDICT, `${TALK_FORM.confirm}\n${make.sheet()}\n\n--- the talk `
      + `---\n${said(t)}`, toMaker);
    const { settled } = got.message;
    ctx.record.judged.push(settled ? [] : [{ what: got.text }]);
    return { settled, words: got.text };
  };
  const again = async (points) => {
    const full = make.left() ? await taken(points, { from: 'reader',
      maker: ask(maker, 'ack'), sender: ask(reviewer, 'confirm') }) : points;
    const got = await make.again(full);
    const what = got?.bought ? AGAIN : got ? SAME : SPENT;
    return (await sent(ask(maker, 'ack'), got?.bought ? 'work' : MAKER_NO,
      `--- the judge holds ---\n${full}\n\n${what}\n${got?.words ?? ''}`,
      { from: 'maker', to: 'reader' })).text;
  };
  return { maker, reviewer, ask, faults, verdict, again };
}

/** The manager's ruling and each side's word that it has it. One that is
 * never whole reads as none given, and the talk's own counts hold it. */
function above(ask, maker) {
  const rule = async (t) => {
    const got = await whole(ask(t.ruler, 'rule'), { field: 'stands',
      of: { true: 'decision', false: 'decision' } }, ruling(t.ruler,
      `${TALK_FORM.rule}${RULED}\n\n--- the talk ---\n${said(t)}`),
    { from: 'manager', to: 'maker' });
    if (!got.message) return '{}';
    return JSON.stringify({ stands: got.message.stands, words: got.text });
  };
  const have = async (who, t) => {
    const from = who === maker ? 'maker' : 'reader';
    const step = who === maker ? 'ack' : 'have';
    const got = await whole(ask(who, step), HAD,
      `${TALK_FORM.have}\n\n--- the ruling ---\n${t.answer}`,
      { from, to: 'manager', ruled: true });
    if (!got.message) return '{"unread":true}';
    return JSON.stringify({ confirmed: got.message.confirmed,
      words: got.text });
  };
  return { rule, have };
}

/** `seats`: { say(seat, step, task, files), mend(plan, faults) }.
 * `make`: { plan(), made(), sheet(), left(), again(points) }: `again` buys
 * a new version where one is left: { words, bought }, or null. */
export async function madeTalk(ctx, faults, make, seats) {
  const talks = ctx.record.talks;
  const id = madeTalkId(ctx.job);
  const had = talks.find((t) => t.id === id);
  if (had && !unsettled(had)) return had;
  const to = road(ctx, make, seats);
  const about = had ? undefined
    : await to.faults(faults.map((f) => f.what).join('; '));
  return settle(talks, {
    id, channel: 'make-judge', opener: to.reviewer, answerer: to.maker,
    about, read: to.verdict, again: to.again, ...above(to.ask, to.maker),
    save: seats.save,
    // so no ruling asks a rework: stopped() refuses the thing
    act: null,
  });
}

/** The words that refuse a thing the ruling stops. */
export function stopped(t, makes) {
  if (!ruledStop(t)) return null;
  const last = t.turns.findLast((x) => ['ask', 'again'].includes(x.kind));
  return new LoopRefusal(`${HELD_FOR}: made ${makes} times and still `
    + `faulty: ${last.text}`);
}
