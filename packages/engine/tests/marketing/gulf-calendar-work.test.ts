import { describe, expect, it } from "vitest";
import {
  gulfDay, gulfKeyDates, gulfMovingDates, gulfNextWorkingDay,
  gulfWorkingDays,
} from "../../src/marketing";
import type { GulfAnnouncement } from "../../src/marketing";

const ann = (event: GulfAnnouncement["event"], date: string,
  over: Partial<GulfAnnouncement> = {}): GulfAnnouncement => ({
  country: "ae", event, hijriYear: 1448, date, source: "stand-in notice",
  announcedOn: "2027-01-01", ...over });
const days = (r: ReturnType<typeof gulfWorkingDays>) => {
  if (!r.ok) throw new Error(r.message);
  return r.days;
};
const next = (r: ReturnType<typeof gulfNextWorkingDay>) => {
  if (!r.ok) throw new Error(r.message);
  return r;
};

describe("moving days as windows", () => {
  const ev = (country: "ae" | "sa" = "ae", announcements: GulfAnnouncement[]
    = []) => {
    const r = gulfMovingDates({ country, from: "2027-01-01",
      to: "2027-12-31", announcements });
    if (!r.ok) throw new Error(r.message);
    return r.events;
  };
  it("gives each 2027 day as expected date plus or minus a day", () => {
    const by = Object.fromEntries(ev().map((e) => [e.id, e]));
    expect(by["ramadan-start"]).toMatchObject({ expected: "2027-02-08",
      earliest: "2027-02-07", latest: "2027-02-09", status: "estimate" });
    expect(by["eid-al-fitr"]).toMatchObject({ expected: "2027-03-09",
      earliest: "2027-03-08", latest: "2027-03-10" });
    expect(by["eid-al-adha"]!.expected).toBe("2027-05-16");
    expect(by["arafat-day"]!.expected).toBe("2027-05-15");
    expect(by["hijri-new-year"]!.expected).toBe("2027-06-06");
    expect(by["prophets-birthday"]!.expected).toBe("2027-08-14");
  });
  it("ends Ramadan on the day before Eid", () => {
    const by = Object.fromEntries(ev().map((e) => [e.id, e]));
    expect(by["ramadan-end"]!.expected).toBe("2027-03-08");
  });
  it("splits the Eid days into certain and possible", () => {
    // Eid 1 to 3 Shawwal on 9 to 11 Mar; moved a day either way the
    // days are 8 to 10 or 10 to 12: only 10 Mar is off in every case.
    const e = ev().find((x) => x.id === "eid-al-fitr")!;
    expect(e.holidayDates).toEqual(["2027-03-09", "2027-03-10",
      "2027-03-11"]);
    expect(e.certain).toEqual(["2027-03-10"]);
    expect(e.possible).toEqual(["2027-03-08", "2027-03-09", "2027-03-10",
      "2027-03-11", "2027-03-12"]);
  });
  it("collapses the window once the announcement is recorded", () => {
    const e = ev("ae", [ann("eid-al-fitr", "2027-03-10")])
      .find((x) => x.id === "eid-al-fitr")!;
    expect(e).toMatchObject({ status: "announced", expected: "2027-03-10",
      earliest: "2027-03-10", latest: "2027-03-10" });
    expect(e.certain).toEqual(["2027-03-10", "2027-03-11", "2027-03-12"]);
    expect(e.announcement).toEqual({ source: "stand-in notice",
      announcedOn: "2027-01-01" });
  });
  it("takes the holiday days an announcement moves", () => {
    // A Cabinet decision may move the day: the recorded days win.
    const e = ev("ae", [ann("hijri-new-year", "2027-06-06", {
      hijriYear: 1449, holidayDates: ["2027-06-07"] })])
      .find((x) => x.id === "hijri-new-year")!;
    expect(e.certain).toEqual(["2027-06-07"]);
  });
  it("adds day 30 of Ramadan for the UAE when the month had 30 days", () => {
    // Ramadan 1447 began Wed 18 Feb 2026 and Eid was Fri 20 Mar 2026:
    // 30 days, so Thu 19 Mar is a holiday too (u.ae footnote).
    const r = gulfMovingDates({ country: "ae", from: "2026-03-01",
      to: "2026-03-31", announcements: [
        ann("ramadan-start", "2026-02-18", { hijriYear: 1447 }),
        ann("eid-al-fitr", "2026-03-20", { hijriYear: 1447 })] });
    if (!r.ok) throw new Error(r.message);
    const e = r.events.find((x) => x.id === "eid-al-fitr")!;
    expect(e.certain).toEqual(["2026-03-19", "2026-03-20", "2026-03-21",
      "2026-03-22"]);
    const end = r.events.find((x) => x.id === "ramadan-end")!;
    expect(end).toMatchObject({ expected: "2026-03-19",
      status: "announced" });
  });
  it("gives Saudi no day off for the Hijri New Year", () => {
    const e = ev("sa").find((x) => x.id === "hijri-new-year")!;
    expect(e.holiday).toBe(false);
    expect(e.possible).toEqual([]);
  });
  it("refuses a span outside the table and a bad request", () => {
    const old = gulfMovingDates({ country: "ae", from: "2020-01-01",
      to: "2020-02-01" });
    expect(old).toMatchObject({ ok: false, code: "outside-table" });
    expect(gulfMovingDates({ country: "xx" as never, from: "2027-01-01",
      to: "2027-02-01" })).toMatchObject({ ok: false,
      code: "invalid-request" });
    expect(gulfMovingDates({ country: "ae", from: "2027-02-01",
      to: "2027-01-01" })).toMatchObject({ code: "invalid-request" });
  });
});

