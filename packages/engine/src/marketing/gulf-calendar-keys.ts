import { z } from "zod";
import { IsoDate } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { GULF_COUNTRIES, GULF_FIXED } from "./gulf-calendar-data";
import type { GulfCountry } from "./gulf-calendar-data";
import { gulfIsoOf } from "./gulf-calendar-dates";
import { GulfAnnouncement, gulfMovingDates } from "./gulf-calendar-moving";
import type { GulfMovingCode } from "./gulf-calendar-moving";

/** One key date of a country: a day off or a content moment. */
export type GulfKeyDate = {
  id: string;
  name: string;
  nameAr: string;
  country: GulfCountry;
  /** The first day on the expected dates; `earliest` and `latest` are
   * the same day for a fixed date and an announced one. */
  date: string;
  earliest: string;
  latest: string;
  days: number;
  kind: "fixed" | "moving";
  /** False for a content moment that is not a day off. */
  holiday: boolean;
  status: "fixed" | "estimate" | "announced";
};

export type GulfKeysCode = GulfMovingCode | "invalid-request";
export type GulfKeysAnswer =
  | { ok: true; dates: GulfKeyDate[] }
  | MarketingRefusal<GulfKeysCode>;

const Input = z.strictObject({
  country: z.enum(GULF_COUNTRIES),
  from: IsoDate,
  to: IsoDate,
  announcements: z.array(GulfAnnouncement).optional(),
});
export type GulfKeysInput = z.input<typeof Input>;

/** Public holidays and key dates of a country within a span, fixed and
 * moving, oldest first. A moving date carries its window and says
 * `estimate` until an announcement is recorded; the Ramadan start and
 * end are listed as key dates that are not days off. */
export function gulfKeyDates(input: GulfKeysInput): GulfKeysAnswer {
  const r = Input.safeParse(input);
  if (!r.success || r.data.to < r.data.from) {
    return marketingRefuse("invalid-request",
      "The country and the span of dates are not valid.");
  }
  const { country, from, to } = r.data;
  const mv = gulfMovingDates({ country, from, to,
    announcements: r.data.announcements ?? [] });
  if (!mv.ok) return mv;
  const out: GulfKeyDate[] = mv.events.filter((e) => e.expected >= from
    && e.expected <= to).map((e) => ({ id: e.id, name: e.name,
    nameAr: e.nameAr, country, date: e.expected, earliest: e.earliest,
    latest: e.latest, days: Math.max(1, e.holidayDates.length),
    kind: "moving", holiday: e.holiday, status: e.status }));
  for (let y = +from.slice(0, 4); y <= +to.slice(0, 4); y++) {
    for (const f of GULF_FIXED.filter((x) => x.country === country)) {
      const d = gulfIsoOf(Date.UTC(y, f.month - 1, f.day) / 86_400_000);
      if (d < from || d > to) continue;
      out.push({ id: f.id, name: f.name, nameAr: f.nameAr, country,
        date: d, earliest: d, latest: d, days: f.days,
        kind: "fixed", holiday: f.holiday, status: "fixed" });
    }
  }
  return { ok: true, dates: out.sort((a, b) => a.date.localeCompare(b.date)
    || a.id.localeCompare(b.id)) };
}
