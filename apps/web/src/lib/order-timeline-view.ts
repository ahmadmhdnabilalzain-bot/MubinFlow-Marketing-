// How the timeline is laid out (LEDGER 4yn): repeats of one step read
// as one row, and the flow's own steps still to come follow the step
// in progress, with no dates.
import type { TimelineEntry, TimelineStep } from "./order-timeline";

export type TimelineRow = TimelineEntry & {
  /** Every time of the row, newest first (one unless grouped). */
  times: string[] };

/** Consecutive entries of the same step become one row. */
export function groupTimeline(entries: readonly TimelineEntry[]):
  TimelineRow[] {
  const rows: TimelineRow[] = [];
  for (const e of entries) {
    const last = rows.at(-1);
    if (last && last.step === e.step && last.name?.en === e.name?.en) {
      last.times.push(e.at);
    } else rows.push({ ...e, times: [e.at] });
  }
  return rows;
}

/** A step of the website flow (the step ids of the order job, in the
 * worker service's order-steps), the client line of the `order` group
 * that names it, and the timeline step that shows it is done. */
export const FLOW: readonly { id: string; line: string;
  done: TimelineStep }[] = [
  { id: "brief-confirm", line: "step", done: "brief-signed" },
  { id: "payment", line: "step", done: "paid" },
  { id: "website-concept", line: "auto", done: "concepts-written" },
  { id: "concept-preview", line: "auto", done: "concepts-shown" },
  { id: "pick", line: "step", done: "concept-picked" },
  { id: "website-visuals", line: "auto", done: "pictures-made" },
  { id: "website-design", line: "auto", done: "build-started" },
  { id: "website-build", line: "auto", done: "build-finished" },
  { id: "approve", line: "step", done: "approved" },
  { id: "launch", line: "step", done: "site-live" },
];

/** The steps still to come: those after the furthest one the records
 * show as done. The first is the one in progress. */
export function stepsToCome(entries: readonly TimelineEntry[],
  o: { website: boolean; pay: boolean }) {
  const done = new Set(entries.map((e) => e.step));
  if (!o.website || done.has("delivered") || done.has("site-live")) {
    return [];
  }
  const reached = FLOW.reduce((m, s, i) => done.has(s.done) ? i : m, -1);
  return FLOW.slice(reached + 1).filter((s) => o.pay
    || s.id !== "payment");
}