describe("what a day is", () => {
  it("is a weekend, a holiday, or working", () => {
    const d = (country: "ae" | "sa", date: string) => {
      const r = gulfDay({ country, date });
      if (!r.ok) throw new Error(r.message);
      return r.day;
    };
    expect(d("ae", "2026-12-05").status).toBe("weekend");
    expect(d("ae", "2026-12-02")).toMatchObject({ status: "holiday",
      names: ["National Day (Eid Al Etihad)"] });
    expect(d("ae", "2026-12-04")).toMatchObject({ status: "working",
      halfDayEndsAt: "12:00" });
    expect(d("sa", "2026-12-04").status).toBe("weekend");
    expect(d("sa", "2026-12-06").status).toBe("working");
  });
  it("does not move a UAE holiday that falls on a weekend", () => {
    // 1 Jan 2027 is a Friday and 2 Dec 2028 a Saturday: not moved.
    const r = gulfDay({ country: "ae", date: "2028-12-02" });
    if (!r.ok) throw new Error(r.message);
    expect(r.day.status).toBe("weekend");
    expect(r.day.names).toEqual(["National Day (Eid Al Etihad)"]);
    const next = gulfDay({ country: "ae", date: "2028-12-04" });
    if (!next.ok) throw new Error(next.message);
    expect(next.day.status).toBe("working");
  });
  it("moves a Saudi National Day on a weekend by the civil rule", () => {
    // 23 Sep 2028 is a Saturday: the Sunday after is the day off. 23 Sep
    // 2033 is a Friday: the Thursday before.
    for (const [date, status] of [["2028-09-23", "weekend"],
      ["2028-09-24", "holiday"], ["2033-09-23", "weekend"],
      ["2033-09-22", "holiday"], ["2027-09-23", "holiday"]] as const) {
      const r = gulfDay({ country: "sa", date });
      if (!r.ok) throw new Error(r.message);
      expect([date, r.day.status]).toEqual([date, status]);
    }
  });
  it("is uncertain in the lunar window until announced", () => {
    const at = (date: string, announcements: GulfAnnouncement[] = []) => {
      const r = gulfDay({ country: "ae", date, announcements });
      if (!r.ok) throw new Error(r.message);
      return r.day;
    };
    expect(at("2027-03-10").status).toBe("holiday");
    expect(at("2027-03-09")).toMatchObject({ status: "uncertain",
      expected: "holiday" });
    expect(at("2027-03-08")).toMatchObject({ status: "uncertain",
      expected: "working" });
    expect(at("2027-03-09", [ann("eid-al-fitr", "2027-03-10")]).status)
      .toBe("working");
  });
  it("takes the client's own days off", () => {
    const r = gulfDay({ country: "ae", date: "2026-12-09",
      daysOff: ["2026-12-09"] });
    if (!r.ok) throw new Error(r.message);
    expect(r.day).toMatchObject({ status: "holiday",
      names: ["Client day off"] });
  });
});

