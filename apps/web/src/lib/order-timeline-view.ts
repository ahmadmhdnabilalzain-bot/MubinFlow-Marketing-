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

/** A step of the website flow (the flow's own list, SEQUENCE in
 * tools/lib/website-state.mjs), the client line of the `order` group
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
  { id: "hosting", line: "step", done: "site-live" },
  { id: "launch", line: "step", done: "site-live" },
];

/** Flow steps never listed to the client: the first two are internal,
 * and the store does not say whether the others apply or are done. */
export const NOT_LISTED: readonly string[] = ["floor-guidelines",
  "council-record", "website-concept-pictures",
  "website-motion-choice", "website-motion"];

/** A new set of concepts was asked for and is not shown yet. */
function newSetAwaited(entries: readonly TimelineEntry[]) {
  const first = (step: TimelineStep) =>
    entries.findIndex((e) => e.step === step);
  const asked = first("concepts-asked");
  const shown = first("concepts-shown");
  return first("concept-picked") < 0 && asked >= 0
    && (shown < 0 || asked < shown);
}

/** The steps still to come: those after the furthest one the records
 * show as done. The first is the one in progress. `passed` names flow
 * steps the records answer that make no timeline entry. */
export function stepsToCome(entries: readonly TimelineEntry[],
  o: { website: boolean; pay: boolean;
    passed?: readonly string[] | undefined }) {
  const done = new Set(entries.map((e) => e.step));
  if (!o.website || done.has("delivered") || done.has("site-live")) {
    return [];
  }
  const reached = newSetAwaited(entries)
    ? FLOW.findIndex((s) => s.id === "concept-preview") - 1
    : FLOW.reduce((m, s, i) => done.has(s.done)
      || o.passed?.includes(s.id) ? i : m, -1);
  return FLOW.slice(reached + 1).filter((s) => o.pay
    || s.id !== "payment");
}
