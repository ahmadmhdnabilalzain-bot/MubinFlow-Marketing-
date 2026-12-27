// An order road keeps its order's id as the talk's job number: that talk
// holds its own order's delivery and no other's.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import {
  marketingMemoryStore, marketingTalkHold,
} from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";

describe("an order road's talk", () => {
  it("holds its order, never another", async () => {
    const s = marketingMemoryStore();
    const t = { ...marketingTalkOpen({ id: "t-1", client: "cafe", n: 1,
      channel: "consult", opener: "copywriter", to: "seo-specialist",
      question: "Which?" }, "2026-12-01T00:00:00Z"), jobNumber: "o1" };
    const w = await s.create("cafe", "consult", t);
    expect(w.ok, w.ok ? "" : w.message).toBe(true);
    expect(await marketingTalkHold(s, "cafe", undefined, "o1"))
      .toContain("t-1");
    expect(await marketingTalkHold(s, "cafe", undefined, "o2"))
      .toBeNull();
  });
});
