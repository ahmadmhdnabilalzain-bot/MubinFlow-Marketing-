// The wish check's and the comment sorting's askings, over the one helper
// (unread-ask.mjs): a call that fails has not answered, and the held row
// says how to answer it. One row and alarm for each piece or comment.
import path from 'node:path';
import { heldError } from './held-row.mjs';
import { heldFor } from './people-takes.mjs';
import { dueAfter } from './talk-due.mjs';
import { keepJson, readKept } from './talks.mjs';
import { askRead, Unreadable } from './unread-ask.mjs';

/** The order's folder, where `file` lies under `talks/`. */
export const orderDir = (file) => path.dirname(path.dirname(file));

const HOW = 'Answer this row with reply stop or go-on.';

// At the join: once the strict worker's unread-ask.mjs, which keeps the
// slot itself, is in core, the slot below and the one-at-a-time turns GO.
/** The held row of a matter whose next slot (10 minutes, 1, 6 hours ...)
 * has not come, or null where it may be asked: a released row has none. */
function waiting(root, matter, at) {
  const was = readKept(path.join(root, 'people', 'wish-asked.json'),
    {})[matter];
  const row = was && heldFor(root, matter);
  const minutes = was && (Date.parse(at) - Date.parse(was.at)) / 60_000;
  return row && minutes < dueAfter(was.wakes) ? row : null;
}

/** Notes when a matter was first held and how often it was woken. */
function slot(root, matter, at) {
  const file = path.join(root, 'people', 'wish-asked.json');
  const all = readKept(file, {});
  const was = all[matter];
  if (at) all[matter] = { at: was?.at ?? at, wakes: was ? was.wakes + 1 : 0 };
  else if (was) delete all[matter];
  else return;
  keepJson(file, all);
}

// one asking of a matter at a time: two at once would count against each
// other and hold what nobody left unanswered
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
  const row = waiting(root, matter, at);
  if (row) throw held(heldError(row));
  try {
    const got = await askRead({ root, order: job, matter, seat,
      ask: async () => {
        try { return await ask(); } catch (e) {
          if (e.held || e.ruled) throw e;
          throw new Unreadable(String(e.message ?? e));
        }
      },
      read: (answer) => (answer === undefined || answer === null
        ? { kind: 'unreadable', why: 'no readable answer' }
        : { kind: 'read', answer }) });
    slot(root, matter);
    return got.answer;
  } catch (e) {
    if (!e.held || e.held.matter !== matter) throw e;
    slot(root, matter, at);
    throw held(e);
  }
}
