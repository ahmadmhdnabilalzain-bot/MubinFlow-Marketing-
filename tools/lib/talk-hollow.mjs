// Whether a point of a message says anything to act on, by the one list
// (org/talk-content.json) and its Arabic (hard-words.mjs). Tools and the
// contract package both read it here; the web app bundles it, so it
// imports those two alone.
import DATA from '../../org/talk-content.json' with { type: 'json' };
import { plainWord, WISH_ARABIC, wordForms } from './hard-words.mjs';

/** How often a seat is asked for what can be taken, in all. H's ASKS in
 * the contract takes this constant's place once it is joined. */
export const ASKINGS = 3;

/** What every ask of a seat's words says. */
export const FULL = 'Give everything the other needs to do the work: each '
  + 'point, in full.';

/** What every ask of the one who acts on a point says of a vague one. The
 * same words as MARKETING_ASK_UNCLEAR in the contract. */
export const UNCLEAR_ASK = 'If a point does not tell you which part, what '
  + 'is wrong there and what it becomes, do not guess: ask about that one '
  + 'thing.';

const bare = (v) => v.trim().toLowerCase().replace(/[.!]+$/, '');

/** Words, and none of the stand-ins for none. */
export const said = (v) => typeof v === 'string'
  && !DATA.empty.words.includes(bare(v));

const words = (text) => plainWord(text)
  .match(/[\p{L}\p{N}]+/gu) ?? [];
const { wishes } = DATA;
const WHOLE_NAMES = [...wishes.wholes, ...WISH_ARABIC.wholes];
const EMPTY = new Set([...wishes.words, ...WISH_ARABIC.words, ...WHOLE_NAMES]
  .flatMap(words));
const PHRASES = [...wishes.phrases, ...WISH_ARABIC.phrases]
  .map((p) => words(p).join(' '));

// words in quotes of any kind are exact words; an apostrophe inside a
// word ("don't") opens none
const DOUBLE = String.raw`["“”„«‹][^"“”„«»‹›]*[\p{L}\p{N}][^"“”„«»‹›]*["“”»›]`;
const EDGE = String.raw`[\p{L}\p{N}]`;
const SINGLE = String.raw`(?<!${EDGE})['‘][^'‘’]*${EDGE}[^'‘’]*['’](?!${EDGE})`;
const QUOTED = new RegExp(`${DOUBLE}|${SINGLE}`, 'u');

/** True where a value says nothing to act on: empty, or nothing left
 * once wish and filler words and the bare name of the whole piece are
 * taken out, so no part, value, place or act is named. */
export const hollow = (v) => {
  if (!said(v)) return true;
  // a value with quoted words names the words
  if (QUOTED.test(v)) return false;
  const rest = PHRASES.reduce((s, p) => s.replaceAll(` ${p} `, ' '),
    ` ${words(v).join(' ')} `);
  return words(rest).every((w) => wordForms(w).some((f) => EMPTY.has(f)));
};

const WHOLES = new Set(WHOLE_NAMES.flatMap(words));
const ARTICLES = new Set(['a', 'an', 'the', 'this', 'that',
  ...WISH_ARABIC.articles].flatMap(words));

/** `hollow` for one part of a point: as the place, the whole piece named
 * and nothing else is a true answer ("where: the page"). */
export const hollowAt = (part, v) => {
  if (part !== 'where' || !said(v)) return hollow(v);
  const named = words(v).filter((w) => !ARTICLES.has(w));
  return !(named.length && named.every((w) => wordForms(w)
    .some((f) => WHOLES.has(f)))) && hollow(v);
};
