// What the order has on file for the proof and pricing blocks. A quote
// needs its source and the day its giver agreed; a price list is in AED
// and names its source. Anything less is left out, so its block is not
// offered.
import fs from 'node:fs';
import { uaeToday } from '../../uae-today.mjs';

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

/** A real day that has come in the UAE: it starts at Dubai's midnight. */
const past = (d, now) => DAY.test(d ?? '') && !Number.isNaN(Date.parse(d))
  && new Date(d).toISOString().startsWith(d) && d <= uaeToday(now);

const quoteOk = (q, now) => both(q.quote) && both(q.name) && Boolean(q.source)
  && past(q.consentedOn, now);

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
export function filedOf(order, load = json, now = Date.now()) {
  const quotes = list(read(order.siteProof, load)?.quotes);
  return { proof: quotes.filter((q) => quoteOk(q, now)),
    prices: pricesOf(read(order.priceList, load)) };
}
