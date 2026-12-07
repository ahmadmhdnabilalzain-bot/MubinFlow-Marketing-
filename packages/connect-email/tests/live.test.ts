// The live proof: reads one domain's judgement, its suppression lists
// and the last day's events from the client's own Mailgun account. It
// calls Mailgun with a real key, so it runs only when
// MARKETING_EMAIL_LIVE=1. Needs MARKETING_EMAIL_KEY and
// MARKETING_EMAIL_DOMAIN; MARKETING_EMAIL_REGION is `us` or `eu`. It
// sends nothing: a send is proved with MARKETING_EMAIL_SEND_TO, one
// address that has asked for it, and always in Mailgun's test mode.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createEmailConnector } from "../src";

const live = process.env["MARKETING_EMAIL_LIVE"] === "1";
const d = describe.skipIf(!live);

d("live: Mailgun", () => {
  it("judges the domain, reads the lists and one day of events",
    async () => {
      const key = process.env["MARKETING_EMAIL_KEY"] ?? "";
      const domain = process.env["MARKETING_EMAIL_DOMAIN"] ?? "";
      expect(key).not.toBe("");
      expect(domain).not.toBe("");
      const host = marketingMemoryHost();
      const sealed = await host.ports.secrets.seal("demo-live",
        { purpose: "platform-token", value: key });
      if (!sealed.ok) throw new Error("seal");
      const email = createEmailConnector({ secrets: host.ports.secrets,
        adapter: host.capabilities.adapter, clock: host.ports.clock,
        keyRef: () => sealed.ref,
        region: process.env["MARKETING_EMAIL_REGION"] === "eu"
          ? "eu" : "us" });
      const j: any = await email.checkDomain("demo-live", { domain });
      const s: any = await email.readSuppressions("demo-live", { domain });
      const now = (await host.ports.clock.now()) as { instant: string };
      const e: any = await email.readEvents("demo-live", { domain,
        from: new Date(Date.parse(now.instant) - 86_400_000).toISOString(),
        to: now.instant });
      console.log(JSON.stringify({ judgement: j.ok ? j.judgement : j,
        withdrawals: s.ok ? s.withdrawals.length : s,
        events: e.ok ? e.events.length : e }));
      expect([j.ok, s.ok, e.ok]).toEqual([true, true, true]);
    });
});
