// The ask that puts a ruling to the maker as work. The maker confirmed it
// has the ruling in the talk itself: this is for the work.
export const TAKE_ASK = 'The manager ruled on your piece. The ruling '
  + 'stands: work on it once more now. Reply with one JSON object only: '
  + '{"takes": true or false, "words": "what you are changing, or the one '
  + 'thing that is unclear to you"}. false asks it, and the manager '
  + `answers in full. ${UNCLEAR_ASK}`;

import { AGAIN, aloneOf } from './strict-answer.mjs';
import { sinceRelease } from './talk-manager.mjs';
import { UNCLEAR_ASK } from './talk-hollow.mjs';

/** What a later asking for the work adds: why it is asked again. The mark
 * is the engine's note of each asking (talk-asked.ts). */
export const takeWhy = (t) => (sinceRelease(t).filter((x) => x.by === t.to
  && x.text === 'Asked for its work on the ruling.').length > 1
  ? `\n\n${AGAIN}` : '');

/** The maker's report on the ruled work: only a whole yes or no is one.
 * Anything else is silence, which is asked again and never a refusal. */
export function workOf(reply) {
  const o = aloneOf(String(reply));
  return typeof o?.takes === 'boolean'
    ? { takes: o.takes, words: String(o.words ?? '').trim() }
    : { takes: false, words: '' };
}
