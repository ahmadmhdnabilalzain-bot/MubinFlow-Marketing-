import { describe, expect, it } from "vitest";
import { MarketingClientBrief } from "../src/marketing-art-client-brief";
import { loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("client-brief");

describe("client-brief", () => {
  it("accepts the pack's example", () => {
    const r = MarketingClientBrief.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing cost ceiling", "body.goalAndCeiling.costCeiling", undefined],
    ["a media budget that is not Money", "body.budget.mediaMonthly",
      "25000"],
    ["an author who is not the producer", "envelope.author", "copywriter"],
  ])("rejects %s", (_n, path, value) => {
    expect(MarketingClientBrief.safeParse(withPath(good, path, value)).success)
      .toBe(false);
  });
});
