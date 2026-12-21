// How the timeline is laid out (LEDGER 4yn): repeats of one step read
// as one row, and the flow's own steps still to come follow the step
// in progress, with no dates.
// @ts-expect-error the flow tools carry no type declarations
import { SEQUENCE } from "../../../../tools/lib/website-sequence.mjs";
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

/** How the client is told of a step: the client line of the `order`
 * group, and the timeline step that shows it is done, where one does
 * (else the records name it in `passed`). */
type Rule = { line: "step" | "auto"; done?: TimelineStep };

export const RULES: Readonly<Record<string, Rule>> = {
  "brief-confirm": { line: "step", done: "brief-signed" },
  "payment": { line: "step", done: "paid" },
  "website-concept": { line: "auto", done: "concepts-written" },
  "concept-preview": { line: "auto", done: "concepts-shown" },
  "website-concept-pictures": { line: "auto" },
  "pick": { line: "step", done: "concept-picked" },
  "website-visuals": { line: "auto", done: "pictures-made" },
  "website-design": { line: "auto" },
  "website-motion-choice": { line: "step" },
  "website-motion": { line: "auto" },
  "website-build": { line: "auto", done: "build-finished" },
  "approve": { line: "step", done: "approved" },
  "hosting": { line: "step" },
  "launch": { line: "step", done: "site-live" },
};

/** The flow's own work: never shown to the client. */
export const INTERNAL: readonly string[] = ["floor-guidelines",
  "council-record"];

/** The website flow's steps the client is told of, in the flow's own
 * order. A step in neither list above fails the review test. */
export const FLOW = (SEQUENCE as readonly string[]).flatMap((id) => {
  const rule = RULES[id];
  return rule && !INTERNAL.includes(id) ? [{ id, ...rule }] : [];
});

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
 * steps the records answer that make no timeline entry; `skipped`, the
 * ones this order never takes. */
export function stepsToCome(entries: readonly TimelineEntry[],
  o: { website: boolean; pay: boolean;
    passed?: readonly string[] | undefined;
    skipped?: readonly string[] | undefined }) {
  const done = new Set(entries.map((e) => e.step));
  if (!o.website || done.has("delivered") || done.has("site-live")) {
    return [];
  }
  const reached = newSetAwaited(entries)
    ? FLOW.findIndex((s) => s.id === "concept-preview") - 1
    : FLOW.reduce((m, s, i) => (s.done && done.has(s.done))
      || o.passed?.includes(s.id) ? i : m, -1);
  return FLOW.slice(reached + 1).filter((s) => (o.pay
    || s.id !== "payment") && !o.skipped?.includes(s.id));
}
