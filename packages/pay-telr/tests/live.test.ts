// The live proof: makes one hosted page in Telr's test mode. It runs
// only when MARKETING_TELR_LIVE=1 (needs MARKETING_TELR_STORE and
// MARKETING_TELR_KEY from a test-mode store). No money moves.
import { describe, expect, it } from "vitest";
import { telrPay } from "../src";
import { input } from "./kit";

const live = process.env.MARKETING_TELR_LIVE === "1";

describe.skipIf(!live)("live: Telr", () => {
  it("makes a hosted page in test mode", async () => {
    const key = process.env.MARKETING_TELR_KEY ?? "";
    const pay = telrPay({ store: async () => process.env
      .MARKETING_TELR_STORE ?? null, authKey: async () => key,
    webhookSecret: async () => null });
    const r = await pay.create({ ...input,
      idempotencyKey: `live-${Date.now()}` });
    expect(r.ok).toBe(true);
    expect(JSON.stringify(r)).not.toContain(key);
  });
});
