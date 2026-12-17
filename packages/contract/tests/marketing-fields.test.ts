import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingCalendarMonth,
  MarketingPeriod,
  MarketingQuantity,
  MarketingRef,
  MarketingUnit,
  MarketingWeek,
  MarketingClock,
  MarketingGulfTime,
  marketingKnown,
  marketingOrNotApplicable,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "../src/marketing-fields";

const ok = (s: z.ZodType, v: unknown) => s.safeParse(v).success;

describe("MarketingRef", () => {
  it("is an artifact id and a version from 1", () => {
    expect(ok(MarketingRef, { artifact: "client-brief", version: 1 }))
      .toBe(true);
    expect(ok(MarketingRef, { artifact: "client-brief", version: 0 }))
      .toBe(false);
    expect(ok(MarketingRef, { artifact: "nope", version: 1 })).toBe(false);
  });
});

describe("MarketingOwner", () => {
  it.each([
    ["an agent id", "marketing-analyst"],
    ["a person", { person: "Faisal" }],
    ["the client", "client"],
  ])("accepts %s", (_n, v) => expect(ok(MarketingOwner, v)).toBe(true));
  it.each([
    ["an unknown string", "Faisal"],
    ["an empty person", { person: "" }],
    ["an extra key", { person: "A", agent: "b" }],
  ])("rejects %s", (_n, v) => expect(ok(MarketingOwner, v)).toBe(false));
});

describe("MarketingPeriod and MarketingWeek", () => {
  it("a calendar month is YYYY-MM", () => {
    expect(ok(MarketingCalendarMonth, "2026-03")).toBe(true);
    for (const bad of ["2026-13", "2026-3", "March 2026", "2026-00"]) {
      expect(ok(MarketingCalendarMonth, bad), bad).toBe(false);
    }
  });
  it("a period is a start and a number of days, never a month", () => {
    for (const good of ["2026-12-20-45d", "2026-03-01-7d",
      "2026-01-01-366d"]) expect(ok(MarketingPeriod, good), good)
      .toBe(true);
    for (const bad of ["2026-03", "2026-12", "2026-12-20", "2026-02-30-9d",
      "2026-12-20-0d", "2026-12-20-367d", "2026-12-20-45", "March 2026"]) {
      expect(ok(MarketingPeriod, bad), bad).toBe(false);
    }
  });
  it("week is an ISO week YYYY-Www", () => {
    expect(ok(MarketingWeek, "2026-W10")).toBe(true);
    expect(ok(MarketingWeek, "2026-W53")).toBe(true);
    for (const bad of ["2026-W00", "2026-W54", "2026-10", "26-W10"]) {
      expect(ok(MarketingWeek, bad), bad).toBe(false);
    }
  });
});

describe("MarketingMeasure and MarketingQuantity", () => {
  it("lists the units of the brief", () => {
    expect(MarketingUnit.options).toEqual(["count", "percent", "ratio",
      "days", "hours", "stars", "aed", "minutes", "seconds", "milliseconds",
      "kilobytes", "weeks", "months", "points"]);
  });
  it("percent is 0 to 100", () => {
    expect(ok(MarketingMeasure, { value: 72, unit: "percent" })).toBe(true);
    expect(ok(MarketingMeasure, { value: 101, unit: "percent" }))
      .toBe(false);
    expect(ok(MarketingMeasure, { value: -1, unit: "percent" }))
      .toBe(false);
  });
  it("ratio is a multiple, aed is a number never a string", () => {
    expect(ok(MarketingMeasure, { value: 2.58, unit: "ratio" })).toBe(true);
    expect(ok(MarketingMeasure, { value: 38.9, unit: "aed" })).toBe(true);
    expect(ok(MarketingMeasure, { value: "38.9", unit: "aed" }))
      .toBe(false);
  });
  it("a measure takes no other unit and no extra key", () => {
    expect(ok(MarketingMeasure, { value: 1, unit: "dirhams" })).toBe(false);
    expect(ok(MarketingMeasure, { value: 1, unit: "count", x: 1 }))
      .toBe(false);
  });
  it("a quantity is a Money string or a measure", () => {
    expect(ok(MarketingQuantity, "17600.00")).toBe(true);
    expect(ok(MarketingQuantity, { value: 452, unit: "count" })).toBe(true);
    expect(ok(MarketingQuantity, "17600")).toBe(false);
    expect(ok(MarketingQuantity, 17600)).toBe(false);
  });
});

