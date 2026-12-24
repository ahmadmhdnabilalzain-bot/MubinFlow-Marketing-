// Review of the settled send window (org/settled/uae.json): a WhatsApp
// promotion is checked against it, so it needs a send time like an SMS.
import { describe, expect, it } from "vitest";
import { marketingPreflightConsent } from "../../src/marketing";

describe("a promotion with no send time", () => {
  for (const channel of ["sms", "whatsapp"]) {
    it(`is held: ${channel}`, () => {
      const r = marketingPreflightConsent({ today: "2026-12-24", channel,
        basis: "opt-in", withdrawnRemoved: true, unsubscribeInPiece: true,
        record: { identity: "a@b.ae", capturedOn: "2026-10-01",
          wording: "Send me offers", source: "checkout", channel } });
      expect(JSON.stringify(r)).toContain("send-time-missing");
    });
  }
});
