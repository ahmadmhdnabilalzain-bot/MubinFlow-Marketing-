// The one counter every probe's model stand-in is wrapped in. Under
// tools/collect-talks.mjs each answered call is written beside the moves
// of the talks, in the order they happen, with the size of what it was
// given and gave; otherwise it does nothing.
import 'tsx';
import fs from 'node:fs';
import { plant } from './plant.mjs';
import { TALK } from './talk-asks.mjs';
import { lifting, seatsSay } from '../lib/had-testkit.mjs';

/** The text a call carries, pictures and other bytes left out. */
function text(value) {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value, (k, v) => (v?.type === 'Buffer'
      || ArrayBuffer.isView(v) || k === 'bytes' ? '' : v)) ?? '';
  } catch {
    return '';
  }
}

function note(args, out) {
  if (!process.env.TALK_DIR) return;
  const given = text(args);
  fs.appendFileSync(`${process.env.TALK_DIR}/calls.jsonl`, `${JSON.stringify({
    call: 1, in: given.length, out: text(out?.text ?? out).length,
    talk: TALK.test(given) })}\n`);
}

/** The question of the two seats in a stand-in's call, else undefined. */
const taskOf = (args) => args.flatMap((a) => (typeof a === 'string' ? [a]
  : Object.values(a ?? {}))).find((v) => typeof v === 'string'
  && v.includes('--- the sentences ---'));

const answersLift = (v) => /"verdict":"fault"/.test(text(v));

/** The two seats answer as set where the probe's own stand-in gives them
 * no answer. Under the walk of tools/lift-walk.test.mjs (`seatsSay.walk`) the
 * manager also says "stands" on every ruling. */
function walked(args, out) {
  const task = taskOf(args);
  // outside the walk too: every probe's two seats answer, taste
  const both = task && lifting(task);
  if (!both && !seatsSay.walk) return out;
  const said = typeof out === 'string' ? out : out?.text;
  // a probe that planted the two seats' own answer keeps it
  if (!seatsSay.walk && answersLift(said ?? out)) return out;
  const give = (text) => (out && typeof out === 'object' && 'text' in out
    ? { ...out, text } : text);
  if (both) {
    // a session's end is no answer: its words are already given
    if (out?.usage) return out;
    // a stand-in that answers in data gives the seats' answer as data
    return out && typeof out === 'object' && !('text' in out)
      ? JSON.parse(both) : give(both);
  }
  if (typeof said === 'string') {
    return give(said.replace(/("stands"\s*:\s*)false/g, '$1true'));
  }
  return typeof out?.stands === 'boolean' ? { ...out, stands: true } : out;
}

/** `fn` as a counted stand-in; a call that throws answered nothing. */
export const counted = (made) => {
  const fn = plant(made);
  return (...args) => {
    const r = fn(...args);
    if (typeof r?.then !== 'function') {
      note(args, r);
      return walked(args, r);
    }
    return r.then((v) => {
      note(args, v);
      return walked(args, v);
    });
  };
};
