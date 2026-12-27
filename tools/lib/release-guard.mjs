// A release belongs to the row and round it answers: a press on a row that
// has been answered or replaced is refused, with the open row's name.
import { openRows } from './held-rows.mjs';
import { talkMatter } from './picture-client.mjs';

/** The place a matter is about, whichever round of it. */
const place = (matter) => String(talkMatter(matter)).replace(/#\d+$/, '');

/** Throws where `matter` has no open row and another of its place has one.
 * The clock and the flow's own releases (`system`) press no old row. */
export function refuseAnswered(orderFile, job, { matter, clock, system }) {
  if (!matter || clock || system || matter.startsWith('paid:')) return;
  const rows = openRows(orderFile, job);
  if (rows.some((r) => r.matter === matter)) return;
  const now = rows.filter((r) => !r.gate && place(r.matter) === place(matter))
    .map((r) => r.matter);
  if (now.length) {
    throw new Error(`${matter}: this row was already answered; the open row `
      + `is ${now.join(' and ')}. Nothing was bought.`);
  }
}
