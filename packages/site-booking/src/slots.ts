import type { Hours, Span } from "./types";
import { datesBetween, openSpans } from "./hours";
import { DAY_MS, MIN_MS } from "./uaetime";

export interface SlotRules {
  hours: Hours;
  durationMin: number;
  stepMin: number;
  /** Gap kept either side of anything already booked. */
  bufferMin: number;
  /** Least notice before a slot may be taken. */
  leadMin: number;
}

export const overlaps = (a: Span, b: Span) =>
  a.start < b.end && b.start < a.end;

/** Pad every busy span by the buffer. */
export function padded(busy: Span[], bufferMin: number): Span[] {
  const pad = bufferMin * MIN_MS;
  return busy.map((b) => ({ start: b.start - pad, end: b.end + pad }));
}

/** Every start that fits the hours, from `from` to `to`, that is
 * after the lead time and clear of the busy spans. */
export function freeSlots(
  from: number, to: number, busy: Span[], now: number, r: SlotRules,
): Span[] {
  const blocked = padded(busy, r.bufferMin);
  const earliest = now + r.leadMin * MIN_MS;
  const out: Span[] = [];
  for (const date of datesBetween(from - DAY_MS, to)) {
    for (const o of openSpans(date, r.hours)) {
      for (let t = o.start; t + r.durationMin * MIN_MS <= o.end;
        t += r.stepMin * MIN_MS) {
        const s = { start: t, end: t + r.durationMin * MIN_MS };
        if (s.start < from || s.end > to || s.start < earliest) continue;
        if (!blocked.some((b) => overlaps(s, b))) out.push(s);
      }
    }
  }
  return out;
}
