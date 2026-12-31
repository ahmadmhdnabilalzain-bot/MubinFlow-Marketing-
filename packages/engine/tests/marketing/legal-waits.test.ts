// A legal must still with our team holds every start but the brief
// (5dq).
import { describe, expect, it } from "vitest";
import { marketingNextSteps } from "../../src/marketing";
import { docOf, facts } from "./e4-kit";

const have = [docOf("client-brief", "signed-off", { version: 1 })];
const next = (over: Record<string, unknown>) => {
  const r = marketingNextSteps(have, facts(over));
  if (!r.ok) throw new Error("refused");
  return r;
};

describe("a legal must still with our team", () => {
  it("lets the work start when nothing is missing", () => {
    expect(next({}).steps.length).toBeGreaterThan(0);
  });

  it("holds every start but the brief, and says why", () => {
    const r = next({ legalWaits: ["licence"] });
    expect(r.steps.filter((s) => s.artifact !== "client-brief"))
      .toEqual([]);
    expect(r.blocked.filter((b) => b.why
      === "Waits for our team, a legal must: licence").length)
      .toBe(next({}).steps.filter((s) => s.artifact !== "client-brief")
        .length);
  });
});
