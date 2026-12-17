// Which steps may go through the batch endpoint (LEDGER 4ma): only a
// step the lifecycle marks not live, and only when its run is a single
// request with no tool to answer.
import { describe, expect, it } from "vitest";
import { marketingBatchable } from "../src/runner";

describe("a step may be batched", () => {
  it("when it is marked not live and has no tools", () => {
    expect(marketingBatchable("seo-audit", 0, 0)).toBe(true);
    expect(marketingBatchable("keyword-map", 0, 0)).toBe(true);
    expect(marketingBatchable("content-calendar", 0, 0)).toBe(true);
  });
  it("never with a tool: it waits on live answers", () => {
    expect(marketingBatchable("seo-audit", 2, 0)).toBe(false);
    expect(marketingBatchable("seo-audit", 0, 1)).toBe(false);
  });
  it("never a step the lifecycle does not mark not live", () => {
    expect(marketingBatchable("website-build", 0, 0)).toBe(false);
    expect(marketingBatchable("no-such-artifact", 0, 0)).toBe(false);
  });
});
