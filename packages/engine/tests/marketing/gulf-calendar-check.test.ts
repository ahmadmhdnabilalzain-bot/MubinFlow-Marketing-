import { describe, expect, it } from "vitest";
import {
  gulfCheckContentCalendar, gulfCheckProjectPlan,
} from "../../src/marketing";
import type { GulfAnnouncement } from "../../src/marketing";

const codes = (r: { ok: boolean; findings?: { code: string }[] }) =>
  r.ok ? r.findings!.map((f) => f.code).sort() : ["refused"];

describe("content calendar dates", () => {
  const base = { country: "ae" as const, month: "2027-02",
    postSlots: [{ id: "rim_202702_001", slot: "2027-02-20 21:00",
      platform: "instagram" }] };
  it("passes a Ramadan evening slot", () => {
    const r = gulfCheckContentCalendar(base);
    expect(r).toEqual({ ok: true, within: true, findings: [] });
  });
  it("warns on a daytime slot in Ramadan, with the place", () => {
    const r = gulfCheckContentCalendar({ ...base, postSlots: [{
      ...base.postSlots[0]!, slot: "2027-02-20 13:00" }] });
    expect(r).toMatchObject({ ok: true, within: true });
    expect(r.ok && r.findings[0]).toMatchObject({
      code: "slot-outside-ramadan-hours", severity: "warning",
      path: "postSlots.0.slot", date: "2027-02-20" });
  });
  it("refuses a slot outside the month as an error", () => {
    const r = gulfCheckContentCalendar({ ...base, postSlots: [{
      ...base.postSlots[0]!, slot: "2027-03-02 21:00" }] });
    expect(r).toMatchObject({ within: false });
    expect(codes(r)).toContain("slot-outside-month");
  });
  it("keeps a B2B slot off a weekend and a certain holiday", () => {
    const slots = ["2027-02-13 10:00", "2027-02-17 10:00"].map((s, i) => ({
      id: `rim_202702_00${i + 1}`, slot: s, platform: "linkedin" }));
    const r = gulfCheckContentCalendar({ ...base, audience: "b2b",
      postSlots: slots });
    // Sat 13 Feb is a weekend; Wed 17 Feb is a working day in Ramadan,
    // 10:00 inside the late-morning window.
    expect(codes(r)).toEqual(["slot-not-working-day"]);
  });
  it("warns on a slot in the Eid window, until announced", () => {
    const eid = { ...base, month: "2027-03", postSlots: [{
      ...base.postSlots[0]!, slot: "2027-03-09 21:00" }] };
    expect(codes(gulfCheckContentCalendar(eid)))
      .toEqual(["slot-in-lunar-window"]);
    const a: GulfAnnouncement = { country: "ae", event: "eid-al-fitr",
      hijriYear: 1448, date: "2027-03-10", source: "stand-in notice",
      announcedOn: "2027-03-01" };
    expect(codes(gulfCheckContentCalendar({ ...eid, announcements: [a] })))
      .toEqual([]);
  });
  it("needs a shoot day on a working day", () => {
    const r = gulfCheckContentCalendar({ ...base, shootDays:
      ["2027-02-13", "2027-02-17", "2027-03-09", "2027-03-10"] });
    expect(r.ok && r.findings.map((f) => [f.code, f.date])).toEqual([
      ["shoot-day-not-working", "2027-02-13"],
      ["shoot-day-in-lunar-window", "2027-03-09"],
      ["shoot-day-not-working", "2027-03-10"]]);
  });
  it("makes a moment on a moving date say estimate", () => {
    const r = gulfCheckContentCalendar({ ...base, month: "2027-03",
      postSlots: [{ ...base.postSlots[0]!, slot: "2027-03-02 21:00" }],
      calendarMoments: [
        { moment: "Eid al-Fitr", when: "2027-03-09", estimate: false },
        { moment: "Eid al-Fitr", when: "2027-03-09 (expected)",
          estimate: true },
        { moment: "National Day", when: "2027-12-02", estimate: false }] });
    expect(r.ok && r.findings.map((f) => [f.code, f.path])).toEqual([
      ["moment-estimate-not-marked", "calendarMoments.0.estimate"],
      ["moment-outside-month", "calendarMoments.2.when"]]);
  });
  it("refuses facts that are not valid", () => {
    expect(gulfCheckContentCalendar({ ...base, postSlots: [{
      ...base.postSlots[0]!, slot: "2027-02-30 21:00" }] }))
      .toMatchObject({ ok: false, code: "invalid-request" });
    expect(gulfCheckContentCalendar({ ...base, month: "2027-13" }))
      .toMatchObject({ ok: false });
  });
  it("checks Saudi and the other countries by their own week", () => {
    // Fri 12 Feb 2027 is a Saudi weekend; Sun 14 Feb is a working day.
    const f = (country: "sa" | "kw", slot: string) => codes(
      gulfCheckContentCalendar({ country, month: "2027-02",
        audience: "b2b", postSlots: [{ id: "a", slot, platform: "x" }] }));
    expect(f("sa", "2027-02-12 10:00")).toEqual(["slot-not-working-day"]);
    expect(f("sa", "2027-02-14 10:00")).toEqual([]);
    expect(f("kw", "2027-02-13 10:00")).toEqual(["slot-not-working-day"]);
  });
});

