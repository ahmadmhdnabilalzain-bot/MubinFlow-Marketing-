// The ask that puts a ruling to the maker as work. The maker confirmed it
// has the ruling in the talk itself: this is for the work.
export const TAKE_ASK = 'The manager ruled on your piece, and you follow '
  + 'the ruling: work on it once more now. Reply with one JSON object only: '
  + '{"takes": true or false, "words": "what you are changing, or why you '
  + 'will not"}.';

import { aloneOf } from './strict-answer.mjs';
/** The maker's report on the ruled work: only a whole yes or no is one.
 * Anything else is silence, which is asked again and never a refusal. */
export function workOf(reply) {
  const o = aloneOf(String(reply));
  return typeof o?.takes === 'boolean'
    ? { takes: o.takes, words: String(o.words ?? '').trim() }
    : { takes: false, words: '' };
}
