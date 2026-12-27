// The chat-reply channel (org/talk-channels.json): the reviewer whose
// points changed a reply to a client reads the changed reply before it
// is sent. The client waits, so after two rounds the manager above both
// rules; the maker applies the ruling and both sides confirm having it.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { LoopRefusal } from './gen-loop-config.mjs';
import { ruling, seatsOf, TALK_FORM, verdict } from './gen-loop-talk.mjs';
import { spoken } from './seat-words.mjs';
import { quiet } from './talk-quiet.mjs';
import { askUntil, SILENT, silentHeld } from './talk-ruling.mjs';
import { keepJson, LATER, readKept, settle, talkProblems, talksAt, unsettled }
  from './talks.mjs';
import { onNewWork, Refused } from './talk-ruling.mjs';
import { askerCheck } from './talk-seat.mjs';
import { jobDir } from './usage.mjs';

export const CHAT_ROUNDS = 2;

/** The talks of a reply: what the job's folder keeps, where there is
 * one. The reply's record holds this same list. */
export function replyBook(ctx, key) {
  // with no job yet, the client's own record takes the talk and its row
  const own = ctx.client && ctx.root
    ? path.join(ctx.root, 'clients', ctx.client) : null;
  const dir = ctx.dir ?? (ctx.root && ctx.job
    ? jobDir(ctx.root, ctx.job) : own);
  const talks = [];
  if (!dir) {
    return { talks, save: undefined, last: () => null, keep: () => {} };
  }
  const tag = createHash('sha256').update(key).digest('hex').slice(0, 16);
  const file = path.join(dir, 'talks', `chat-${tag}.json`);
  // the reply as it stands, beside the talks: a run that takes up a ruled
  // talk owes its confirmation, and buys no reply anew
  const reply = path.join(dir, 'chat-replies', `${tag}.json`);
  return { ...talksAt(file), last: () => readKept(reply, null),
    keep: (work) => keepJson(reply, work) };
}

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
  const say = (who, system, task, read) => spoken((words) => o.say(who,
    who === maker ? cfg.models.draft : cfg.models.review, system, words),
  task, read);
  const adjust = async (what) => {
    const a = await o.adjust(what);
    text = a.text;
    return a;
  };
  const done = await settle(talks, {
    id: `${ctx.job ?? 'chat'}/reply`, channel: 'chat-reply',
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
        throw new Refused('the ruling was not applied to the reply');
      }
      if (text !== was && !await askerCheck(t, (task) => o.say(reviewer,
        cfg.models.review, TALK_FORM.confirm, task),
      { ruling: order, reply: text }, save)) text = was;
    }, { free: true }),
    // a side that says nothing is filed so, and its row can be released
    have: (who, t) => quiet(() => say(who, TALK_FORM.have,
      `--- the ruling ---\n${t.answer}\n\n--- the reply now ---\n${text}`)),
    save,
  });
  // a reply the talk still holds is not sent
  if (unsettled(done)) {
    throw new LoopRefusal(talkProblems([done]).join('; '));
  }
  return { text };
}
