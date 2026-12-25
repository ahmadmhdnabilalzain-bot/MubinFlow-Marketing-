// Every call to an agent names its channel, or its own step as `work`
// (owner, 25 December 2026: the old way is removed, not left open).
// `claudeAsk` refuses a call that names neither, both or an unknown one.
// org/talk-unnamed.json lists today's callers that name nothing yet; it
// must be empty at the join, and then it goes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STEPS } from './gen-loop-record.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

const WHAT_TO_DO = 'pass one of `channel:` (the id of its row in '
  + 'org/talk-channels.json; `open-talk` for a question a seat puts) or '
  + '`work:` (your own step, named in org/talk-work.json); a new way to '
  + 'reach an agent gets its row first';

const rows = () => read('org/talk-channels.json').channels.map((c) => c.id);

/** The steps of the lifecycle and of the generation loop. */
export const knownSteps = () => [...STEPS, ...fs.readdirSync(
  path.join(ROOT, 'org/lifecycle')).filter((f) => f.endsWith('.json'))
  .flatMap((f) => read(`org/lifecycle/${f}`).order)];

/** Why `work` may not name a call; null when it may. Own work is no
 * back door: the step is known and a row hands its result on, or it is
 * one of the closed runs that hand on nothing. */
function workProblem(work) {
  const data = read('org/talk-work.json');
  if (data.closed.some((c) => c.work === work)) return null;
  if (!knownSteps().includes(work)) return `"${work}" is no known step`;
  return rows().includes(data.handedOn[work]) ? null
    : `no row is named as handing on the result of "${work}"`;
}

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

/** Why a call may not be made for want of its name; null when it may.
 * Call it before any await, or the caller is off the stack. */
export function unnamedProblem(o) {
  const { channel, work } = o ?? {};
  const no = (why) => `claudeAsk: ${why}; ${WHAT_TO_DO}`;
  if (channel !== undefined && work !== undefined) {
    return no('this call names both a channel and work');
  }
  if (channel !== undefined) {
    return rows().includes(channel) ? null
      : no(`"${channel}" is no channel`);
  }
  if (work !== undefined) {
    const why = workProblem(work);
    return why && no(why);
  }
  return onList(stackNow()) ? null
    : no('this call names no channel and no work');
}
