import { describe, expect, it } from "vitest";
import { MarketingWinPlan } from "../src/marketing-art-win-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("win-plan");
const at = (p: string, v: unknown) =>
  firstIssuePath(MarketingWinPlan, withPath(good, p, v));

describe("win-plan", () => {
  it("accepts the pack's example", () => {
    expect(MarketingWinPlan.safeParse(good).success).toBe(true);
  });
  it.each([
    ["a discipline left out", "body.better",
      (good as any).body.better.slice(1), "body.better"],
    ["a result promised", "body.better.0.what",
      "We guarantee 10,000 new followers", "body.better.0.what"],
    ["no basis", "body.better.0.basis", undefined, "body.better.0.basis"],
    ["a basis that is neither figure nor finding",
      "body.better.0.restsOn", "hunch", "body.better.0.restsOn"],
    ["no leader's figure", "body.strengths.0.figure", undefined,
      "body.strengths.0.figure"],
    ["no reading under a figure", "body.strengths.0.reading", undefined,
      "body.strengths.0.reading"],
    ["not built from the dossier", "envelope.builtFrom", [],
      "envelope.builtFrom"],
    ["a signature but not the managing director's",
      "envelope.signOff.by", "account-manager", "envelope.signOff.by"],
  ])("refuses %s", (_n, path, value, issue) => {
    expect(at(path, value)).toBe(issue);
  });
});