describe("working days between dates", () => {
  const span = (country: "ae" | "sa" | "kw" | "qa" | "bh" | "om",
    from: string, to: string, more: object = {}) =>
    days(gulfWorkingDays({ country, from, to, ...more }));
  it("counts National Day week for the UAE by hand", () => {
    // Mon 30 Nov to Mon 7 Dec 2026: Mon, Tue work; Wed 2 and Thu 3 are
    // National Day; Fri 4 is a half day; Sat and Sun off; Mon 7 works.
    // Four working days, one of them a half day.
    const d = span("ae", "2026-11-30", "2026-12-07");
    expect(d).toMatchObject({ min: 4, expected: 4, max: 4, halfDays: 1 });
    expect(d.off.map((x) => x.date)).toEqual(["2026-12-02", "2026-12-03",
      "2026-12-05", "2026-12-06"]);
  });
  it("can leave out either end", () => {
    const f = (include: "both" | "start" | "end" | "neither") =>
      span("ae", "2026-11-30", "2026-12-07", { include }).min;
    expect([f("both"), f("start"), f("end"), f("neither")])
      .toEqual([4, 3, 3, 2]);
  });
  it("counts a year end in every country", () => {
    // Mon 28 Dec 2026 to Mon 4 Jan 2027, both ends counted.
    // UAE: Mon to Thu work (4); Fri 1 Jan is New Year; Sat, Sun off;
    //   Mon 4 Jan works: 5.
    // Saudi: week is Sun to Thu: Mon to Thu (4), Fri, Sat off, Sun 3 Jan
    //   and Mon 4 Jan work: 6, no New Year holiday.
    // Kuwait, Bahrain, Oman, Qatar: same week as Saudi, and New Year
    //   falls on the Friday weekend: 6 each.
    const got = (["ae", "sa", "kw", "qa", "bh", "om"] as const).map((c) =>
      span(c, "2026-12-28", "2027-01-04").min);
    expect(got).toEqual([5, 6, 6, 6, 6, 6]);
  });
  it("counts a week for each country's fixed holiday", () => {
    // Thu 25 Feb 2027 is Kuwait National Day; Fri 26 is Liberation Day
    // on the weekend. Sun 21 to Thu 25 Feb: Sun to Wed work (4).
    expect(span("kw", "2027-02-21", "2027-02-25").min).toBe(4);
    // Wed 18 Nov 2026 is Oman National Day: Sun 15 to Thu 19 = 4.
    expect(span("om", "2026-11-15", "2026-11-19").min).toBe(4);
    // Thu 16 Dec 2027 is Bahrain National Day: Sun 12 to Thu 16 = 4.
    expect(span("bh", "2027-12-12", "2027-12-16").min).toBe(4);
    // Mon 18 Dec 2028 is Qatar National Day: Sun 17 to Thu 21 = 4.
    expect(span("qa", "2028-12-17", "2028-12-21").min).toBe(4);
    // Mon 22 Feb 2027 is Saudi Founding Day: Sun 21 to Thu 25 = 4.
    expect(span("sa", "2027-02-21", "2027-02-25").min).toBe(4);
  });
  it("gives a range across the Eid window", () => {
    // Mon 8 to Mon 15 Mar 2027, UAE. Sure: only Mon 15. Possible: Mon 8
    // to Fri 12 minus Wed 10 (certain), so 4 more. On the expected dates
    // (Eid 9 to 11) Mon 8, Fri 12 and Mon 15 work: 3.
    const d = span("ae", "2027-03-08", "2027-03-15");
    expect([d.min, d.expected, d.max]).toEqual([1, 3, 5]);
    expect(d.uncertain).toEqual(["2027-03-08", "2027-03-09", "2027-03-11",
      "2027-03-12"]);
  });
  it("is exact once Eid is announced", () => {
    // Announced as Wed 10 to Fri 12 Mar: Mon 8, Tue 9 and Mon 15 work.
    const d = span("ae", "2027-03-08", "2027-03-15", { announcements:
      [ann("eid-al-fitr", "2027-03-10")] });
    expect([d.min, d.expected, d.max]).toEqual([3, 3, 3]);
  });
  it("takes the client's days off", () => {
    expect(span("ae", "2026-12-07", "2026-12-11",
      { daysOff: ["2026-12-09"] }).min).toBe(4);
  });
  it("refuses a span that runs backwards", () => {
    expect(gulfWorkingDays({ country: "ae", from: "2027-01-02",
      to: "2027-01-01" })).toMatchObject({ ok: false,
      code: "invalid-request" });
  });
});

