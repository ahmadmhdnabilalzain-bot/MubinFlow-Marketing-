// An announcement is taken only when it is close to the table's own
// date, and never from the plan being checked.
import { describe, expect, it } from "vitest";
import { gulfCheckProjectPlan, marketingIsWorkingDay,
  marketingPlanCalendar } from "../../src/marketing";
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
const run = (cal: Record<string, unknown>, announcements?: unknown[]) =>
  gulfCheckProjectPlan({ country: "ae", planningWindow: {
    start: "2027-03-01", end: "2027-03-19" },
  dates: [{ id: "a", start: "2027-03-10", end: "2027-03-10" }],
  calendar: { ...calendar({ ramadan: { startsAbout: "2027-02-08" } }),
    ...cal }, ...(announcements ? { announcements } : {}) } as never);
const codes = (r: ReturnType<typeof run>) => r.ok
  ? r.findings.map((f) => f.code) : [r.code];

describe("an announcement far from the table", () => {
  it.each(WRONG)("frees nothing: $date $announcedOn", (bad) => {
    const cal = marketingPlanCalendar({ calendar: calendar() } as never,
      [bad]);
    expect(marketingIsWorkingDay("2027-03-10", cal)).toBe(false);
  });
  it.each(WRONG)("is an error of the check: $date $announcedOn", (bad) => {
    const got = codes(run({}, [bad]));
    expect(got).toContain("announcement-rejected");
    expect(got).toContain("task-on-day-off");
  });
});

describe("what the plan writes about itself", () => {
  it("is not an announcement", () => {
    const own = { announcements: [EID], holidays: [{ holiday:
      "Eid al-Fitr", status: "announced", dates: EID.holidayDates }] };
    expect(codes(run(own))).toContain("holiday-not-announced");
    const cal = marketingPlanCalendar(
      { calendar: calendar({ announcements: [EID] }) } as never, []);
    expect(marketingIsWorkingDay("2027-03-12", cal)).toBe(false);
  });
});

describe("opening on holidays", () => {
  const cal = marketingPlanCalendar({ calendar: calendar({
    daysRemoved: ["2027-03-16"], opens: ["2027-03-16"] }) } as never);
  it("does not bring back a removed day", () => {
    expect(marketingIsWorkingDay("2027-03-16", cal)).toBe(false);
    expect(codes(gulfCheckProjectPlan({ country: "ae", planningWindow: {
      start: "2027-03-15", end: "2027-03-19" },
    dates: [{ id: "a", start: "2027-03-16", end: "2027-03-16" }],
    calendar: { ...calendar({ daysRemoved: ["2027-03-16"],
      opens: ["2027-03-16"] }), ramadan: { startsAbout: "2027-02-08" } },
    } as never))).toContain("task-on-day-off");
  });
  it("counts an opened holiday in the working-day gap", () => {
    const gap = (opens: string[], gapWorkingDays: number) =>
      codes(gulfCheckProjectPlan({ country: "ae", announcements: [EID],
        planningWindow: { start: "2027-03-01", end: "2027-03-19" },
        dates: [], criticalPath: { forecastDate: "2027-03-12",
          committedDate: "2027-03-08", gapWorkingDays },
        calendar: { ...calendar({ opens }),
          ramadan: { startsAbout: "2027-02-08" } } } as never));
    expect(gap([], 1)).not.toContain("gap-differs");
    expect(gap(["2027-03-10"], 2)).not.toContain("gap-differs");
    expect(gap(["2027-03-10"], 1)).toContain("gap-differs");
  });
  it("does not ask for an opened holiday to be listed", () => {
    const all = codes(run({}, [EID]));
    const opened = codes(run({ opens: EID.holidayDates }, [EID]));
    expect(all).toContain("holiday-missing");
    expect(opened).not.toContain("holiday-missing");
  });
});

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
