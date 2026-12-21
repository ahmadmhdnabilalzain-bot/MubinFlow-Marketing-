// The one client approval of the website documents (W-SITE-DOCS): the
// record the client's page reads. Each document is approved at its exact
// version; one that is remade waits again on its own, the others stand.
// Nothing here marks anything approved. Pure.
export const SITE_APPROVAL = 'website-documents';
export const SITE_APPROVED = ['website-brief', 'arabic-brand-sheet',
  'website-copy'];

/** { due: [{artifact, version, doc}], blocked: [artifact], approved }.
 * `blocked`: not yet signed and not yet waiting for the client. */
export function siteApproval(order) {
  const out = { due: [], blocked: [], approved: [] };
  for (const artifact of SITE_APPROVED) {
    const wait = order.awaiting?.find((a) => a.artifact === artifact);
    if (wait) {
      out.due.push({ artifact, version: wait.version ?? 1, doc: wait.doc });
    } else if (order.signed?.includes(artifact)) out.approved.push(artifact);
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
