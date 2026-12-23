import { gulfAddDays } from "./gulf-calendar-dates";
import { gulfIndex } from "./gulf-calendar-index";
import type { GulfIndex } from "./gulf-calendar-index";
import { gulfClassify } from "./gulf-calendar-work";
import type { GulfDay } from "./gulf-calendar-work";
import type { GulfCountry } from "./gulf-calendar-data";
import { gulfAnnouncementFault } from "./gulf-calendar-moving";
import type { GulfAnnouncement } from "./gulf-calendar-moving";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** One thing a check found, with where and why. A check says "within
 * the rules we hold", never "compliant". */
export type GulfFinding = {
  code: string;
  severity: "error" | "warning";
  /** Where in the document, as a path, for example `postSlots.3.slot`. */
  path: string;
  date?: string;
  message: string;
};

export type GulfCheckAnswer =
  | { ok: true; within: boolean; findings: GulfFinding[] }
  | MarketingRefusal<"invalid-request" | "outside-table">;

export const gulfFinding = (code: string, severity: GulfFinding["severity"],
  path: string, message: string, date?: string): GulfFinding => ({ code,
  severity, path, message, ...(date ? { date } : {}) });

/** An error for every announcement that is set aside as unbelievable. */
export const gulfAnnouncementFindings = (
  list: readonly GulfAnnouncement[] = []): GulfFinding[] =>
  list.flatMap((a, i) => {
    const why = gulfAnnouncementFault(a);
    return why === null ? [] : [gulfFinding("announcement-rejected",
      "error", `announcements.${i}`, `The announcement of ${a.event} `
      + `is not taken: ${why}.`, a.date)];
  });

/** The answer of a check: within the rules when no finding is an error. */
export const gulfVerdict = (findings: GulfFinding[]): GulfCheckAnswer => ({
  ok: true, findings,
  within: !findings.some((f) => f.severity === "error") });

export const gulfRefuse = (message: string) =>
  marketingRefuse("invalid-request" as const, message);

/** An index wide enough for every date a document names, padded a week. */
export function gulfIndexFor(country: GulfCountry, dates: string[],
  announcements: readonly GulfAnnouncement[] | undefined,
  daysOff: readonly string[] = []) {
  const sorted = [...dates].sort();
  return gulfIndex(country, gulfAddDays(sorted[0]!, -7)!,
    gulfAddDays(sorted.at(-1)!, 7)!, announcements ?? [], daysOff);
}

/** The day, with its reasons, for a date inside an index. */
export const gulfDayIn = (ix: GulfIndex, date: string): GulfDay =>
  gulfClassify(ix, date);

/** A day that is, or may be, off as a short phrase. */
export const gulfWhy = (d: GulfDay): string => d.names.length
  ? d.names.join(", ") : d.status;
