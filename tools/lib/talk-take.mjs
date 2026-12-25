// The ask that puts a ruling to the maker as work. The maker confirmed it
// has the ruling in the talk itself: this is for the work.
export const TAKE_ASK = 'The manager ruled on your piece, and you follow '
  + 'the ruling: work on it once more now. Reply with one JSON object only: '
  + '{"takes": true or false, "words": "what you are changing, or why you '
  + 'will not"}.';

/** The maker's report on the ruled work; no readable one is no work. */
export function workOf(reply) {
  try {
    const o = JSON.parse(/\{[\s\S]*\}/.exec(String(reply))[0]);
    return { takes: o.takes === true, words: String(o.words ?? '').trim() };
  } catch {
    return { takes: false, words: String(reply ?? '').trim() };
  }
}
