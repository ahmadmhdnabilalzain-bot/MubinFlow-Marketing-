// Agency load: utilisation of each agent from the time its tasks sat
// in progress. Source read (2026-12-10): the `ops-review` template of
// this repository (workload table: available hours, planned hours,
// load percent, a decision for a load above 80 per cent). Method:
// the elapsed hours an owner had work in progress, spans of one
// owner merged so two tasks at once count once, over the hours the
// owner was available in the period.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import type { MarketingItem } from "./agency-items";
import { marketingGulfMs } from "./agency-items";
import { marketingRound1 } from "./agency-stats";

/** The load above which a person must decide (percent). */
export const MARKETING_LOAD_DECISION_ABOVE = 80;

export type MarketingUtilisation = {
  owner: string; busyHours: number; availableHours: number;
  load: number; needsDecision: boolean;
};

type Span = [number, number];

/** The hours covered by the spans, overlaps counted once. */
function covered(spans: Span[], from: number, to: number): number {
  const s = spans.map(([a, b]): Span => [Math.max(a, from),
    Math.min(b, to)]).filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0]);
  let total = 0;
  let end = -Infinity;
  for (const [a, b] of s) {
    total += b - Math.max(a, end);
    end = Math.max(end, b);
  }
  return total / 3_600_000;
}

/** Utilisation of each owner over `[from, to]` (Gulf times). An
 * owner with no stated hours, or hours of 0, is refused: a load over
 * nothing is not a number. */
export function marketingUtilisation(input: {
  items: readonly MarketingItem[]; from: string; to: string;
  availableHours: Readonly<Record<string, number>>;
}): { ok: true; rows: MarketingUtilisation[] }
  | MarketingRefusal<"bad-period" | "no-hours"> {
  const a = marketingGulfMs(input.from);
  const b = marketingGulfMs(input.to);
  if (a === null || b === null || b <= a) {
    return marketingRefuse("bad-period",
      "The period needs a start and a later end, in Gulf time.");
  }
  const spans = new Map<string, Span[]>();
  for (const it of input.items) {
    for (const s of it.spans) {
      const f = marketingGulfMs(s.from);
      const t = s.open ? b : marketingGulfMs(s.to);
      if (f === null || t === null) continue;
      spans.set(it.owner, [...(spans.get(it.owner) ?? []), [f, t]]);
    }
  }
  // someone with hours and nothing in progress is idle, not absent
  for (const [owner, hours] of Object.entries(input.availableHours)) {
    if (hours > 0 && !spans.has(owner)) spans.set(owner, []);
  }
  const rows: MarketingUtilisation[] = [];
  for (const [owner, list] of spans) {
    const avail = input.availableHours[owner];
    if (avail === undefined || !(avail > 0)) {
      return marketingRefuse("no-hours",
        `The hours ${owner} was available are not stated.`);
    }
    const busy = covered(list, a, b);
    const load = marketingRound1((100 * busy) / avail);
    rows.push({ owner, busyHours: marketingRound1(busy),
      availableHours: avail, load,
      needsDecision: load > MARKETING_LOAD_DECISION_ABOVE });
  }
  return { ok: true, rows: rows.sort((x, y) =>
    x.owner.localeCompare(y.owner)) };
}

/** Agency-wide utilisation: all busy hours over all available hours. */
export function marketingAgencyUtilisation(
  rows: readonly MarketingUtilisation[]): number | null {
  const avail = rows.reduce((s, r) => s + r.availableHours, 0);
  if (avail === 0) return null;
  return marketingRound1(
    (100 * rows.reduce((s, r) => s + r.busyHours, 0)) / avail);
}
