// The accepted draft and review of a reply whose talk is not closed, kept
// beside the talk: a later try asks only what is open and buys nothing
// again. A newer client message gets a new draft.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { unsettled } from './talk-state.mjs';
import { keepJson, readKept } from './talks.mjs';

export const tagOf = (text) => createHash('sha256').update(String(text))
  .digest('hex').slice(0, 16);

/** The kept draft of the chat filed as `tag` in the folder `dir`. */
export function keptDraft(dir, tag) {
  const file = dir && path.join(dir, 'chat-drafts', `chat-${tag}.json`);
  return {
    read: () => (file ? readKept(file, null) : null),
    write: (value) => file && keepJson(file, value),
    drop: () => file && fs.rmSync(file, { force: true }),
  };
}

/** `draft`, with the copy its talk holds: a lost draft file loses nothing
 * that was bought. The copy counts only until the reply is sent. */
export const backed = (draft, talks) => ({ ...draft, read: () => draft.read()
  ?? talks.findLast((t) => t.kept && !t.sent)?.kept ?? null });

/** Puts the copy of the draft on the talk just moved, and files it. */
export async function copied(book) {
  const value = book.draft.read();
  const last = book.talks.at(-1);
  if (!value || !last) return;
  last.kept = value;
  await book.save?.();
}

/** A delivered reply by the print of the whole request (`parts`: all the
 * draft saw, and the message's name where the caller gives one): the same
 * request again drafts nothing; anything else is a new request. */
export function deliveredReply(dir, parts) {
  const file = dir && path.join(dir, 'chat-done',
    `${tagOf(JSON.stringify(parts))}.json`);
  return {
    read: () => (file ? readKept(file, null) : null),
    write: (value) => file && keepJson(file, value),
  };
}

/** The kept draft of this client message, if its talk left one. */
export const keptFor = (book, message) => {
  const kept = book.draft.read();
  return kept?.message === message ? kept : null;
};

/** True where the kept words were read and confirmed already. */
export const passed = (book, kept) => !!kept?.talk && book.talks.some((t) =>
  t.id === kept.talk && !unsettled(t));

/** Where the kept words are not the reply tool's last, the tool is
 * given them: what is written is what was read. */
async function sayKept(r, kept) {
  const words = kept.said ?? kept.messages.join('\n\n');
  const last = kept.calls.findLast((c) => typeof c.input?.say === 'string');
  if (last && words && last.input.say !== words) {
    await r.dispatch(last.name, { ...last.input, say: words }, true);
  }
}

/** A kept run again, its tool calls repeated and nothing bought. */
export async function replay(r, kept) {
  for (const c of kept.calls) await r.dispatch(c.name, c.input, c.again);
  await sayKept(r, kept);
  return { end: { ...kept.end, costMicros: 0 }, messages: kept.messages,
    said: kept.said };
}

/** A delivered reply said again: its calls and words, nothing bought. */
export async function sayAgain(r, sent, rec, o) {
  await replay(r, sent);
  for (const m of sent.messages) {
    r.emit({ kind: 'message', text: m });
  }
  const record = { ...rec, ...sent.record };
  o.onRecord?.(record);
  return { ...sent.end, costMicros: 0, loop: record };
}
