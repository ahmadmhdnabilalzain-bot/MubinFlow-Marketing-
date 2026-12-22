// What the order has on file for the proof and pricing blocks. A quote
// needs its source and the day its giver agreed; a price list is in AED
// and names its source. Anything less is left out, so its block is not
// offered.
import fs from 'node:fs';

const list = (v) => (Array.isArray(v) ? v : []);
const DAY = /^\d{4}-\d\d-\d\d$/;
const both = (v) => Boolean(v?.en && v?.ar);

const read = (ref, load) => (ref?.file ? load(ref.file) : null);
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

const quoteOk = (q) => both(q.quote) && both(q.name) && Boolean(q.source)
  && DAY.test(q.consentedOn ?? '');

function pricesOf(p) {
  const ok = p?.currency === 'AED' && p.source && list(p.plans).length
    && p.plans.every((x) => both(x.name) && Number.isFinite(x.amount));
  return ok ? p : null;
}

/** { proof: [quote], prices: list or null } from the order's
 * `siteProof.file` and `priceList.file`. */
export function filedOf(order, load = json) {
  return { proof: list(read(order.siteProof, load)?.quotes).filter(quoteOk),
    prices: pricesOf(read(order.priceList, load)) };
}
