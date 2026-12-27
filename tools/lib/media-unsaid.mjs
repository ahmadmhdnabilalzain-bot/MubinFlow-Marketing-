// A review that sends the work back and names nothing is no verdict (the
// strict reading): it is asked once more, and then one row waits on the
// order's clock, whose next run asks again. Nothing is filed as said.
import { fileRow } from './media-rows.mjs';
import { rowGone } from './held-file.mjs';

// what a review says without saying anything: the verdict however it is
// marked up, a score, the footer words and "none"
const BOILER = [/^.*\bverdict\b[\s:*#/-]*(pass|returned)?\W*$/gim,
  /^\W*(score|model|version|withdrawn|because)\b[^\n]*$/gim,
  /^\W*(returned|pass)\W*$/gim, /\b(n\/a|none|nil)\b/gi];

/** True where a returned review says nothing of what is wrong. */
export const saysNothing = (text) => !/\p{L}/u.test(BOILER
  .reduce((t, re) => t.replace(re, ''), String(text)));

export const ASK_AGAIN = '\n\nYour last answer sent the work back and '
  + 'named nothing to change. Say what is wrong with it.';

const matterOf = (a) => `${a.job}/${a.step}/media-review:unsaid`;

export function holdUnsaid(a) {
  fileRow(a, matterOf(a), `${matterOf(a)}: the reviewer sent the work back `
    + 'and named nothing to change; they are asked again', true);
}

export const unsaidGone = (a) => rowGone(a.order, matterOf(a));
