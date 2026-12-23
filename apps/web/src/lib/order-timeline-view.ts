// How the timeline is laid out (LEDGER 4yn): repeats of one step read
// as one row, and the flow's own steps still to come follow the step
// in progress, with no dates.
import type { TimelineEntry, TimelineStep } from "./order-timeline";
import { FLOWS, type FlowStep, type Service } from "./order-flows";

export { FLOW, FLOWS, NOT_LISTED } from "./order-flows";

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

/** A new set of concepts was asked for and is not shown yet. */
function newSetAwaited(entries: readonly TimelineEntry[]) {
  const first = (step: TimelineStep) =>
    entries.findIndex((e) => e.step === step);
  const asked = first("concepts-asked");
  const shown = first("concepts-shown");
  return first("concept-picked") < 0 && asked >= 0
    && (shown < 0 || asked < shown);
}

/** What is left of a flow once a change is with us: that work, then
 * the client's look at it again. */
const WITH_US: FlowStep = { id: "with-us", line: "flow", done: "" };
const AFTER_CHANGE: Record<Service, string> = { website: "approve",
  social: "social-approve", logo: "logo-kit", ads: "ads-money" };

const FINISHED = ["delivered", "site-live", "social-delivered",
  "finished"];

/** Flow steps that apply only when a record says so. */
const ONLY_WHEN: Record<string, string> = {
  "website-motion": "motion-applies" };

/** The steps still to come: those after the furthest one the records
 * show as done. The first is the one in progress. `passed` names what
 * the records answer that makes no timeline entry. */
export function stepsToCome(entries: readonly TimelineEntry[],
  o: { website: boolean; pay: boolean; service?: Service | undefined;
    withUs?: boolean | undefined;
    /** The order's payment is owed: nothing after it is next. */
    owed?: boolean | undefined;
    passed?: readonly string[] | undefined }): FlowStep[] {
  const done = new Set<string>([...entries.map((e) => e.step),
    ...o.passed ?? []]);
  const service = o.service ?? (o.website ? "website" : undefined);
  if (!service || FINISHED.some((f) => done.has(f))) return [];
  const flow = FLOWS[service].filter((s) => (o.pay || s.done !== "paid")
    && (!ONLY_WHEN[s.id] || done.has(ONLY_WHEN[s.id]!)));
  if (o.withUs) {
    const from = flow.findIndex((s) => s.id === AFTER_CHANGE[service]);
    return [WITH_US, ...flow.slice(from)];
  }
  // an approval older than the last change does not count
  if (done.has("approval-stale")) done.delete("approved");
  if (done.has("accept-stale")) done.delete("logo-accepted");
  if (done.has("ideas-stale")) done.delete("logo-shown");
  if (done.has("launch-partial")) done.delete("ads-live");
  const shown = service === "website" && newSetAwaited(entries)
    ? flow.findIndex((s) => s.id === "concept-preview") - 1
    : flow.reduce((m, s, i) => done.has(s.done) ? i : m, -1);
  // nothing after payment is the client's step while it is owed
  const pays = flow.findIndex((s) => s.done === "paid");
  const reached = o.owed && pays >= 0 && !done.has("paid")
    ? Math.min(shown, pays - 1) : shown;
  return flow.slice(reached + 1);
}
