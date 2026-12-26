// Where the talks of one reply are filed: by the chat, the seat that
// replies and the client message it answers, never by a print of the
// request, which a retry changes. One message, one talk.
import path from 'node:path';
import { LoopRefusal } from './gen-loop-config.mjs';
import { locked } from './gen-loop-lock.mjs';
import { keptDraft, tagOf } from './chat-kept.mjs';
import { talksAt } from './talks.mjs';
import { jobDir } from './usage.mjs';

/** The talks and kept draft of `message` in the chat of `ctx`; `seat`
 * tells apart the seats that answer it. The record holds `talks`. */
export function replyBook(ctx, seat, message) {
  // with no job yet, the client's own folder takes the talk and its row
  const own = ctx.root && ctx.client
    ? path.join(ctx.root, 'clients', ctx.client) : null;
  const dir = ctx.dir ?? (ctx.root && ctx.job
    ? jobDir(ctx.root, ctx.job) : own);
  const tag = tagOf(JSON.stringify([ctx.job, ctx.client, ctx.service,
    ctx.role, ctx.step, ctx.piece, seat, message ?? null]));
  const none = [];
  const held = dir
    ? talksAt(path.join(dir, 'talks', `chat-${tag}.json`))
    : { talks: none, save: undefined };
  // what a held row is filed under: never none
  const order = ctx.job ?? ctx.client ?? (dir && path.basename(dir));
  return { ...held, tag, dir, order, draft: keptDraft(dir, tag) };
}

/** A review that may open a talk needs a folder to keep it in: without
 * one the run stops before anything is bought. */
export function needsFolder(book) {
  if (book.save) return;
  throw new LoopRefusal('no folder to keep this reply\'s talk in (name a '
    + 'dir, or a jobs root and job): nothing is bought or sent');
}

/** `fn` alone on this reply's files: two asks at once lose no talk. */
export const alone = (book, fn) => (book.dir ? locked(path.join(book.dir,
  'locks', `chat-${book.tag}.lock`), fn) : fn());

/** A session reply names the client message it answers: none is guessed. */
export function needsMessage(name) {
  if (name) return;
  throw new LoopRefusal('this chat reply names no client message (the desk '
    + 'turn, or withUsage { message }): nothing is bought or sent');
}
