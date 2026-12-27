// The words that go out have passed every check in their last form. A
// check may have the reply mended, so all of them are gone round again
// until none changes it; a check skips words it has read. After two such
// rounds the reply is held, with its row.
import { LoopRefusal } from './gen-loop-config.mjs';
import { replyTalkOf, rows } from './chat-talk.mjs';
import { tagOf } from './chat-kept.mjs';

const ROUNDS = 2;
const HELD = 'The reply still changed after two more rounds of its checks.';

async function hold(book, ctx) {
  const t = book.talks.at(-1);
  t.turns.push({ by: t.asker, kind: 'event', text: HELD,
    at: new Date().toISOString(), refusal: true, stays: true });
  t.state = 'open';
  await book.save?.();
  await rows({ book, ctx }, book.talks);
  throw new LoopRefusal(`nothing is sent: ${HELD}`);
}

/** `checks` run in turn over the reply `text()` until a whole round
 * leaves it as it was. */
export async function lastChecks({ text, checks, book, ctx }) {
  for (let round = 0; ; round += 1) {
    const before = text();
    for (const check of checks) await check();
    if (text() === before) return;
    if (round === ROUNDS) await hold(book, ctx);
  }
}

/** True where the reviewer, or the reader of its points, passed exactly
 * these words. `read` holds the prints the review passed at once. */
export const wasRead = (read, book, words) => read.has(tagOf(words))
  || replyTalkOf(book)?.passed === tagOf(words);

/** Words nobody passed are read: by the reader of the points where there
 * is a talk, else by the review, whose points then open one. No branch
 * answers that there is nothing to read. */
export async function reviewerReads({ read, book, text, review, reread,
  open }) {
  const words = text();
  if (wasRead(read, book, words)) return;
  if (replyTalkOf(book)) return void await reread();
  const points = await review(words);
  if (points.length === 0) read.add(tagOf(words));
  else await open(points);
}

/** The one comparison right before a reply is stored and sent. */
export function mustBeRead(read, book, words) {
  if (wasRead(read, book, words)) return;
  throw new LoopRefusal('nothing is sent: no check has read these words');
}
