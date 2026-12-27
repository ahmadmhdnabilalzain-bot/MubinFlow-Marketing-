// The refused words again are the refused words: the same letters and every
// number. Spaces, case and a sentence mark at the end of a word do not
// count; anything beside or inside a number does (1.5 is not 15, 50% not
// 50), and so does every other sign and every mark on a letter. Arabic
// figures are the same numbers.
import { replaced, stillHolds } from './talk-state.mjs';

// after a figure a quote mark is a unit (12", 5'), so only a letter sheds one
const STOPS = '.,;:!?\\u2026\\u060C\\u061B\\u061F\\u06D4)\\]';
const QUOTES = '\'"\\u2019\\u201D';
const END = new RegExp(`(?:(?<=[\\p{L}\\p{M}])\\s*[${STOPS}${QUOTES}]+`
  + `|(?<=\\p{N})\\s*[${STOPS}]+)(?=\\s|$)`, 'gu');
// a space between two figures separates them; any other says nothing
const SPACE = /\p{Cf}|(?<!\p{N})\s+|\s+(?!\p{N})/gu;
const digits = (s) => s.replace(/[\u0660-\u0669\u06F0-\u06F9]/g,
  (d) => String(d.charCodeAt(0) % 16));

const word = (s) => digits(s.normalize('NFC').toLowerCase())
  .replace(END, '').replace(SPACE, '');

const each = (v) => {
  if (typeof v === 'string') return word(v);
  if (Array.isArray(v)) return v.map(each);
  if (!v || typeof v !== 'object') return v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, each(x)]));
};

/** What `x` says: a text, or the same shape with each text so read. */
export const bare = (x) => (typeof x === 'string' ? word(x)
  : JSON.stringify(each(x ?? null)));

/** True where a talk of `talks` still holds refused work. */
export const holding = (talks) => stillHolds(talks)
  .some((t) => !replaced(t));
