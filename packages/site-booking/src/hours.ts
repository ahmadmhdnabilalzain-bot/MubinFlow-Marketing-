import type { Hours, Span, Weekday } from "./types";
import { DAY_MS, MIN_MS, dayStart, minutesOf, parts } from "./uaetime";

/** A starting point for the UAE working week: Monday to Thursday a
 * full day, Friday a morning, Saturday and Sunday closed. The client
 * changes any of it; it is a default, not a rule about their trade. */
export const UAE_WEEK: Hours = {
  open: {
    1: [{ from: "09:00", to: "17:00" }],
    2: [{ from: "09:00", to: "17:00" }],
    3: [{ from: "09:00", to: "17:00" }],
    4: [{ from: "09:00", to: "17:00" }],
    5: [{ from: "09:00", to: "12:00" }],
  },
  closed: [],
};

/** The open spans of one UAE date, empty on a closed day. */
export function openSpans(date: string, hours: Hours): Span[] {
  const base = dayStart(date);
  if (base === null || hours.closed.includes(date)) return [];
  const wd = parts(base).weekday as Weekday;
  return (hours.open[wd] ?? []).map((w) => ({
    start: base + minutesOf(w.from) * MIN_MS,
    end: base + minutesOf(w.to) * MIN_MS,
  })).filter((s) => s.end > s.start);
}

/** True when the whole span sits inside one open window. */
export function isOpen(span: Span, hours: Hours): boolean {
  const first = parts(span.start).date;
  const last = parts(span.end - 1).date;
  if (first !== last) return false;
  return openSpans(first, hours)
    .some((o) => span.start >= o.start && span.end <= o.end);
}

/** UAE dates from the date of `from` to the date of `to`, inclusive. */
export function datesBetween(from: number, to: number): string[] {
  const out: string[] = [];
  const a = dayStart(parts(from).date) ?? from;
  for (let t = a; t <= to; t += DAY_MS) out.push(parts(t).date);
  return out;
}
