// A client's newer signed brief (an amendment) reopens what was made
// from the older one. The concept and the pick stand: the client chose
// them. Everything removed is kept in the order's `superseded` folder.
import path from 'node:path';

const FROM_BRIEF = ['website-brief', 'measurement-plan',
  'arabic-brand-sheet', 'website-copy', 'website-visuals',
  'website-design', 'website-motion', 'website-build', 'build-match',
  'bar-compare'];

/** True when the stored document was built from an older brief, or an
 * older document of one, than now stands (`versions` of site-facts). */
export const builtFromOlder = (doc, versions) => Boolean(
  doc?.record.envelope.builtFrom?.some((b) => b.version
    < versions[b.artifact]));

/** True when the client approved an earlier version of the brief: what
 * they sign now amends it. Asked of the product store, since the order's
 * own records of the old version are moved aside by the new one. */
export async function approvedBefore(w, version) {
  const { docOf } = await import('./make-util.mjs');
  for (let v = version - 1; v > 0; v -= 1) {
    const found = await docOf(w, 'client-brief', v);
    if (found?.record.envelope.clientApproval) return true;
  }
  return false;
}

/** Takes off the order every product of the older brief. `order` is
 * changed in place; the caller writes it. */
export async function reopenForNewBrief(w, file, order) {
  const { supersede } = await import('./visual-flow-filing.mjs');
  for (const artifact of FROM_BRIEF) {
    const doc = order.records?.findLast((r) => r.artifact === artifact)
      ?.files?.[0];
    await supersede(w, file, order, artifact,
      doc ? path.resolve(doc) : '');
  }
}
