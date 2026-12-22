// What the order has on file for the proof and pricing blocks. A quote
// needs its source and the day its giver agreed; a price list is in AED
// and names its source. Anything less is left out, so its block is not
// offered.
import fs from 'node:fs';

const list = (v) => (Array.isArray(v) ? v : []);
const DAY = /^\d{4}-\d\d-\d\d$/;
const both = (v) => Boolean(v?.en && v?.ar);

const read = (ref, load) => {
  try {
    return ref?.file ? load(ref.file) : null;
  } catch {
    // a record that cannot be read is not on file
    return null;
  }
};
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** A real day that has come. */
const past = (d) => DAY.test(d ?? '') && !Number.isNaN(Date.parse(d))
  && new Date(d).toISOString().startsWith(d) && Date.parse(d) <= Date.now();

const quoteOk = (q) => both(q.quote) && both(q.name) && Boolean(q.source)
  && past(q.consentedOn);

/** Words filed in one language only would vanish from the other page. */
const paired = (v) => v === undefined || both(v);
const points = (v) => v === undefined || (Array.isArray(v.en)
  && Array.isArray(v.ar) && v.en.length === v.ar.length);

const planOk = (x) => both(x.name) && Number.isFinite(x.amount)
  && x.amount >= 0 && paired(x.per) && points(x.points);

function pricesOf(p) {
  const ok = p?.currency === 'AED' && p.source && list(p.plans).length
    && p.plans.every(planOk) && paired(p.note);
  return ok ? p : null;
}

/** { proof: [quote], prices: list or null } from the order's
 * `siteProof.file` and `priceList.file`. */
export function filedOf(order, load = json) {
  return { proof: list(read(order.siteProof, load)?.quotes).filter(quoteOk),
    prices: pricesOf(read(order.priceList, load)) };
}
