import { describe, expect, it } from "vitest";
import {
  GULF_UMM_AL_QURA_FIRST, GULF_UMM_AL_QURA_LAST, GULF_UMM_AL_QURA_STARTS,
  gulfAddDays, gulfDayNumber, gulfHijriMonthLength, gulfHijriToIso,
  gulfIsoToHijri, gulfWeekday, gulfWeekendOn,
} from "../../src/marketing";

describe("date maths", () => {
  it("counts days from 1970-01-01", () => {
    expect(gulfDayNumber("1970-01-01")).toBe(0);
    // 2000-01-01 is 30 years and 7 leap days on: 30 * 365 + 7 = 10957
    expect(gulfDayNumber("2000-01-01")).toBe(10957);
  });
  it("refuses a date that is not real", () => {
    expect(gulfDayNumber("2027-02-30")).toBeNull();
    expect(gulfDayNumber("2027-13-01")).toBeNull();
    expect(gulfAddDays("nope", 1)).toBeNull();
  });
  it("moves across month, year and leap day", () => {
    expect(gulfAddDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(gulfAddDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(gulfAddDays("2027-02-28", 1)).toBe("2027-03-01");
    expect(gulfAddDays("2027-03-01", -1)).toBe("2027-02-28");
  });
  it("names the weekday (0 is Sunday)", () => {
    // 2026-12-10 is a Thursday: the day this table was read.
    expect(gulfWeekday("2026-12-10")).toBe(4);
    expect(gulfWeekday("2027-01-01")).toBe(5);
    expect(gulfWeekday("2027-02-08")).toBe(1);
  });
});

describe("the Umm al-Qura table", () => {
  it("holds 12 months a year, each 29 or 30 days, with no gap", () => {
    for (let y = GULF_UMM_AL_QURA_FIRST; y <= GULF_UMM_AL_QURA_LAST; y++) {
      expect(GULF_UMM_AL_QURA_STARTS[y]).toHaveLength(12);
      for (let m = 1; m <= 12; m++) {
        expect([29, 30]).toContain(gulfHijriMonthLength(y, m));
      }
    }
  });
  it("matches Ramadan and Eid dates the UAE announced", () => {
    // skills/uae-market: Ramadan 2025 began Sat 1 Mar, Eid al-Fitr Sun 30
    // Mar (29 days); Ramadan 2026 began Wed 18 Feb, Eid Fri 20 Mar (30).
    expect(gulfHijriToIso({ year: 1446, month: 9, day: 1 }))
      .toBe("2025-03-01");
    expect(gulfHijriToIso({ year: 1446, month: 10, day: 1 }))
      .toBe("2025-03-30");
    expect(gulfHijriMonthLength(1446, 9)).toBe(29);
    expect(gulfHijriToIso({ year: 1447, month: 9, day: 1 }))
      .toBe("2026-02-18");
    expect(gulfHijriToIso({ year: 1447, month: 10, day: 1 }))
      .toBe("2026-03-20");
    expect(gulfHijriMonthLength(1447, 9)).toBe(30);
  });
  it("gives the 2027 dates the skill packs estimate", () => {
    // Ramadan 8 Feb; Eid al-Fitr 9 Mar (Ramadan is 29 days: 8 Feb + 29
    // days = 9 Mar, as 2027 February has 28 days); Hijri New Year 6 Jun.
    expect(gulfHijriToIso({ year: 1448, month: 9, day: 1 }))
      .toBe("2027-02-08");
    expect(gulfHijriMonthLength(1448, 9)).toBe(29);
    expect(gulfHijriToIso({ year: 1448, month: 10, day: 1 }))
      .toBe("2027-03-09");
    expect(gulfHijriToIso({ year: 1448, month: 12, day: 10 }))
      .toBe("2027-05-16");
    expect(gulfHijriToIso({ year: 1449, month: 1, day: 1 }))
      .toBe("2027-06-06");
    expect(gulfHijriToIso({ year: 1449, month: 3, day: 12 }))
      .toBe("2027-08-14");
  });
  it("matches the van Gent table: 1 Rajab 1448 is 10 Dec 2026", () => {
    expect(gulfHijriToIso({ year: 1448, month: 7, day: 1 }))
      .toBe("2026-12-10");
  });
  it("converts both ways, on the first and last day of a month", () => {
    expect(gulfIsoToHijri("2027-02-08")).toEqual(
      { year: 1448, month: 9, day: 1 });
    expect(gulfIsoToHijri("2027-03-08")).toEqual(
      { year: 1448, month: 9, day: 29 });
    for (const iso of ["2024-07-07", "2026-12-31", "2033-05-05"]) {
      const h = gulfIsoToHijri(iso)!;
      expect(gulfHijriToIso(h)).toBe(iso);
    }
  });
  it("refuses a day the month lacks and a year it does not hold", () => {
    expect(gulfHijriToIso({ year: 1448, month: 9, day: 30 })).toBeNull();
    expect(gulfHijriToIso({ year: 1445, month: 1, day: 1 })).toBeNull();
    expect(gulfHijriToIso({ year: 1461, month: 1, day: 1 })).toBeNull();
    expect(gulfIsoToHijri("2020-01-01")).toBeNull();
    expect(gulfIsoToHijri("2045-01-01")).toBeNull();
  });
});

describe("the week", () => {
  it("moved the UAE weekend to Saturday and Sunday in January 2022", () => {
    expect(gulfWeekendOn("ae", "2021-12-31")).toEqual([5, 6]);
    expect(gulfWeekendOn("ae", "2022-01-01")).toEqual([6, 0]);
    expect(gulfWeekendOn("sa", "2027-01-01")).toEqual([5, 6]);
  });
});
