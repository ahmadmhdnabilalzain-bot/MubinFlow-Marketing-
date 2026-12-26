// The website asks for the visitor's actions in the client's order, each
// with where it leads; one is enough, none is not.
import { describe, expect, it } from "vitest";
import { marketingIntakeLine, marketingLineRefusal }
  from "../../../src/marketing/services/intake-lines";

describe("what a visitor should do", () => {
  const q = marketingIntakeLine("website", "action")!;
  it("asks each action, in order, with its target", () => {
    expect([q.en].flat().join(" ")).toMatch(
      /Name each, the most important first, and where it leads/);
    expect(q.inHand).toContain("a target for each");
  });
  it("one is enough, none is not", () => {
    expect(marketingLineRefusal(q, "WhatsApp us on 0501234567"))
      .toBeUndefined();
    expect(marketingLineRefusal(q, "none")).toBeDefined();
  });
});
