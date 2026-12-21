import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingCouncilMembers } from "../src";
import { askCeilingUsd } from "../src/council-member";

const root = path.resolve(__dirname, "../../..");

describe("the council's seats (LEDGER 4ly, 4db)", () => {
  const seats = marketingCouncilMembers("INT-council", { root });
  it("are an Opus creative director and two Sonnet seats (4na)", () => {
    expect(seats.map((s) => [s.id, s.vendor, s.model])).toEqual([
      ["claude-opus-creative-director", "anthropic", "claude-opus-5-6"],
      ["claude-sonnet", "anthropic", "claude-sonnet-5-6"],
      ["claude-sonnet-web", "anthropic", "claude-sonnet-5-6"]]);
  });
  it("all read the packs, and sit on two different models (4nb)", () => {
    expect(seats.every((s) => s.readsPacks === true)).toBe(true);
    expect(new Set(seats.map((s) => s.model)).size).toBe(2);
  });
  it("take the director's model from org/runtime.json (4mk)", () => {
    const rt = JSON.parse(readFileSync(path.join(root, "org",
      "runtime.json"), "utf8"));
    expect(seats[0]!.model).toBe(rt.models["creative-director"]);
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
  it("hold each Claude ask to its phase's ceiling, Opus at its factor",
    () => {
      for (const phase of ["brainstorm", "draft", "review", "distinct",
        "bench"] as const) {
        for (const s of seats) {
          const f = /opus/.test(s.model) ? lim.opusFactor : 1;
          expect(s.worstAskUsd?.(phase, 50_000), phase)
            .toBeCloseTo(lim.perPhaseUsd[phase].ceilingUsd * f, 6);
        }
      }
    });
  it("fall back to the seat's own limit for a phase not measured", () => {
    expect(askCeilingUsd({ maxCostUsd: 0.35 }, "other")).toBe(0.35);
  });
});
