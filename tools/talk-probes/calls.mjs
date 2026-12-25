// The one counter every probe's model stand-in is wrapped in. Under
// tools/collect-talks.mjs each answered call is written beside the moves
// of the talks, in the order they happen; otherwise it does nothing.
import fs from 'node:fs';

const note = () => {
  if (process.env.TALK_DIR) {
    fs.appendFileSync(`${process.env.TALK_DIR}/calls.jsonl`,
      '{"call":1}\n');
  }
};

/** `fn` as a counted stand-in; a call that throws answered nothing. */
export const counted = (fn) => (...args) => {
  const r = fn(...args);
  if (typeof r?.then !== 'function') {
    note();
    return r;
  }
  return r.then((v) => {
    note();
    return v;
  });
};
