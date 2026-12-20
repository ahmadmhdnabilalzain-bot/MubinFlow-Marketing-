// LEDGER 4ez, steps 1 to 10 as one chain: the order is fixed, and a
// stop at any step ends the chain there, with nothing later made.
import { describe, expect, it } from "vitest";
import { runSocialChain } from "../src";
import { pattern } from "./media";
import { RIVALS, world } from "./world";

const small = { client: pattern(6, ["pic", "reel", "pic"]),
  rival: pattern(4, ["reel", "pic", "motion", "car"]) };
const ORDER = ["shop", "rivals", "study", "bars", "plan", "spec",
  "cost", "price"];

describe("4ez: the social chain, steps 1 to 10", () => {
  it("4ez: runs shop, rivals, study, bars, plan, spec, cost and price "
    + "in that order", async () => {
    const w = world(small);
    const r = await runSocialChain(w.input, w.seams);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.record.steps.map((s) => s.step)).toEqual(ORDER);
    expect(r.record.cost.costAedMicros).toBeGreaterThan(0);
  });

  it("4ez: a stop at the shop makes no later step", async () => {
    const w = world({ ...small, emptyShop: true });
    const r = await runSocialChain(w.input, w.seams);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.record.steps.map((s) => s.step)).toEqual(["shop"]);
    expect(r.record.shortlist).toBeUndefined();
  });

  it("4ez: too few rivals stops at the rivals, before any study",
    async () => {
      const drop = RIVALS.slice(2).map((x) => x.host);
      const w = world({ ...small, drop });
      const r = await runSocialChain(w.input, w.seams);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.record.steps.map((s) => s.step))
        .toEqual(["shop", "rivals"]);
      expect(r.record.study).toBeUndefined();
      expect(r.record.plan).toBeUndefined();
    });

  it("4ez: a walled client account stops at the study, nothing is "
    + "planned, specified or costed", async () => {
    const w = world({ ...small, walled: ["nurserynook.ae"] });
    const r = await runSocialChain(w.input, w.seams);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.stopped.step).toBe("study");
    expect(r.record.plan).toBeUndefined();
    expect(r.record.spec).toBeUndefined();
    expect(r.record.cost).toBeUndefined();
    expect(w.writer.calls).toBe(0);
  });
});
