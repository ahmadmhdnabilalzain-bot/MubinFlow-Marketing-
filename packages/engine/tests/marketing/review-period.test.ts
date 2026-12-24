// Review (W-REVIEW, pack-gates): an announcement recorded in the
// calendar's own list reaches the report with no caller passing it.
import { afterAll, describe, expect, it } from "vitest";
import { GULF_ANNOUNCEMENTS } from
  "../../src/marketing/gulf-calendar-moving";
import { marketingSeasonsOver } from "../../src/marketing/period-season";

// The record is read-only to callers; this test records two announcements
// and cuts them off again, so it takes the list as writable.
const record = GULF_ANNOUNCEMENTS as typeof GULF_ANNOUNCEMENTS[number][];

const said = (event: "ramadan-start" | "eid-al-fitr", date: string,
  announcedOn: string) => ({ country: "ae" as const, event, hijriYear: 1448,
  date, source: "invented announcement", announcedOn });
const moving = () => marketingSeasonsOver("2027-02-01", "2027-03-14")
  .filter((s) => s.id === "ramadan" || s.id === "eid")
  .map((s) => s.estimate);

describe("review: recorded announcements reach the report", () => {
  const before = record.length;
  afterAll(() => { record.length = before; });
  it("drops the estimate mark once the record holds it", () => {
    expect(moving()).toEqual([true, true]);
    record.push(said("ramadan-start", "2027-02-08",
      "2027-02-07"), said("eid-al-fitr", "2027-03-09", "2027-03-08"));
    expect(moving()).toEqual([false, false]);
  });
});
