// SEO and GEO rules for a PLAN, checked before anything is made (LEDGER
// 4tc rulings 5 and 6, 4tp): no invented fact, no price unless released,
// no compliance claim, nothing posted off-site without approval. Pure
// code, no model. The pre-make gate (tools/lib/pre-make.mjs, W-T) calls
// `seoPlanFaults(plan)`. Proposed plan fields, to be agreed with the
// lead:
//   plan.pieces[]: { id, text, facts: [{ claim, source }],
//     prices: [{ amount, currency, releasedBy }],
//     offSite: [{ action, approvedBy }] }
// `source` is one of SOURCES; `releasedBy` is 'client' or 'owner'.
import { CLAIM } from './seo-geo-g-extra.mjs';

export const SOURCES = ['client-file', 'order', 'intake', 'measured',
  'owner-release'];
const RELEASERS = ['client', 'owner'];
const list = (v) => (Array.isArray(v) ? v : []);

/** Faults of a plan, [] when it holds to the SEO and GEO rules. */
export function seoPlanFaults(plan) {
  const out = [];
  for (const p of list(plan?.pieces)) {
    const at = `piece ${p.id ?? '?'}`;
    for (const f of list(p.facts)) {
      if (!SOURCES.includes(f.source)) out.push(`${at}: the fact "${String(
        f.claim).slice(0, 50)}" has no verified source (ruling 5)`);
    }
    for (const x of list(p.prices)) {
      if (!RELEASERS.includes(x.releasedBy)) out.push(`${at}: the price `
        + `${x.amount ?? '?'} ${x.currency ?? ''} was not released by the `
        + 'client or the owner (ruling 6)');
      if (x.currency && x.currency !== 'AED') out.push(`${at}: price in `
        + `${x.currency}, UAE only: AED (4fq)`);
    }
    const m = CLAIM.exec(String(p.text ?? ''));
    if (m) out.push(`${at}: a compliance, certification or guarantee `
      + `claim "${m[0]}" (ruling 5)`);
    for (const o of list(p.offSite)) {
      if (!o.approvedBy) out.push(`${at}: off-site action "${o.action}" `
        + 'has no approval from the client in the app (ruling 4)');
    }
  }
  return out;
}
