// The words that go out have passed every check in their last form. A
// check may have the reply mended, so all of them are gone round again
// until none changes it; a check skips words it has read. After two such
// rounds the reply is held, with its row.
import { LoopRefusal } from './gen-loop-config.mjs';
import { rows } from './chat-talk.mjs';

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
