// Audit: what a walk reports, and how long it holds its lease.
import { describe, expect, it } from "vitest";
import type { MarketingWalk } from "../../../src/marketing";
import {
  marketingAll,
} from "../../../src/marketing/services/orchestrator-run";
import {
  marketingHeldAfter,
} from "../../../src/marketing/services/orchestrator-walk";

describe("pieces held in a walk", () => {
  const judged = { artifact: "design-deliverable", version: 1,
    why: "the judge sent it back 3 times", verdicts: [{}, {}, {}] };
  const expert = { artifact: "copy-deliverable", version: 1, why: "x" };

  it("keeps what the judge held when the expert is asked", () => {
    const held: MarketingWalk["held"] = [judged];
    expect(marketingHeldAfter(held, [expert])).toEqual([judged, expert]);
    expect(marketingHeldAfter([judged, expert], [])).toEqual([judged]);
  });
});

describe("steps run side by side", () => {
  it("are all waited for, even when one of them fails", async () => {
    let ended = false;
    const slow = new Promise<void>((done) => setTimeout(() => {
      ended = true; done(); }, 20));
    await expect(marketingAll([Promise.reject(new Error("judge down")),
      slow])).rejects.toThrow("judge down");
    expect(ended).toBe(true);
  });
});
