// The live proof: makes one hosted payment page in Stripe's test mode
// and checks it answers a session and an address. It runs only when
// MARKETING_STRIPE_LIVE=1 (needs MARKETING_STRIPE_KEY, a test-mode
// secret key). No money moves: the page is made, not paid.
import { describe, expect, it } from "vitest";
import { stripePay } from "../src";

const live = process.env.MARKETING_STRIPE_LIVE === "1";

describe.skipIf(!live)("live: Stripe", () => {
  it("makes a hosted page", async () => {
    const key = process.env.MARKETING_STRIPE_KEY ?? "";
    expect(key.startsWith("sk_test_")).toBe(true);
    const pay = stripePay({ key: async () => key,
      webhookSecret: async () => null });
    const r = await pay.create({ client: "demo-client",
      period: "demo-client-live", email: "owner@example.test",
      idempotencyKey: `live-${Date.now()}`, amount: 1_050,
      successUrl: "https://example.test/ok",
      cancelUrl: "https://example.test/no",
      lines: [{ description: "Live proof", quantity: 1, unit: 1_000 },
        { description: "Ad boosting", quantity: 1, unit: 50 }] });
    expect(r.ok).toBe(true);
    expect(JSON.stringify(r)).not.toContain(key);
  });
});
