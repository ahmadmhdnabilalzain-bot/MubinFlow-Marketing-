// The live proof: link, 28 days of results, the comments waiting. It
// calls Google with a token the client granted, so it runs only when
// MARKETING_YOUTUBE_LIVE=1. Needs MARKETING_YOUTUBE_TOKEN (an access
// token with the scopes of the connector) and MARKETING_YOUTUBE_OUT (a
// directory outside the repository, where the answers are written).
// Nothing is read from a file.
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createYoutubeConnector } from "../src";
import { outside } from "./outside";

const live = process.env.MARKETING_YOUTUBE_LIVE === "1";
const CLIENT = "demo-bakery";

describe.skipIf(!live)("live: YouTube", () => {
  it("links, reads 28 days, lists the comments waiting", async () => {
    const token = process.env.MARKETING_YOUTUBE_TOKEN ?? "";
    expect(token).not.toBe("");
    expect(process.env.MARKETING_YOUTUBE_OUT).toBeTruthy();
    mkdirSync(resolve(process.env.MARKETING_YOUTUBE_OUT!),
      { recursive: true });
    const out = realpathSync(resolve(process.env.MARKETING_YOUTUBE_OUT!));
    expect(outside(realpathSync(resolve(__dirname, "../../..")), out))
      .toBe(true);
    const host = marketingMemoryHost();
    const { connector } = createYoutubeConnector({
      store: host.ports.store, secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock });
    const save = (n: string, v: unknown) =>
      writeFileSync(resolve(out, n), JSON.stringify(v, null, 2),
        { mode: 0o600 });
    const l: any = await connector.link(host.capabilities.link, CLIENT, {
      platform: "youtube", wayIn: "operator-app", credential: token,
      accountLabelData: "live proof", consents: [] });
    save("link.json", { ...l, connection: undefined, ok: l.ok });
    expect(l.ok).toBe(true);
    const to = new Date(Date.now() - 86_400_000).toISOString()
      .slice(0, 10);
    const from = new Date(Date.now() - 28 * 86_400_000).toISOString()
      .slice(0, 10);
    const r: any = await connector.readResults(CLIENT,
      { platform: "youtube", from, to });
    save("results.json", r);
    expect(r.ok).toBe(true);
    const c: any = await connector.listConversations(CLIENT, "youtube");
    save("comments.json", c);
    expect(c.ok).toBe(true);
  }, 600_000);
});
