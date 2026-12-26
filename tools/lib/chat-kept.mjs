// The accepted draft and review of a reply whose talk is not closed, kept
// beside the talk: a later try asks only what is open and buys nothing
// again. A newer client message gets a new draft.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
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
