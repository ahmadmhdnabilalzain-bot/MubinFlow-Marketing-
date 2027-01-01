// The chat-reply channel (org/talk-channels.json): the reviewer whose
// points changed a reply to a client reads the changed reply before it
// is sent. The client waits, so after two rounds the manager above both
// rules; the maker applies the ruling and both sides confirm having it.
import { liftSeat } from './talk-seats.mjs';
import { LoopRefusal, reviewHeld } from './gen-loop-config.mjs';
import { ruling, seatsOf, TALK_FORM, verdict } from './gen-loop-talk.mjs';
import { spoken } from './seat-words.mjs';
import { askUntil, onNewWork, Refused, SILENT, silent, silentHeld }
  from './talk-ruling.mjs';
import { LATER, settle, talkProblems, talksAt, unsettled }
  from './talks.mjs';
import { alone } from './chat-book.mjs';
import { due } from './talk-due.mjs';
import { copied, tagOf } from './chat-kept.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { askerCheck, checked } from './talk-seat.mjs';
import { filedWhole } from './talk-points.mjs';

export const CHAT_ROUNDS = 2;

/** The checker's yes or no on the reply as it now is. Silent in every
 * asking: the talk is held for the clock, which asks it once a wake. */
export async function checkerRead(t, ask, save, parse = (reply) => {
  try { return verdict(reply); } catch { return undefined; }
}) {
  if (silentHeld(t)) return LATER;
  const v = await askUntil(t, t.asker, ask, parse, save);
  if (v) return v;
  t.turns.push({ by: t.asker, kind: 'event', text: SILENT,
    at: new Date().toISOString(), refusal: true, silent: true });
  await save?.();
  return LATER;
}

/** The one rewrite a ruling buys. It is kept on the talk, with the reply
 * it would replace, until its reader has read it: never thrown away
 * unread, never written a second time. */
function ruledReply({ o, save, reviewer, cfg, get, set, adjust }) {
  let was;
  const write = onNewWork(get, async (order, t) => {
    if (t.unread) return set(t.unread.text);
    if ((await adjust(order)).refused) {
      throw new Refused('the ruling was not applied to the reply');
    }
    if (get() !== was) t.unread = { text: get(), was };
    await save();
  }, { free: true });
  const act = Object.assign((order, t) => {
    was = t.unread?.was ?? get();
    set(was);
    return write(order, t);
  }, write);
  const passes = async (t) => {
    // asked again on a later run, what is read comes from the talk alone
    if (t.unread) {
      was = t.unread.was;
      set(t.unread.text);
    }
    // unread or turned down, the earlier reply stands; only a spoken
    // word on the rewrite lets it go
    const had = t.turns.length;
    let yes = false;
    try {
      yes = await askerCheck(t, (task) => o.say(reviewer, cfg.models.review,
        TALK_FORM.confirm, task), { ruling: t.answer, reply: get() }, save);
    } finally {
      if (!yes) set(was);
    }
    if (yes || !t.turns.slice(had).some((x) => x.silent)) delete t.unread;
    return yes;
  };
  // read even where the run that made it used the last try
  return Object.assign(checked(act, passes),
    { unread: (t) => Boolean(t.unread) });
}

/** `o`: { ctx, cfg, book, points, reply, words (the maker's answer),
 * adjust(what) -> { words, text }, say(model, system, task) }. Gives
 * { text: the reply to send }. */
export async function replyTalk(o) {
  const { cfg, ctx } = o;
  const { maker, reviewer } = seatsOf({ cfg, job: { kind: 'text',
    madeBy: ctx.role } });
  const { talks, save } = o.book;
  // an unsettled talk is taken up with what is on file; after a settled
  // one, this answer is new and is read
  const open = talks.length && unsettled(talks.at(-1))
    && !talks.at(-1).replacedBy;
  // a reply corrected and not yet passed is kept on its talk
  const from = tagOf(o.reply);
  const kept = open ? talks.at(-1).mended : undefined;
  let text = kept?.from === from ? kept.text : o.reply;
  const points = JSON.stringify(o.points);
  const covers = o.covers?.length > 1 ? `\n\n--- it answers the client `
    + `messages ${o.covers.join(', ')} ---` : '';
  const shown = (t) => `--- your points ---\n${points}${covers}\n\n`
    + `--- the talk `
    + `---\n${t.turns.map((x) => `${x.by} (${x.kind}): ${x.text}`)
      .join('\n')}\n\n--- the reply now ---\n${text}`;
  // the reply goes to the talk as given: silence is filed there, and the
  // clock asks again and takes a silent manager's matter up
  const say = (who, system, task) => o.say(who,
    who === maker ? cfg.models.draft : cfg.models.review, system, task);
  const adjust = async (what) => {
    const a = await o.adjust(what);
    text = a.text;
    return a;
  };
  // an open talk is taken up; after a settled one, other words are
  // another talk, never the yes given to the earlier ones
  // the chat's own tag: two chats of one order never share a row
  const got = tagOf(o.reply);
  const id = open ? talks.at(-1).id : `${ctx.job ?? 'chat'}/reply-${
    String(o.book.tag).slice(0, 8)}-${got.slice(0, 8)}`;
  const spec = {
    id, channel: 'chat-reply',
    opener: reviewer, answerer: maker, about: o.points
      .map((p) => p.what).join('; '),
    answer: open ? undefined : o.words, rounds: CHAT_ROUNDS,
    material: () => text,
    read: (t) => checkerRead(t, () => o.say(reviewer, cfg.models.review,
      TALK_FORM.confirm, shown(t)), save),
    again: async (what) => (await adjust(what)).words,
    lift: liftSeat((seat, task) => o.say(seat, cfg.models.review,
      TALK_FORM.rule, task)),
    rule: (t) => say(t.ruler, TALK_FORM.rule, ruling(t.ruler, shown(t))),
    // the reviewer reads the ruled reply; on a no the earlier one stands
    act: ruledReply({ o, save, reviewer, cfg, get: () => text,
      set: (v) => { text = v; }, adjust }),
    have: (who, t) => say(who, TALK_FORM.have,
      `--- the ruling ---\n${t.answer}\n\n--- the reply now ---\n${text}`),
    save,
  };
  let done;
  try {
    done = await settle(talks, spec);
  } finally {
    const last = talks.at(-1);
    if (last && text !== o.reply) {
      last.mended = { from, text };
      await save?.();
    }
    if (o.book.draft) await copied(o.book);
    await rows(o, talks);
  }
  // a reply the talk still holds is not sent
  if (unsettled(done)) {
    throw new LoopRefusal(talkProblems([done]).join('; '));
  }
  // the words its reader has passed: other words are read again
  done.passed = tagOf(text);
  await o.book.save?.();
  return { text, talk: done.id };
}

