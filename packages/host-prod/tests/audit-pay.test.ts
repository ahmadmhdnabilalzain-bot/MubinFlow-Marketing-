// The sign-up world of a production host: a call-back counts only if
// its signature cannot be made from outside, and the payment gate
// reads the UAE's day.
import { afterEach, describe, expect, it, vi } from "vitest";
import { scriptedPay } from "@payroll/marketing-signup";
import { signupOf } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

afterEach(() => { vi.unstubAllEnvs(); });

describe("the scripted provider in production", () => {
  it("takes no call-back at all, however it is signed",
    async () => {
      vi.stubEnv("NODE_ENV", "production");
      const s = await signupOf(await host(await freshDb()));
      const c = scriptedPay("scripted-secret").call({ id: "evt-1",
        kind: "paid", session: "scripted-session-1", client: CLIENT,
        period: "o-1", amount: 100, currency: "AED" });
      expect(await s.callback(c.body, c.signature))
        .toMatchObject({ ok: false, code: "not-connected" });
      // the test provider is closed here, even to the host itself
      const own = s.callPending({ id: "evt-2", kind: "paid",
        session: "none", client: CLIENT, period: "o-1", amount: 100,
        currency: "AED" });
      expect(await s.callback(own.body, own.signature))
        .toMatchObject({ ok: false, code: "not-connected" });
      expect(s.provider).toBe("none");
    });
});

describe("the payment gate after midnight in the UAE", () => {
  it("opens a period on its first UAE day", async () => {
    // 00:30 on 8 December in Dubai, still 7 December in London
    const clock = hand(Date.UTC(2026, 11, 7, 20, 30));
    const s = await signupOf(await host(await freshDb(),
      { now: clock }));
    await s.book.saveOrder({ id: "o-1", client: CLIENT, tier: "standard",
      lines: [{ kind: "service", description: "Work", quantity: 1,
        unitFils: 100, netFils: 100 }], netFils: 100, grossFils: 100,
      creditFils: 0, state: "paid", paidAt: "2026-12-07T09:00:00.000Z",
      period: { start: "2026-12-08", end: "2026-12-08", days: 1 },
      notices: [], createdAt: "2026-12-07T09:00:00.000Z" });
    expect(await s.spend(CLIENT)).toMatchObject({ ok: true });
  });
});
