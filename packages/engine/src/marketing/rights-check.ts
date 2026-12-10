// Is one record good for one use? Read against a post's platform,
// country, medium and dates. Renewal facts (UAE advertiser permit:
// one year, lapses if not renewed within 30 days after expiry; Saudi
// Mawthooq: three years): skills/compliance/
// advertiser-and-creator-permits.md (read 2026-12-11) and
// skills/gcc-markets/saudi-creator-licence.md (read 2026-12-10).
import type { RightsMedium, RightsRecord } from "@payroll/contract";
import { gulfDayNumber } from "./gulf-calendar-dates";

/** Days before the end at which a warning is raised. */
export const RIGHTS_WARN_DAYS = 30;

/** The use a record is read against. `until` is the last day of the
 * use when it runs over several days (a paid run); else `date`. */
export type RightsUse = {
  platform: string;
  country: string;
  medium: RightsMedium;
  date: string;
  until?: string | undefined;
};

/** One thing found about a record. */
export type RightsFault = { code: "not-started" | "expired"
  | "platform-out" | "territory-out" | "medium-out" | "expires-soon";
  severity: "error" | "warning"; message: string };

const has = <T>(set: "all" | readonly T[], v: T) =>
  set === "all" || set.includes(v);

function scopeFaults(r: RightsRecord, u: RightsUse): RightsFault[] {
  const out: RightsFault[] = [];
  const e = (code: RightsFault["code"], message: string) =>
    out.push({ code, severity: "error", message });
  if (!has(r.scope.platforms as "all" | readonly string[], u.platform)) {
    e("platform-out", `${r.id} does not cover ${u.platform}`);
  }
  const t = r.scope.territories;
  if (!t.includes("worldwide") && !t.includes(u.country)) {
    e("territory-out", `${r.id} does not cover ${u.country}`);
  }
  if (!has(r.scope.media, u.medium)) {
    e("medium-out", `${r.id} does not cover ${u.medium} use`);
  }
  return out;
}

function dateFaults(r: RightsRecord, u: RightsUse): RightsFault[] {
  const first = gulfDayNumber(u.date)!;
  const last = gulfDayNumber(u.until ?? u.date)!;
  const out: RightsFault[] = [];
  if (first < gulfDayNumber(r.start)!) {
    out.push({ code: "not-started", severity: "error",
      message: `${r.id} starts ${r.start}, after the use begins` });
  }
  if (r.end === null) return out;
  const end = gulfDayNumber(r.end)!;
  if (end < last) {
    out.push({ code: "expired", severity: "error",
      message: `${r.id} ends ${r.end}, before the use ends` });
  } else if (end - last <= RIGHTS_WARN_DAYS) {
    out.push({ code: "expires-soon", severity: "warning",
      message: `${r.id} ends ${r.end}, ${end - last} days after the use`
        + ` ends: renew now` });
  }
  return out;
}

/** What is wrong or close to wrong with one record for one use. */
export const rightsCheckRecord = (r: RightsRecord, u: RightsUse):
  RightsFault[] => [...scopeFaults(r, u), ...dateFaults(r, u)];

/** A record covers a use when it has no error against it. */
export const rightsCovers = (r: RightsRecord, u: RightsUse): boolean =>
  !rightsCheckRecord(r, u).some((f) => f.severity === "error");