describe("marketingTable", () => {
  const T = marketingTable(z.strictObject({ a: z.string() }),
    { min: 1, max: 2 });
  it("bounds the rows", () => {
    expect(ok(T, [{ a: "x" }])).toBe(true);
    expect(ok(T, [])).toBe(false);
    expect(ok(T, [{ a: "x" }, { a: "y" }, { a: "z" }])).toBe(false);
  });
  it("rows are strict objects, so columns are the keys", () => {
    expect(ok(T, [{ a: "x", b: 1 }])).toBe(false);
  });
});

describe("sections", () => {
  const shape = { a: z.string() };
  it("marketingSection is a strict object", () => {
    const S = marketingSection(shape);
    expect(ok(S, { a: "x" })).toBe(true);
    expect(ok(S, { a: "x", b: 1 })).toBe(false);
    expect(ok(S, { notApplicable: "reason" })).toBe(false);
    expect(ok(S, undefined)).toBe(false);
  });
  it("an optional section is the shape or a stated reason", () => {
    const S = marketingOptionalSection(shape);
    expect(ok(S, { a: "x" })).toBe(true);
    expect(ok(S, { notApplicable: "No offer changes proposed" }))
      .toBe(true);
    expect(ok(S, { notApplicable: "" })).toBe(false);
  });
  it("a section is never simply absent", () => {
    expect(ok(marketingOptionalSection(shape), undefined)).toBe(false);
    const O = z.strictObject({ s: marketingOptionalSection(shape) });
    expect(ok(O, {})).toBe(false);
  });
});

describe("marketingKnown", () => {
  const K = marketingKnown(z.number());
  it("is the value or how it will be found", () => {
    expect(ok(K, 55)).toBe(true);
    expect(ok(K, { notKnown: "Faisal counts by source by 11 December" }))
      .toBe(true);
  });
  it("needs the how", () => {
    expect(ok(K, { notKnown: "" })).toBe(false);
    expect(ok(K, {})).toBe(false);
    expect(ok(K, null)).toBe(false);
  });
});

describe("marketingProse", () => {
  it("allows line feed and tab, forbids carriage return", () => {
    expect(ok(marketingProse(50), "a\n\tb")).toBe(true);
    expect(ok(marketingProse(50), "a\r\nb")).toBe(false);
    expect(ok(marketingProse(50), "a‮b")).toBe(false);
  });
});

describe("marketingOrNotApplicable", () => {
  const N = marketingOrNotApplicable(z.number());
  it("is the value or a stated reason", () => {
    expect(ok(N, 4)).toBe(true);
    expect(ok(N, { notApplicable: "No paid spend on this row" }))
      .toBe(true);
  });
  it("needs the reason, and is not the not-known kind", () => {
    expect(ok(N, { notApplicable: "" })).toBe(false);
    expect(ok(N, { notKnown: "later" })).toBe(false);
    expect(ok(N, null)).toBe(false);
    expect(ok(N, undefined)).toBe(false);
  });
});

describe("MarketingClock and MarketingGulfTime", () => {
  it("clock is HH:MM, 00:00 to 23:59", () => {
    for (const good of ["00:00", "09:30", "23:59"]) {
      expect(ok(MarketingClock, good), good).toBe(true);
    }
    for (const bad of ["24:00", "9:30", "12:60", "12:30:00", "noon"]) {
      expect(ok(MarketingClock, bad), bad).toBe(false);
    }
  });
  it("gulf time is a date and a clock, a space between", () => {
    expect(ok(MarketingGulfTime, "2026-12-06 09:30")).toBe(true);
    for (const bad of ["2026-12-06", "2026-12-06T09:30", "2026-13-06 09:30",
      "2026-02-30 09:30", "2026-12-06 25:00"]) {
      expect(ok(MarketingGulfTime, bad), bad).toBe(false);
    }
  });
});

describe("new units in a measure", () => {
  it.each(["minutes", "seconds", "milliseconds", "kilobytes", "points"])(
    "%s", (unit) => {
      expect(ok(MarketingMeasure, { value: 3, unit })).toBe(true);
    });
  it("points may be negative, percent may not", () => {
    expect(ok(MarketingMeasure, { value: -2, unit: "points" })).toBe(true);
    expect(ok(MarketingMeasure, { value: -2, unit: "percent" }))
      .toBe(false);
  });
});
