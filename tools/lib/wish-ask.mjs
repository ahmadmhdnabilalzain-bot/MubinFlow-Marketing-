// The wish check's and the comment sorting's askings, over the one helper
// (unread-ask.mjs): a call that fails has not answered, and the held row
// says how to answer it. One row and alarm for each piece or comment.
import path from 'node:path';
import { askRead, Unreadable } from './unread-ask.mjs';

/** The order's folder, where `file` lies under `talks/`. */
export const orderDir = (file) => path.dirname(path.dirname(file));

const HOW = 'Answer this row with reply stop or go-on.';

// one asking of a matter at a time in this process: the helper hands a
// waiter the answer of the asking under way, which was about other words
const turns = new Map();

/** `ask()`'s answer, where `undefined` or nothing is no answer; where
 * none comes the matter is held and this throws, naming `kind`. */
export function askHeld(kind, o) {
  const key = `${o.file} ${o.matter}`;
  const run = (turns.get(key) ?? Promise.resolve())
    .catch(() => {}).then(() => asked(kind, o));
  turns.set(key, run);
  return run.finally(() => { if (turns.get(key) === run) turns.delete(key); });
}

async function asked(kind, { file, job, matter, seat, ask, now }) {
  const root = orderDir(file);
  const at = now ? now() : new Date().toISOString();
  // said on the hold, not written on the row: a row whose words change
  // is taken as a new one
  const held = (e) => Object.assign(e, { unread: kind,
    held: { ...e.held, why: `${e.held.why} ${HOW}`, clock: true } });
  try {
    // the run's own clock times the row's slot
    const got = await askRead({ root, order: job, matter, seat, now: at,
      ask: async () => {
        try { return await ask(); } catch (e) {
          if (e.held || e.ruled) throw e;
          throw new Unreadable(String(e.message ?? e));
        }
      },
      read: (answer) => (answer === undefined || answer === null
        ? { kind: 'unreadable', why: 'no readable answer' }
        : { kind: 'read', answer }) });
    return got.answer;
  } catch (e) {
    if (!e.held || e.held.matter !== matter) throw e;
    throw held(e);
  }
}
