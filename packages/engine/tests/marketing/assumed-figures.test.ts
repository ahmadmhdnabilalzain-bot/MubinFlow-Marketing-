// A plan with an assumed or unknown money figure is not released as
// final until the figure is confirmed; a document built on brand
// guidelines that do not exist is held (a check, not a trust).
import { describe, expect, it } from "vitest";
import { marketingNextSteps } from "../../src/marketing";
import { docOf, facts } from "./e4-kit";

const signed = { status: "signed-off", clientApproved: true } as const;
const run = (have: ReturnType<typeof docOf>[]) => {
  const r = marketingNextSteps(have, facts());
  if (!r.ok) throw new Error(r.message);
  return r;
};
const FINAL = ["release", "client-approve"];

describe("an unconfirmed money figure holds the release", () => {
  it("holds a budget with an assumed amount, naming the figure", () => {
    const have = [docOf("budget-allocation", { ...signed,
      figures: ["allocation.channelLines.0.amount"] } as never)];
    const r = run(have);
    expect(r.steps.some((s) => s.artifact === "budget-allocation"
      && FINAL.includes(s.kind))).toBe(false);
    const b = r.blocked.find((x) => x.artifact === "budget-allocation");
    expect(b?.why).toContain("money figure");
    expect(b?.fields).toEqual(["allocation.channelLines.0.amount"]);
  });
  it("releases once the figures are confirmed", () => {
    const have = [docOf("budget-allocation",
      { ...signed, figures: [] } as never)];
    expect(run(have).steps.some((s) => s.artifact === "budget-allocation"
      && s.kind === "release")).toBe(true);
  });
  it("holds a strategy with a forecast not known", () => {
    const have = [docOf("marketing-strategy", { ...signed,
      figures: ["budgetAndForecast.paybackMonths"] } as never)];
    expect(run(have).blocked.some((x) =>
      x.artifact === "marketing-strategy")).toBe(true);
  });
});

describe("a document built on missing brand guidelines is held", () => {
  const needs = [{ artifact: "brand-guidelines", version: 1 }];
  it("holds every step until the guidelines exist", () => {
    const have = [docOf("content-calendar", { status: "in-review",
      builtFrom: needs } as never)];
    const r = run(have);
    expect(r.steps.some((s) => s.artifact === "content-calendar")).toBe(false);
    const b = r.blocked.find((x) => x.artifact === "content-calendar");
    expect(b?.why).toContain("brand-guidelines");
  });
  it("lets it go on once they exist", () => {
    const have = [docOf("brand-guidelines", { status: "released" }),
      docOf("content-calendar", { status: "in-review",
        builtFrom: needs } as never)];
    const r = run(have);
    expect(r.blocked.some((x) => x.artifact === "content-calendar"
      && x.why.includes("brand-guidelines"))).toBe(false);
  });
});
