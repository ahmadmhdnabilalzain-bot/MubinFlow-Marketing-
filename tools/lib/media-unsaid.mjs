// A review that sends the work back and names nothing is no verdict (the
// strict reading): it is asked once more, and then one row waits on the
// order's clock, whose next run asks again. Nothing is filed as said.
import { fileRow } from './media-rows.mjs';
import { rowGone } from './held-file.mjs';

const BOILER = /^\W*(Verdict|Model|Version|Withdrawn|Because)\s*:.*$/gim;

/** True where a returned review says nothing of what is wrong. */
export const saysNothing = (text) => !/\p{L}/u.test(String(text)
  .replace(BOILER, ''));

export const ASK_AGAIN = '\n\nYour last answer sent the work back and '
  + 'named nothing to change. Say what is wrong with it.';

const matterOf = (a) => `${a.job}/${a.step}/media-review:unsaid`;

export function holdUnsaid(a) {
  fileRow(a, matterOf(a), `${matterOf(a)}: the reviewer sent the work back `
    + 'and named nothing to change; they are asked again', true);
}

export const unsaidGone = (a) => {
  if (a.order) rowGone(a.order, matterOf(a));
};
