// A budget period of no days is refused, never turned into thirty.
import { describe, expect, it } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { periodOf } from "../src/lib/period";

const form = (days: string, start = "") => {
  const f = new FormData();
  f.set("days", days);
  f.set("start", start);
  return f;
};

describe("the stated period", () => {
  it("is refused for no days, part of a day or a word", () => {
    for (const bad of ["0", "-2", "1.5", "ten"]) {
      expect(periodOf(form(bad))).toBeNull();
    }
  });
  it("is kept as stated, thirty when left empty", () => {
    expect(periodOf(form("45", "2027-01-05")))
      .toEqual({ start: "2027-01-05", days: 45 });
    expect(periodOf(form(""))).toEqual({ days: 30 });
    expect(periodOf(new FormData())).toEqual({});
  });
  it("is explained in both languages", () => {
    expect(JSON.stringify(en)).toContain('"bad-days"');
    expect(JSON.stringify(ar)).toContain('"bad-days"');
  });
});
