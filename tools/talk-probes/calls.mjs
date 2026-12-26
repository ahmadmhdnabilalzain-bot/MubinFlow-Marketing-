// The one counter every probe's model stand-in is wrapped in. Under
// tools/collect-talks.mjs each answered call is written beside the moves
// of the talks, in the order they happen, with the size of what it was
// given and gave; otherwise it does nothing.
import 'tsx';
import fs from 'node:fs';
import { plant } from './plant.mjs';
import { TALK } from './talk-asks.mjs';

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

/** `fn` as a counted stand-in; a call that throws answered nothing. */
export const counted = (made) => {
  const fn = plant(made);
  return (...args) => {
    const r = fn(...args);
    if (typeof r?.then !== 'function') {
      note(args, r);
      return r;
    }
    return r.then((v) => {
      note(args, v);
      return v;
    });
  };
};
