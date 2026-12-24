// website-copy's proposed cuts in the client's filed legal text. The
// text is the client's: a cut is built only once the client has approved
// the document that shows it to them, and until then the filed words
// stand. A cut whose sentence has gone from the filed text is refused.
import { buildable } from '../site-approval.mjs';
import { keyOf } from './inputs.mjs';

/** True when the client has approved the copy as it now stands, or reads
 * it in the finished site before it goes live (our own site, 4yx). */
export const approvedCopy = (order) => buildable(order, 'website-copy');

const gone = (c) => `website-copy legalChanges: ${c.page} (${c.language}): `
  + `the filed text no longer holds "${c.from}"`;

/** { copy, faults }: the copy as it is to be built. */
export function withLegalChanges(copy, approved) {
  const pages = structuredClone(copy.pages);
  const faults = [];
  for (const c of copy.legalChanges ?? []) {
    const page = pages.find((p) => keyOf(p.path) === c.page);
    const text = page?.text[c.language];
    if (!text?.body.includes(c.from)) faults.push(gone(c));
    else if (approved) text.body = text.body.replace(c.from, () => c.to);
  }
  return { copy: { ...copy, pages }, faults };
}
