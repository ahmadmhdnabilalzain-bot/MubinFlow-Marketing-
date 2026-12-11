import { describe, expect, it } from "vitest";
import {
  TASTE_LINES, TasteScoreSheet,
} from "../src/marketing-taste-score-sheet";

const base = { pieceId: "p1", medium: "post", purpose: "handoff",
  date: "2026-12-10", scorer: "quality-reviewer", makers: ["copywriter"],
  blindFirst: true, lines: [{ line: "idea", result: "scored", score: 2 }] };

describe("TasteScoreSheet", () => {
  it("has twelve lines", () => {
    expect(TASTE_LINES).toHaveLength(12);
  });
  it("takes a sheet and fills the defaults", () => {
    const s = TasteScoreSheet.parse(base);
    expect(s.editors).toEqual([]);
    expect(s.carriesArabic).toBe(false);
  });
  it("refuses a score above 3 or a decimal", () => {
    for (const score of [4, -1, 1.5]) {
      expect(TasteScoreSheet.safeParse({ ...base,
        lines: [{ line: "idea", result: "scored", score }] }).success)
        .toBe(false);
    }
  });
  it("wants a reason for an unverified line", () => {
    expect(TasteScoreSheet.safeParse({ ...base,
      lines: [{ line: "idea", result: "unverified" }] }).success).toBe(false);
  });
  it("refuses an unknown key and an unknown scorer", () => {
    expect(TasteScoreSheet.safeParse({ ...base, extra: 1 }).success)
      .toBe(false);
    expect(TasteScoreSheet.safeParse({ ...base, scorer: "nobody" }).success)
      .toBe(false);
  });
});
