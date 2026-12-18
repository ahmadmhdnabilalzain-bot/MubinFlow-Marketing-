// LEDGER 4op: no verdict made before the cut counts. The cut is
// org/verdict-void.json; the helper's twin is tools/lib/verdict-void.mjs
// (tools/verdict-void.test.mjs holds the two together).
import { describe, expect, it } from "vitest";
import {
  MARKETING_VERDICT_VOID_BEFORE, marketingFloorRoundProblems,
  marketingFloorShownProblems, marketingVerdictCounts,
} from "../src";

const OLD = "2026-12-18T02:59:59.999Z";
const CUT = "2026-12-18T03:00:00.000Z";

describe("a verdict before the cut does not count (4op)", () => {
  it("counts a date on or after the cut, nothing else", () => {
    expect(Date.parse(MARKETING_VERDICT_VOID_BEFORE))
      .toBe(Date.parse(CUT));
    expect(marketingVerdictCounts({ at: CUT })).toBe(true);
    expect(marketingVerdictCounts({ at: OLD })).toBe(false);
    expect(marketingVerdictCounts({})).toBe(false);
    expect(marketingVerdictCounts({ at: "soon" })).toBe(false);
    expect(marketingVerdictCounts(undefined)).toBe(false);
  });
  it("is safe to pass to filter, which adds an index", () => {
    expect([{ at: OLD }, { at: CUT }].filter(marketingVerdictCounts))
      .toEqual([{ at: CUT }]);
  });
  it("refuses a floor pass made before the cut", () => {
    const row = { kind: "page" as const, subject: "v1", round: 1,
      outcome: "pass" as const };
    const shown = (at?: string) => marketingFloorShownProblems(
      [{ ...row, ...(at ? { at } : {}) }], "page", ["v1"], "shown");
    expect(shown(CUT)).toEqual([]);
    expect(shown(OLD)).toHaveLength(1);
    expect(shown()).toHaveLength(1);
  });
  it("lets a new round follow a pass that is void", () => {
    const next = { kind: "page" as const, subject: "v1", round: 2,
      outcome: "pass" as const };
    const first = { ...next, round: 1 };
    expect(marketingFloorRoundProblems([{ ...first, at: OLD }], next))
      .toEqual([]);
    expect(marketingFloorRoundProblems([{ ...first, at: CUT }], next)
      .join()).toMatch(/already passed/);
  });
});