describe("the next working day", () => {
  it("skips a year-end holiday and a weekend", () => {
    // After Thu 31 Dec 2026 in the UAE: Fri is New Year, Sat and Sun off.
    expect(next(gulfNextWorkingDay({ country: "ae", date: "2026-12-31" })))
      .toEqual({ ok: true, expected: "2027-01-04", earliest: "2027-01-04",
        latest: "2027-01-04" });
    // In Saudi the Friday and Saturday are off and Sunday works.
    expect(next(gulfNextWorkingDay({ country: "sa", date: "2026-12-31" }))
      .expected).toBe("2027-01-03");
  });
  it("counts a UAE half Friday as working", () => {
    expect(next(gulfNextWorkingDay({ country: "ae", date: "2026-12-03" }))
      .expected).toBe("2026-12-04");
  });
  it("gives a range when a lunar window is in the way", () => {
    // After Sun 7 Mar 2027: Mon 8 could work (earliest) and works if
    // Eid is on the expected dates (expected); it is surely a working day
    // only once the window is past: Mon 15.
    expect(next(gulfNextWorkingDay({ country: "ae", date: "2027-03-07" })))
      .toEqual({ ok: true, expected: "2027-03-08", earliest: "2027-03-08",
        latest: "2027-03-15" });
  });
  it("can start on the date itself", () => {
    expect(next(gulfNextWorkingDay({ country: "ae", date: "2026-12-05",
      onOrAfter: true })).expected).toBe("2026-12-07");
  });
});

describe("key dates", () => {
  it("lists the UAE National Day span with the content moments", () => {
    const r = gulfKeyDates({ country: "ae", from: "2026-11-01",
      to: "2026-12-31" });
    if (!r.ok) throw new Error(r.message);
    expect(r.dates.map((d) => [d.id, d.date, d.holiday])).toEqual([
      ["flag-day", "2026-11-03", false],
      ["commemoration-day", "2026-11-30", false],
      ["national-day", "2026-12-02", true]]);
    expect(r.dates[2]).toMatchObject({ days: 2, status: "fixed",
      nameAr: "اليوم الوطني (عيد الاتحاد)" });
  });
  it("lists Saudi days of 2027 in order, with windows", () => {
    const r = gulfKeyDates({ country: "sa", from: "2027-01-01",
      to: "2027-12-31" });
    if (!r.ok) throw new Error(r.message);
    expect(r.dates.map((d) => d.id)).toEqual(["ramadan-start",
      "founding-day", "ramadan-end", "eid-al-fitr", "arafat-day",
      "eid-al-adha", "hijri-new-year", "prophets-birthday",
      "national-day"]);
    expect(r.dates[3]).toMatchObject({ date: "2027-03-09",
      earliest: "2027-03-08", latest: "2027-03-10", status: "estimate" });
    expect(r.dates[1]).toMatchObject({ date: "2027-02-22",
      earliest: "2027-02-22", status: "fixed" });
  });
});
