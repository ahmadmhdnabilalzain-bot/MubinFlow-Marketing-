// Settles the chat talks of one folder, without drafting anything.
//
// The folder rule: the folder is the job's own (`ctx.dir`, else the job
// folder under the jobs root). In it a chat's talks are
// `talks/chat-<tag>.json`, the accepted draft of an open one is
// `chat-drafts/chat-<tag>.json`, and its held row is in the folder's
// order file, else its held.json.
//
//   const got = await settleChatTalks(dir);
//   // [{ talk: 'INT-intake-x/reply-1a2b3c4d', state: 'confirmed' }]
//
// A talk that confirms keeps its draft, marked, and the next try of that
// client message sends it with nothing bought. A silent seat is asked only
// when the clock is due.
import fs from 'node:fs';
import path from 'node:path';
import { keptDraft } from './chat-kept.mjs';
import { delivered, replyTalk } from './chat-talk.mjs';
import { LoopRefusal, loopConfig, reviewHeld } from './gen-loop-config.mjs';
import { talkSay } from './gen-loop-chat.mjs';
import { noteStuck } from './talk-unfinished.mjs';
import { talksAt, unsettled } from './talks.mjs';

const APPLY = 'You wrote this reply to a client. Apply the ruling to it and '
  + 'answer with the whole reply only.';

/** The chat talk files of a folder, by their tags. */
const tags = (dir) => {
  const at = path.join(dir, 'talks');
  return (fs.existsSync(at) ? fs.readdirSync(at) : [])
    .map((n) => /^chat-([0-9a-f]+)\.json$/.exec(n)?.[1]).filter(Boolean);
};
const bookOf = (dir, tag) => talksAt(path.join(dir, 'talks',
  `chat-${tag}.json`));

/** A talk about a reply is over once confirmed and its reply sent. */
const open = (t) => !!t && (unsettled(t) || !t.sent);

/** True where a chat talk of this folder is not over. */
export const hasOpenChat = (dir) => tags(dir)
  .some((tag) => open(bookOf(dir, tag).talks.at(-1)));

/** The chat talk `id` of this folder, or undefined. */
export const chatTalkOf = (dir, id) => tags(dir)
  .flatMap((tag) => bookOf(dir, tag).talks).find((t) => t.id === id);

async function one(dir, tag, o, cfg) {
  const book = bookOf(dir, tag);
  if (!open(book.talks.at(-1))) return undefined;
  const draft = keptDraft(dir, tag);
  const off = reviewHeld(cfg);
  const kept = draft.read() ?? (off ? null
    : await remade(dir, { o, cfg, book, draft }));
  const ctx = { ...kept?.ctx, ...book.talks.at(-1).request?.ctx, dir };
  const order = ctx.job ?? ctx.client ?? path.basename(dir);
  if (kept && unsettled(book.talks.at(-1)) && !off) {
    await ask(dir, { tag, o, cfg, book, draft, kept, ctx, order });
  }
  const t = book.talks.at(-1);
  // held by something no seat answers: the row says what, and stays
  const why = (!unsettled(t) && 'passed, not sent')
    || (off && 'is held by a person\'s switch')
    || (!draft.read() && 'lost its draft: written again at the next try');
  if (why) noteStuck(t, { dir, order }, why);
  return { talk: t.id, state: t.state };
}

/** A direct reply whose draft is gone is written once more, from the
 * request kept on its talk, and then checked like any other. */
async function remade(dir, { o, cfg, book, draft }) {
  const last = book.talks.at(-1);
  const q = last.request;
  if (!q || last.remade || !unsettled(last)) return null;
  const say = talkSay(o, { ...q.ctx, dir }, { usd: 0 });
  const text = await say(q.ctx.role, cfg.models.draft, q.system ?? '',
    q.task);
  last.remade = true;
  await book.save();
  const value = { message: q.message, points: [{ what: last.question }],
    answer: { text, costUsd: 0, model: cfg.models.draft }, reviewed: true,
    ctx: q.ctx };
  draft.write(value);
  return value;
}

async function ask(dir, { tag, o, cfg, book, draft, kept, ctx, order }) {
  const say = talkSay(o, ctx, { usd: 0 });
  let text = kept.answer?.text ?? kept.said;
  const adjust = async (what) => {
    text = await say(ctx.role, cfg.models.draft, APPLY,
      `--- the ruling ---\n${what}\n\n--- the reply now ---\n${text}`);
    return { words: text, text };
  };
  try {
    const done = await replyTalk({ ctx, cfg, book: { ...book, dir, tag,
      order, draft }, points: kept.points, reply: text, words: text, say,
    adjust });
    const reply = kept.answer ? { answer: { ...kept.answer,
      text: done.text } } : { said: done.text,
      messages: [...kept.messages.slice(0, -1), done.text] };
    draft.write({ ...kept, ...reply, talk: done.talk });
  } catch (e) {
    if (!(e instanceof LoopRefusal)) throw e;
  }
}

/** `o`: { ask, config, orderFile }, as `chatAsk` takes them. */
export async function settleChatTalks(dir, o = {}) {
  const cfg = o.config ?? loopConfig();
  const out = [];
  for (const tag of tags(dir)) {
    const got = await one(dir, tag, o, cfg);
    if (got) out.push(got);
  }
  return out;
}

/** The replies to `ids` are stored for their client: each talk is marked
 * sent and its row goes. Safe to say again. */
export async function markSent(dir, ids) {
  for (const tag of tags(dir)) {
    const draft = keptDraft(dir, tag);
    const kept = draft.read();
    if (!kept || !ids.includes(kept.message)) continue;
    const book = { ...bookOf(dir, tag), dir, tag, draft,
      order: kept.ctx.job ?? kept.ctx.client ?? path.basename(dir) };
    await delivered(book, { ...kept.ctx, dir });
  }
}
