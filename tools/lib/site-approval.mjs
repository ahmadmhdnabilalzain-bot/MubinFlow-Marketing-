// The one client approval of the website documents (W-SITE-DOCS): the
// record the client's page reads. Each document is approved at its exact
// version; one that is remade waits again on its own, the others stand.
// Nothing here marks anything approved. Pure.
export const SITE_APPROVAL = 'website-documents';
export const SITE_APPROVED = ['website-brief', 'arabic-brand-sheet',
  'website-copy'];

const CLIENT_ROLES = ['client', 'owner'];
const clientSignOff = (artifact) => (r) => r.artifact === artifact
  && r.kind === 'sign-off' && Boolean(r.typed)
  && CLIENT_ROLES.includes(r.role);

/** The one meaning of "approved": the client's own typed sign-off of the
 * document as it now stands. Our seats' sign-offs also fill
 * `order.signed`, so that list alone says nothing. A later remake, hand
 * edit, return or new wait ends the approval. */
export function clientApproved(order, artifact) {
  const records = order.records ?? [];
  const at = records.findLastIndex(clientSignOff(artifact));
  if (at < 0 || !order.signed?.includes(artifact)
    || order.awaiting?.some((a) => a.artifact === artifact)) return false;
  const made = (r) => r.artifact === artifact && r.kind === 'make';
  return !records.slice(at + 1).some(made)
    && !records.findLast(made)?.handEdited?.length
    && !order.docChanges?.some((c) => c.artifact === artifact
      // a date that cannot be read is a later return: doubt refuses
      && !(Date.parse(c.at) <= Date.parse(records[at].at)));
}

/** Why the site may not be built from the order; [] when it may. */
export const approvalFaults = (order) => SITE_APPROVED
  .filter((a) => !clientApproved(order, a))
  .map((a) => `the client has not approved ${a}`);

/** { due: [{artifact, version, doc}], blocked: [artifact], approved }.
 * `blocked`: neither approved by the client nor waiting for them. */
export function siteApproval(order) {
  const out = { due: [], blocked: [], approved: [] };
  for (const artifact of SITE_APPROVED) {
    const wait = order.awaiting?.find((a) => a.artifact === artifact);
    if (wait) {
      out.due.push({ artifact, version: wait.version ?? 1, doc: wait.doc });
    } else if (clientApproved(order, artifact)) out.approved.push(artifact);
    else out.blocked.push(artifact);
  }
  return out;
}

/** `shown` is "artifact=version,..." as the client's page displayed it;
 * a different waiting version was never seen, so it is refused. */
export function staleShown({ due }, shown) {
  if (shown === undefined) return [];
  const seen = new Map(String(shown).split(',')
    .map((p) => p.trim().split('=')));
  return due.filter((d) => seen.get(d.artifact) !== String(d.version))
    .map((d) => `signoff-stale: ${d.artifact} v${d.version} waits, the `
      + 'page showed another; show it again');
}
