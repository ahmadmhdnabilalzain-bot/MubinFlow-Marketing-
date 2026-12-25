// A round of change ends only on the reviewer's pass: nothing marks one
// done alone, whoever asks.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentMade, marketingAdjustmentReviewed,
  marketingAskAdjustment, marketingDoneAdjustment, MARKETING_BUILD_MAKER,
} from "../../src/marketing";
import { buildWorld } from "./services/talk-kit-s";
import { CLIENT } from "./services/m2a-kit";

const maker = { kind: "agent", id: MARKETING_BUILD_MAKER } as const;
const checker = { kind: "agent", id: "quality-reviewer" } as const;
const sys = { kind: "system", id: "order-open" } as const;
type W = Awaited<ReturnType<typeof buildWorld>>;

const alone = async (w: W, by: typeof maker | typeof checker | typeof sys,
  round = w.k.round) => {
  const r = await marketingDoneAdjustment(w.env, by,
    { client: CLIENT, jobNumber: w.k.job, round }, "Done.");
  return r.ok ? "done" : r.message;
};
const check = (w: W, v: "approved" | "changes-asked") =>
  marketingAdjustmentReviewed(w.env, w.k, checker, v, "Larger.");

describe("a round without the reviewer's pass", () => {
  it("cannot be marked done by anybody, at any step", async () => {
    const w = await buildWorld();
    for (const by of [maker, checker, sys]) {
      expect(await alone(w, by)).toContain("pass");
    }
    await w.made();
    expect(await alone(w, maker)).toContain("pass");
    await check(w, "changes-asked");
    expect(await alone(w, checker)).toContain("pass");
  });
  it("is done by the pass, once", async () => {
    const w = await buildWorld();
    await w.made();
    expect(await check(w, "approved"))
      .toMatchObject({ ok: true, backToClient: true });
    expect(await alone(w, maker)).toContain("already done");
    const again = await marketingAdjustmentMade(w.env, w.k, maker, "More.");
    expect(again.ok).toBe(false);
  });
  it("opened with no make step still goes the road", async () => {
    const w = await buildWorld();
    await w.made();
    await check(w, "approved");
    const a = await marketingAskAdjustment(w.env, sys,
      { client: CLIENT, jobNumber: w.k.job, request: "And the address." });
    expect(a.ok, a.ok ? "" : a.message).toBe(true);
    const k = { ...w.k, round: 2 };
    const m = await marketingAdjustmentMade(w.env, k, maker, "Fixed.");
    expect(m.ok, m.ok ? "" : m.message).toBe(true);
    expect(await marketingAdjustmentReviewed(w.env, k, checker, "approved",
      "Fixed.")).toMatchObject({ ok: true });
  });
  it("refuses a change for a round that was never asked", async () => {
    const w = await buildWorld();
    const m = await marketingAdjustmentMade(w.env, { ...w.k, round: 2 },
      maker, "Fixed.");
    expect(m.ok).toBe(false);
  });
});
