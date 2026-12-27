// The refused words again with other spaces, case or punctuation are the
// refused words: they stand without asking anyone. What belongs to a number
// or an amount (a decimal point, a minus, a per cent sign), every symbol and
// the marks on letters (the Arabic vowels) are words, and are kept.
import { MARK } from './really-changed.mjs';
import { replaced, stillHolds } from './talk-state.mjs';

// a space between two figures separates them; any other says nothing
const SPACE = /\p{Cf}|(?<!\p{N})\s+|\s+(?!\p{N})/gu;

export const bare = (x) => String(x).toLowerCase().replace(MARK, '')
  .replace(SPACE, '');

/** True where a talk of `talks` still holds refused work. */
export const holding = (talks) => stillHolds(talks)
  .some((t) => !replaced(t));
