import { describe, expect, it } from "vitest";
import {
  marketingAddWorkingDays, marketingAnswerBy, marketingBackSchedule,
  marketingIsWorkingDay, marketingPublicHoliday, marketingUgcAcceptClock,
  marketingWorkingDaysBetween, MARKETING_GULF_CALENDAR,
} from "../../src/marketing";

// 2 and 3 December 2026 are Wednesday and Thursday: National Day.
describe("round 2: UAE public holidays are not working days", () => {
  it("skips a fixed holiday, and says it is certain", () => {
    expect(marketingIsWorkingDay("2026-12-02")).toBe(false);
    expect(marketingAddWorkingDays("2026-12-01", 1)).toBe("2026-12-04");
    expect(marketingWorkingDaysBetween("2026-12-01", "2026-12-04")).toBe(1);
    expect(marketingPublicHoliday("2026-12-02"))
      .toMatchObject({ estimate: false });
  });
  it("marks a moon-sighted day as an estimate, never certain", () => {
    // Eid al-Fitr 1448 is expected around 9 March 2027.
    expect(marketingIsWorkingDay("2027-03-09")).toBe(false);
    expect(marketingPublicHoliday("2027-03-09"))
      .toMatchObject({ estimate: true });
    expect(marketingPublicHoliday("2027-03-17")).toBeNull();
  });
  it("keeps the day of a client that says it opens", () => {
    const cal = { ...MARKETING_GULF_CALENDAR, opens: ["2026-12-02"] };
    expect(marketingIsWorkingDay("2026-12-02", cal)).toBe(true);
    expect(marketingIsWorkingDay("2026-12-03", cal)).toBe(false);
  });
  it("leaves the holidays out of a back schedule and names them", () => {
    const r = marketingBackSchedule({ due: "2026-12-04",
      tasks: [{ id: "a", days: 2, after: [] }] });
    if (!r.ok) throw new Error(r.message);
    expect(r.placed[0]).toMatchObject({ start: "2026-12-01",
      end: "2026-12-04" });
    expect(r.publicHolidays.map((h) => h.date))
      .toEqual(["2026-12-02", "2026-12-03"]);
  });
  it("does not run an alarm or a creator clock over a holiday", () => {
    expect(marketingAnswerBy("2026-12-01T06:00:00.000Z"))
      .toBe("2026-12-04T06:00:00.000Z");
    const v = marketingUgcAcceptClock({ offeredAt: "2026-11-30",
      now: "2026-12-04", acceptedAt: null } as never);
    expect(v).toMatchObject({ action: "wait" });
  });
});
