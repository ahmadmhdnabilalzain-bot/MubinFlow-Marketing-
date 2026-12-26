// A provider that is out (busy, paused, unreachable, or silent after a
// submit) says nothing about the model asked. Such a pass counts no try;
// the same model out OUTAGES_MAX times over does count, so a step is
// never held for good and a silent provider is not paid without end.
import { readOrder } from './card-record.mjs';
import { writeOrderFile } from './hand-edit.mjs';

export const OUTAGES_MAX = 3;
const OUTAGE = new RegExp('HTTP (408|423|429|5\\d\\d)\\b|no answer came|'
  + 'charge not known|not ready in time|timed out|overloaded|is paused|'
  + 'fetch failed|socket hang up|ECONNRESET|ECONNREFUSED|ETIMEDOUT|'
  + 'ENOTFOUND|EAI_AGAIN', 'i');

export const isOutage = (why) => OUTAGE.test(String(why?.message ?? why));

/** True where the provider may have charged: only such an outage can count
 * as the one new picture; a try that returned none and cost nothing never
 * does, and is made again by the clock. */
export const mayHaveBilled = (why) => /no answer came|charge not known/i
  .test(String(why?.message ?? why));

/** Notes one outage of `who` at `step` on the order; true while it is
 * still the provider's fault and no try is counted. */
export function excused(file, step, who) {
  const order = readOrder(file);
  const had = order.outages?.[step] ?? {};
  const n = (had[who] ?? 0) + 1;
  writeOrderFile(file, { ...order, outages: { ...order.outages,
    [step]: { ...had, [who]: n } } });
  return n < OUTAGES_MAX;
}
