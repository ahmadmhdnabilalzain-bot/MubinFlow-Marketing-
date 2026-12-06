import { describe, expect, it } from "vitest";
import { MarketingOptimisationPlan } from
  "../src/marketing-art-optimisation-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("optimisation-plan");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingOptimisationPlan, withPath(good, p, v));

describe("optimisation-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingOptimisationPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  const dec = (n: number) => Array.from({ length: n }, () =>
    structuredClone(good.body.decisionsThisWeek[0]));
  it.each([
    ["no verdict", "body.weekAndVerdict.verdict", undefined],
    ["a verdict that is not a word", "body.weekAndVerdict.verdict", "fine"],
    ["a light that is not a colour", "body.channelStatus.0.light", "blue"],
    ["spend that is a number", "body.channelStatus.0.spend", 450],
    ["a layer outside the six", "body.decisionsThisWeek.0.layer", "price"],
    ["four decisions", "body.decisionsThisWeek", dec(4)],
    ["a pacing ratio outside the band with no cause",
      "body.reconciledPosition.pacing.0.ratio", 1.4],
  ])("rejects %s, at its path", (name, p, value) => {
    const want = name === "four decisions" ? p
      : name.startsWith("a pacing")
        ? "body.reconciledPosition.pacing.0.cause" : p;
    expect(path(p, value)).toBe(want);
  });
  it("accepts a pacing ratio outside the band with its cause", () => {
    const pace = [{ channel: "All", ratio: 1.4, cause: "Sale week" }];
    expect(path("body.reconciledPosition.pacing", pace)).toBe("");
  });
  it("rejects a red channel with no diagnosis", () => {
    expect(path("body.channelStatus.2.light", "red")).toBe("body.diagnoses");
  });
});
