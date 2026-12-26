// The chat-reply channel (org/talk-channels.json): the reviewer whose
// points changed a reply to a client reads the changed reply before it
// is sent. The client waits, so after two rounds the manager above both
// rules; the maker applies the ruling and both sides confirm having it.
import { LoopRefusal } from './gen-loop-config.mjs';
import { ruling, seatsOf, TALK_FORM, verdict } from './gen-loop-talk.mjs';
import { askUntil, SILENT, silentHeld } from './talk-ruling.mjs';
import { LATER, settle, talkProblems, unsettled } from './talks.mjs';
import { tagOf } from './chat-kept.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { askerCheck } from './talk-seat.mjs';

export const CHAT_ROUNDS = 2;

/** The checker's yes or no on the reply as it now is. Silent in every
 * asking: the talk is held for the clock, which asks it once a wake. */
async function checkerRead(t, ask, save) {
  if (silentHeld(t)) return LATER;
  const v = await askUntil(t, t.asker, ask, (reply) => {
    try { return verdict(reply); } catch { return undefined; }
  }, save);
  if (v) return v;
  t.turns.push({ by: t.asker, kind: 'event', text: SILENT,
    at: new Date().toISOString(), refusal: true, silent: true });
  await save?.();
  return LATER;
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
  const open = talks.length && unsettled(talks.at(-1));
  let text = o.reply;
  const points = JSON.stringify(o.points);
  const shown = (t) => `--- your points ---\n${points}\n\n--- the talk `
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
  const id = open ? talks.at(-1).id : `${ctx.job ?? 'chat'}/reply-${
    o.book.tag.slice(0, 8)}-${tagOf(o.reply).slice(0, 8)}`;
  const spec = {
    id, channel: 'chat-reply',
    opener: reviewer, answerer: maker, about: o.points
      .map((p) => p.what).join('; '),
    answer: open ? undefined : o.words, rounds: CHAT_ROUNDS,
    material: () => text,
    read: (t) => checkerRead(t, () => o.say(reviewer, cfg.models.review,
      TALK_FORM.confirm, shown(t)), save),
    again: async (what) => (await adjust(what)).words,
    rule: (t) => say(t.ruler, TALK_FORM.rule, ruling(t.ruler, shown(t))),
    // the reviewer reads the ruled reply; on a no the earlier one stands
    act: onNewWork(() => text, async (order, t) => {
      const was = text;
      if ((await adjust(order)).refused) {
        throw new LoopRefusal('the ruling was not applied to the reply');
      }
      if (text !== was && !await askerCheck(t, (task) => o.say(reviewer,
        cfg.models.review, TALK_FORM.confirm, task),
      { ruling: order, reply: text }, save)) text = was;
    }, { free: true }),
    have: (who, t) => say(who, TALK_FORM.have,
      `--- the ruling ---\n${t.answer}\n\n--- the reply now ---\n${text}`),
    save,
  };
  let done;
  try {
    done = await settle(talks, spec);
  } finally { await rows(o, talks); }
  // a reply the talk still holds is not sent
  if (unsettled(done)) {
    throw new LoopRefusal(talkProblems([done]).join('; '));
  }
  return { text, talk: done.id };
}

/** One row for a held reply talk, gone once it confirms: filed through
 * the one door (talk-unfinished), and by the run that found it held. */
async function rows(o, talks) {
  const { book, ctx } = o;
  if (!book.dir || !talks.length) return;
  const last = talks.at(-1).id;
  try {
    await unfinished({ talks, save: book.save, order: book.order,
      matter: book.order, dir: book.dir, of: (t) => t.id === last });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
}
