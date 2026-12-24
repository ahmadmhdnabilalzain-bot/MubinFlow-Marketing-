// A Places lookup is money like any paid call, so it goes in the spend
// ledger: Text Search Enterprise, the first 1,000 requests of a month
// free, then USD 0.035 each (skills/google-data, places-cost-and-quota).
import { readSpend, recordSpend, spendRoot } from './spend.mjs';
import { nowUae } from './usage.mjs';

export const FREE_A_MONTH = 1000;
export const USD_EACH = 0.035;
const MODEL = 'places-text-search-enterprise';

/** Whether a lookup was answered, so billed: a note of places left out
 * is an answer; any other "google maps:" note with no place is not. */
const REFUSED = /google maps: (?!\d+ places left out|left out of)/i;
export const answered = (places, note) => places.length > 0
  || !REFUSED.test(note);

/** Says what `requests` lookups may cost, before they go. */
export function expectLookup(requests) {
  process.stderr.write(`paid call: places lookup: expected up to USD ${
    (requests * USD_EACH).toFixed(4)}\n`);
}

/** Writes one line for `requests` lookups; returns it. The free count is
 * of the lookups this ledger holds, not the billing account's. */
export function bookLookup(o, env = process.env) {
  const at = nowUae();
  const before = readSpend(spendRoot(env))
    .filter((l) => l.model === MODEL && l.at.startsWith(at.slice(0, 7)))
    .reduce((n, l) => n + (l.units?.requests ?? 0), 0);
  const paid = Math.max(0, before + o.requests
    - Math.max(before, FREE_A_MONTH));
  const costUsd = Math.round(paid * USD_EACH * 1e6) / 1e6;
  const line = { at, callId: `places-${o.job}-${at}-${before}`,
    job: o.job, order: o.order ?? null, step: o.step, role: o.role,
    provider: 'google-places', model: MODEL, outcome: 'ok', status: 200,
    units: { requests: o.requests, freeLeft: Math.max(0,
      FREE_A_MONTH - before - o.requests) },
    costUsd, estimateUsd: costUsd, basis: 'price-row' };
  process.stderr.write(`places lookup: ${o.requests} request(s), USD ${
    costUsd} (${line.units.freeLeft} free left this month)\n`);
  return recordSpend(line, {}, env);
}
