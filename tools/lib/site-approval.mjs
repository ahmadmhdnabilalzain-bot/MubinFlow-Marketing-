// The one client approval of the website documents (W-SITE-DOCS): the
// record the client's page reads. Each document is approved at its exact
// version; one that is remade waits again on its own, the others stand.
// Nothing here marks anything approved. Pure.
import { ownerJudges } from './judge-by.mjs';

export const SITE_APPROVAL = 'website-documents';
// the brief and the brand sheet are ours: the client's yes to the order
// stands for them, and our seats sign them
export const SITE_APPROVED = ['website-copy'];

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

/** Our own site, judged by the owner alone (4xe, 4yx): a document our
 * seats have signed is read in the finished site, so the build does not
 * wait. It is not an approval: the site goes live only with that. */
export const readInSite = (order, artifact) => ownerJudges(order)
  && order.ownSite === true
  && Boolean(order.awaiting?.some((a) => a.artifact === artifact));

/** True when the site may be built on the document as it stands. */
export const buildable = (order, artifact) =>
  clientApproved(order, artifact) || readInSite(order, artifact);

/** What a later step may stand on: everything signed, and on our own
 * site also what our seats have signed and the owner reads in the
 * finished site. Nothing is marked signed by this. */
export const standsOn = (order) => [...new Set([...(order.signed ?? []),
  ...SITE_APPROVED.filter((a) => readInSite(order, a))])];

/** The owner's approval of the finished site is the approval of the
 * documents they read in it, each at the version that was built; one
 * made after the build was never seen and still waits. */
export function signedWithSite(order, approval) {
  const built = order.records?.findLast((r) => r.kind === 'make'
    && r.artifact === 'website-build');
  const seen = (order.awaiting ?? []).filter((a) => built
    && SITE_APPROVED.includes(a.artifact) && readInSite(order, a.artifact)
    && Date.parse(a.since) <= Date.parse(built.at));
  if (seen.length === 0) return order;
  const names = seen.map((a) => a.artifact);
  return { ...order,
    records: [...order.records, ...seen.map((a) => ({ artifact: a.artifact,
      role: 'owner', kind: 'sign-off', verdict: 'approved',
      version: a.version ?? 1, typed: 'approved with the finished site',
      done: true, talks: [], at: approval.at, files: [a.doc] }))],
    awaiting: order.awaiting.filter((a) => !names.includes(a.artifact)),
    signed: [...new Set([...(order.signed ?? []), ...names])] };
}

/** Why the site may not be built from the order; [] when it may. */
export const approvalFaults = (order) => SITE_APPROVED
  .filter((a) => !buildable(order, a))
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
