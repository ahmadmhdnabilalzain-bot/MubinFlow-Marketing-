// An announcement is taken only when it is close to the table's own
// date, and never from the plan being checked.
import { describe, expect, it } from "vitest";
import { marketingIsWorkingDay,
   } from "../../src/marketing";
import { GULF_ANNOUNCEMENTS, gulfMovingDates }
  from "../../src/marketing/gulf-calendar-moving";
import type { GulfAnnouncement }
  from "../../src/marketing/gulf-calendar-moving";

const EID = { country: "ae" as const, event: "eid-al-fitr" as const,
  hijriYear: 1448, date: "2027-03-09",
  holidayDates: ["2027-03-09", "2027-03-10", "2027-03-11"],
  source: "Official announcement (test)", announcedOn: "2027-03-08" };
const WRONG = [
  { ...EID, date: "2027-05-09", holidayDates: ["2027-05-09"],
    announcedOn: "2027-05-08" },
  { ...EID, holidayDates: ["2027-06-01"] },
  { ...EID, announcedOn: "2027-03-20" },
];
const calendar = (over: Record<string, unknown> = {}) => ({
  weekendRule: ["saturday", "sunday"], holidays: [], daysRemoved: [],
  ...over });




describe("the recorded announcement", () => {
  const eidOf = () => {
    const got = gulfMovingDates({ country: "ae", from: "2027-03-01",
      to: "2027-03-19", announcements: [{ ...EID, date: "2027-03-10",
        holidayDates: ["2027-03-10"], source: "From a caller" }] });
    return got.ok
      ? got.events.find((e) => e.id === "eid-al-fitr") : undefined;
  };
  it("wins over one a caller supplies", () => {
    const record = GULF_ANNOUNCEMENTS as GulfAnnouncement[];
    expect(eidOf()?.expected).toBe("2027-03-10");
    record.push(EID);
    try {
      expect(eidOf()?.expected).toBe(EID.date);
      expect(eidOf()?.announcement?.source).toBe(EID.source);
    } finally {
      record.pop();
    }
  });
});
