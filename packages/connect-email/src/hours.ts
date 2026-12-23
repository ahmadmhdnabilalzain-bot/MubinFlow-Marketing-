// When a marketing email may go: the caller's hours, in Gulf time
// (UTC+4, no summer time), on the days it names. The default is the
// agency's working rule of 09:00 to 18:00 on every day: the UAE pack
// is silent on email hours (its 09:00 to 18:00 rule is written for
// SMS and WhatsApp), so the same window is used until a person says
// otherwise. The cap of sends per recipient per week is the caller's;
// 3 a week is the pack's figure for engaged contacts, the default.
import { z } from "zod";
import { marketingGulfDate } from "@payroll/marketing/clock";
import { marketingRefuse } from "@payroll/marketing/common";

const HM = /^([01]\d|2[0-3]):[0-5]\d$/;
export const Hours = z.strictObject({
  from: z.string().regex(HM), to: z.string().regex(HM),
  /** 0 is Sunday, as `Date.getUTCDay` counts, in Gulf time. */
  days: z.array(z.number().int().min(0).max(6)).min(1).max(7),
}).refine((h) => h.from < h.to, { message: "from before to" });
export type Hours = z.infer<typeof Hours>;

export const DEFAULT_HOURS: Hours = { from: "09:00", to: "18:00",
  days: [0, 1, 2, 3, 4, 5, 6] };
export const DEFAULT_WEEKLY_CAP = 3;
const GULF_MS = 4 * 3_600_000;
const mins = (hm: string) => Number(hm.slice(0, 2)) * 60
  + Number(hm.slice(3));

/** Whether `instant` is inside the hours; else a refusal in words,
 * and else the minutes left in the window. */
export function checkHours(instant: string, h: Hours):
{ ok: true; left: number } | { ok: false; message: string } {
  const g = new Date(Date.parse(instant) + GULF_MS);
  const m = g.getUTCHours() * 60 + g.getUTCMinutes();
  const day = g.getUTCDay();
  const clock = g.toISOString().slice(11, 16);
  if (!h.days.includes(day) || m < mins(h.from) || m >= mins(h.to)) {
    return { ok: false, message: `${marketingGulfDate(instant)} ${clock}`
      + ` Gulf time is outside ${h.from} to ${h.to} on days `
      + `${h.days.join(",")}; nothing was sent` };
  }
  return { ok: true, left: mins(h.to) - m };
}
