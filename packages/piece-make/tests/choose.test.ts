import { describe, expect, it } from "vitest";
import { bestOf, judgeTakes, Ledger, SpendStop } from "../src";
import { sheetOf, REEL } from "./kit";

const m = (o: Partial<{ width: number; height: number; seconds: number;
  sharpness: number; motion: number }> = {}) => ({ width: 1080,
  height: 1920, seconds: 3, sharpness: 500, motion: 1.2, ...o });
const want = { width: 1080, height: 1920, seconds: 3 };

describe("choosing a take by what was measured", () => {
  const takes = [
    { take: 1, file: "a", measure: m({ sharpness: 200 }) },
    { take: 2, file: "b", measure: m({ width: 1280, height: 720 }) },
    { take: 3, file: "c", measure: m({ seconds: 1.2 }) },
    { take: 4, file: "d", measure: m({ motion: 0 }) },
    { take: 5, file: "e", measure: m({ sharpness: 480 }) },
    { take: 6, file: "f", measure: m({ sharpness: 510 }) },
  ];
  it("refuses each fault with its reason", () => {
    const v = judgeTakes(takes, want);
    expect(v[0]!.reasons.join()).toContain("blurred");
    expect(v[1]!.reasons.join()).toContain("wrong frame size 1280x720");
    expect(v[2]!.reasons.join()).toContain("too short");
    expect(v[3]!.reasons.join()).toContain("frozen");
    expect(v[4]!.ok && v[5]!.ok).toBe(true);
  });
  it("keeps the sharpest take that passed", () => {
    expect(bestOf(judgeTakes(takes, want))!.take).toBe(6);
  });
  it("keeps nothing when every take has a fault", () => {
    expect(bestOf(judgeTakes(takes.slice(0, 4), want))).toBeNull();
  });
});

describe("the spend ledger", () => {
  const lines = sheetOf(REEL).lines;
  it("flags a call past its line and lets it go", () => {
    const l = new Ledger(lines);
    const cap = lines.find((x) => x.key === "music")!.aedMicros;
    expect(() => l.allow("music", cap + 1)).not.toThrow();
    expect(l.flags[0]).toContain("music");
    expect(() => l.allow("nothing", 1)).toThrow(SpendStop);
  });
  it("flags a call that really cost more than its line", () => {
    const l = new Ledger(lines);
    const cap = lines.find((x) => x.key === "music")!.aedMicros;
    l.charge("music", cap + 1);
    expect(l.flags.join()).toContain("spent");
    expect(l.report().byLine.music).toBeDefined();
  });
});
