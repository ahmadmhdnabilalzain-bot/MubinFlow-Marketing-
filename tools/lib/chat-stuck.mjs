// A reply that cannot go out yet has its row at once, so that nobody
// waits untold; the row goes when the reply is let through.
import { seatsOf } from './gen-loop-talk.mjs';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { heldRow } from './held-row.mjs';

const matter = (book) => `chat-reply:${book.tag}`;

export function stuck(book, ctx, cfg, why) {
  if (!book.dir) return;
  const { reviewer } = seatsOf({ cfg, job: { kind: 'text',
    madeBy: ctx.role } });
  fileHeldIn(book.dir, heldRow({ order: book.order, matter: matter(book),
    seat: reviewer, why, at: new Date().toISOString() }));
}

export const unstuck = (book) => {
  if (book.dir) rowGoneIn(book.dir, matter(book));
};

/** `call`, with a row filed where it fails. */
export async function rowed(book, ctx, cfg, why, call) {
  try {
    return await call();
  } catch (e) {
    stuck(book, ctx, cfg, `${why}: ${e.message}`);
    throw e;
  }
}

/** Why `words` may not be sent: they show our workings. */
export async function showsInternals(words, tools) {
  const { marketingShowsInternals } = await import(
    '../../packages/contract/src/marketing-internals.ts');
  return marketingShowsInternals(words, tools?.map((t) => t.name));
}

/** What a reader of `answer` reads: where it is data a caller parses,
 * its strings, else the text as it stands. */
export function clientWords(answer) {
  const data = /[[{][\s\S]*[\]}]/.exec(answer)?.[0];
  if (data !== answer.trim()) return answer;
  try {
    const strings = [];
    JSON.parse(data, (_, v) => (typeof v === 'string'
      ? strings.push(v) && v : v));
    return strings.join('\n');
  } catch {
    return answer;
  }
}
