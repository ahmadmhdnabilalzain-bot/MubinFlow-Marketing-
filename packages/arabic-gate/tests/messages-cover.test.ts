import { describe, expect, it } from "vitest";
import { marketingArabicApproved } from "../src/approve";
import { marketingGateMessages } from "../src/messages";
import { marketingArabicRecordCovers } from "../src/record";
import { CLEAN, LINES, NOW, PASS, rewrite, seat } from "./kit";

// A line taken out since the run leaves every shown line approved, so
// the record still covers the part; any other difference does not.
const good = async () => (await marketingArabicApproved(
  { subject: "t", lines: LINES }, { editor: seat("e", "sonnet", [PASS]),
    second: seat("s", "opus", [PASS]),
    writer: seat("w", "sonnet", [rewrite("a", "x")]),
    now: NOW, runTools: async () => CLEAN })).record;

describe("a record and the lines shown now", () => {
  it("covers its own text and any part of it, in any order", async () => {
    const r = await good();
    expect(marketingArabicRecordCovers(r, LINES)).toBe(true);
    expect(marketingArabicRecordCovers(r, LINES.slice(1))).toBe(true);
    expect(marketingArabicRecordCovers(r, [...LINES].reverse())).toBe(true);
  });
  it("does not cover an edited, added or empty part", async () => {
    const r = await good(), [a, b] = [LINES[0]!, LINES[1]!];
    for (const lines of [[{ ...a, ar: `${a.ar} جدا` }, b],
      [{ ...a, en: "Another" }, b], [a, b, { ...b, id: "new" }], []]) {
      expect(marketingArabicRecordCovers(r, lines)).toBe(false);
    }
  });
  it("covers nothing when the record itself does not pass", async () => {
    const r = { ...await good(), verdict: "held" as const };
    expect(marketingArabicRecordCovers(r, LINES.slice(1))).toBe(false);
    expect(marketingArabicRecordCovers(undefined, LINES)).toBe(false);
  });
  it("shows the Arabic of a part that only lost a line", async () => {
    const lines = LINES.map((l) => ({ ...l, id: `p.${l.id}` }));
    const r = (await marketingArabicApproved({ subject: "t", lines },
      { editor: seat("e", "sonnet", [PASS]), second: seat("s", "opus",
        [PASS]), writer: seat("w", "sonnet", [rewrite("p.a", "x")]),
      now: NOW, runTools: async () => CLEAN })).record;
    const ar = { p: { b: LINES[1]!.ar } };
    const en = { p: { b: LINES[1]!.en! } };
    expect(marketingGateMessages(ar, en, ["p"], { p: r })).toEqual(ar);
  });
});