describe("project plan dates", () => {
  const plan = () => ({ country: "ae" as const,
    planningWindow: { start: "2026-11-30", end: "2027-03-15" },
    calendar: { holidays: [{ holiday: "National Day",
      status: "announced" as const, dates: ["2026-12-02", "2026-12-03"] }],
    ramadan: { startsAbout: "2027-02-08" },
    weekendRule: ["saturday" as const, "sunday" as const],
    daysRemoved: ["2027-01-01"] },
    dates: [{ id: "T1", start: "2026-12-07", end: "2026-12-11" }],
    criticalPath: { forecastDate: "2026-12-01", committedDate: "2026-12-08",
      gapWorkingDays: 3 } });
  const run = (p: ReturnType<typeof plan>) => gulfCheckProjectPlan(p);

  it("passes a plan whose dates add up", () => {
    // The Eid window (8 to 12 Mar) lies in the planning window, so the
    // plan lists every day of it as an estimate.
    const p = plan();
    p.calendar.holidays.push({ holiday: "Eid al-Fitr",
      status: "estimate" as never, dates: ["2027-03-08", "2027-03-09",
        "2027-03-10", "2027-03-11", "2027-03-12"] });
    expect(run(p)).toEqual({ ok: true, within: true, findings: [] });
  });
  it("names a certain holiday that the plan leaves out", () => {
    const p = plan();
    p.calendar.holidays = [];
    const r = run(p);
    expect(r.ok && r.findings.filter((f) => f.code === "holiday-missing"
      && f.date!.startsWith("2026")).map((f) => f.date))
      .toEqual(["2026-12-02", "2026-12-03"]);
    expect(r).toMatchObject({ within: false });
  });
  it("warns on the lunar days not listed", () => {
    const r = run(plan());
    expect(r.ok && r.findings.map((f) => [f.code, f.date])).toEqual([
      ["holiday-window-missing", "2027-03-08"],
      ["holiday-window-missing", "2027-03-09"],
      ["holiday-missing", "2027-03-10"],
      ["holiday-window-missing", "2027-03-11"],
      ["holiday-window-missing", "2027-03-12"]]);
  });
  it("refuses a date that is not a holiday, and a false announcement", () => {
    const p = plan();
    p.calendar.holidays.push({ holiday: "Eid", status: "announced" as const,
      dates: ["2027-03-10", "2027-04-01"] });
    const r = run(p);
    expect(r.ok && r.findings.filter((f) => f.severity === "error"
      && f.path.startsWith("calendar.holidays.1"))
      .map((f) => [f.code, f.date])).toEqual([
      ["holiday-not-announced", "2027-03-10"],
      ["holiday-date-unknown", "2027-04-01"]]);
  });
  it("checks the Ramadan start against the window", () => {
    const p = plan();
    p.calendar.ramadan.startsAbout = "2027-02-20";
    const r = run(p);
    expect(r.ok && r.findings.find((f) => f.code
      === "ramadan-start-outside-window")).toMatchObject({
      path: "calendar.ramadan.startsAbout" });
    p.calendar.ramadan.startsAbout = "2027-07-01";
    expect(codes(run(p))).toContain("ramadan-start-not-found");
  });
  it("finds a task that starts or ends on a day off", () => {
    const p = plan();
    p.dates = [{ id: "T1", start: "2026-12-02", end: "2026-12-05" },
      { id: "T2", start: "2027-03-09", end: "2027-03-15" }];
    const r = run(p);
    expect(r.ok && r.findings.filter((f) => f.path.startsWith("dates."))
      .map((f) => [f.code, f.path])).toEqual([
      ["task-on-day-off", "dates.0.start"],
      ["task-on-day-off", "dates.0.end"],
      ["task-in-lunar-window", "dates.1.start"]]);
  });
  it("redoes the gap in working days", () => {
    // Tue 1 Dec to Tue 8 Dec 2026, start left out: Wed 2 and Thu 3 are
    // National Day, Fri 4 works, Sat and Sun off, Mon 7 and Tue 8 work.
    // Three working days.
    const p = plan();
    expect(codes(run(p))).not.toContain("gap-differs");
    p.criticalPath.gapWorkingDays = 5;
    const r = run(p);
    expect(r.ok && r.findings.find((f) => f.code === "gap-differs"))
      .toMatchObject({ message: "The dates are 3 working days apart, "
        + "not 5." });
  });
  it("warns when the weekend is not the country's week", () => {
    const p = plan();
    p.calendar.weekendRule = ["friday" as never, "saturday" as never];
    expect(codes(run(p))).toContain("weekend-rule-differs");
  });
  it("checks a Saudi plan against its own week and days", () => {
    const sa = { country: "sa" as const,
      planningWindow: { start: "2027-02-14", end: "2027-02-25" },
      calendar: { holidays: [{ holiday: "Founding Day",
        status: "announced" as const, dates: ["2027-02-22"] }],
      ramadan: { startsAbout: "2027-02-08" },
      weekendRule: ["friday" as const, "saturday" as const],
      daysRemoved: [] },
      dates: [{ id: "T1", start: "2027-02-14", end: "2027-02-25" }] };
    expect(gulfCheckProjectPlan(sa)).toEqual({ ok: true, within: true,
      findings: [] });
    const bad = { ...sa, dates: [{ id: "T1", start: "2027-02-14",
      end: "2027-02-26" }] };
    expect(codes(gulfCheckProjectPlan(bad))).toEqual(["task-on-day-off"]);
  });
  it("refuses a window that ends before it starts", () => {
    const p = plan();
    p.planningWindow = { start: "2027-03-15", end: "2026-11-30" };
    expect(run(p)).toMatchObject({ ok: false, code: "invalid-request" });
  });
});
