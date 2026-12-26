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

/** Under the walk of tools/lift-walk.test.mjs (`seatsSay.mode`): the
 * manager says "stands" on every ruling and the two seats answer as set,
 * whatever the probe's own stand-in would say. */
function walked(args, out) {
  if (!seatsSay.mode) return out;
  const task = args.flatMap((a) => (typeof a === 'string' ? [a]
    : Object.values(a ?? {}))).find((v) => typeof v === 'string'
    && v.includes('--- the sentences ---'));
  const both = task && lifting(task);
  const said = typeof out === 'string' ? out : out?.text;
  const give = (text) => (out && typeof out === 'object' && 'text' in out
    ? { ...out, text } : text);
  if (both) return give(both);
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
