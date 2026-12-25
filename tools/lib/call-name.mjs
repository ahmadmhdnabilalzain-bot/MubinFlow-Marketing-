// Every call to an agent names its channel (LEDGER owner, 25 December
// 2026: the old way is removed, not left open). `claudeAsk` refuses a
// call that names none. org/talk-unnamed.json lists today's callers that
// do not name it yet; it must be empty at the join, and then it goes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

const WHAT_TO_DO = 'pass `channel:` with the id of its row in '
  + 'org/talk-channels.json (`open-talk` for a question a seat puts); '
  + 'a new way to reach an agent gets its row first';

/** The whole call stack: a stored ask runs from another file. */
function stackNow() {
  const was = Error.stackTraceLimit;
  Error.stackTraceLimit = Infinity;
  const { stack } = new Error();
  Error.stackTraceLimit = was;
  return stack;
}

const onList = (stack) => read('org/talk-unnamed.json').callers
  .some((f) => stack.includes(`${path.join(ROOT, f)}:`));

/** Why a call may not be made for want of its channel; null when it may.
 * Call it before any await, or the caller is off the stack. */
export function unnamedProblem(o) {
  const ids = read('org/talk-channels.json').channels.map((c) => c.id);
  if (ids.includes(o?.channel)) return null;
  if (o?.channel !== undefined) {
    return `claudeAsk: "${o.channel}" is no channel; ${WHAT_TO_DO}`;
  }
  return onList(stackNow()) ? null
    : `claudeAsk: this call names no channel; ${WHAT_TO_DO}`;
}
