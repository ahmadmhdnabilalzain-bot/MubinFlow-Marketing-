// Live proof: reads the number's health and the templates. Sends
// nothing. Off unless MARKETING_WHATSAPP_LIVE=1.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createWhatsAppConnector } from "../src";

const on = process.env.MARKETING_WHATSAPP_LIVE === "1";

describe.skipIf(!on)("live (reads only)", () => {
  it("reads health and templates", async () => {
    const host = marketingMemoryHost();
    const sealed: any = await host.ports.secrets.seal("live", {
      purpose: "platform-token",
      value: process.env.MARKETING_WHATSAPP_TOKEN ?? "" });
    const wa = createWhatsAppConnector({ secrets: host.ports.secrets,
      clock: host.ports.clock, adapter: host.capabilities.adapter,
      account: async () => ({ tokenRef: sealed.ref, businessAccountId:
        process.env.MARKETING_WHATSAPP_WABA ?? "", phoneNumberId:
        process.env.MARKETING_WHATSAPP_PHONE ?? "" }) });
    expect((await wa.health("live") as any).ok).toBe(true);
    expect((await wa.templates("live") as any).ok).toBe(true);
  });
});
