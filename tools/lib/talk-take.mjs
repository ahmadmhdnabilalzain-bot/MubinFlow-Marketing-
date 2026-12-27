// The ask that puts a ruling to the maker as work. The maker confirmed it
// has the ruling in the talk itself: this is for the work.
export const TAKE_ASK = 'The manager ruled on your piece, and you follow '
  + 'the ruling: work on it once more now. Reply with one JSON object only: '
  + '{"takes": true or false, "words": "what you are changing, or why you '
  + 'will not"}.';

import { objectOf } from './strict-answer.mjs';
/** The maker's report on the ruled work; no readable one is no work. An
 * object among other words is read as silence, which is asked again. */
export function workOf(reply) {
  const got = objectOf(String(reply));
  if (got.value) {
    return got.beside ? { takes: false, words: '' }
      : { takes: got.value.takes === true,
        words: String(got.value.words ?? '').trim() };
  }
  return { takes: false, words: String(reply ?? '').trim() };
}
