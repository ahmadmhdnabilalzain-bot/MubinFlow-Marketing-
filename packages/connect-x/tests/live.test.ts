// The live proof: reads the linked account and its latest posts. It
// calls X with a user token, so it runs only when MARKETING_X_LIVE=1
// (needs MARKETING_X_TOKEN, a user access token with tweet.read and
// users.read). It writes nothing and posts nothing; reads cost what
// X's pricing page says (read 2026-12-07).
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createXConnector } from "../src";

const live = process.env.MARKETING_X_LIVE === "1";

describe.skipIf(!live)("live: X", () => {
  it("links and reads 7 days", async () => {
    const token = process.env.MARKETING_X_TOKEN ?? "";
    expect(token).not.toBe("");
    const host = marketingMemoryHost();
    const { connector } = createXConnector({ store: host.ports.store,
      secrets: host.ports.secrets, adapter: host.capabilities.adapter,
      clock: host.ports.clock });
    const l: any = await connector.link(host.capabilities.link,
      "demo-bakery", { platform: "x", wayIn: "operator-app",
        credential: token, accountLabelData: "Live proof",
        consents: [{ wording: "Allow reading my figures.",
          givenAt: new Date().toISOString() }] });
    expect(l.ok).toBe(true);
    const to = new Date(Date.now() - 86_400_000).toISOString()
      .slice(0, 10);
    const from = new Date(Date.now() - 7 * 86_400_000).toISOString()
      .slice(0, 10);
    const a: any = await connector.readResults("demo-bakery",
      { platform: "x", from, to });
    expect(a.ok).toBe(true);
    expect(JSON.stringify(a)).not.toContain(token);
  });
});
