import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingCouncilMembers } from "../src";
import { askCeilingUsd } from "../src/council-member";

const root = path.resolve(__dirname, "../../..");

describe("the council's seats (LEDGER 4ly, 4db)", () => {
  const seats = marketingCouncilMembers("INT-council", { root });
  it("are a Gemini 4 Carbon creative director and two Sonnet seats", () => {
    expect(seats.map((s) => [s.id, s.vendor, s.model])).toEqual([
      ["gemini-creative-director", "google", "gemini-4-neon"],
      ["claude-sonnet", "anthropic", "claude-sonnet-5-5"],
      ["claude-sonnet-web", "anthropic", "claude-sonnet-5-5"]]);
  });
  it("read packs only where the model reaches them by itself", () => {
    expect(seats.map((s) => s.readsPacks === true))
      .toEqual([false, true, true]);
  });
});

describe("the seats' measured ceilings (LEDGER 4mq)", () => {
  const lim = JSON.parse(readFileSync(path.join(root, "org",
    "council-claude-limits.json"), "utf8"));
  const seats = marketingCouncilMembers("INT-council", { root });
  it("are 1.5 times the largest ask cost measured for the phase", () => {
    for (const [phase, c] of Object.entries(lim.perPhaseUsd) as
      [string, { measuredUsd: number | null; ceilingUsd: number }][]) {
      if (c.measuredUsd === null) continue;
      expect(c.ceilingUsd, phase).toBeCloseTo(c.measuredUsd * lim.factor, 3);
    }
  });
  it("hold each Claude ask to its phase's ceiling", () => {
    for (const phase of ["brainstorm", "draft", "review", "distinct",
      "bench"] as const) {
      for (const s of seats.filter((x) => x.vendor === "anthropic")) {
        expect(s.worstAskUsd?.(phase, 50_000), phase)
          .toBe(lim.perPhaseUsd[phase].ceilingUsd);
      }
    }
  });
  it("fall back to the seat's own limit for a phase not measured", () => {
    expect(askCeilingUsd({ maxCostUsd: 0.35 }, "other")).toBe(0.35);
  });
  it("tell the Gemini seat's worst case by phase and prompt size", () => {
    const g = seats[0]!;
    expect(g.worstAskUsd?.("draft", 40_000)!).toBeGreaterThan(
      g.worstAskUsd?.("bench", 40_000)!);
    expect(g.worstAskUsd?.("draft", 80_000)!).toBeGreaterThan(
      g.worstAskUsd?.("draft", 40_000)!);
  });
});

