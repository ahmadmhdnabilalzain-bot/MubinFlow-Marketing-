// The ask that puts a ruling to the maker as work. The maker confirmed it
// has the ruling in the talk itself: this is for the work.
export const TAKE_ASK = 'The manager ruled on your piece, and you follow '
  + 'the ruling: work on it once more now. Reply with one JSON object only: '
  + '{"takes": true or false, "words": "what you are changing, or why you '
  + 'will not"}.';

import { aloneOf } from './strict-answer.mjs';
/** The maker's report on the ruled work; no readable one is no work. */
export function workOf(reply) {
  const o = aloneOf(String(reply));
  return o ? { takes: o.takes === true,
    words: String(o.words ?? '').trim() }
    : { takes: false, words: String(reply ?? '').trim() };
}