/** One row for a held reply talk, gone once it confirms: filed through
 * the one door (talk-unfinished), and by the run that found it held. */
export async function rows(o, talks) {
  const { book, ctx } = o;
  if (!book.dir || !talks.length) return;
  // a talk about a reply ends only when the reply is delivered: the row
  // of one confirmed and not yet sent stays
  if (!unsettled(talks.at(-1)) && !talks.at(-1).sent) return;
  const last = talks.at(-1).id;
  try {
    await unfinished({ talks, save: book.save, order: book.order,
      matter: `${book.order} (draft: chat-drafts/chat-${book.tag}.json)`,
      dir: book.dir, of: (t) => t.id === last });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
}

/** The reply on this book reached its client: its talk is marked sent,
 * the draft goes and so does the row. Safe to say again. */
export async function delivered(book, ctx) {
  const last = book.talks.at(-1);
  if (last && !unsettled(last) && !last.sent) {
    last.sent = true;
    await book.save?.();
  }
  book.draft.drop();
  await rows({ book, ctx }, book.talks);
}

/** The reply made for older messages too closes their talks: each older
 * talk's reader is told it answers them all, and reads it as a new answer.
 * `talk()` is this reply's, `bookOf(id)` an older message's book. */
export async function coverOlder(talk, ids = [], name, bookOf) {
  for (const id of ids.filter((x) => x !== name)) {
    const book = bookOf(id);
    await alone(book, async () => {
      const last = replyTalkOf(book);
      const o = { ...talk(), book, covers: ids };
      if (!last || last.sent) return;
      if (!unsettled(last) && last.passed === tagOf(o.reply)) return;
      o.points = book.draft.read()?.points ?? [{ what: last.question }];
      const said = last.turns.findLast((t) => t.kind === 'answer')?.text;
      if (unsettled(last) && said !== o.reply) {
        last.turns.push({ by: last.to, kind: 'answer', text: o.reply,
          at: new Date().toISOString() });
        await filedWhole(last, { ...last, turns: last.turns.slice(0, -1) });
        await book.save?.();
      }
      await replyTalk(o);
    });
  }
}

/** A talk held by silence that the clock is not yet due to ask refuses
 * the run before anything is bought: a draft could not be sent. */
export function stillHeld(book) {
  const last = book.talks.at(-1);
  if (last && unsettled(last) && silent(last)
    && !due(last, new Date().toISOString())) {
    throw new LoopRefusal(`talk ${last.id} holds this reply: nothing is sent`);
  }
}

/** The latest talk on the reply's own points, not the answered check. */
export const replyTalkOf = (book) => book.talks.findLast((t) => !t.covers);

/** The reader of the reply's points reads words it has not passed. */
export async function rereadTalk(o, points) {
  const last = replyTalkOf(o.book);
  if (!last || last.passed === tagOf(o.reply)) return undefined;
  return replyTalk({ ...o, words: 'The reply changed after you passed it.',
    points: points.length ? points : [{ what: last.question }] });
}

/** A talk still unconfirmed on this reply, from an earlier run, holds it
 * where this run's review asked nothing: the checker reads the new words
 * and passes them in its own words, or they are not sent. */
export async function owedTalk(o) {
  const last = replyTalkOf(o.book);
  if (!last || !unsettled(last)) return undefined;
  if (reviewHeld(o.cfg)) {
    throw new LoopRefusal(`an earlier talk on this reply is not confirmed `
      + `(${last.id}), and the review is on hold: nothing is sent`);
  }
  return replyTalk({ ...o, points: [{ what: last.question }] });
}
