// A plan's calendar takes the recorded announcements and carries
// the holidays the client opens on; until a day is announced its whole
// window counts as off.
import { describe, expect, it } from "vitest";
import { gulfCheckProjectPlan, marketingIsWorkingDay,
  marketingPlanCalendar } from "../../src/marketing";

const EID = { event: "eid-al-fitr", hijriYear: 1448, date: "2027-03-09",
  holidayDates: ["2027-03-09", "2027-03-10", "2027-03-11"],
  source: "Official announcement (test)", announcedOn: "2027-03-08" };
const calendar = (over: Record<string, unknown> = {}) => ({
  weekendRule: ["saturday", "sunday"], holidays: [], daysRemoved: [],
  ...over });
const cal = (over?: Record<string, unknown>, recorded: unknown[] = []) =>
  marketingPlanCalendar({ calendar: calendar(over) } as never,
    recorded as never);

describe("a plan calendar and the moon-sighted days", () => {
  it("counts the whole window as off until announced", () => {
    expect(marketingIsWorkingDay("2027-03-12", cal())).toBe(false);
  });
  it("frees the days an announcement settles", () => {
    const c = cal({}, [{ ...EID, country: "ae" }]);
    expect(marketingIsWorkingDay("2027-03-12", c)).toBe(true);
    expect(marketingIsWorkingDay("2027-03-10", c)).toBe(false);
  });
  it("works a holiday the client opens on", () => {
    const c = cal({ opens: ["2027-03-10"] });
    expect(marketingIsWorkingDay("2027-03-10", c)).toBe(true);
    expect(marketingIsWorkingDay("2027-03-11", c)).toBe(false);
  });
});

describe("the date check reads the same two lists", () => {
  const run = (over: Record<string, unknown>, recorded = false) =>
  gulfCheckProjectPlan({
    ...(recorded ? { announcements: [{ ...EID, country: "ae" }] } : {}),
    country: "ae", planningWindow: { start: "2027-03-01",
      end: "2027-03-19" },
    dates: [{ id: "a", start: "2027-03-10", end: "2027-03-10" }],
    calendar: { ...calendar({ holidays: [{ holiday: "Eid al-Fitr",
      status: "announced", dates: EID.holidayDates }] }),
    ramadan: { startsAbout: "2027-02-08" }, ...over } } as never);
  const codes = (r: ReturnType<typeof run>) => r.ok
    ? r.findings.map((f) => f.code) : [r.code];

  it("accepts 'announced' once the announcement is recorded", () => {
    expect(codes(run({}))).toContain("holiday-not-announced");
    expect(codes(run({}, true)))
      .not.toContain("holiday-not-announced");
  });
  it("lets a task sit on a holiday the client opens on", () => {
    expect(codes(run({}, true))).toContain("task-on-day-off");
    expect(codes(run({ opens: ["2027-03-10"] }, true)))
      .not.toContain("task-on-day-off");
  });
});
