// Where the talks of one chat are filed: by the chat and the seat that
// replies, never by a print of the request, which a retry changes.
import path from 'node:path';
import { LoopRefusal } from './gen-loop-config.mjs';
import { keptDraft, tagOf } from './chat-kept.mjs';
import { talksAt } from './talks.mjs';
import { jobDir } from './usage.mjs';

/** The talks and kept draft of the chat of `ctx`; `seat` tells apart the
 * seats that answer in one chat. The reply's record holds `talks`. */
export function replyBook(ctx, seat) {
  // with no job yet, the client's own folder takes the talk and its row
  const own = ctx.root && ctx.client
    ? path.join(ctx.root, 'clients', ctx.client) : null;
  const dir = ctx.dir ?? (ctx.root && ctx.job
    ? jobDir(ctx.root, ctx.job) : own);
  const tag = tagOf(JSON.stringify([ctx.job, ctx.client, ctx.service,
    ctx.role, ctx.step, ctx.piece, seat]));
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
