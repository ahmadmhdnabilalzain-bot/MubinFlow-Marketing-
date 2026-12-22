// website-copy's proposed cuts in the client's filed legal text. The
// text is the client's: a cut is built only once the client has approved
// the document that shows it to them, and until then the filed words
// stand. A cut whose sentence has gone from the filed text is refused.
import { siteApproval } from '../site-approval.mjs';
import { keyOf } from './inputs.mjs';

const COPY = 'website-copy';

/** True when the client's typed approval is the last word on the copy:
 * the order's signed list also holds our own seats' sign-offs. */
export function approvedCopy(order) {
  const last = (order.records ?? []).findLast((r) => r.artifact === COPY
    && (r.kind === 'make' || (r.kind === 'sign-off' && r.typed)));
  return last?.kind === 'sign-off'
    && siteApproval(order).approved.includes(COPY);
}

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
