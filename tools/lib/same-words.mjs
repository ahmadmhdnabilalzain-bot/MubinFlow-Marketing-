// The refused words again with other spaces, case or punctuation are the
// refused words: they stand without asking anyone. Marks on letters (the
// Arabic vowels) are words, not punctuation, and are kept.
import { replaced, stillHolds } from './talk-state.mjs';

export const bare = (x) => String(x).toLowerCase()
  .replace(/[^\p{L}\p{N}\p{M}]/gu, '');

/** True where a talk of `talks` still holds refused work. */
export const holding = (talks) => stillHolds(talks)
  .some((t) => !replaced(t));
