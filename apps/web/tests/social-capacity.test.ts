// The capacity check of the social order asks W-CAPACITY's model
// (tools/lib/capacity.mjs) with the client's own split (LEDGER 4wm,
// 4wn): an empty queue meets 24 hours; a queue of many paid months in
// the same hour does not, and the first day moves to 5 working days after
// the month is ready, with the reason. No live call: the model is a
// simulation.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { capacityCheck } from "../src/server/social-capacity-node";

const NOW = "2026-12-21T08:00:00.000Z";
const P2 = { static: 6, carousel: 6, motion: 6, cinematic: 6 };
const FILM = { static: 6, carousel: 6, motion: 0, cinematic: 12 };

async function busy(n: number) {
  const r = memoryRecords();
  for (let i = 0; i < n; i++) {
    await r.put("social-order", `c${i}/o`, { step: "paid", since: NOW,
      pieces: [], mix: P2, making: { paidAt: NOW, deadline: "d",
        total: 24, made: 0 } });
  }
  return r;
}

describe("the capacity check uses the capacity model", () => {
  it("an empty queue meets 24 hours", async () => {
    const check = await capacityCheck(await busy(0), "me/o");
    expect(check(P2, NOW)).toMatchObject({ ok: true });
  }, 60_000);
  it("planted: a crowded queue does not, and says why", async () => {
    const check = await capacityCheck(await busy(60), "me/o");
    const c = check(P2, NOW);
    expect(c.ok).toBe(false);
    if (!c.ok) {
      expect(c.firstDay > "2026-12-28").toBe(true);
      expect(c.why).toMatch(/60 other months/);
      expect(c.why).toMatch(/5 working days after it is ready/);
    }
  }, 120_000);
  it("follows the client's split: all-cinematic is never quicker than "
    + "the default", async () => {
    const check = await capacityCheck(await busy(5), "me/o");
    const a = Date.parse(check(P2, NOW).readyAt);
    const b = Date.parse(check(FILM, NOW).readyAt);
    expect(b).toBeGreaterThanOrEqual(a);
  }, 120_000);
  it("the asking order is not counted against itself", async () => {
    const r = await busy(0);
    await r.put("social-order", "me/o", { step: "paid", since: NOW,
      pieces: [], mix: P2, making: { paidAt: NOW, deadline: "d",
        total: 24, made: 0 } });
    const check = await capacityCheck(r, "me/o");
    expect(check(P2, NOW)).toMatchObject({ ok: true });
  }, 60_000);
});
