// website-copy's proposed cuts in the client's filed legal text. The
// text is the client's: a cut is built only once the client has approved
// the document that shows it to them, and until then the filed words
// stand. A cut whose sentence has gone from the filed text is refused.
import { siteApproval } from '../site-approval.mjs';
import { keyOf } from './inputs.mjs';

/** True when the client has approved the copy as it now stands. */
export const approvedCopy = (order) =>
  siteApproval(order).approved.includes('website-copy');

const gone = (c) => `website-copy legalChanges: ${c.page} (${c.language}): `
  + `the filed text no longer holds "${c.from}"`;

/** { copy, faults }: the copy as it is to be built. */
export function withLegalChanges(copy, approved) {
  const pages = copy.pages.map((p) => ({ ...p }));
  const faults = [];
  for (const c of copy.legalChanges ?? []) {
    const page = pages.find((p) => keyOf(p.path) === c.page);
    const text = page?.[c.language];
    if (!text?.includes(c.from)) faults.push(gone(c));
    else if (approved) page[c.language] = text.replace(c.from, () => c.to);
  }
  return { copy: { ...copy, pages }, faults };
}
